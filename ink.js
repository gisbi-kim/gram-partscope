import * as T from 'three'
// The markings are drawn at board coordinates. Only ink and copper routing are planar.
export function ink(group,outline,items,sign,level){
 const main=group.name==='메인보드',minX=main?316:69,minY=15,width=main?528:90,height=275,rate=7
 let canvas=document.createElement('canvas');canvas.width=width*rate;canvas.height=height*rate
 let ctx=canvas.getContext('2d');ctx.scale(rate,rate);ctx.translate(-minX,-minY)
 let local=items.filter(it=>it.side===sign&&(it.group===group||main&&['프로세서','온보드 메모리','무선 모듈','M.2 확장 슬롯'].includes(it.group.name)))
 let seed=122987,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 ctx.lineWidth=.18;ctx.strokeStyle='#80706666'
 for(let it of local){
  let {x,y}=it
  if(it.name!=='표면실장 소자')continue
  let s=rand()>.5?1:-1,dx=s*(1+rand()*8),dy=rand()>.5?1:-1,q=1+rand()*6
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx,y);ctx.lineTo(x+dx+q*s,y+q*dy);ctx.lineTo(x+dx+q*s,y+q*dy+dy*rand()*10);ctx.stroke()
  ctx.beginPath();ctx.arc(x+dx+q*s,y+q*dy,.38,0,Math.PI*2);ctx.fillStyle='#ab8d6377';ctx.fill()
 }
 for(let [x,y,n,l] of main?[[465,170,25,30],[368,89,10,38],[662,225,10,51],[395,134,18,28],[530,168,21,48],[739,245,13,23],[485,84,13,34]]:[[95,253,14,18]]){
  for(let i=0;i<n;i++){
    ctx.lineWidth=.21;ctx.strokeStyle='#85756b87';ctx.beginPath()
    ctx.moveTo(x+i*.76,y);ctx.lineTo(x+i*.76,y-l*.44-i*.24);ctx.lineTo(x+i*.76+l*.56,y-l-i*.24);ctx.lineTo(x+i*.76+l*.56,y-l-8-i*.24);ctx.stroke()
  }
 }
 ctx.lineWidth=.31;ctx.strokeStyle='#e6dfcac0';ctx.fillStyle='#e0dece'
 function text(t,x,y,size=2){ctx.save();ctx.translate(x,y);if(sign<0)ctx.scale(-1,1);ctx.font='bold '+size+'px monospace';ctx.fillText(t,0,0);ctx.restore()}
 for(let item of local){
  let {x,y,span,number,name}=item
  if(name==='표면실장 소자'){
   if(number%5===0)text((number%2?'C':'R')+number,x+1.9,y-.7,1.33)
   continue
  }
  if(name.includes('스탠드')){ctx.beginPath();ctx.arc(x,y,span*.65,0,Math.PI*2);ctx.stroke();continue}
  let w=span+1.8,h=w
  if(name.includes('M.2'))w=15
  if(name.includes('리본')){if(main)h=11;else w=11}
  if(name.includes('프로세서'))h=62
  ctx.strokeRect(x-w/2,y-h/2,w,h)
  text((name.includes('인덕터')?'PL':name.includes('커넥터')?'J':'U')+number,x-w/2,y-h/2-.7,1.86)
 }
 if(main&&sign===1){
   // Fig. 38 labels the two sockets. This does not identify the drives.
   for(let [x,y,w,gen] of [[428,167,172,5],[647,231,176,4]]){
    ctx.strokeRect(x,y,w,49);text('NVMe  ONLY',x+6,y+21,3.5);text('PCIe'+gen+'  x4',x+6,y+26,3)
   }
   text('16Z90U  MAIN',324,274,3.2)
   text('WLAN',343,231,2.8);text('CPU',500,89,3.4)
   ctx.strokeRect(586,37,29,23);text('PCB',594,44,3);text('Production',587.5,50,2.8);text('Label',591,55,3)
   ctx.strokeRect(611,191,25,23);text('PCB',618,198,2.8);text('Production',612,204,2.5);text('Label',615.5,209,2.8)
 }
 // Contact under individual items
 for(let it of local){
  if(it.name.includes('스탠드')||it.name.includes('M.2')||it.name.includes('프로세서')||it.name.includes('리본'))continue
  const r=it.span*.96
  let fill=ctx.createRadialGradient(it.x,it.y,0,it.x,it.y,r)
  fill.addColorStop(0,'#060407eb');fill.addColorStop(.38,'#030306b5');fill.addColorStop(1,'#02030700')
  ctx.fillStyle=fill;ctx.fillRect(it.x-r,it.y-r,r*2,r*2)
 }
 const path=new T.Shape(outline.map(([x,y])=>new T.Vector2(x-462,289-y)))
 for(let [x,y,r] of group.userData.drills){let hole=new T.Path();hole.absarc(x-462,289-y,r+.22,0,2*Math.PI);path.holes.push(hole)}
 for(const points of group.userData.windows){
   path.holes.push(new T.Path(points.map(([x,y])=>new T.Vector2(x-462,289-y))))
 }
 const geo=new T.ShapeGeometry(path),uv=geo.attributes.uv,pos=geo.attributes.position
 for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)+462-minX)/width,1-(289-pos.getY(i)-minY)/height)
 let map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 let o=new T.Mesh(geo,new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,side:sign>0?T.FrontSide:T.BackSide,roughness:.68}))
 o.position.z=level;o.receiveShadow=true;o.raycast=()=>{};group.add(o)
}
export function markings(items){
 let art=new Map()
 for(let item of items){
  let {x,y,side,group,name,span,z}=item
  if(!['전원부 인덕터','메모리 패키지','SSD 패키지','전원부 IC','메인보드 IC','후면 IC','I/O 컨트롤러'].includes(name))continue
  let ind=name.includes('인덕터'),bga=name.includes('패키지')
  let lines=ind?[span<15?'R47':'R15',String(item.number)]:bga?name.includes('메모리')?['SEC   513','K3KL9L90DM','MGCU']:['SSD','IC']:['•  IC',String(item.number).padStart(4,'0')]
  let key=lines.join('/')
  if(!art.has(key)){
   let a=document.createElement('canvas');a.width=384;a.height=248;let c=a.getContext('2d')
   c.fillStyle='#d7d6cd';c.font='bold '+(bga?48:76)+'px monospace';c.textAlign='center'
   lines.forEach((t,i)=>c.fillText(t,192,85+i*(bga?60:84)))
   let map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
   art.set(key,new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide}))
  }
  // Textures can be shared across drives, but selection changes emissive per group.
  let size=span*(bga?.69:ind?.7:.52),mesh=new T.Mesh(new T.PlaneGeometry(size,size*.65),art.get(key).clone())
  let high=ind?(span<15?4.3:5.8):bga?name.includes('메모리')?2.23:2.705:name==='전원부 IC'?2.24:name==='후면 IC'?1.99:name==='I/O 컨트롤러'?2.54:2.64
  mesh.position.set(x-462,289-y,z+side*high)
  if(side<0)mesh.rotation.y=Math.PI
  // Pick the package underneath, never the transparent label plane.
  mesh.raycast=()=>{}
  mesh.updateMatrix();group.add(mesh);item.units.push({o:mesh,matrix:mesh.matrix.clone()})
 }
}
