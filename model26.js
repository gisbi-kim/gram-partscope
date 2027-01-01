import {FontLoader} from 'three/addons/loaders/FontLoader.js'
import {ink,markings} from './ink.js'
import {mount,items} from './electronics.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const parts=[]
let g,seed=33
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
function part(cat,name,icon,desc,dx,dy,dz){
 g=new T.Group();g.name=name;parts.push({cat,name,icon,desc,g,d:new T.Vector3(dx,-dy,dz)})
}
const mats={},silver=0xbcc3cc,steel=0x727883,gold=0xdca559,black=0x191b20,rubber=0x0c0e12,gray=0x31333a,blue=0x12538c
function mat(c){if(c.isMaterial)return c;let m=[silver,steel,gold,0x454751].includes(c);return mats[c]??=new T.MeshStandardMaterial({color:c,metalness:m?.68:.18,roughness:m?.39:.68})}
function mesh(geo,x,y,z,c){let o=new T.Mesh(geo,mat(c));o.position.set(x-462,289-y,z);g.add(o);return o}
function box(x,y,z,w,h,t,c,r=0){return mesh(r?new RoundedBoxGeometry(w,h,t,2,r):new T.BoxGeometry(w,h,t),x,y,z,c)}
function disk(x,y,z,r,h,c,n=64){let o=mesh(new T.CylinderGeometry(r,r,h,n),x,y,z,c);o.rotation.x=Math.PI/2;return o}
function ring(x,y,z,r,t,c){mesh(new T.TorusGeometry(r,t,8,80),x,y,z,c)}
function poly(pts,z,t,c,b=.28,holes=[]){let s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,-y)));for(let [x,y,r] of holes){let p=new T.Path();p.absarc(x,-y,r,0,Math.PI*2,true);s.holes.push(p)}
return mesh(new T.ExtrudeGeometry(s,{depth:t,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:48}),0,0,z,c)}
function wire(pts,r,c){mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x,y,z])=>new T.Vector3(x,-y,z))),48,r,10),0,0,0,c)}
function screw(x,y,z,r=3.2,c=silver){
 const a=rand()*Math.PI
 let head=new T.Shape()
 head.absarc(0,0,r*.94,0,Math.PI*2)
 let slot=new T.Path()
 let pts=[[-.17,-.66],[.17,-.66],[.17,-.22],[.22,-.17],[.66,-.17],[.66,.17],[.22,.17],[.17,.22],[.17,.66],[-.17,.66],[-.17,.22],[-.22,.17],[-.66,.17],[-.66,-.17],[-.22,-.17],[-.17,-.22]]
 for(let [i,[u,v]] of pts.entries())slot[i?'lineTo':'moveTo'](r*u,r*v)
 slot.closePath();head.holes.push(slot)
 let cap=new T.ExtrudeGeometry(head,{depth:r*.28,bevelSize:r*.046,bevelThickness:r*.065,bevelSegments:3,curveSegments:25})
 let start=g.children.length
 mesh(cap,x,y,z-r*.05,c).rotation.z=a
 disk(x,y,z-r*.17,r*.975,r*.185,c,48);disk(x,y,z-r*.09,r*.75,r*.07,0x27272a,32)
 disk(x,y,z-r*.31,r*1.12,r*.12,steel,48)
 let len=r*1.61
 disk(x,y,z-r*.35-len/2,r*.375,len,steel,28)
 const pitch=len/6,arr=[]
 for(let j=0;j<=156;j++){
  let t=j/26*Math.PI*2
  for(let k of [0,1,2]){
   let rad=r*(k===1?.495:.365)
   arr.push(rad*Math.cos(t),rad*Math.sin(t),-r*.35-j/26*pitch-k*.41*pitch)
  }
 }
 let thread=new T.BufferGeometry(),idx=[]
 for(let j=0;j<156;j++)for(let k=0;k<2;k++){let q=j*3+k;idx.push(q,q+1,q+3,q+1,q+4,q+3)}
 thread.setAttribute('position',new T.Float32BufferAttribute(arr,3));thread.setIndex(idx);thread.computeVertexNormals()
 mesh(thread,x,y,z,c)
 const item={name:'십자 나사',x,y,z,span:r*2,side:1,label:'머리 홈과 나사산은 규격 추정',units:[],number:items.length+1,group:g}
 items.push(item)
 for(let o of g.children.slice(start))o.userData.fastener=item
}

