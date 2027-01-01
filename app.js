import {audit} from './audit26.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {items} from './electronics.js'
import {parts} from './model26.js'
const $=s=>document.querySelector(s),stage=$('#stage'),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,1,4000),r=new T.WebGLRenderer({antialias:true,alpha:true})
stage.append(r.domElement)
r.setPixelRatio(Math.min(devicePixelRatio,2));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
const controls=new OrbitControls(cam,r.domElement);controls.minZoom=.25;controls.maxZoom=140;controls.zoomToCursor=true
scene.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment()).texture;scene.environmentIntensity=.35
scene.add(new T.HemisphereLight(0xf4f7ff,0x949fae,.47))
let sun=new T.DirectionalLight(0xfff7ed,1.72);sun.position.set(-480,390,480);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-510,right:510,top:510,bottom:-510,near:10,far:1600});sun.shadow.normalBias=.2;sun.shadow.bias=-.00008;scene.add(sun)
let rim=new T.DirectionalLight(0xbad7ff,.88);rim.position.set(300,-60,120);scene.add(rim)
parts.forEach(p=>scene.add(p.g))
let plane=new T.Mesh(new T.PlaneGeometry(1200,1000),new T.ShadowMaterial({opacity:.21}));plane.receiveShadow=true;scene.add(plane)
let sel=null,solo=null,amount=0,dirty=true,range=$('#slider input'),side=$('aside'),article=$('article')
function render(){dirty=true}
controls.addEventListener('change',render)
function size(){
 let w=stage.clientWidth,h=stage.clientHeight;r.setSize(w,h);let scale=Math.min((w-(w>700?134:34))/595,(h-199)/400);scale=Math.max(.15,scale)
 cam.left=-(cam.right=w/scale/2);cam.bottom=-(cam.top=h/scale/2);cam.updateProjectionMatrix();render()
}
function orient(v){cam.position.copy(controls.target).add(v.normalize().multiplyScalar(1400));controls.update();render()}
function fit(){if(macro){if(isolated)component(chosen,true);else inspect(activeIndex);return}
 let bounds=new T.Box3();for(let p of parts)if(p.g.visible)bounds.expandByObject(p.g,true)
 let pos=bounds.getCenter(new T.Vector3()),v=cam.position.clone().sub(controls.target)
 controls.target.copy(pos);cam.position.copy(pos).add(v);cam.zoom=1/(1+.62*amount)
 if(solo){let s=bounds.getSize(new T.Vector3());cam.zoom=Math.min(12,425/s.x,290/s.y)}
 cam.updateProjectionMatrix();controls.update();render()
}
function home(){orient(new T.Vector3( .17,-.56,1));fit()}
function axis(){
 let html=''
 ;['X','Y','Z'].forEach((t,i)=>{let v=new T.Vector3().setComponent(i,1).applyQuaternion(cam.quaternion.clone().invert()),x=43+v.x*30,y=43-v.y*30,c=['#f37c86','#79db9d','#76acf7'][i];html+='<path d="M43 43L'+x+' '+y+'" stroke="'+c+'" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="8" fill="'+c+'"/><text x="'+x+'" y="'+(y+3.5)+'" text-anchor="middle" font-size="10" font-weight="bold">'+t+'</text>'})
 $('#axis svg').innerHTML=html+'<circle cx="43" cy="43" r="4" fill="#cad4e2"/>'
}
let spinning=false,last=0
let fans=parts.filter(p=>p.icon==='fan')
fans.forEach((p,i)=>{let [x,y]=p.g.userData.pivot;for(let o of p.g.children){o.geometry.translate(-x,-y,0);o.position.set(x,y,0)}})
$('#spin').onclick=()=>{spinning=!spinning;$('#spin').classList.toggle('on',spinning)}
function loop(time=0){requestAnimationFrame(loop);
 if(spinning&&!article.classList.contains('pic')){fans.forEach((p,i)=>p.g.children.forEach(o=>o.rotation.z+=(i?1:-1)*Math.min(50,time-last)*.00068));dirty=true}
 last=time;if(!dirty)return;dirty=false;r.render(scene,cam);axis();$('#zoom').textContent=Math.round(cam.zoom*100)+'%'}
