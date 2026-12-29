"""Blender object generator. A closed two-sided sculpt fit to each item silhouette and ridge field."""
from pathlib import Path
import bpy,bmesh,numpy as np,sys,json,math,struct
from mathutils import Matrix,Euler,Vector
D=Path(__file__).parent
out=D/'built'
out.mkdir(exist_ok=True)
cache=Path(sys.argv[-1])
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete()
scene=bpy.context.scene
scene.render.engine='BLENDER_EEVEE'
scene.render.resolution_percentage=100
cards=json.loads((D/'cards.json').read_text(encoding="utf-8"))
extras=json.loads((D/'additions.json').read_text(encoding="utf-8"))
report=[]
def link(i,vs,fs):
    me=bpy.data.meshes.new(f'Item_{i:02}')
    me.from_pydata(vs,[],fs)
    me.update()
    ob=bpy.data.objects.new('I'+str(i),me)
    scene.collection.objects.link(ob)
    return ob
def evaluate(ob):
    bpy.context.view_layer.update()
    obj=ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    me=bpy.data.meshes.new_from_object(obj)
    ob.modifiers.clear()
    old=ob.data
    ob.data=me
    bpy.data.meshes.remove(old)
def closed(i,quality=77):
    field=np.load(cache/f'field{i}.npz')
    d,near,bright,rgb=[field[k] for k in ('dist','near','bright','rgb')]
    H,W=d.shape
    # Regular multi-section hull, curved depth from distance to outline. Fine contours get more sample rings.
    extent=1.57/max(W,H)
    dy=max(W,H)/quality
    xx=np.arange(0,W,dy);yy=np.arange(0,H,dy)
    grid=d[np.ix_(yy.astype(int),xx.astype(int))]>.4
    # Connect corner-only contacts before skinning.
    for j in range(len(yy)-1):
        for k in range(len(xx)-1):
            if grid[j,k]==grid[j+1,k+1] and grid[j,k]!=grid[j,k+1] and grid[j,k+1]==grid[j+1,k]:grid[j+1,k+1]=grid[j,k+1]
    # Discard atlas bleed on single-object sources, preserve pairs, fragments and the horn's sparks.
    if i in (19,20,21,25,29,81,83):
        unseen=set(zip(*np.where(grid)))
        groups=[]
        while unseen:
            group=[unseen.pop()]
            for a,b in group:
                for xy in ((a-1,b),(a+1,b),(a,b+1),(a,b-1)):
                    if xy in unseen:
                        unseen.remove(xy)
                        group.append(xy)
            groups.append(group)
        groups.sort(key=len,reverse=True)
        for group in groups[2 if i==81 else 1:]:
            for xy in group:grid[xy]=False
    ids={}
    edges=set()
    faces=[]
    def index(r,c):
        if (r,c) not in ids:ids[(r,c)]=len(ids)
        return ids[(r,c)]
    def f(j,k):
        vs=[index(j,k),index(j+1,k),index(j+1,k+1),index(j,k+1)]
        faces.append(vs)
        for a,b in zip(vs,vs[1:]+vs[:1]):
            if (b,a) in edges:edges.remove((b,a))
            else:edges.add((a,b))
    for j,k in zip(*np.where(grid)):f(j,k)
    loc=np.array(list(ids),float)*dy-dy/2
    n=len(loc)
    edge=np.array(sorted(edges))
    for _ in range(3):
        data=loc.copy()
        for a,b in edge:
            data[a]+=.33*(loc[b]-loc[a])
            data[b]+=.33*(loc[a]-loc[b])
        loc=data
    rows=loc[:,0].round().astype(int).clip(0,H-1)
    cols=loc[:,1].round().astype(int).clip(0,W-1)
    depth=d[rows,cols]
    depth[edge.reshape(-1)]=0
    q=depth/max(1,d.max())
    # Width, spine and half thickness differ by anatomy, material and local cross-section.
    ratio=.22
    if i in (0,2,10,19,21,22,23,50,51,58,65,73,76):ratio=.116
    if i in (1,3,5,8,9,11,18,20,25,52,53,54,55,56,61,72,78,82):ratio=.081
    if i in (6,7,17,24,29,30,37,39,42,46,60,64,69,70,75):ratio=.30
    if i in (18,19,21,22,23,25):q=q**.65
    hue=bright[rows,cols]
    shape=(1-(1-q.clip(0,1))**1.48)**.58
    front=.025+ratio*1.35*shape*(.75+hue*.54)
    back=-.021-ratio*1.17*shape*(1.025-hue*.22)
    cx=(loc[:,1]-W*.5)*extent
    cy=(H*.5-loc[:,0])*extent
    # Bowed limbs, taper and domed plates.
    curve=.021*np.sin(5.2*cx+3*cy)
    if i in (6,7,9,11,20,21,34,39,41,71):curve=.07*cy
    if i in (24,25,64):curve=.095-.21*(cx**2+cy**2)
    if i in (18,19,22,23,27):curve=curve*.21
    vz=np.r_[front+curve,back+curve]
    vs=np.column_stack([np.tile(cx,2),np.tile(cy,2),vz])
    fs=faces+[[a+n for a in reversed(face)] for face in faces]+[[int(b),int(a),int(a)+n,int(b)+n] for a,b in edge]
    obj=link(i,vs.tolist(),fs)
    smooth=obj.modifiers.new('Round hand-cut edges','SMOOTH')
    smooth.factor=.69;smooth.iterations=3
    obj.modifiers.new('Freeze diagonals','TRIANGULATE')
    target=2520 if i in (24,25,27,6,7,17,59,61,22,23,75,30,14) else 1840
    if len(fs)*2>target:
        reduce=obj.modifiers.new('Keep contours','DECIMATE');reduce.ratio=target/(len(fs)*2)
    evaluate(obj)
    me=obj.data
    probe=bmesh.new();probe.from_mesh(me)
    bmesh.ops.triangulate(probe,faces=list(probe.faces))
    ok=all(e.is_manifold for e in probe.edges) and all(v.is_manifold for v in probe.verts) and len(probe.faces)>=1000
    probe.free()
    if not ok and quality<130:
        bpy.data.objects.remove(obj,do_unlink=True)
        return closed(i,quality+7)
    uv=me.uv_layers.new(name='CardUV')
    colors=me.color_attributes.new(name='Pigment',type='BYTE_COLOR',domain='POINT')
    color=[];coords=[]
    for v in me.vertices:
        x,y,z=v.co
        row,col=np.clip([round(H/2-y/extent),round(W/2+x/extent)],(0,0),(H-1,W-1))
        a,b=near[:,row,col]
        coords.append(((b+.5)/W,1-(a+.5)/H))
        # Sample surrounding tone on small forms for the vertex-colour runtime.
        c=rgb[a,b].astype(float)/255
        c=np.minimum(c*1.1+.012,1)
        color.append(tuple(c))
        colors.data[v.index].color_srgb=(*c,1)
    for l in me.loops:uv.data[l.index].uv=coords[l.vertex_index]
    tex=bpy.data.images.load(str(D/'originals'/f'{i}.png'))
    tex.pack()
    mat=bpy.data.materials.new(cards[i]['name'])
    mat.use_nodes=True
    nd=mat.node_tree.nodes
    shader=next(x for x in nd if x.type=='BSDF_PRINCIPLED')
    shader.inputs['Roughness'].default_value=.5
    node=nd.new('ShaderNodeTexImage');node.image=tex;node.location=(-420,160)
    mat.node_tree.links.new(node.outputs['Color'],shader.inputs['Base Color'])
    me.materials.append(mat)
    return obj,coords,color