const frame='프레임 및 체결부',cool='냉각 시스템',board='회로 및 저장장치',power='전원 및 오디오',cable='배선 및 연결부'
// Figure 33 coordinates after a counterclockwise quarter turn. 1 unit = one source pixel.
// Solid construction helpers. No bitmap material or projected source imagery.
const font=new FontLoader().parse(await (await fetch('./vendor/three/examples/fonts/helvetiker_regular.typeface.json')).json())
const alloy=new T.MeshStandardMaterial({color:0xb8b9bb,roughness:.49,metalness:.59})
const graphite=new T.MeshStandardMaterial({color:0x25272e,roughness:.46,metalness:.4})
const blackMetal=new T.MeshStandardMaterial({color:0x1c1e23,roughness:.35,metalness:.6})
const bronze=new T.MeshStandardMaterial({color:0xc87949,roughness:.32,metalness:.7})
const foil=new T.MeshStandardMaterial({color:0x191a21,roughness:.61,metalness:.09})
const satin=new T.MeshStandardMaterial({color:0x202127,roughness:.54,metalness:.28})
const elastomer=new T.MeshStandardMaterial({color:0x101114,roughness:.87,metalness:.015})
const anodized=new T.MeshStandardMaterial({color:0x898d93,roughness:.54,metalness:.46})
const film=new T.MeshStandardMaterial({color:0x1a1c25,metalness:.13,roughness:.34})
const flexInk=new T.MeshStandardMaterial({color:0x31303a,roughness:.42,metalness:.17})
function letters(text,x,y,z,size,c,flip=false){
 const geo=new T.ExtrudeGeometry(font.generateShapes(text,size),{depth:.065,bevelEnabled:false,curveSegments:4})
 let o=mesh(geo,x,y,z,c);if(flip)o.rotation.y=Math.PI;return o
}
function roundPath(cx,cy,w,h,r=1.5){
 let p=[],a=w/2-r,b=h/2-r
 for(let j=0;j<4;j++)for(let i=0;i<=6;i++){
 let angle=(j+i/6)*Math.PI/2
 p.push([cx+(j===0||j===3?a:-a)+r*Math.cos(angle),cy+(j<2?b:-b)+r*Math.sin(angle)])
 }return p
}
function panel(outer,holes,z,h,c,b=.14){
 const points=p=>p.map(([x,y])=>new T.Vector2(x,-y))
 let shape=new T.Shape(points(outer))
 for(let path of holes)shape.holes.push(new T.Path(points(path)))
 return mesh(new T.ExtrudeGeometry(shape,{depth:h,bevelSize:b,bevelThickness:b,bevelSegments:2}),0,0,z,c)
}
function rim3(x,y,w,l,r,d,z,h,c){
 return panel(roundPath(x,y,w,l,r),[roundPath(x,y,w-2*d,l-2*d,Math.max(.4,r-d))],z,h,c,Math.min(.16,d*.15))
}
function bearing(x,y,r,hole,z,h,c){return poly(roundPath(x,y,r*2,r*2,r-.01),z,h,c,.12,[[x,y,hole]])}
function surface(positions,indices,c){
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices)
 geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(2*positions.length/3),2));geo.computeVertexNormals()
 return mesh(geo,0,0,0,c)
}
// Sweep a rounded rectangular section in a continuous local frame.
function sweep(path,w,h,r,c,steps=72){
 let spline=new T.CatmullRomCurve3(path.map(([x,y,z])=>new T.Vector3(x,-y,z)))
 let section=roundPath(0,0,w,h,r),N=section.length,P=[],I=[]
 for(let j=0;j<=steps;j++){
  let u=j/steps,v=spline.getPointAt(u),t=spline.getTangentAt(u)
  let left=new T.Vector3(-t.y,t.x,0).normalize(),up=t.clone().cross(left)
  for(let k=0;k<N;k++){
   let [a,b]=section[k],f=v.clone().addScaledVector(left,a).addScaledVector(up,b)
   P.push(...f.toArray())
   if(j<steps){let i=j*N+k,m=j*N+(k+1)%N;I.push(i,m,i+N,m,m+N,i+N)}
  }
 }
 for(let i=1;i<N-1;i++){let k=steps*N;I.push(0,i+1,i,k,k+i,k+i+1)}
 return surface(P,I,c)
}
function clip(x,y,z,w,n,angle=0){
 if(!Number.isInteger(n)||n<=0)throw Error("Invalid pin count");let begin=g.children.length
 box(x,y,z,w,8.5,3.6,black,.6);box(x,y+1,z+1.8,w-.8,5,.5,steel,.15)
 box(x,y-3,z+1.55,w-.8,2.7,1.25,rubber,.32)
 for(let i=0;i<n;i++){
  let u=x+(i-(n-1)/2)*(w-3)/n
  box(u,y-3.4,z+2.23,(w-3)*.64/n,2.9,.22,gold)
  box(u,y-4.5,z+.91,(w-3)*.64/n,1,2.7,silver)
 }
 for(let s of [-1,1])box(x+s*w*.48,y,z+.6,1.8,10,4.3,alloy,.4)
 let pivot=new T.Vector3(x-462,289-y,z)
 for(let o of g.children.slice(begin)){o.position.sub(pivot).applyAxisAngle(new T.Vector3(0,0,1),angle).add(pivot);o.rotation.z+=angle}
}
part(frame,'본체 프레임','panel-top','Fig. 53 · 측면 포트 개구부, 리브, 나사 기둥과 내부 지지대를 따로 성형했습니다. 외부 키캡은 생략했습니다.',0,0,-85)
poly(roundPath(462,289,810,570,13),-4.8,4.4,alloy,.74)
rim3(462,289,811.6,571.6,14,4,-.6,3.25,silver)
for(let [x,cuts] of [[59,[[52,76],[86,120],[140,174]]],[865,[[47,85],[111,137],[157,183]]]]){
 // Thin upper bridge over the metal socket shells, with recessed shoulders
 box(x,112,20.59,5,148,1.58,anodized,.63)
 for(let [a,b] of [[37,cuts[0][0]],[cuts[0][1],cuts[1][0]],[cuts[1][1],cuts[2][0]],[cuts[2][1],187]]){
  box(x,(a+b)/2,16.22,5,b-a,7.88,0xd4d6d8,.5)
 }
 for(let [a,b] of cuts){
  box(x,(a+b)/2,3.85,5,b-a,3.12,anodized,.64)
  for(let y of [a+.64,b-.64])box(x,y,12.44,4,1.25,14.61,anodized,.47)
  if(x>500)box(x,(a+b)/2,a===47?18.84:17.1,5,b-a,a===47?2:5.48,anodized,.6)
 }
 let last=16
 for(let [u,v] of [...cuts,[562,562]]){box(x,(last+u)/2,7,5,u-last,11,0xd4d6d8,.9);last=v}
 for(let y=30;y<558;y+=27)if(!cuts.some(([u,v])=>y>u-3&&y<v+3))box(x===59?65:859,y,4,9,4,5,steel,1)
}
for(let y of [6,572]){
 box(462,y,5,788,5.4,11,0xd5d7d9,1)
 for(let i=0;i<32;i++){let x=79+i*24.7;box(x,y===6?13:565,4.8,10.5,7,8,silver,1);box(x,y===6?13:565,9,7,2,.9,gray)}
}
for(let x=89;x<=844;x+=16)box(x,407,.58,.86,273,2.1,0xb0afb0)
for(let y=270;y<550;y+=16)box(463,y,.58,758,.96,2.1,alloy)
for(let [x,y] of [[159,524],[320,524],[658,524],[755,524],[137,389],[778,389],[330,36],[621,36],[828,39],[840,229],[389,243],[563,243],[90,541],[118,400],[802,399],[835,536],[70,37],[850,38],[71,227],[850,227]]){
 bearing(x,y,7.2,3.1,.3,3.5,silver);ring(x,y,3.8,4,.58,steel)
}
part(frame,'키보드 백플레이트','keyboard','Fig. 53 · 검은 절연층과 가장자리의 은색 필름, 후면 고정점을 모델링했습니다.',0,-48,-42)
poly(roundPath(461,188,726,254,11),.05,.9,steel,.18)
box(461,159,1.53,727,136,1,0x202127,.44)
for(let [y,h] of [[75,30],[267,77]]){
 let P=[],I=[]
 for(let j=0;j<=10;j++)for(let i=0;i<=200;i++){
  let x=99+i*3.62,v=j/10
  P.push(x,-(y+h*(v-.5)),1.97+.14*Math.sin(i*.58+j*.46)+.09*Math.sin(i*.25-j*.6))
  let k=j*201+i;if(i<200&&j<10)I.push(k,k+201,k+1,k+1,k+201,k+202)
 }
 surface(P,I,new T.MeshStandardMaterial({color:0x515966,metalness:.67,roughness:.44,side:T.DoubleSide}))
}
for(let [x,y] of [[143,178],[346,177],[432,178],[770,176],[625,136],[161,218],[406,245],[578,245],[760,209],[120,91]]){
 disk(x,y,2.24,4.2,.52,alloy);disk(x,y,2.55,2.7,.25,steel);disk(x,y,2.74,1.35,.2,rubber)
}
part(frame,'터치패드 지지대','touchpad','Fig. 53 · 녹색 기판이 보이는 창과 하단 금속 지지대를 재현했습니다.',0,46,-38)
box(486,433,1.95,284,171,.65,0x32482e,.25)
panel(roundPath(486,432,291,180,8),[[488,430,117,66],[590,417,69,54],[390,425,51,41],[388,487,69,55],[584,483,74,58]].map(([x,y,w,h])=>roundPath(x,y,w,h,7)),2.35,.67,alloy,.12)
box(454,438,2.64,17,17,.7,black,.28)
for(let x of [403,566]){box(x,532,3,112,12,4,steel,1);box(x,532,5.2,110,4,2,silver,.85)}
part(frame,'힌지 어셈블리','move-horizontal','Fig. 33, 53 · 회전축, 양쪽 축받이와 꺾인 금속 브래킷을 재현했습니다.',0,-55,10)
function rod(x,y,z,r,len,c){let a=disk(x,y,z,r,len,c);a.rotation.set(0,0,Math.PI/2)}
rod(461,13,9,8.7,629,0xe0e1e5)
for(let s of [-1,1]){
 let x=461+s*344
 rod(x,15,9,5,61,steel);rod(x-s*17,15,9,7.1,19,alloy)
 for(let j=0;j<3;j++)rod(x-s*(13+4*j),15,9,7.5,1,steel)
 let p=[[-23,-9],[23,-9],[23,9],[15,11],[15,30],[-8,30],[-12,16],[-23,13]].map(([a,b])=>[x+s*a,23+b])
 poly(p,5,4,steel,.62)
 for(let [a,b] of [[-13,22],[12,22],[5,41]]){disk(x+a*s,b,9.5,6,1.5,gold);screw(x+a*s,b,12,4.3,alloy)}
}