function icon(name){return '<i data-lucide="'+name+'"></i>'}
let rows=[],groups=[]
for(let cat of ['냉각 시스템','회로 및 저장장치','전원 및 오디오','배선 및 연결부','프레임 및 체결부']){
 let d=document.createElement('details'),list=parts.filter(p=>p.cat==cat);d.open=true;d.innerHTML='<summary>'+icon('chevron-down')+cat+'<code>'+list.length+'</code></summary>';$('#tree').append(d);groups.push(d)
 for(let p of list){
 let row=document.createElement('div');row.className='row';p.row=row;row.innerHTML=icon(p.icon)+p.name+'<button title="표시 전환"></button>';d.append(row);row.onclick=()=>{if(macro||kit>=0)$('#reset').click();photo(false);let was=solo&&solo!==p;if(was)solo=null;p.hidden=false;select(p);if(was)fit();if(innerWidth<=850)side.classList.add("hide")}
 row.querySelector('button').onclick=e=>{e.stopPropagation();if(macro)$('#reset').click();photo(false);let was=solo;solo=null;p.hidden=!p.hidden;select(p.hidden&&sel===p?null:sel);if(was)fit()}
 }}
$('#count').textContent=parts.length
function select(p){
 sel=p;plane.visible=kit<0&&!solo&&amount<.15
 for(let q of parts){
 q.g.visible=solo?q===solo:!q.hidden
 q.row.classList.toggle('on',q===sel);q.row.classList.toggle('off',!q.g.visible)
 q.row.querySelector('button').innerHTML=icon(q.g.visible?'eye':'eye-off')
 q.g.children.forEach(o=>o.material.emissive.setHex(q===p&&!solo?0x00453f:0))
 }
 $('#detail').innerHTML=p?'<button class="close">'+icon('x')+'</button><b>'+p.name+'</b><p>'+p.desc+'</p><div><button id="isolate">'+(solo?'전체로 복귀':'단독 보기')+'</button><button id="hide">숨기기</button></div>':''
 if(p){
 $('#isolate').onclick=()=>{solo=solo?null:p;select(p);if(solo&&(solo===parts.at(-1)||["온보드 메모리","배터리 후면 덮개"].includes(solo.name))){orient(new T.Vector3(0,-.18,-1));fit()}else if(solo)home();else fit()}
 $('#hide').onclick=()=>{let was=solo;solo=null;p.hidden=true;select(null);if(was)fit()}
 $('.close').onclick=clear
 }
 lucide.createIcons();render()
}
function clear(){let was=solo;solo=null;select(null);if(was){if(kit>=0)spacing(+range.value/100,true);else fit()}}
function restore(){leaveKit();quitMacro();parts.forEach(p=>p.hidden=p.initial);clear();fit()}
function photo(on){if(on&&!$('#photo img').getAttribute('src'))$('#photo img').src=$('#photo img').dataset.src;article.classList.toggle('pic',on);$('#original').classList.toggle('on',on);$('#assembled').classList.toggle('on',!on&&!amount);$('#exploded').classList.toggle('on',!on&&!!amount)}
let anim
function explode(v,change=true){
 amount=v;range.value=Math.round(v*100);$('#slider output').textContent=range.value+'%';range.style.background='linear-gradient(to right,#50dfd1 '+range.value+'%,#414b58 '+range.value+'%)'
 for(let p of parts)p.g.position.copy(p.d).multiplyScalar(v)
 plane.position.z=-19-v*115;plane.visible=!solo&&v<.15;photo(false)
 if(change)orient(new T.Vector3(.17+.17*v,-.56-.46*v,1-.18*v))
 fit()
}
function animate(v){quitMacro();
 cancelAnimationFrame(anim);restore();let t=performance.now(),from=amount
 function step(now){let k=Math.min(1,(now-t)/650);explode(from+(v-from)*k*k*(3-2*k));if(k<1)anim=requestAnimationFrame(step)}
 anim=requestAnimationFrame(step)
}
range.oninput=()=>{cancelAnimationFrame(anim);if(kit>=0){spacing(+range.value/100);return}explode(+range.value/100)}
$('#assembled').onclick=()=>animate(0);$('#exploded').onclick=()=>animate(1);$('#original').onclick=()=>{quitMacro();if(article.classList.contains('pic')){photo(false);home();return}
 $('#reset').click();$('#mix').value=55;$('#mix').oninput({target:$('#mix')});$('#topview').click();photo(true);align()}
 function align(){
 let el=$('#photo'),s=stage.clientWidth/(cam.right-cam.left)*cam.zoom*.66
 el.style.width=812*s+'px';el.style.height=572*s+'px'
 }
 $('#mix').oninput=e=>{$('#photo').style.opacity=e.target.value/100;$('#pct').textContent=e.target.value+'%'}
 new ResizeObserver(()=>{if(article.classList.contains('pic'))align()}).observe(stage)
 