def add_extra(i):
    bm=bmesh.new()
    def build(x,parent):
        m=parent@Matrix.Translation((x['x'],x['y'],x['z']))@Euler(tuple(math.radians(x[k]) for k in ('rx','ry','rz')),'XYZ').to_matrix().to_4x4()
        if 'children' in x:
            for ch in x['children']:build(ch,m)
            return
        mat=x['color']
        if mat not in palette:palette.append(mat)
        w,h,d=x['w'],x['h'],x['d']
        if x['shape']=='ball':r=bmesh.ops.create_uvsphere(bm,u_segments=20,v_segments=12,radius=.5)
        elif x['shape']=='cyl':
            r=bmesh.ops.create_cone(bm,cap_ends=True,segments=32,radius1=.5,radius2=.5,depth=1)
            bmesh.ops.rotate(bm,cent=(0,0,0),matrix=Matrix.Rotation(math.pi/2,3,'Y'),verts=r['verts'])
        else:r=bmesh.ops.create_cube(bm,size=1)
        verts=r['verts']
        bmesh.ops.transform(bm,verts=verts,matrix=m@Matrix.Diagonal((w,h,d,1)))
        for v in verts:
            for f in v.link_faces:f.material_index=palette.index(mat)
    palette=[]
    build(extras[i-84],Matrix.Rotation(math.pi/2,4,'X'))
    bmesh.ops.bevel(bm,geom=[e for e in bm.edges if e.calc_face_angle(0)>.54],offset=.009,segments=3,affect='EDGES',clamp_overlap=True)
    bmesh.ops.dissolve_degenerate(bm,dist=.00028,edges=list(bm.edges))
    bmesh.ops.triangulate(bm,faces=list(bm.faces))
    if len(bm.faces)<1400:bmesh.ops.subdivide_edges(bm,edges=list(bm.edges),cuts=2,use_grid_fill=True)
    ob=link(i,[],[]);bm.to_mesh(ob.data);bm.free()
    for col in palette:
        mat=bpy.data.materials.new(col)
        mat.diffuse_color=tuple((int(col[k:k+2],16)/255)**2.2 for k in (0,2,4))+(1,)
        ob.data.materials.append(mat)
    if len(ob.data.polygons)>2600:
        mod=ob.modifiers.new('Optimize','DECIMATE');mod.ratio=2550/len(ob.data.polygons);evaluate(ob)
    for _ in range(3):
        cleanup=bmesh.new();cleanup.from_mesh(ob.data)
        bmesh.ops.triangulate(cleanup,faces=list(cleanup.faces))
        bmesh.ops.dissolve_degenerate(cleanup,dist=.00038,edges=list(cleanup.edges))
        cleanup.to_mesh(ob.data);cleanup.free()
    colors=[(1,1,1)]*len(ob.data.vertices)
    for p in ob.data.polygons:
        c=palette[min(p.material_index,len(palette)-1)]
        for vi in p.vertices:colors[vi]=tuple(int(c[k:k+2],16)/255 for k in (0,2,4))
    return ob,[(0,0)]*len(colors),colors