part(board,'메인보드','circuit-board','Fig. 38, 39 · 우측 팬 주변의 절개와 두 M.2 슬롯이 보입니다. 소자 위치는 사진에서 추정하고 겹치는 일부 부품의 위치를 조정했습니다.',22,-12,28)
const mb=[[322,30],[628,31],[628,51],[619,60],[619,113],[627,124],[628,163],[639,190],[654,205],[679,215],[710,218],[754,211],[758,195],[770,169],[772,141],[765,116],[754,102],[770,88],[770,70],[805,59],[812,33],[845,33],[845,264],[800,264],[787,282],[589,282],[584,275],[499,275],[499,261],[439,261],[410,278],[320,281],[320,188],[343,164],[343,50],[322,49]]
function laminate(pts,holes,windows=[]){
 g.userData.outline=pts
 g.userData.windows=windows
 g.userData.drills=holes
 const span=axis=>Math.max(...pts.map(p=>p[axis]))-Math.min(...pts.map(p=>p[axis]))
 g.userData.plan=Math.max(span(0),span(1))
 if(windows.length)panel(pts,[...windows,...holes.map(([x,y,r])=>roundPath(x,y,2*r,2*r,r-.01))],4,2,0x262224,.055)
 else poly(pts,4,2,0x262224,.055,holes)
 for(let [x,y,r] of holes){
  ring(x,y,6.07,r+.65,.56,gold);ring(x,y,3.93,r+.65,.56,gold)
 }
}
laminate(mb,[[330,36,3.2],[621,36,3.2],[625,134,3],[389,243,3],[563,243,3],[840,229,3],[828,39,3],[600,192,3],[428,91,3],[585,86,3],[428,157,3],[583,146,3],[823,257,3]])

part(board,'온보드 메모리','memory-stick','Fig. 39, 52 · 메인보드 뒷면의 패키지 네 개입니다. 모델의 두께는 추정입니다.',0,11,-45)

part(board,'프로세서','cpu','Fig. 38, 51 · 냉각판 아래의 프로세서입니다. 패키지 외곽은 Intel의 50 × 25 mm 규격을 적용했고 접합부는 추정했습니다.',0,-22,64)

part(board,'무선 모듈','wifi','Fig. 38, 40 · 메인보드 왼쪽 아래의 WLAN 모듈입니다. 기판 외곽은 Intel의 16 × 12 mm (M.2 1216) 규격을 적용했습니다.',-21,30,65)

part(board,'I/O 보드','circuit-board','Fig. 36 · USB-A 2개와 오디오 잭이 있는 별도 기판입니다.',-76,-8,33)
// Fig. 36, rotated so that the audio jack lies above both USB ports.
// The opening under the fan is a cut-out, not another screw boss.
const sub=[[79,16],[96,16],[99,21],[99,47],[110,49],[111,60],[128,60],[130,51],[143,46],[145,39],[151,39],[153,46],[144,61],[143,81],[139,86],[139,95],[145,101],[145,155],[137,157],[136,203],[149,206],[149,284],[133,284],[109,267],[77,267],[77,178],[72,177],[72,79],[77,77],[77,43]]
laminate(sub,[[86,25,3],[82,128,3],[83,227,3],[146,43,2.4]],[roundPath(102,216,18,28,3)])
part(board,'입출력 포트','plug','Fig. 33, 36, 38 · 하판을 연 방향 기준 왼쪽에 USB-A 2개와 오디오 잭, 오른쪽에 HDMI와 USB-C 2개가 있습니다.',-8,-41,92)

