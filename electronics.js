import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {candidates} from './smd.js'
export const items=[]
export function mount(parts,mb,sub){
 const shapes=new Map(),batches=new Map(),materials=new Map()
 const tin=0xc1c6ca,brass=0xe4af54,caseBlack=0x131519,mask=0x292626,ceramic=0xb89a74,edge=0x555960,white=0xf2e9d6,dark=0x090b10
 let group,id,side=1,z=6.1
 // Nominal package footprints, not dimensions inferred from the photograph.
 function footprint(widthMM,heightMM){
   const width=widthMM*812/357.7,height=heightMM*812/357.7
   group.userData.plan=width
   group.userData.planHeight=height
   return [width,height]
 }
 const target=name=>{group=parts.find(p=>p.name===name).g}
 function mark(name,x,y,span,label='사진 위치 기준 · 세부 형상 추정'){
   id={name,x,y,z,side,span,label,group,units:[],number:items.length+1}
   items.push(id)
 }
 function material(c){
  if(!materials.has(c)){
    const metallic=[tin,brass,edge,0x939ca6,0x727883,0xbcc3cc].includes(c)
    materials.set(c,new T.MeshStandardMaterial({color:c,metalness:metallic?.79:.13,roughness:metallic?.27:.57}))
  }
  return materials.get(c)
 }
 const pose=new T.Object3D()
 function unit(key,make,c,x,y,h,w,l,d,rot=0,rx=0,ry=0){
   let k=group.uuid+':'+key+':'+c
   if(!shapes.has(key))shapes.set(key,make())
   if(!batches.has(k))batches.set(k,{group,key,c,list:[]})
   pose.position.set(x-462,289-y,z+h*side)
   pose.scale.set(w,l,d);pose.rotation.set(rx+(side===1?0:Math.PI),ry,rot,'ZYX');pose.updateMatrix()
   batches.get(k).list.push([pose.matrix.clone(),id])
 }
 const cube=(x,y,h,w,l,d,c,b=0,rot=0)=>unit('b'+b,()=>b?new RoundedBoxGeometry(1,1,1,1,b):new T.BoxGeometry(),c,x,y,h,w,l,d,rot)
 const cyl=(x,y,h,r,d,c)=>unit('disc',()=>new T.CylinderGeometry(1,1,1,28),c,x,y,h,r,d,r,0,Math.PI/2)
 const loop=(x,y,h,r,t,c)=>unit('O'+(t/r).toFixed(2),()=>new T.TorusGeometry(1,t/r,6,36),c,x,y,h,r,r,r)
 const ball=(x,y,h,r,c)=>unit('ball',()=>new T.SphereGeometry(1,8,6),c,x,y,h,r,r,r*.82)
 let holes=[],avoid=[]
 function reserve(x,y,w,h){avoid.push([x,y,w/2,h/2])}
 function pad(x,y,w,h){cube(x,y,.064,w,h,.128,tin)}
 function packageIC(x,y,w,h,depth,n,code,style='qfn'){
  mark(code,x,y,Math.max(w,h));reserve(x,y,w+2.2,h+2.2)
  let lift=style==='bga'?.52:.3
  cube(x,y,lift+depth/2,w,h,depth,caseBlack,.055)
  cube(x,y,lift+.08,w*.988,h*.988,.2,0x414149)
  cyl(x-w*.37,y-h*.35,lift+depth+.012,Math.min(w,h)*.045,.035,edge)
  if(style==='bga'){
   let nx=Math.floor(w/1.75),ny=Math.floor(h/1.75)
   for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
    let u=x+(i-(nx-1)/2)*1.72,v=y+(j-(ny-1)/2)*1.72
    ball(u,v,.295,.39,tin)
   }
  }else for(let axis=0;axis<(style==='sop'?1:2);axis++)for(let s of [-1,1])for(let i=0;i<n;i++){
   let a=(i-(n-1)/2)*(axis?w:h)/(n+.62),u=x+(axis?a:s*w/2),v=y+(axis?s*h/2:a)
   let q=Math.min(.54,.55*(axis?w:h)/n)
   const lead=(off,b,d,t,c)=>cube(u+(axis?0:off*s),v+(axis?off*s:0),b,axis?q:d,axis?d:q,t,c)
   lead(.38,.065,1.38,.13,brass);lead(.61,.205,.94,.24,tin);lead(.31,.5,.31,.72,tin);lead(.1,.85,.65,.26,tin)
  }
 }
 function header(x,y,w,h,n,vertical=false){
  mark('리본 커넥터',x,y,Math.max(w,h));reserve(x,y-h*.105,w*1.02,h*1.22)
  cube(x,y,.53,w,h,1.06,white,.05)
  for(let s of [-1,1]){
   cube(x+s*w*.46,y,1.64,w*.08,h,1.8,tin,.06)
   cube(x+s*w*.48,y,1.2,w*.05,h*.45,1.9,edge)
  }
  cube(x,y-h*.34,1.9,w*.86,h*.25,2.2,white,.055)
  cube(x,y+h*.31,2.02,w*.83,h*.3,1.12,vertical?blackResin:white,.045)
  cube(x,y,1.12,w*.83,h*.41,.2,dark)
  for(let i=0;i<n;i++){
   let u=x+(i-(n-1)/2)*w*.81/n
   cube(u,y,1.38,w*.38/n,h*.51,.22,brass)
   cube(u,y-h*.59,.27,w*.48/n,h*.24,.48,tin)
  }
 }
 const blackResin=0x363638
 function stand(x,y,r=5,tall=false){
  mark('황동 스탠드오프',x,y,r*2);reserve(x,y,2*r,2*r)
  if(tall){
   cyl(x,y,1.34,r*.82,2.68,brass);loop(x,y,2.68,r*.75,r*.22,tin);cyl(x,y,2.71,r*.42,.1,dark)
  }else{
   loop(x,y,.18,r,.47,brass);loop(x,y,1.1,r*.73,r*.26,tin)
   cyl(x,y,.55,r*.78,.92,edge);cyl(x,y,1.04,r*.43,.1,dark)
  }
 }
 function socket(x,y){
  mark('M.2 소켓',x,y,51);reserve(x-1,y,16,52)
  cube(x,y,1.3,13,50,2.6,caseBlack,.055)
  cube(x-4.7,y,3.25,4,50,4.6,0x34353a,.05)
  cube(x,y,5,12.3,49,1.35,0x36383b,.04)
  for(let s of [-1,1]){cube(x,y+s*24.3,3.1,12,1.9,5.9,edge,.06);pad(x,y+s*25,14,2)}
  for(let i=0;i<38;i++){
   let v=y-22.2+i*1.2
   if(i===31||i===32){cube(x,v,3.5,11,1.15,2.4,caseBlack);continue}
   cube(x+1,v,2.78,10,.56,.35,brass);cube(x+1,v,4.26,10,.52,.38,brass)
   cube(x-7,v,.3,3.5,.59,.56,tin)
  }
 }
 function passive(x,y,w,h,c){
  let d=Math.min(w,h)*.72,hor=w>h
  mark('표면실장 소자',x,y,Math.max(w,h),'금속 단자 쌍에서 추정한 위치 · 종류와 정격 미확인')
  cube(x,y,.14+d/2,w*.97,h*.97,d,c,.09)
  for(let s of [-1,1]){
   let u=x+(hor?w*.4*s:0),v=y+(hor?0:h*.4*s)
   pad(u,v,hor?w*.36:w*1.04,hor?h*1.04:h*.36)
   cube(u,v,.11+d*.53,hor?w*.23:w*1.02,hor?h*1.02:h*.23,d*1.06,tin,.08)
   // curved solder meniscus at the outside of each end cap
   unit('fillet',()=>{
    let f=new T.Shape()
    f.moveTo(0,0);f.lineTo(.99,0);f.bezierCurveTo(.84,.41,.18,.18,0,1);f.lineTo(0,0)
    let geo=new T.ExtrudeGeometry(f,{depth:1,bevelEnabled:false,curveSegments:6})
    geo.translate(0,0,-.5);geo.rotateX(Math.PI/2);return geo
   },tin,x+(hor?w*.50*s:0),y+(hor?0:h*.50*s),.125,Math.max(w,h)*.105,d*.91,d*.59,hor?(s>0?0:Math.PI):(s>0?-Math.PI/2:Math.PI/2))
  }
 }
 function scatter(fig,pts,coord,scale,flip){
  let outline=pts.map(([x,y])=>new T.Vector2(x,y))
  function inBoard(x,y){
   let ok=false
   for(let i=0,j=outline.length-1;i<outline.length;j=i++){
    let a=outline[i],b=outline[j]
    if((a.y>y)!=(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)ok=!ok
   }
   return ok
  }
  for(let [i,j,k,dir,c] of candidates[fig]){
   let [x,y]=coord(i,j),a=k*scale*1.14,b=k*scale*.455,hor=!!dir!==flip,w=hor?a:b,h=hor?b:a
   // Each contact extends beyond the package. Include its solder fillet
   // and check all four corners against the non-convex board outline.
   const rx=w*(hor ? .605 : .52),ry=h*(hor ? .52 : .605)
   if(avoid.some(([u,v,dx,dy])=>Math.abs(u-x)<dx+rx&&Math.abs(v-y)<dy+ry))continue
   if(!inBoard(x-rx,y-ry)||!inBoard(x+rx,y+ry)||!inBoard(x-rx,y+ry)||!inBoard(x+rx,y-ry))continue
   reserve(x,y,rx*2,ry*2);passive(x,y,w,h,c>82?ceramic:c>63?0x6d6151:0x2e2e30)
  }
 }
 function face(s){side=s;z=s>0?6.07:3.92;avoid=[];for(let [x,y,r] of holes)reserve(x,y,r*3.5,r*3.5)}
 target('메인보드')
 holes=group.userData.drills;face(1)
 for(let [x,y,r] of holes)if(x!==823)stand(x,y,r*1.45,x===600)
 for(let [x,y,w,h] of [[511,123,119,62],[352,249,41,34],[511,192,195,53],[731,255,208,55],[814,66,40,36],[826,125,34,31],[825,171,33,29],[421,260,45,38]])reserve(x,y,w,h)
 // Fig. 33 shows 7 main R15 VRM inductors (4 left + 3 right) and 1 smaller inductor in the center gap.
 for(let x of [385,408,431,454,513,536,559]){
  let y=67
  mark('전원부 인덕터',x,y,18);reserve(x,y,20,21)
  for(let s of [-1,1]){pad(x+s*6.3,y,6,17);cube(x+s*7,y,2.25,3.3,15.5,4.45,tin,.065)}
  cube(x,y,2.96,15.7,16.6,5.32,0x303138,.1)
  cube(x,y,5.48,13.9,14.5,.57,0x373942,.05)
  packageIC(x,45,11,12,1.9,5,'전원부 IC')
 }
 {
  let x=483,y=63
  mark('전원부 인덕터',x,y,12.5);reserve(x,y,15,16)
  for(let s of [-1,1]){pad(x+s*4.8,y,4.2,12.6);cube(x+s*5.2,y,1.65,2.4,11.6,3.2,tin,.06)}
  cube(x,y,2.15,11.5,12.2,4.0,0x303138,.09)
  cube(x,y,4.02,9.8,10.4,.42,0x373942,.05)
  packageIC(x,45,9.5,10.5,1.8,4,'전원부 IC')
 }
 for(let [x,y,w,h,p] of [[360,142,16,16,6],[374,196,13,15,5],[354,179,12,12,4],[453,245,21,21,7],[541,235,16,13,6],[605,126,11,12,4],[798,130,14,15,5],[799,181,11,13,4],[576,235,11,17,5],[482,234,9,9,3],[587,259,14,14,5]])packageIC(x,y,w,h,2.3,p,'메인보드 IC')
 header(531,269,43,11,32);header(782,188,19,9,12,true);header(393,266,16,8,10);header(805,104,37,8,26,true)
 socket(419,192)
 scatter(38,mb,(u,v)=>[330+(u-78)*.497,36+(v-300)*.502],.497,false)
 face(-1)
 for(let x of [452,492,532,571])reserve(x,191,37,46)
 for(let [x,y,w,h,p] of [[562,127,20,20,7],[817,180,12,14,5],[770,250,12,12,4],[582,247,13,15,5],[482,133,10,9,4],[483,222,12,10,4],[440,165,12,9,4],[546,154,13,13,5],[513,99,11,13,4]])packageIC(x,y,w,h,1.65,p,'후면 IC')
 scatter(39,mb,(u,v)=>[320+(u-38)/2.124,30+(780-v)/2.06],.47,false)
 target('온보드 메모리')
 for(let [x,y] of [[452,190],[492,194],[532,192],[571,187]])packageIC(x,y,31,36,1.68,0,'메모리 패키지','bga')
 target('I/O 보드');holes=group.userData.drills;face(1)
 for(let [x,y,r] of holes)stand(x,y,r*1.4)
 reserve(91,113,47,135);reserve(99,216,20,25)
 // The I/O ribbon enters a long connector parallel to the edge.
 mark('리본 커넥터',136,255,54,'Fig. 36 · 접점 수와 잠금부는 예시')
 reserve(136,255,14,56)
 cube(136,255,1.32,11,53,2.64,caseBlack,.06)
 cube(133,255,3.7,3.6,52,2.15,white,.06)
 cube(139,255,3.7,2.1,52,2.1,edge,.06)
 for(let i=0;i<32;i++)cube(136,231.75+1.5*i,3.2,6,.69,.74,brass)

 scatter(36,sub,(u,v)=>[66+(v-354)/4.22,281-(u-32)/4.2],.238,true)
 face(-1);reserve(102,216,21,32)
 packageIC(123,110,13.2,13.5,2.2,8,'I/O 컨트롤러')
 for(let [x,y] of [[141,242],[118,224],[114,174],[134,124],[104,137]])packageIC(x,y,5.8,7.3,1.2,3,'보조 기판 IC','sop')
 mark('택트 스위치',117,85,13);reserve(117,85,13,13)
 cube(117,85,1.24,11,10,2.4,tin,.1);cyl(117,85,3.3,3.9,2.1,white)
 scatter(37,sub,(u,v)=>[80+(644-v)/4.15,281-(u-48)/4.09],.24,true)
 target('M.2 확장 슬롯');face(1);socket(639,255);stand(823,257,5,true)
 target('프로세서')
 const [cpuW,cpuH]=footprint(50,25)
 mark('프로세서 패키지',512,124,cpuW,'외곽 50 × 25 mm 기준 · 내부 적층과 접합부는 예시')
 cube(512,124,1.94,cpuW,cpuH,2.45,0x15534a,.035)
 cube(512,124,3.34,110,53,.55,0x9f9b83,.045)
 cube(510,123,4.12,99,43,1.24,0x113330,.04)
 cube(510,123,5,49,28,.97,0x101626,.025)
 for(let i=0;i<36;i++)for(let j=0;j<18;j++)ball(459+i*3,98+j*3,.43,.56,tin)
 for(let s of [-1,1])for(let i=0;i<23;i++)cube(467+i*4,124+s*25,3.66,1.75,.7,.31,brass)
 target('무선 모듈')
 const [wlanW,wlanH]=footprint(16,12)
 mark('WLAN 모듈',352,249,wlanW,'기판 16 × 12 mm (M.2 1216) 기준 · 실드와 동축 단자는 예시')
 cube(352,249,1.1,wlanW,wlanH,2.1,0x253937,.04);cube(354,249,3.3,30,26,2.8,tin,.075)
 for(let y of [239,259]){loop(336,y,3,2,.55,brass);cyl(336,y,1.7,2.45,2.6,edge);cyl(336,y,3.12,.7,.59,brass)}

 target('입출력 포트')
 // Sockets are open shells. Profile coordinates are transverse and vertical.
 function port(x,y,w,h,depth,s,kind){
  let usb=kind==='USB-A',hdmi=kind==='HDMI',r=usb?.95:hdmi?.55:h*.47
  mark(kind+' 포트',x,y,Math.max(w,depth))
  function shell(){
   let path=(t)=>{
    let p=new T.Path(),a=w/2-t,b=h/2-t,k=r-t
    if(hdmi){p.moveTo(-a,b);p.lineTo(a,b);p.lineTo(a,-b+3.5);p.lineTo(a-4,-b);p.lineTo(-a+4,-b);p.lineTo(-a,-b+3.5);p.closePath()}
    else{p.moveTo(-a+k,-b);p.lineTo(a-k,-b);p.absarc(a-k,-b+k,k,-Math.PI/2,0);p.absarc(a-k,b-k,k,0,Math.PI/2);p.absarc(-a+k,b-k,k,Math.PI/2,Math.PI);p.absarc(-a+k,-b+k,k,Math.PI,Math.PI*1.5);p.closePath()}
    return p
   }
   let shape=new T.Shape(path(0).getPoints());shape.holes.push(path(.67))
   let geo=new T.ExtrudeGeometry(shape,{depth,bevelSegments:2,bevelSize:.095,bevelThickness:.1,curveSegments:12})
   geo.translate(0,0,-depth/2);geo.rotateX(Math.PI/2);geo.rotateZ(Math.PI/2);return geo
  }
  unit(kind,shell,tin,x,y,h/2,1,1,1)
  cube(x-s*depth*.38,y,h/2,depth*.22,w-4,h-2,dark,.08)
  let level=h*(usb?.62:.5),span=w-(usb?5:hdmi?7:6)
  cube(x-s*.8,y,level,depth*.78,span,usb?3.4:1.45,usb?0x173861:caseBlack,.07)
  for(let i=0,n=usb?4:hdmi?10:12;i<n;i++){
   let v=y+(i-(n-1)/2)*span/(n+1),q=usb?2:.63
   for(let a of [-1,1])cube(x+s*1.2,v,level+a*(usb?1.78:.8),depth*.66,q,.26,brass)
   cube(x-s*(depth/2+1.6),v,.39,4.5,q,.72,tin)
   cube(x-s*(depth/2+.22),v,1.36,.68,q,2.52,tin)
  }
  for(let a of [-1,1]){
   cube(x-s*3,y+a*w/2,1.44,6,2,2.8,tin,.05)
   cube(x+s*depth*.13,y+a*w*.22,h+.21,depth*.32,w*.14,.24,edge,.055)
   cube(x+s*depth*.1,y+a*w*.22,h+.39,depth*.22,w*.115,.2,tin)
  }
 }
 port(80,103,29,13,31,-1,'USB-A');port(80,157,29,13,31,-1,'USB-A')
 port(843,66,34,11.4,29,1,'HDMI');port(847,124,21,7.9,22,1,'USB-C');port(847,170,21,7.9,22,1,'USB-C')
 mark('오디오 잭',82,64,32)
 cube(83,64,6.4,29,17,12.8,blackResin,.055)
 unit('jack',()=>new T.TorusGeometry(5,1.6,12,48),brass,67,64,6.5,1,1,1,0,0,Math.PI/2)
 unit('bore',()=>new T.CylinderGeometry(4.1,4.1,1,36).rotateZ(Math.PI/2),dark,67.9,64,6.5,1,1,1)
 for(let i=0;i<4;i++)for(let s of [-1,1])cube(75+6*i,64+s*9,.76,3,3,1.45,tin)
 // Keep each card's edge fingers selectable independently of the final
 // package in the batch. Neither the chip layout nor capacity is measured.
 function drive(name,padX,y,packages){
   target(name)
   z=10.40
   for(const [x,w,h] of packages){
     packageIC(x,y,w,h,2.15,0,'SSD 패키지','bga')
     id.label='패키지 배치와 접합부는 예시 · 슬롯별 용량 미확인'
   }
   mark('SSD 에지 접점',padX,y,44,'핀 수와 배열은 예시')
   for(let i=0;i<37;i++)if(i!==31&&i!==32)cube(padX,y+(i-18)*1.2,.1,9,.64,.23,brass)
 }
 drive('M.2 SSD',429.5,192,[[449,33,40],[488,33,40],[527,33,40],[566,33,40]])
 drive('보조 M.2 SSD',651.5,255,[[668,23,23],[710,31,32],[743,31,32],[789,44,40]])
 // Efficient rendering while keeping the individual assembly index for picking.
 for(let {group,key,c,list} of batches.values()){
  let o=new T.InstancedMesh(shapes.get(key),material(c).clone(),list.length)
  o.userData.members=[]
  list.forEach(([matrix,item],i)=>{o.setMatrixAt(i,matrix);o.userData.members.push(item);item.units.push({o,i,matrix})})
  o.castShadow=o.receiveShadow=true;group.add(o)
 }
}