$('#audit').onclick=()=>$('#report').showModal();$('#dismiss').onclick=()=>$('#report').close()
 $('#info').onclick=()=>$('dialog').showModal();$('#close').onclick=()=>$('dialog').close()
$('#all').onclick=()=>macro||kit>=0?$('#reset').click():restore;$('#menu').onclick=()=>side.classList.toggle('hide')
$('#reset').onclick=()=>{tip.innerText='';if(document.querySelector('dialog[open]'))document.querySelector('dialog[open]').close();if(spinning)$("#spin").click();cancelAnimationFrame(anim);$("#query").value='';$('#query').oninput();restore();explode(0)}
$('#back').onclick=()=>{cam.up.set(0,1,0);if(macro){cam.up.set(0,1,0);orient(new T.Vector3(0,0,-1));return}orient(new T.Vector3(0,0,-1));fit()};$('#fit').onclick=()=>kit>=0&&!solo?spacing(+range.value/100,true):fit();$('#topview').onclick=()=>{cam.up.set(0,1,0);if(macro){cam.up.set(0,1,0);orient(new T.Vector3(0,0,1));return}orient(new T.Vector3(0,0,1));fit()};$('#iso').onclick=()=>{if(macro){orient(new T.Vector3(.75,-1,1));return}orient(new T.Vector3(.75,-1,1));fit()}
for(let id of ['plus','minus'])$('#'+id).onclick=()=>{cam.zoom=T.MathUtils.clamp(cam.zoom*(id=='plus'?1.3:1/1.3),.25,140);cam.updateProjectionMatrix();render()}
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('#query').oninput=()=>{let q=$('#query').value.trim().toLowerCase();parts.forEach(p=>p.row.classList.toggle('hide',!(p.name+p.cat+p.desc).toLowerCase().includes(q)));groups.forEach(d=>{d.open=true;d.hidden=!d.querySelector('.row:not(.hide)')})}
let down,ray=new T.Raycaster(),tip=$('#tip')
const inspection=document.createElement('div')
inspection.id='inspection'
article.append(inspection)
let showInk=true
const inkButton=document.createElement('button')
inkButton.id='inkButton';inkButton.textContent='인쇄 숨기기';inkButton.title='기판 배선과 표면 인쇄 표시 전환'
article.append(inkButton)
inkButton.onclick=()=>{
 showInk=!showInk;inkButton.textContent=showInk?'인쇄 숨기기':'인쇄 표시'
 for(let p of parts)for(let o of p.g.children)if(o.material.map?.isCanvasTexture)o.visible=showInk
 if(isolated)for(let o of isolated.children)if(o.material.map?.isCanvasTexture)o.visible=showInk
 render()
}
const registry=items.filter(i=>i.name==='표면실장 소자').length
const focusParts=['메인보드','온보드 메모리','프로세서','무선 모듈','I/O 보드','입출력 포트','M.2 확장 슬롯','고정 나사','M.2 SSD']
const closeups=[
 ['전원부',462,69,9,[-.28,-1,.63],6.6],
 ['메모리',510,191,2,[.3,-1,-.52],4.3],
 ['USB-A',82,130,11,[-1,-.33,.175],7.3],
 ['USB-C',842,117,10,[1,-.27,.21],6.1],
 ['M.2',639,254,9,[1,-.34,.29],10.4],
 ['체결부',621,36,9,[.5,1,.45],14],
 ['CPU',513,123,10,[.28,-1,.51],6.6], ['기판 전체',466,155,5,[.03,-.42,1],1.03]]