part(board,'M.2 SSD','memory-stick','Fig. 33, 38 · 중앙 NVMe 슬롯의 SSD입니다. 기판에는 PCIe 5.0 ×4로 표시돼 있습니다. 이 위치에 장착한 SSD의 용량은 확인되지 않았습니다.',20,22,81)
poly([[421,170],[426,170],[426,168.5],[600,168.5],[600,187],[597,188],[595,190],[595,194],[597,196],[600,197],[600,215.5],[426,215.5],[426,214],[421,214]],8.75,1.65,0x1b2024,.08)
screw(600,192,12.0,5)
part(board,'SSD 라벨','tag','Fig. 33 · SSD 위의 흰색 라벨을 별도 부품으로 만들었습니다. 번호와 식별 표시는 생략했습니다.',28,24,105)
box(508,191,13.57,156,35,.61,0xd0d2d0,.3)
letters('NVMe    M.2',440,189,13.91,5.2,0x343942)
letters('SSD',440,200,13.91,4.5,0x4a4e52)
for(let j=0;j<68;j++)box(490+j*1.31,192,13.93,.68+.33*Math.sin(j*17),j%4===1?19:15,.09,0x35393e)
part(board,'M.2 확장 슬롯','memory-stick','Fig. 38 · 우측 팬 아래 두 번째 NVMe 슬롯입니다. 기판에는 PCIe 4.0 ×4로 표시돼 있습니다. 소켓과 고정 기둥을 함께 볼 수 있습니다.',58,35,65)

// Fig. 33 shows a second card with two contrasting patches. The contact
// edge and the cut-out on the far end follow the socket and post on Fig. 38.
part(board,'보조 M.2 SSD','memory-stick','Fig. 33 · 시험기 우측 팬 아래 장착된 두 번째 SSD입니다. 노란색과 흰색 라벨 위치를 반영했습니다. 칩 배열은 추정했고 이 위치의 SSD 용량은 확인되지 않았습니다.',91,73,108)
poly([[642,233],[647,233],[647,230.5],[823,230.5],[823,252],[820,253],[818,255],[818,259],[820,261],[823,262],[823,279.5],[647,279.5],[647,277],[642,277]],8.75,1.65,0x1a1b21,.08)
screw(823,257,12.0,5)
box(726,253,13.57,61,28,.61,0xd3ba4f,.27)
box(789,256,13.57,49,41,.61,0xd3d4d5,.27)
letters('NVMe',715,255,13.91,4.4,0x51422c)
letters('M.2',783,245,13.91,3.8,0x484954)
for(let i=0;i<19;i++)box(775+i*1.54,267,13.92,.8+.23*Math.sin(i*2.1),i%4===1?7:5,.08,gray)
for(let [x,y] of [[661,236],[666,236],[671,236],[676,236],[684,241],[684,246],[684,251],[684,256],[684,261],[684,266]]){
 box(x,y,11.05,2.9,1.5,1.28,0x342f2d,.2)
 for(let side of [-1,1])box(x+side*1.25,y,11.05,.62,1.57,1.33,silver)
}

