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
def node(script):
    r=subprocess.run(['node',script,'resume'],cwd=D,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,timeout=1200)
    out=r.stdout.decode('utf-8',errors='replace')
    if r.returncode:raise ValueError(out[-1500:])
    return out.strip()
@service.tool()
def models()->str:
    """Refine the approved drafts, unwrap and bake four-view textures in Three.js."""
    return node('build.mjs')
@service.tool()
def viewer()->str:
    """Bundle and verify all interactive objects."""
    return node('bundle.mjs')+node('test.cjs')
async def main():
    async with create_connected_server_and_client_session(service._mcp_server) as sess:
        await sess.list_tools()
        res=await sess.call_tool(sys.argv[1],{})
        print(res.content[0].text,flush=True)
        return int(res.isError)
if __name__=='__main__':
    if 'server' in sys.argv:service.run(transport='stdio')
    else:sys.exit(asyncio.run(main()))