const backLight=new T.DirectionalLight(0xe8f1ff,1.58);backLight.position.set(90,150,-400);scene.add(backLight)
const keyLight=new T.DirectionalLight(0xffead6,.66);keyLight.position.set(-200,-450,95);scene.add(keyLight)
let macro=false,chosen=null,isolated=null,highlight=null,activeIndex=0
inspection.innerHTML=closeups.map(([k])=>'<button>'+k+'</button>').join('')
const cameraAt=(v,point,zoom)=>{
 cam.up.set(0,1,0)
 if(v[0]||v[1])cam.up.set(0,0,Math.sign(v[2])||1)
 controls.target.copy(point);orient(new T.Vector3(...v));cam.zoom=zoom;cam.updateProjectionMatrix();controls.update();render()
}
function release(){
 if(isolated){scene.remove(isolated);isolated=null}
 if(highlight){scene.remove(highlight);highlight.material.dispose();highlight=null}
 chosen=null
}
function quitMacro(){if(!showInk)inkButton.click();
 release();cam.up.set(0,1,0);macro=false;article.classList.remove('macro');$('#macro').classList.remove('on')
}
function inspect(n){leaveKit();
 cancelAnimationFrame(anim);release();macro=true;activeIndex=n
 article.classList.add('macro');photo(false);$('#macro').classList.add('on');$('#assembled').classList.remove('on');$('#exploded').classList.remove('on')
 solo=null;amount=0;range.value=0
 for(let p of parts){
  p.g.position.set(0,0,0);p.hidden=!focusParts.includes(p.name)||(p.name==='M.2 SSD'&&n!==7)
  if(n===5)p.hidden=!['메인보드','고정 나사'].includes(p.name);if(n===2)p.hidden=!['I/O 보드','입출력 포트'].includes(p.name)
 }
 select(null);plane.visible=false
 const [label,x,y,z,v,factor]=closeups[n]
 cameraAt(v,new T.Vector3(x-462,289-y,z).multiplyScalar(.66),factor)
 ;[...inspection.children].forEach((o,i)=>o.classList.toggle('on',i===n))
 tip.innerText='';$('#zoom').title=registry+'개 소형 부품 후보'
}
;[...inspection.children].forEach((el,i)=>el.onclick=()=>inspect(i))
$('#macro').onclick=()=>{if(macro)$('#reset').click();else inspect(0)}
function component(item,single=false){
 const fromSolo=!!isolated
 release()
 if(fromSolo){select(null);plane.visible=false;if(!single)item.group.visible=true}
 chosen=item
 const root=new T.Group()
 root.position.copy(item.group.position);root.scale.copy(item.group.scale)
 let glow=new T.MeshBasicMaterial({color:0x35ffee,transparent:true,opacity:.22,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 for(let {o,matrix} of item.units){
   let child=new T.Mesh(o.geometry,single?o.material:glow)
   if(o.material.map?.isCanvasTexture)child.visible=showInk;child.matrixAutoUpdate=false;child.matrix.copy(matrix);child.castShadow=child.receiveShadow=single
   root.add(child)
 }
 if(single){
   glow.dispose()
   isolated=root;parts.forEach(p=>p.g.visible=false);plane.visible=false
 }else{highlight=root;highlight.material=glow}
 scene.add(root)
 let point=new T.Box3().setFromObject(root,true).getCenter(new T.Vector3())
 tip.innerText='';let title=item.name+' · '+String(item.number).padStart(3,'0')
 $('#detail').innerHTML='<button class="close">'+icon('x')+'</button><b>'+title+'</b><p>'+item.group.name+'　/　'+(item.side>0?'앞면':'뒷면')+'<br>'+item.label+'</p><div><button id="take">'+(single?'주변 보기':'단독 보기')+'</button><button id="sideview">측면</button><button id="overhead">위</button></div>'
 let zoom=Math.min(136,(single?335:196)/item.span)
 if(single)cameraAt(item.name==='십자 나사'?[.25,-1,.29]:[.48,-1,.44*item.side],point,zoom)
 $('#take').onclick=()=>{if(single){component(item);cameraAt([.36,-1,.6*item.side],point,Math.min(42,108/item.span))}else component(item,true)}
 $('#sideview').onclick=()=>cameraAt([.08,-1,.09*item.side],point,zoom)
 $('#overhead').onclick=()=>cameraAt([0,0,item.side],point,zoom)
 $('.close').onclick=()=>inspect(activeIndex)
 lucide.createIcons();render()
}
let lastItem=null
function pick(e){
 if(isolated){lastItem=chosen;return parts.find(p=>p.g===chosen.group)}
 let b=stage.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},cam)
 let hit=ray.intersectObjects(parts.filter(p=>p.g.visible).map(p=>p.g),true)[0],obj=hit?.object
 lastItem=obj?.userData.members?.[hit.instanceId]||obj?.userData.fastener
 return obj?parts.find(p=>p.g===obj.parent):null
}