for(let s of [-1,1]){
 let L=s===-1,x=L?214:719,y=L?165:147,k=L?1:.84,n=L?'좌측':'우측'
 let pts=L?[[143,88],[154,74],[312,74],[320,85],[321,152],[339,167],[342,175],[335,183],[318,186],[306,212],[288,232],[264,246],[238,253],[211,255],[184,251],[161,240],[144,225],[132,201],[127,173],[129,144],[137,118]]:[[639,72],[775,72],[780,82],[780,153],[777,182],[767,198],[751,211],[733,217],[714,220],[696,218],[671,209],[649,194],[636,176],[629,154],[629,118]]
 const ears=L?[[146,91],[156,219],[306,88],[335,173]]:[[624,134],[760,205],[774,100]]
 part(cool,n+' 팬 모터','disc','덮개와 회전자를 분리해 보는 모터 구조 예시입니다. 권선과 축, 자석 배열은 사진에 보이지 않아 추정했습니다.',s*48,-12,45)
 poly(pts,3.05,.81,blackMetal,.22)
 disk(x,y,4.19,30*k,.5,0x25423b)
 ring(x,y,4.21,29*k,.25,gold)
 for(let radius of [radiusForBase(L)-5,radiusForBase(L)+3])ring(x,y,4.02,radius,.19,graphite)
 function radiusForBase(left){return left?75:56}
 for(let [u,v] of ears){bearing(u,v,7,3.5,3.12,1.2,steel);ring(u,v,4.38,4.2,.32,gold)}
 for(let j=0;j<3;j++){
  let q=j*2*Math.PI/3+.3,ux=x+41*k*Math.cos(q),uy=y+41*k*Math.sin(q)
  disk(ux,uy,4.14,3.6,.5,graphite);ring(ux,uy,4.38,2.32,.3,steel)
 }
 let lead=L?1:-1
 for(let j=0;j<4;j++){
  let offset=1.68*j
  wire([[x+lead*19,y+13+offset,4.23],[x+lead*41,y+23+offset,4.19],[x+lead*63,y+26+offset,4.17],[x+lead*(L?84:70),y+25+offset,4.33]],.62,[0x9a2928,0x2b353f,0x9c7746,0x262b32][j])
 }
 let U=x+lead*(L?91:74),V=y+28
 box(U,V,4.62,16,15,1.4,0x21403b, .39)
 box(U,V,6.38,7,7,2,black,.5)
 for(let i=0;i<4;i++)for(let a of [-1,1])box(U+a*4,V-2.7+i*1.8,5.96,2.6,.81,1.22,silver)
 
 for(let i=0;i<9;i++){
  let a=2*Math.PI*i/9,u=x+19*k*Math.cos(a),v=y+19*k*Math.sin(a)
  box(u,v,6,16*k,8*k,3,steel,.9).rotation.z=-a
  for(let j=-3;j<=3;j++){
   let d=(19+j*1.65)*k
   let t=mesh(new T.TorusGeometry(4.9*k,.72*k,8,24),x+d*Math.cos(a),y+d*Math.sin(a),6.4,bronze)
   t.rotation.set(0,Math.PI/2,-a,'ZYX');t.scale.x=.53
  }
 }
 disk(x,y,6,10*k,4,steel);ring(x,y,8,7*k,.8,gold);disk(x,y,8,3.1*k,8,silver)
 part(cool,n+' 냉각팬','fan','Fig. 33 · 좌우 흡입구에 맞춰 곡면 날개와 허브를 만들었습니다. 날개 수와 단면, 회전 속도는 예시입니다.',s*79,-15,85)
 g.userData.pivot=[x-462,289-y]
 let radius=L?75:56
 bearing(x,y,radius,30*k,4.45,.86,blackMetal)
 bearing(x,y,34*k,31*k,5.43,7.55,graphite)
 for(let i=0;i<80;i++){
  let a=i*Math.PI/40,P=[],I=[]
  for(let j=0;j<=14;j++){
   let t=j/14,r=(32.9*k)*(1-t)+radius*t
   for(let [edge,top] of [[-1,0],[1,0],[1,1],[-1,1]]){
    let q=a+s*(.092*t+.172*t*t+.016*top*(1-t)+.012*Math.sin(t*Math.PI))+edge*.285/r
    P.push(x+r*Math.cos(q),-y+r*Math.sin(q),5.21+top*(8.71-.82*t+.3*Math.sin(t*Math.PI)))
   }
   if(j<14)for(let h=0;h<4;h++){let p=j*4+h,b=j*4+(h+1)%4;I.push(p,b,b+4,p,b+4,p+4)}
  }
  I.push(0,2,1,0,3,2,56,57,58,56,58,59)
  surface(P,I,0x272932)
 }
 disk(x,y,13.41,34*k,1.39,graphite);ring(x,y,14.05,32.8*k,.67,steel)
 disk(x,y,14.32,30*k,.76,L?0x26282c:steel)
 if(!L){ring(x,y,14.8,6,.38,alloy);disk(x,y,14.81,2.55,.36,steel)}
 for(let i=0;i<3;i++){
  let a=i*Math.PI*2/3+.2
  mesh(new T.TorusGeometry(36*k,1.05,7,29,1.18),x,y,13.86,blackMetal).rotation.z=a
 }
 part(cool,n+' 팬 하우징','aperture','Fig. 33 · 실제로 뚫린 흡입구와 팬 둘레를 따라가는 벽, 체결부를 구성했습니다.',s*102,-34,137)
 const opening=L?52:44.5
 poly(pts,15.65,.86,satin,.24,[[x,y,opening]])
 ring(x,y,16.94,opening+.6,.62,blackMetal)
 bearing(x,y,opening+12,opening+1.1,16.92,.41,graphite)
 ring(x,y,17.29,opening+12,.61,rubber)
 for(let j=0;j<pts.length;j++){
  let [u,v]=pts[j],[a,b]=pts[(j+1)%pts.length]
  if(v<=75&&b<=75){
   box((u+a)/2,(v+b)/2,16.84,a-u-3,3.7,.94,elastomer,.42)
   continue
  }
  let l=Math.hypot(a-u,b-v)
  box((u+a)/2,(v+b)/2,9.78,l+1,1.85,11.95,satin,.38).rotation.z=-Math.atan2(b-v,a-u)
 }
 for(let j=0;j<pts.length;j++){
  let [u,v]=pts[j],[a,b]=pts[(j+1)%pts.length]
  if(v<=75&&b<=75)continue
  for(let z of [4.4,15.32])box((u+a)/2,(v+b)/2,z,Math.hypot(a-u,b-v)+.5,2.38,.63,blackMetal,.23).rotation.z=-Math.atan2(b-v,a-u)
 }
 for(let r of [opening+13.6,opening+15.2])ring(x,y,16.92,r,.24,graphite)
 for(let j=0;j<4;j++){
  let a=j*Math.PI/2+.11
  box(x+(opening+6.4)*Math.sin(a),y+(opening+6.4)*Math.cos(a),17.46,16*k,7.5,.72,elastomer,.33).rotation.z=a
 }
 for(let [u,v] of L?[[175,103],[274,103],[301,144],[294,189],[262,229],[151,127]]:[[661,93],[650,133],[666,187],[751,97]]){
  disk(u,v,17.2,5.72,1.16,elastomer);ring(u,v,17.72,5.35,.28,satin);disk(u,v,17.8,5.1,.15,0x222329)
 }
 for(let [u,v] of ears){disk(u,v,11,8.5,10,black);bearing(u,v,7.8,3.5,15.6,1.1,graphite);screw(u,v,18,4.15)}
}
part(cool,'프로세서 냉각판','square-dashed','Fig. 33, 38 · 프로세서 위의 열 접촉면과 네 개의 고정점을 표현했습니다. 아래쪽 금속층은 추정입니다.',0,-35,111)
box(509,122,12.16,109,51,1.7,bronze,.69)
poly([[413,94],[426,82],[577,78],[596,87],[596,135],[585,153],[428,163],[413,152]],13,1.7,blackMetal,.55)
for(let [x,y] of [[428,91],[585,86],[428,157],[583,146]]){
 bearing(x,y,9.4,3.4,10.4,5.3,graphite)
 ring(x,y,15.68,6,.55,gold);screw(x,y,17.2,4.8)
}
part(cool,'히트파이프','route','Fig. 33 · 납작한 단면이 방열핀과 중앙 냉각판 사이의 곡선 경로를 따라 이어집니다. 내부 유로는 생략했습니다.',0,-67,171)
const route=[[160,57,16.9],[269,57,16.9],[309,58,16.9],[333,66,17.1],[387,106,17.6],[411,117,17.7],[449,120,17.7],[535,120,17.7],[569,118,17.7],[590,111,17.55],[632,69,17.1],[650,58,16.8],[678,56,16.8],[763,56,16.8]]
sweep(route,25.8,4.12,2.03,satin,185)
for(let [x,w] of [[235,151],[715,96]])box(x,57,14.52,w,20,.85,blackMetal,.32)
box(509,120,15.28,109,21,.95,blackMetal,.31)
sweep(route.map(([x,y,z])=>[x,y,z+2.05]),21.4,.13,.055,satin,185)
for(let [x,y] of [[161,57],[763,56]])box(x,y,16.88,4.2,21,3.64,blackMetal,1.65)
for(let [x,w,name] of [[230,175,'좌측'],[707,147,'우측']]){
 part(cool,name+' 방열핀','align-horizontal-distribute-center','Fig. 33 · 각 방열핀과 위아래 접합면 사이에 공기 통로가 있습니다. 핀 수와 간격은 추정입니다.',x<400?-25:25,-80,90)
 box(x,49,4.7,w,34,1.14,blackMetal,.32);box(x,51,13.72,w,34,1.2,graphite,.34)
 for(let i=0;i<w-1;i+=1.68){
  let u=x-w/2+i+.48
  box(u,50,9.2,.43,38,8.4,0x37383e)
  box(u+.46,49,13.14,1.33,36,.32,steel)
 }
 box(x,71.4,12.83,w-6,5.2,2.7,elastomer,.88)
 box(x,71.4,14.82,w-6,5.5,1.5,satin,.57)
 box(x,32,13.65,w,3.35,1.46,blackMetal,.38)
}


