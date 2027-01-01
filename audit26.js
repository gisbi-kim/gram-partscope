// Reference positions read manually on the original 1266 x 950 and 1259 x 944 images.
// All differences are in the Fig. 33 reference plane, not engineering tolerances.
export function audit(parts,items){
 const find=n=>parts.find(p=>p.name===n).g
 const rows=[]
 function row(label,ref,model,photo){
  let err=Math.hypot(...model.map((v,i)=>v-ref[i]))
  rows.push({label,ref,model,photo,err})
 }
 for(let [n,u,v] of [['좌측',467,214],['우측',485,719]]){
  let [x,y]=find(n+' 냉각팬').userData.pivot
  row(n+' 팬 중심',[v,632-u],[462+x,289-y],33)
 }
 // Section through the top projection, evaluated at mesh edges.
 function section(name,x){
  let min=Infinity,max=-Infinity
  for(let o of find(name).children){
   if(o.userData.fastener)continue
   let pos=o.geometry.attributes.position
   for(let i=0;i<pos.count;i+=3)for(let j=0;j<3;j++){
    let a=i+j,b=i+(j+1)%3,u=pos.getX(a)+462,v=pos.getX(b)+462
    if(u===v||x<Math.min(u,v)||x>Math.max(u,v))continue
    let y=289-(pos.getY(a)+(pos.getY(b)-pos.getY(a))*(x-u)/(v-u))
    min=Math.min(min,y);max=Math.max(max,y)
   }
  }
  return (min+max)/2
 }
 for(let [label,x,u] of [['왼쪽',210,575],['중앙',500,510],['오른쪽',715,577]])
  row('히트파이프 '+label+' Y',[632-u],[section('히트파이프',x)],33)
 row('I/O 리본 중앙 Y',[632-358],[section('I/O 플렉스 케이블',228)],33)
 function project(u,v){
  let w=1-.00000566395440*u-.00000112540162*v
  return [(.719777797*u-.000976848606*v+14.3103388)/w,(-.00131152019*u+.724932485*v-57.0945939)/w]
 }
 for(let [n,points] of [['좌측',[[142,629],[105,820]]],['우측',[[1092,625],[1133,813]]]]){
  let mounts=items.filter(i=>i.group.name===n+' 스피커'&&i.name==='십자 나사').sort((a,b)=>a.y-b.y)
  mounts.forEach(({x,y},j)=>row(n+' 스피커 '+(j?'하단':'상단'),project(...points[j]),[x,y],53))
 }
 const format=p=>p.map(x=>x.toFixed(1)).join(', ')
 document.querySelector('#measure').innerHTML=rows.map(({label,ref,model,err,photo})=>'<tr><td><a target="_blank" href="'+(photo===33?'fig33.jpeg':'https://fccid.io/2BO3L-16Z90U/Internal-Photos/Internal-Photos-8840833')+'">'+label+' ↗</a></td><td>'+format(ref)+'</td><td>'+format(model)+'</td><td>'+err.toFixed(1)+'</td></tr>').join('')
 let layers=[]
 for(let p of parts)for(let o of p.g.children)if(o.material.map&&!o.material.map.isCanvasTexture)layers.push(p.name)
 document.querySelector('#materialCheck').textContent=parts.length+'개 그룹 · 외부 이미지 맵 '+layers.length+'개'
}