for i in range(96):
    ob,uv,color=closed(i) if i<84 else add_extra(i)
    me=ob.data
    # Freeze triangulation and normals in the final mesh, preserving per-point order.
    bm=bmesh.new();bm.from_mesh(me)
    bmesh.ops.triangulate(bm,faces=list(bm.faces))
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    faults=sum(not e.is_manifold for e in bm.edges)
    bm.to_mesh(me);bm.free();me.update()
    assert len(me.polygons)>=1000,(i,len(me.polygons))
    assert faults==0,(i,faults)
    low=min(v.co.z for v in me.vertices)
    for v in me.vertices:v.co.z-=low
    for p in me.polygons:p.use_smooth=True
    me.update()
    ob.location=(i%12*2.35,-(i//12)*2.5,0)
    ob['WebID']=i
    ob['Title']=cards[i]['name'] if i<84 else ob.name
    vertices=[]
    for v in me.vertices:
        x,y,z=v.co;nx,ny,nz=v.normal
        vertices.append([round(x,5),round(z,5),round(-y,5),*(round(c*255) for c in color[v.index]),round(uv[v.index][0],5),round(1-uv[v.index][1],5),round(nx,5),round(nz,5),round(-ny,5)])
    faces=[list(f.vertices) for f in me.polygons]
    (out/f'{i}.json').write_text(json.dumps(dict(v=vertices,f=faces),separators=(',',':')))
    report.append(dict(id=i,title=ob['Title'],vertices=len(me.vertices),triangles=len(faces),nonManifold=faults))
    print('MESH',i,len(faces),flush=True)
(D/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=1),encoding='utf-8')
bpy.ops.object.select_all(action='DESELECT')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D.parent/'dist'/'Inventory.blend'),compress=True)
print('COMPLETE',len(report),sum(x['triangles'] for x in report))