part(power,'배터리 팩','battery-full','Fig. 33–35 · 전면 필름, 열접착 가장자리, 중앙 홈과 고정 탭을 성형했습니다. 표면 주름과 내부 구획은 추정입니다.',0,101,60)
const bp=[[141,295],[145,292],[768,292],[774,295],[774,518],[477,518],[475,506],[436,506],[435,517],[141,517]]
const pack=poly(bp,5.05,6.56,film,1.64)
for(let [x,w] of [[289.5,294],[624,298]]){
 box(x,405,8.44,w,224.4,11.15,foil,3.5)
 for(let [y,d] of [[292,-1],[518,1]]){
  box(x,y,7.8,w-1,3,.69,blackMetal,.32)
  for(let k of [-1,1])sweep([[x-w/2+3,y-d*2,8+k*2],[x-w/2+13,y-d*.6,8+k*1.55],[x,y-d*.55,8+k*1.45],[x+w/2-2,y-d*1.3,8+k*1.9]],1.53,.71,.33,film)
 }
}
pack.geometry.computeBoundingBox();g.userData.plan=pack.geometry.boundingBox.max.x-pack.geometry.boundingBox.min.x
function pouch(x,y,w,h){
 const nx=74,ny=36
 for(let side of [1,-1]){
  let P=[],I=[]
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   let u=i/nx,v=j/ny,X=x+u*w,Y=y+v*h
   let d=Math.min(w*Math.min(u,1-u),h*Math.min(v,1-v))
   let f=1-Math.exp(-d*.22),pleat=Math.sin(X*.27+Y*.29)*.23+Math.sin(.16*X-Y*.61)*.19
   let form=2.33*(.33+.67*f)+.24*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)+pleat*Math.exp(-d*.115)
   let Z=side===1?12.76+form:3.88-.58*form
   if(i===0||i===nx||j===0||j===ny)Z=side===1?12.25:4.4
   P.push(X,-Y,Z)
   let k=j*(nx+1)+i,b=k+nx+1
   if(i<nx&&j<ny)I.push(...(side>0?[k,b,k+1,k+1,b,b+1]:[k,k+1,b,k+1,b+1,b]))
  }
  surface(P,I,foil)
 }
}
for(let [x,w] of [[143,293],[475,297]]){pouch(x,294,w,109.6);pouch(x,403.6,w,111.9)}
box(456,399,12.62,40,211,1.9,film,.87)
{
 let P=[],I=[]
 for(let j=0;j<=90;j++)for(let i=0;i<=28;i++){
  let u=i/28,v=j/90,k=j*29+i
  let crease=Math.sin(u*24+Math.sin(v*23)*.63)*.18+Math.cos(13*u-51*v)*.09
  P.push(430+51*u,-294-211*v,14.14+.99*Math.pow(Math.abs(u*2-1),4)-1.25*Math.pow(Math.abs(v*2-1),26)+crease*(.65+.35*Math.cos(v*14)))
  if(j<90&&i<28)I.push(k,k+29,k+1,k+1,k+29,k+30)
 }
 surface(P,I,film)
}
for(let x of [438,474])box(x,400,13.86,3,208,.76,film,.32)
for(let x of [159,320,658,755]){bearing(x,524,9,3.3,4.45,4.6,black);box(x,516,6.2,17,8,3.5,black,1);ring(x,524,9,4.2,.58,steel)}
for(let x of [137,778]){bearing(x,389,9,3,5.4,3.7,graphite);ring(x,389,9.1,4.1,.67,alloy)}
for(let x of [142,773])box(x,405,10,2.1,218,5.8,black,1)
disk(455,329,14.22,5.2,.5,blackMetal);disk(455,329,14.6,3.55,.44,steel)
const paint=0x888e9b
letters('LG',199,333,15.47,16,paint);ring(181,324,15.5,11.8,1,paint);letters('L',179,330,15.48,10,paint)
letters('High Energy Density Battery',177,394,15.47,14.3,paint)
letters('77',548,429,15.48,87,paint);letters('Wh',682,430,15.48,22,paint)
box(680,472,15.45,105,28,.36,0x575e6a,.1)
letters('Li-ion   /   77 Wh',644,475,15.76,7,0x272b32)
for(let i=0;i<42;i++)box(647+i*1.62,464,15.77,.55+.56*Math.sin(i*3.66),5,.15,gray)
// The rear label travels with the pouch, never with the narrow center cover.
box(681,326,2.5,148,44,.62,film,.3)
letters('LG   Li-ion   77 Wh',748,324,2.15,9,paint,true)
letters('15.52 V     4963 mAh',748,339,2.15,7,paint,true)
part(power,'배터리 후면 덮개','panel-bottom','Fig. 35 · 뒷면 중앙 커버와 양극·음극 표기입니다. 내부 회로 구성은 추정하지 않았습니다.',0,115,22)
box(456,402,2.95,51,181,1.42,blackMetal,.68)
rim3(456,402,54,186,3.8,1.5,1.52,1.44,steel)
disk(456,329,1.82,6,.87,steel);ring(456,329,1.39,4,.72,rubber)
for(let x of [428,483]){ring(x,305,2.37,5,.44,silver);box(x,305,2.19,5,.7,.41,silver);if(x===483)box(x,305,2.19,.7,5,.4,silver)}
for(let s of [-1,1]){
 let L=s<0,x=L?107:820,y=L?455:451,n=L?'좌측':'우측'
 let p=L?[[75,345],[131,345],[131,384],[147,394],[147,495],[132,498],[120,515],[109,545],[99,550],[85,547],[79,519],[73,516],[73,481],[78,477],[78,451],[73,448],[74,414],[80,409],[79,381],[73,376]]:[[776,344],[844,344],[845,366],[852,375],[852,402],[846,406],[847,435],[852,440],[852,467],[847,470],[846,493],[850,498],[849,521],[842,542],[827,546],[818,541],[807,512],[794,498],[772,494],[772,418],[782,412],[783,384],[776,379]]
 let anchors=L?[[118,400],[91,541]]:[[804,399],[835,536]]
 part(power,n+' 스피커','speaker','Fig. 33, 53 · 좌우 외곽과 청색 방진 고무 위치를 따로 맞췄습니다. 내부 음향 공간은 추정입니다.',s*81,62,41)
 poly(p,3.55,1.7,black,.66)
 let recess=roundPath(x,y,43,72,9)
 panel(p,[recess],5.45,6.84,satin,.64)
 panel(p,[recess],6.21,.56,elastomer,.24)
 panel(p,[recess],12.49,.67,black,.28)
 rim3(x,y,54,83,11,1.18,13.12,.65,satin)
 rim3(x,y,49,79,10,2.6,13.43,1.1,blackMetal)
 box(x,368,13.34,47,36,1.18,satin,.49)
 letters(L?'L':'R',x-14,377,13.93,16,0x111215)
 for(let [u,v] of anchors){
  disk(u,v,10.8,14.7,6.7,elastomer);ring(u,v,14.22,12.3,1.02,elastomer)
  bearing(u,v,11.6,4.3,14.32,2.27,0x1537a5)
  ring(u,v,16.68,9.5,.63,0x355fd3);screw(u,v,17.77,4.05)
 }
 for(let j=0;j<3;j++)box(x+s*30,y-24+j*23,9,3.4,11,4,rubber,.7)
 part(power,n+' 스피커 진동판','audio-lines','Fig. 53 · 길쭉한 진동판과 주름을 표현했습니다. 아래 자석과 코일은 구조 설명용 추정입니다.',s*113,85,90)
 box(x,y,7.1,31,55,3.6,steel,1.6)
 for(let i=0;i<5;i++)rim3(x,y,30,54,8,.69,8.72+i*.76,.5,bronze)
 box(x,y,12.72,40,70,2,rubber,.94)
 rim3(x,y,40,69,8,3.5,13.09,2.32,elastomer)
 box(x,y,14.14,32.5,61.7,1.8,0x363842,.8)
 for(let j=0;j<7;j++){
  let v=y-23.25+j*7.75
  rim3(x,v,27,6.3,3,1.2,15.01,.53,blackMetal)
  box(x,v,15.24,23.2,3.38,1.08,0x41434a,.51)
 }
}