stage.onpointerdown=e=>{down=e;tip.innerText=''}
stage.onpointerup=e=>{if(down&&e.button==0&&Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)<4){let p=pick(e);if(macro&&lastItem){if(!isolated)component(lastItem);return}if(macro){if(chosen)inspect(activeIndex);return}if(p){select(p);p.row.parentElement.open=true;p.row.scrollIntoView({block:'nearest'})}else clear()}down=null}
stage.onpointermove=e=>{if(e.buttons||isolated)return;let p=pick(e);tip.innerText=(macro&&lastItem?lastItem.name+' · '+lastItem.number:p?.name)||'';tip.style.left=Math.min(e.offsetX+15,stage.clientWidth-155)+'px';tip.style.top=e.offsetY+14+'px'}
stage.onpointerleave=()=>tip.innerText=''
stage.ondblclick=e=>{let p=pick(e);if(kit<0&&!macro&&lastItem&&lastItem.name==='십자 나사'){let part=lastItem;inspect(5);component(part,true);return}if(macro){if(lastItem&&!isolated)component(lastItem,true);return}if(p){solo=solo?null:p;select(p);if(solo&&(p===parts.at(-1)||["온보드 메모리","배터리 후면 덮개"].includes(p.name)))orient(new T.Vector3(0,0,-1));fit()}}
window.onkeydown=e=>{if(e.target.tagName=='INPUT')return;if(e.key=='Escape'){if(macro)inspect(activeIndex);else clear()};if(e.key=='f')$('#fit').click()}
const kits=[
 ['좌측 팬',214,165,[.27,-1,.72],2.74,['좌측 팬 모터','좌측 냉각팬','좌측 팬 하우징']],
 ['우측 팬',714,147,[.27,-1,.72],3.04,['우측 팬 모터','우측 냉각팬','우측 팬 하우징']],
 ['냉각부',463,99,[-.14,-1,.71],1.32,['프로세서 냉각판','히트파이프','좌측 방열핀','우측 방열핀']],
 ['배터리',458,394,[.11,-1,.83],1.22,['배터리 후면 덮개','배터리 팩','배터리 하네스']],
 ['좌측 스피커',106,448,[-.68,-1,.98],3.78,['좌측 스피커','좌측 스피커 진동판']],
 ['우측 스피커',819,446,[.62,-1,1],3.78,['우측 스피커','우측 스피커 진동판']],
 ['리본',322,260,[-.18,-1,1.15],1.95,['I/O 플렉스 케이블','배터리 하네스','키보드 리본','터치패드 리본']],
 ['배선',462,199,[.08,-.52,1],1.04,['스피커 배선','화면 케이블','안테나 및 신호선','배터리 하네스']],
 ['베이스',462,289,[.18,-1,1.05],.93,['입출력 포트','본체 프레임','힌지 어셈블리','키보드 백플레이트','터치패드 지지대','터치패드 리본','키보드 리본']],
 ['하판',462,289,[.12,1,-1.16],.93,['하판 덮개']],
 ['전체 사선',462,289,[-.3,1,.61],.91,parts.filter(p=>!p.initial).map(p=>p.name)]
]
let kit=-1
const tray=$('#kits')
tray.innerHTML=kits.map(([k])=>'<button>'+k+'</button>').join('')
function leaveKit(){
 if(kit<0)return
 kit=-1;article.classList.remove('kit');$('#mechanical').classList.remove('on');cam.up.set(0,1,0)
 parts.forEach(p=>{p.hidden=p.initial;p.g.position.set(0,0,0)})
 amount=0;range.value=0;$('#slider output').textContent='0%';range.style.background='#414b58'
}
function spacing(v,rotate=false){
 let [name,x,y,vector,zoom,keys]=kits[kit]
 range.value=Math.round(v*100);$('#slider output').textContent=range.value+'%';range.style.background='linear-gradient(to right,#50dfd1 '+range.value+'%,#414b58 '+range.value+'%)'
 parts.forEach(p=>{
  let j=keys.indexOf(p.name),a=j-(keys.length-1)/2
  if(kit===2&&j>=2)a=-1.1
  if(kit===10)a=0; if(j>=0)p.g.position.set(a*(kit<2?136:kit===4||kit===5?50:8)*v,0,a*(kit===8?26:kit<2?78:52)*v)
 })
 if(!solo){
  if(kit<2)zoom*=Math.min(1,stage.clientWidth/930);
  if(rotate)cameraAt(vector,new T.Vector3(x-462,289-y,10).multiplyScalar(.66),zoom/(1+v*(kit<2?.92:.36)))
  else{cam.zoom=zoom/(1+v*(kit<2?.92:.36));cam.updateProjectionMatrix()}
 }else fit()
 render()
}
function openKit(n){
 cancelAnimationFrame(anim);quitMacro();leaveKit();photo(false);solo=null;kit=n
 article.classList.add('kit');$('#mechanical').classList.add('on')
 article.classList.toggle('lid',n>=9)
 $('#assembled').classList.remove('on');$('#exploded').classList.remove('on')
 ;[...tray.children].forEach((b,i)=>b.classList.toggle('on',i===n))
 for(let p of parts){p.hidden=!kits[n][5].includes(p.name);p.g.position.set(0,0,0)}
 amount=0;select(null);plane.visible=false;tip.textContent=''
 spacing(n<2?.84:0,true);showDepth(n)
}
;[...tray.children].forEach((b,i)=>b.onclick=()=>openKit(i))
$('#mechanical').onclick=()=>kit<0?openKit(0):$('#reset').click()


