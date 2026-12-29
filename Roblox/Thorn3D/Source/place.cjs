const fs=require("fs"),sharp=require("sharp"),zlib=require("zlib");
const read=p=>fs.readFileSync("Source/"+p,"utf8");
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let serial=0;
const item=(c,n,p='',children='')=>'<Item class="'+c+'" referent="RBX'+(++serial)+'"><Properties><string name="Name">'+n+'</string>'+p+'</Properties>'+children+'</Item>';
const source=s=>'<ProtectedString name="Source">'+escape(s)+'</ProtectedString>';
const value=(n,v)=>item('StringValue',n,'<string name="Value">'+escape(v)+'</string>');
const encoded=(n,d)=>item('Folder',n,'',zlib.zstdCompressSync(d).toString('base64').match(/.{1,90000}/g).map((s,i)=>value('Chunk'+String(i).padStart(3,'0'),s)).join(''));
const xml=s=>'<roblox version="4"><External>null</External><External>nil</External>'+s+'</roblox>';
(async()=>{
 const texture=await sharp('Thorn_BaseColor.png').resize(1024,1024).ensureAlpha().raw().toBuffer();
 const groups={};
 for(let part of JSON.parse(read('geometry.json'))){
   const name=/^Wolf/.test(part.name)?'Wolf':/^(Pack|Horn|Antler|Spear|Shaft|Trophy|Lace|Skull|Cord|Hunting)/.test(part.name)?'Pack':/^Mantle/.test(part.name)?'Cape':/^(Belt|Pouch|Sash|Clasp)/.test(part.name)?'Belt':part.bone;
   const obj=groups[name]??={verts:[],uv:[],tri:[],bone:part.bone,name};
   if(obj.bone!==part.bone)throw Error('bone');
   const off=obj.verts.length/3;
   obj.verts.push(...part.verts);obj.uv.push(...part.uv);obj.tri.push(...part.tri.map(t=>t.map(x=>x+off)));
 }
 const mod=item('ModuleScript','ThornVisitor',source(read('Visitor.luau')),value('Motion',read('motion.json'))+encoded('Geometry',Buffer.from(JSON.stringify(Object.values(groups))))+encoded('Atlas',texture));
 fs.writeFileSync('ThornVisitor.rbxmx',xml(mod));
 const ls=item('LocalScript','VisitDemo',source(read('Demo.client.luau')));
 fs.writeFileSync('ThornDemo.rbxlx',xml(item('ReplicatedStorage','ReplicatedStorage','',mod)+item('StarterPlayer','StarterPlayer','',item('StarterPlayerScripts','StarterPlayerScripts','',ls))));
 console.log(Object.keys(groups))
})()