part(cable,'I/O 플렉스 케이블','waypoints','Fig. 33 · 보조 기판에서 메인보드로 이어지는 유연 기판입니다. 끝단 접점과 보강 필름을 따로 만들었습니다.',-45,30,107)
let flex=[[136,257,11.6],[153,265,12.35],[185,271.5,12.55],[275,271,12.88],[311,270,12.73],[329,266,12.31],[333,249,11.44]]
sweep(flex,24,.63,.29,film,128)
for(let side of [-1,1]){
 sweep([[175,271.5+side*10,12.91],[185,271.5+side*10,12.92],[230,271.3+side*10,13.13],[275,271+side*10,13.24],[305,270+side*10,13.16]],.57,.12,.052,flexInk,45)
}
box(145,256,11.6,19,46,.55,film,.23)
box(333,256,11.02,22,11,.55,0x906137,.23)
clip(333,248,11,22,14)
letters('SUB',152,264,12.3,5.2,alloy).rotation.z=-Math.PI/2;letters('16Z90U   BD-to-BD   FPCB',212,275,13.38,4.0,alloy)
part(cable,'배터리 하네스','cable','Fig. 33–35 · 팩 중앙에서 나오는 선 다발과 기울어진 플러그입니다. 가는 선의 개수와 결선은 추정입니다.',0,26,79)
let colors=[0x17191c,0x202027,0x34363c,0x33815b,0xd7d8ce,0xa4192a,0xb1202d,0xc82334]
colors.forEach((c,i)=>{
 let f=i-3.5
 wire([[423+f*1.86,264-f*1.35,10],[434+f*1.5,277-f*1.52,10.7],[453+f*.75,275-f*1.52,11.9],[465+f*1.46,279-f,10.6],[466+f*1.58,294,9.8]],.82,c)
})
clip(421,260,10,32,8,.64)
box(466,292,9,21,8,6,elastomer,1.1)
for(let j=0;j<3;j++)box(466,290+j*1.6,9,21.44,.7,6.48,black, .32)
for(let j=-3;j<=3;j++)box(421+j*2.8,260-j*2.08,12.09,.79,4.5,.75,black,.29).rotation.z=.64
part(cable,'안테나 및 신호선','spline','Fig. 33, 42, 53 · 힌지에서 무선 모듈까지 연결되는 동축선입니다. 가려진 구간은 추정입니다.',-12,11,133)
for(let i=0;i<2;i++){
 wire([[127+i*3,29,10],[140+i*3,75,14],[139+i*3,99,19.2],[130+i*3,187,19.2],[150+i*3,226,18.9],[211,266+i*3,16],[296,258+i*3,15.4],[327,240+19*i,15],[336,239+i*20,12]],1.08,i?rubber:steel)
 disk(336,239+i*20,12.48,2.2,.9,gold);ring(336,239+i*20,12.93,1.83,.24,alloy)
}
for(let [x,y,h] of [[139,84,16.8],[132,185,20.35],[252,266,16.96]])box(x,y,h,10,9,.56,black,.25)
part(cable,'스피커 배선','cable','Fig. 33, 53 · 좌우 스피커까지 이어지는 꼬임선입니다. 정확한 접속 단자는 미확인입니다.',0,11,58)
for(let s of [-1,1]){
 let p=s<0?[[90,345,10],[90,326,9],[104,316,8],[109,288,7],[93,278,8],[94,264,10]]:[[824,345,9],[822,326,9],[835,289,9],[827,271,10],[824,251,9]]
 let curve=new T.CatmullRomCurve3(p.map(t=>new T.Vector3(...t)))
 for(let i=0;i<2;i++){
  let points=[]
  for(let k=0;k<=140;k++){
   let center=curve.getPointAt(k/140),t=curve.getTangentAt(k/140),angle=k*.62+i*Math.PI
   points.push(new T.Vector3(center.x-t.y*Math.cos(angle)*.87,-center.y-t.x*Math.cos(angle)*.87,center.z+Math.sin(angle)*.87))
  }
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),252,.81,7),0,0,0,i?0x832037:rubber)
 }
 clip(p.at(-1)[0],p.at(-1)[1],9,11,3)
}
part(cable,'화면 케이블','plug','Fig. 33, 53 · 우측 힌지에서 기판으로 내려오는 디스플레이 리본과 접점입니다.',64,-8,106)
sweep([[783,11,9],[784,31,10],[796,57,14],[795,78,15],[805,101,13]],17,.98,.44,black)
clip(804,101,12,41,33,.24)
part(cable,'터치패드 리본','waypoints','Fig. 53 · 팩을 제거하면 보이는 검은색 리본의 꺾임과 접속부를 재현했습니다.',0,70,-14)
let flat=[[398,268,2.44],[398,362,2.4],[406,369,2.31],[517,370,2.37],[526,378,2.31],[526,430,2.39],[515,438,2.56]]
poly([[391,268],[405,268],[405,362],[520,362],[533,375],[533,435],[522,446],[510,446],[510,433],[519,427],[519,377],[401,377],[391,365]],3.29,.33,black,.05)
for(let i=0;i<7;i++)box(460,365+i*1.42,3.71,110,.32,.12,steel)
for(let x of [420,498])box(x,370,3.77,33,12,.25,silver)
box(516,440,3.94,20,8,.45,gold)
part(cable,'키보드 리본','waypoints','Fig. 53 · 키보드 접속부의 흰색 필름과 접점입니다. 숨겨진 경로는 추정입니다.',22,52,-22)
sweep([[532,272,8.43],[530,282,4.21],[525,301,2.48],[527,338,2.39]],38,.62,.25,0xe6e2d3)
for(let i=0;i<24;i++)box(510+i*1.46,333,2.83,.68,10,.23,gold)
clip(532,271,9.7,42,24)
part(frame,'고정 나사','settings-2','Fig. 33 · 배터리와 기판의 대표 체결점입니다. 홈과 나사산은 추정 형상입니다.',0,0,196)
for(let [x,y] of [[159,524],[320,524],[658,524],[755,524],[137,389],[778,389]])screw(x,y,10.55,4.5,steel)
for(let [x,y] of [[330,36],[621,36],[828,39],[840,229],[389,243],[563,243]])screw(x,y,8.75,4.5,steel)
part(frame,'하판 덮개','panel-bottom','Fig. 33 · 프레임과 필터 격자, 내부 절연재를 입체로 구성했습니다. 격자 수와 외면은 추정입니다.',0,-12,244)
parts.at(-1).hidden=true
let screens=[[462,156,596,108],[106,448,48,71],[819,448,48,71]]
panel(roundPath(462,289,799,559,13),screens.map(([x,y,w,h])=>roundPath(x,y,w,h,4)),21.41,1.59,anodized,.36)
// Rolled perimeter with a lower flange opposite the I/O openings.
{
 function contour(d){
  let poly=roundPath(462,289,811-2*d,571-2*d,14-d)
  for(let i of [27,13]){
   let x=poly[i][0]
   poly.splice(i+1,0,...(i===27?[24,39,46,180,187,202]:[202,187,180,46,39,24]).map(y=>[x,y]))
  }
  return poly
 }
 let P=[],I=[],N=40
 let sections=[[0,12.81],[0,16.6],[.65,18.6],[2.1,20.6],[4,22.25],[6.55,23.3],[7.7,21.4],[5.5,20.7],[3.55,19.1],[2.25,16.6],[2.25,12.81]]
 for(let [j,[d,z]] of sections.entries()){
  for(let [i,[x,y]] of contour(d).entries()){
   
   let cut=Math.min(1,Math.max(0,(y-34)/5),Math.max(0,(199-y)/12))
   P.push(x,-y,z+(d<3?Math.max(0,21.54-z)*cut:0))
   let a=j*N+i,b=j*N+(i+1)%N,c=(a+N)%(N*sections.length),e=(b+N)%(N*sections.length)
   I.push(a,c,b,b,c,e)
  }
 }
 anodized.side=T.DoubleSide
 surface(P,I,anodized)
}
for(let x of [59,865]){
 for(let [a,b] of [[19,34],[199,556]])box(x,(a+b)/2,14.95,3.25,b-a,4.9,anodized,.82)
}

