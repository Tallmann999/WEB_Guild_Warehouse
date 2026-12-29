"""Blender MCP, local SDK transport, fixed operations only."""
from pathlib import Path
import os,sys,subprocess,asyncio
D=Path(__file__).resolve().parent
L=D.parents[1]/'.tools/python'
sys.path[:0]=[str(L),str(L/'win32'),str(L/'win32/lib'),str(L/'pywin32_system32')]
if os.name=='nt':dll=os.add_dll_directory(str(L/'pywin32_system32'))
from mcp.server.fastmcp import FastMCP
from mcp.shared.memory import create_connected_server_and_client_session
service=FastMCP('Lootkeeper • Forge')
@service.tool()
def forge_inventory(mode:str)->str:
    """Create the three pilot subjects, 84 design maquettes or the production blend."""
    args={'pilot':['--pilot'],'draft':['--draft'],'final':[],'retopo':[]}[mode]
    task=D/('retopo.py' if mode=='retopo' else 'forge.py')
    r=subprocess.run([os.environ['GUILD_BLENDER'],'--background','--factory-startup','--python-exit-code','1','-P',str(task),'--',*args],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,cwd=D)
    s=r.stdout.decode('utf-8',errors='replace')
    (D/(mode+'.log')).write_text(s,encoding='utf-8')
    if r.returncode:raise ValueError(s[-850:])
    return s[-410:]+str([l for l in s.splitlines() if 'FAULT' in l])
async def main():
    async with create_connected_server_and_client_session(service._mcp_server) as sess:
        await sess.list_tools()
        res=await sess.call_tool('forge_inventory',{'mode':sys.argv[1]})
        print(res.content[0].text)
        if res.isError:raise SystemExit(1)
if __name__=='__main__':
    if 'server' in sys.argv:service.run(transport='stdio')
    else:asyncio.run(main())