if(innerWidth<=850)side.classList.add('hide')
new ResizeObserver(size).observe(stage);size();select(null);explode(0);loop()

for(let [name,fig,px,ruler,mm,partName] of [['배터리 팩',34,1116,1005,250,'배터리 팩'],['메인보드',38,1045,1044,230,'메인보드'],['보조 기판',36,1085,915,100,'I/O 보드']]){
 let group=parts.find(p=>p.name===partName).g,extent=new T.Vector3()
 extent.x=group.userData.plan
 let real=px*mm/ruler,model=Math.max(extent.x,extent.y)*357.7/812
 $('#rows').innerHTML+='<tr><td><a href="https://fccid.io/2BO3L-16Z90U/Internal-Photos/Internal-Photos-8840833" target="_blank">'+name+' ↗</a></td><td>'+real.toFixed(1)+'</td><td>'+model.toFixed(1)+'</td><td>'+Math.abs(real-model).toFixed(1)+'</td></tr>'
}

$('#total').textContent=items.length.toLocaleString()+'개 선택 단위 중 소형 소자 후보 '+registry.toLocaleString()+'개, 나사 '+items.filter(i=>i.name==='십자 나사').length+'개'
if(location.hash==='#macro')inspect(0)

audit(parts,items);if(location.hash==='#parts')openKit(0)

const profiles=[
 [214,165,[-.45,.98,.36],4.1],[719,147,[.38,1,.36],4.85],
 [323,69,[.24,-1,.28],4.1],[451,472,[.28,-1,.205],3.6],
 [106,451,[-1,.12,.32],4.56],[820,451,[1,.1,.32],4.56],
 [216,269,[.14,-1,.21],3.65],[455,279,[.25,-1,.28],7.3],
 [61,120,[-1,.09,.13],3.65],[65,127,[-1,.16,.13],3.65],[380,197,[.48,-1,.69],1.73]]
function depth(keys){
 let lo=Infinity,hi=-Infinity
 for(let p of parts)if(keys.includes(p.name))for(let o of p.g.children){
  if(!o.geometry)continue
  o.updateMatrix();o.geometry.computeBoundingBox()
  if(o.isInstancedMesh)o.computeBoundingBox()
  let b=(o.isInstancedMesh?o.boundingBox:o.geometry.boundingBox).clone().applyMatrix4(o.matrix)
  lo=Math.min(lo,b.min.z);hi=Math.max(hi,b.max.z)
 }
 return ((hi-lo)*357.7/812).toFixed(2)
}
function showDepth(n){$('#angles span').textContent='조립 시 모델 높이 '+depth(kits[n][5])+' mm'}
for(let key of ['좌측 팬 하우징','좌측 냉각팬','히트파이프','좌측 방열핀','배터리 팩','좌측 스피커','I/O 플렉스 케이블','하판 덮개']){
 $('#depths').innerHTML+='<tr><td>'+key+'</td><td>모델 '+depth([key])+' mm</td></tr>'
}
function profile(i){
 let n=kit;openKit(n);if(i===2)return
 spacing(0)
 let [x,y,v,z]=profiles[n]
 if(i===1){x=kits[n][1];y=kits[n][2];v=n>=4&&n<=5?[-1,0,0]:[0,-1,0];z=[4,5,1.31,1.29,3.9,3.9,1.86,.99,.98,.98,.98][n]}
 cameraAt(v,new T.Vector3(x-462,289-y,n===9?21:10).multiplyScalar(.66),z)
}
document.querySelectorAll('#angles button').forEach((b,i)=>b.onclick=()=>profile(i))
if(location.hash==='#profile'){openKit(10);profile(0)}