for(let [x,y,w,h] of screens){
 rim3(x,y,w+4,h+4,5,2.25,20.6,.56,blackMetal)
 for(let u=1;u<w;u+=2.46)box(x-w/2+u,y,22.19,.87,h+.7,1.49,steel)
 for(let v=1;v<h;v+=2.46)box(x,y-h/2+v,22.19,w+.7,.88,1.43,steel)
}
for(let x of [106,818]){
 for(let y of [52,531]){box(x,y,24.59,56,12,3,elastomer,1.41);bearing(x,y,9,3.6,16.8,4.15,silver)}
 for(let v=196;v<510;v+=19)box(x===106?68:856,v,19.52,7,9,3.19,graphite,.68)
}
// Fig. 33 bottom-cover dark mylar air baffle (flipped vertically to match closed orientation over fans).
poly([
 [242,208],[285,208],[308,180],[578,180],[618,208],[668,208],
 [650,190],[639,165],[642,135],[656,112],[678,96],[648,96],
 [636,115],[630,138],[618,154],[592,154],[572,148],[340,148],
 [326,118],[322,96],[244,96],[262,115],[270,140],[266,166],[256,188]
],20.08,.55,black,.14)
for(let [x,y] of [[410,136],[558,136],[410,80],[558,80]])box(x,y,20.2,11,11,.7,elastomer,.2)
for(let x of [339,539])rim3(x,252,89,24,3,4,19.7,1.17,graphite)
for(let s of [-1,1])box(462+s*372,230,19.59,9,203,2.16,black,.69)


for(let {g} of parts){
 let sets=new Map()
 let screws=[]; for(let o of g.children){if(o.userData.fastener){screws.push(o);continue}o.updateMatrix();let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry;geo.applyMatrix4(o.matrix);let list=sets.get(o.material)||[];list.push(geo);sets.set(o.material,list)}
 g.clear();for(let o of screws){o.material=o.material.clone();o.castShadow=o.receiveShadow=true;g.add(o);o.updateMatrix();o.userData.fastener.units.push({o,matrix:o.matrix.clone()})}
 for(let [m,geos] of sets){let o=new T.Mesh(mergeGeometries(geos),m.clone());
 if(!m.map)o.material.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 vLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vLocal = position;')
 shader.fragmentShader='varying vec3 vLocal;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 xy=vLocal.xy+vLocal.zz*vec2(.76,.39);
 vec3 hash=fract(vec3(floor(xy*7.),vLocal.z)*vec3(.1031,.1030,.0973)); hash+=dot(hash,hash.yzx+33.33);float grain=fract((hash.x+hash.y)*hash.z)-.5;
 float shade=.91+.09*sin(xy.x*.022+xy.y*.017)+.035*sin(xy.x*.063-xy.y*.046);
 diffuseColor.rgb*=shade+grain*.044;
 `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor+grain*.055,0.1,1.);')
 };
o.receiveShadow=!m.transparent;o.castShadow=!m.transparent;g.add(o)}
}


mount(parts,mb,sub)
for(let sign of [1,-1])for(let [name,plan] of [["메인보드",mb],["I/O 보드",sub]])ink(parts.find(p=>p.name===name).g,plan,items,sign,sign===1?6.063:3.937)
markings(items)
for(let p of parts){p.g.scale.setScalar(.66);p.initial=!!p.hidden}
