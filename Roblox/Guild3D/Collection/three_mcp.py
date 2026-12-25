"""Three.js MCP, local SDK transport, fixed operations only."""
from pathlib import Path
import os,sys,subprocess,asyncio
D=Path(__file__).resolve().parent
L=D.parent/'.tools/python'
sys.path[:0]=[str(L),str(L/'win32'),str(L/'win32/lib'),str(L/'pywin32_system32')]
if os.name=='nt':dll=os.add_dll_directory(str(L/'pywin32_system32'))
from mcp.server.fastmcp import FastMCP
from mcp.shared.memory import create_connected_server_and_client_session
service=FastMCP('Guild • Three.js Studio')
def run(args):
    r=subprocess.run(args,cwd=D,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,timeout=1400)
    out=r.stdout.decode('utf-8',errors='replace')
    if r.returncode:raise ValueError(out[-1400:])
    return out.strip()
@service.tool()
def models(numbers:list[int])->str:
    """Reconstruct only from four original generated views and the design sheet, unwrap, project and bake."""
    ids=[f'{i:02d}' for i in numbers if i in range(84) and i!=3]
    for j in range(0,len(ids),6):
        group=ids[j:j+6]
        for k in group:
            assert (D/'Specs'/f'{k}.md').exists()
        run(['node','prepare.mjs',*group])
        run([sys.executable,'-B','solid.py',*group])
        run(['node','bake.mjs',*group])
        print(group,flush=True)
    return 'OK'
@service.tool()
def viewer()->str:
    """Bundle and verify all interactive objects."""
    return run(['node','bundle.mjs'])+run(['node','test.cjs'])
async def main():
    async with create_connected_server_and_client_session(service._mcp_server) as sess:
        await sess.list_tools()
        res=await sess.call_tool(sys.argv[1],{'numbers':list(map(int,sys.argv[2:]))} if sys.argv[1]=='models' else {})
        print(res.content[0].text,flush=True)
        return int(res.isError)
if __name__=='__main__':
    if 'server' in sys.argv:service.run(transport='stdio')
    else:sys.exit(asyncio.run(main()))
