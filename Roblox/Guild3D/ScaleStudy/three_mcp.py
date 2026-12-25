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
    r=subprocess.run(['node',script],cwd=D,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,timeout=120)
    out=r.stdout.decode('utf-8',errors='replace')
    if r.returncode:raise ValueError(out[-1500:])
    return out.strip()
@service.tool()
def build_lizard_scale()->str:
    """Assemble one Three.js mesh from the four-view tracing and bake the UV atlas."""
    return node('make.mjs')
@service.tool()
def review_lizard_scale()->str:
    """Check the offline viewer in Edge and save views from the actual embedded GLB."""
    return node('review.cjs')
async def main():
    async with create_connected_server_and_client_session(service._mcp_server) as sess:
        await sess.list_tools()
        for name in ['build_lizard_scale','review_lizard_scale']:
            result=await sess.call_tool(name,{})
            print(result.content[0].text,flush=True)
            if result.isError:raise SystemExit(1)
if __name__=='__main__':
    if 'server' in sys.argv:service.run(transport='stdio')
    else:asyncio.run(main())
