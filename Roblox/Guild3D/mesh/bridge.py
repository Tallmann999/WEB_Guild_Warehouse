"""One local, narrowly scoped Blender MCP tool over stdio. No network listener."""
import sys,os,asyncio,subprocess,pathlib,json,shutil
D=pathlib.Path(__file__).resolve().parent
sys.path.insert(0,str(D.parent/'.tools/python'))
libs=D.parent/'.tools/python'
if os.name=='nt':
    sys.path[:0]=[str(libs/x) for x in ('win32','win32/lib','pywin32_system32','Pythonwin')]
    dll=os.add_dll_directory(str(libs/'pywin32_system32'))
from mcp import ClientSession,StdioServerParameters
from mcp.client.stdio import stdio_client
from mcp.server.fastmcp import FastMCP
service=FastMCP('Lootkeeper Blender MCP')
@service.tool()
def build_guild_inventory()->str:
    """Build the 96 original meshes. Only the local, fixed Blender job may run."""
    import numpy as np
    from PIL import Image
    from scipy import ndimage as ndi
    cache=pathlib.Path(os.environ.get('TMPDIR') or D.parent/'.codex-cache/tmp')
    cache.mkdir(parents=True,exist_ok=True)
    cards=D/'originals'
    cards.mkdir(exist_ok=True)
    for x in json.loads((D/'cards.json').read_text(encoding="utf-8")):
        i=x['id']
        src=cards/f'{i}.png'
        if not src.exists():shutil.copyfile(cache/'reference'/f"{x['index']}.png",src)
        # Read existing RGBA, never alter the source images. Deduced depth and valid UV indices.
        if not os.getenv("FORCE_FIELDS") and (cache/f'field{i}.npz').exists():continue
        a=np.array(Image.open(src))
        mask=a[:,:,3]>115
        label,n=ndi.label(mask)
        mask=np.bincount(label.ravel())[label]>max(9,mask.sum()*.0015)
        mask[label==0]=False
        dist=ndi.distance_transform_edt(mask)
        near=ndi.distance_transform_edt(dist<2.8,return_distances=False,return_indices=True)
        bright=ndi.gaussian_filter(np.mean(a[:,:,:3],axis=2)/255,1.35)
        np.savez(cache/f'field{i}.npz',dist=dist.astype('f'),near=near.astype('i2'),bright=bright.astype('f'),rgb=a[:,:,:3])
    blender=os.environ.get('GUILD_BLENDER') or shutil.which('blender')
    if not blender:raise ValueError('Set GUILD_BLENDER to blender.exe')
    with open(D/'build.log','w',encoding='utf-8') as log:
        proc=subprocess.run([blender,'--background','--factory-startup','--python-exit-code','1','-P',str(D/'sculpt.py'),'--',str(cache)],stdout=log,stderr=subprocess.STDOUT,cwd=D)
    return json.dumps({'code':proc.returncode,'tail':(D/'build.log').read_text(encoding='utf-8',errors='replace')[-1000:]},ensure_ascii=False)
@service.tool()
def present_inventory()->str:
    """Open and validate the generated blend, group the two sets and frame the collection."""
    blender=os.environ.get('GUILD_BLENDER') or shutil.which('blender')
    if not blender:raise ValueError('Set GUILD_BLENDER to blender.exe')
    proc=subprocess.run([blender,'--background','--factory-startup','--python-exit-code','1','-P',str(D/'present.py')],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,cwd=D)
    return json.dumps({'code':proc.returncode,'tail':proc.stdout.decode('utf-8',errors='replace')[-1000:]},ensure_ascii=False)
async def client():
    from mcp.shared.memory import create_connected_server_and_client_session
    log=open(D/'trace.log','w')
    import faulthandler
    faulthandler.dump_traceback_later(35,file=log)
    async with create_connected_server_and_client_session(service._mcp_server) as session:
        tools=await session.list_tools()
        task='present_inventory' if 'present' in sys.argv else 'build_guild_inventory'
        assert task in {t.name for t in tools.tools}
        print('Blender MCP',task,flush=True)
        result=await session.call_tool(task,{})
        print(result.content[0].text,flush=True)
        if result.isError or json.loads(result.content[0].text)['code']:raise RuntimeError('See build.log')
    faulthandler.cancel_dump_traceback_later()
if __name__=='__main__':
    if 'server' in sys.argv:service.run(transport='stdio')
    else:asyncio.run(client())
