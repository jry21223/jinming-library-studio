/* PS1 | plates-plan.js */
const spans={"1":{"digest":"8d2e01552d3e","paths":{"access":[[576,689]],"vector":[[856,969]]}},"2":{"digest":"55bc2de3a0cb","paths":{"access":[[231,262],[290,321],[342,377],[404,439]],"vector":[[768,900]]}},"3":{"digest":"229ed83f9005","paths":{}},"4":{"digest":"886f3a083146","paths":{"roof":[[42,50]],"vector":[[51,59]],"base":[[5,65]]}},"5":{"digest":"7c7bff842139","paths":{"base":[[6,66]]}},"6":{"digest":"843cf1486dd7","paths":{"base":[[6,66]]}},"7":{"digest":"3791cfcfb34e","paths":{"base":[[6,66]]}},"8":{"digest":"83809afbaa08","paths":{"base":[[6,62]]}}}
// The plan's source indices refer to the main DXF before door lines are separated.
const tab=document.createElement('button'),pins=document.createElement('div')
tab.dataset.plan='halls';tab.textContent='四厅';tab.disabled=true;tab.title='查看本层四处楼梯和电梯井'
ID('planMode').append(tab)
pins.id='psPins';pins.hidden=true;pins.innerHTML=buttons('spot',names)
canvas.after(pins)
pins.onclick=e=>{const b=e.target.closest('[data-spot]');if(b)open(level,b.dataset.spot)}
function layers(f,digest,raw,isDoor){
 const spec=spans[f],copy={...raw}
 let ready=spec?.digest===digest&&(status.public||status.floors[f-1].ps1===true)
 if(ready)for(const [key,intervals] of Object.entries(spec.paths)){
  if(key==='vector'||key==='base')continue
  const lines=raw[key]||[]
  if(intervals.some(([lo,hi])=>lo<0||hi>lines.length||lo>=hi)){ready=false;break}
  copy[key]=lines.filter((_,i)=>!intervals.some(([lo,hi])=>i>=lo&&i<hi))
 }
 tab.disabled=!ready
 tab.title=ready?'查看本层四处楼梯和电梯井':'此版图纸的四厅图层尚未核对'
 if(!ready){
  if(mode==='halls'){mode='cad';active('#planMode button','plan',mode);hallInfo();toast(tab.title+'，已切回 CAD')}
  return null
 }
 const access=copy.access||[]
 copy.access=access.filter(l=>!isDoor(l));copy.liftDoor=access.filter(isDoor)
 return copy
}
const heading=$('#plans .heading p'),caption=heading.textContent
function prepare(ready){
 const text=ready?'北向上 · 楼梯与井框 · 单位 mm':caption
 if(heading.textContent!==text)heading.textContent=text
 pins.hidden=!ready
 const tip=ID('psNote')
 if(tip)tip.hidden=!ready
 if(!ready&&!plan)tab.disabled=true
}
function legend(){
 const item=document.createElement('div');item.id='psNote';item.hidden=true
 item.innerHTML='<strong>四厅分层图</strong>　点图中方位查看平面与立体。<div><span>从下层来</span><span>往上层去</span><span>电梯井</span></div>'
 $('#floorPanel .legend').after(item)
}
function paint(ctx,s,f){
 const tr=ctx.getTransform(),w=canvas.clientWidth,h=canvas.clientHeight,dpr=canvas.width/w
 const screen=(x,y)=>[(tr.a*x+tr.e)/dpr,(tr.d*y+tr.f)/dpr]
 ctx.save();ctx.lineJoin='round';ctx.lineCap='round'
 function rect([x,y,r,t],color,wash,width){
  ctx.fillStyle=wash;ctx.fillRect(x,y,r-x,t-y)
  ctx.strokeStyle=color;ctx.lineWidth=width/s;ctx.strokeRect(x,y,r-x,t-y)
 }
 function line([x,y,t],color){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,t);ctx.lineWidth=2.5/s;ctx.strokeStyle=color;ctx.stroke()
 }
 for(const b of pins.children){
  const hall=b.dataset.spot,r=cut(ps,f,hall,'plan'),[l,y,u,t]=r.frame
  for(const p of [...r.landings,...r.steps]){
   const up=p.from===f
   rect(p.box,up?'#a8dcff':'#ffd198',up?'#4a85bd':'#ab5535',Math.min(1.1,Math.max(.42,90*s)))
  }
  for(const box of r.wells)rect(box,'#8bffdd','#235d57',1.25)
  for(const q of r.lifts)line(q,'#fbfff3')
  line(r.door,'#ff9587')
  for(const q of r.guards)rect(q,'#e0e7ef','#8fa2ae',.95)
  if(r.conflict)rect(r.conflict,'#ff8e84','transparent',1.5)
  const [cx,cy]=screen((l+u)/2,hall[0]==='N'?t:y),dy=hall[0]==='N'?-16:16
  b.hidden=cx<27||cx>w-51||cy+dy<72||cy+dy>h-61
  b.style.left=cx+'px';b.style.top=cy+dy+'px'
  b.setAttribute('aria-label',f+'F '+names[hall]+'厅平面与立体对照')
 }
 ctx.restore()
}
function link(key){
 const m=/^core-([1-8])-([ns][ab])-(in|plan|up)$/.exec(key)
 if(!m||m[1]==='1'&&m[3]==='in'||m[1]==='8'&&m[3]==='up')return false
 open(+m[1],m[2].toUpperCase(),m[3]);return true
}
return {paint,layers,prepare,legend,link}
})()
