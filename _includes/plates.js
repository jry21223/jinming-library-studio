/* PS1 | plates.js */
const names={NA:'西北',NB:'东北',SA:'西南',SB:'东南'},range=[1,2,3,4,5,6,7,8]
const panel=document.createElement('dialog')
panel.id='plates';panel.setAttribute('aria-labelledby','plateTitle')
const buttons=(key,items)=>Object.entries(items).map(([id,name])=>`<button data-${key}="${id}">${name}</button>`).join('')
panel.innerHTML=`<div class="psTop"><h2 id="plateTitle">四厅楼梯与电梯井</h2><span>平面与立体对照</span><button id="psClose" aria-label="关闭四厅对照">关闭 ${icon('cross')}</button></div>
<div class="psBody"><div class="psBar"><div id="psFloors" role="group" aria-label="选择楼层">${buttons('storey',Object.fromEntries(range.map(f=>[f,f+'F'])))}</div><div id="psHalls" role="group" aria-label="选择厅位">${buttons('hall',names)}</div></div>
<div class="psBar"><div id="psModes" role="group" aria-label="选择梯段">${buttons('flight',{in:'来梯整段',plan:'本层平面',up:'上行整段'})}</div><strong id="psCount" aria-live="polite"></strong></div>
<div class="psDraw"><div><div class="psLegend"><b>平面</b><i>从下层来</i><i>往上层去</i><i>井框</i></div><canvas id="psFlat" aria-label="北向上，箭头指向上行，点击踏面对应立体图" aria-describedby="psDoorText"></canvas>
<div class="psDoor"><label for="psAngle">试开梯门</label><input type="range" min="0" max="90" step="0.1" value="90" id="psAngle" aria-describedby="psDoorText"><output for="psAngle" id="psAngleValue">90°</output><button id="psDetail" aria-pressed="false" aria-controls="psFlat">放大门口</button></div>
<p id="psDoorText" role="status"></p></div>
<div><div class="psLegend"><b>立体</b><span>拖动旋转</span><button id="psStack">八层分解</button><button id="psHome">复位</button></div><canvas id="psSpace" tabindex="0" aria-label="拖动或用方向键旋转，Home 复位，点击踏面查看标高"></canvas></div></div>
<div class="psMeter"><label for="psStep">逐级查看</label><input type="range" id="psStep" min="1" step="1"><output id="psRead" for="psStep"></output></div>
<p id="psHint"></p><details><summary>怎样读门弧和上下两跑楼梯？</summary><p>拖动滑杆试开两扇门。虚线弧是门扇外端的轨迹，红线标出门扇穿过踏面的部分，淡红色表示已经扫过的踏面，橙线表示共边。试绘门弧根据门口位置推定。这里没有计入门厚、门框、把手和扶手，不能用来判断现场能开多大。</p><p>本层平面各取一跑。一跑从下层的半层平台抵达，另一跑从本层向上。首末层只取一跑。切到整段后，图中两跑连接同一座平台。平面箭头沿上行方向，平台标注相对本层的高度，单位为米。立体图红色短线为梯间门口，绿色短线为井门。</p><p>两图共用 A5 模型的踏面和平台，井框取自分层 CAD。八层分解按起步层排列，额外拉开间距，保留分层井框。八楼虚线示意临时护栏。首页整馆和旧楼梯对照沿用 V4，旧稿的翼梯方向、位置和层数划分仍有差异。图示用于核查，实际开门方向、净宽与屋面连接待核。</p></details></div>`
document.body.append(panel)
const flat=ID('psFlat'),space=ID('psSpace'),meter=ID('psStep'),stackButton=ID('psStack')
const angleInput=ID('psAngle'),detailButton=ID('psDetail')
let doorZoom=false
function zoomDoor(on){
 doorZoom=on;detailButton.setAttribute('aria-pressed',String(on))
 detailButton.textContent=on?'看全图':'放大门口'
 if(on)meter.value=index=row.steps.indexOf(nextToDoor(row))+1
 draw()
}
angleInput.oninput=()=>{
 const value=angleInput.value+'°'
 ID('psAngleValue').textContent=value;angleInput.setAttribute('aria-valuetext',value);draw(true)
}
let row,index=1,angle=1.1,pitch=.4,stack=false,painting=0,origin='',drag=null
const hits=new Map()
let refreshSpace=false
function draw(planOnly=false){
 if(!panel.open)return
 if(planOnly!==true)refreshSpace=true
 if(painting)return
 painting=requestAnimationFrame(()=>{
  painting=0;if(!panel.open)return
  const pick=row.steps[index-1],id=identity(pick)
  hits.set(flat,drawPlate(flat,row,'plan',angle,pitch,id))
  if(!refreshSpace)return
  refreshSpace=false;hits.set(space,drawPlate(space,row,stack?'stack':'space',angle,pitch,id))
  const dz=(pick.box[5]-row.z)/1000
  ID('psRead').textContent=index+' / '+row.steps.length+'　距本层 '+(dz>=0?'+':'−')+Math.abs(dz).toFixed(3)+' m'
  panel.dataset.current=[row.f,row.h,row.mode,index,stack?1:0].join('-')
 })
}
function orient(){angle=row.h[0]==='N'?1.1:Math.PI-1.1;pitch=stack?.28:.4;draw()}
function state(f,h,mode,keep=false){
 const next=cut(ps,f,h,mode)||cut(ps,f,h,'plan')
 const turn=!row||row.h[0]!==h[0];row=next;mode=row.mode
 if(turn)orient()
 const name=names[h],n=row.steps.length,west=h[1]==='A'
 const segment=mode==='plan'?f+'F':(mode==='up'?f:f-1)+'F → '+(mode==='up'?f+1:f)+'F'
 active('#psFloors button','storey',f);active('#psHalls button','hall',h);active('#psModes button','flight',mode)
 $('#psModes [data-flight="in"]').disabled=f===1;$('#psModes [data-flight="up"]').disabled=f===8
 ID('psCount').textContent=name+'厅 · '+segment+' · '+n+' 块踏面'
 const help=stack?'点层号换层，点楼梯选段。用滑杆或平面图逐级查看。':'点任一踏面，在两图中同步查看。'
 space.setAttribute('aria-label','拖动或用方向键旋转，Home 复位。'+help)
 ID('psHint').textContent=(west?'西侧两厅，每厅双井，贯通一至八楼。':'东侧两厅，每厅一井，实际停层待核。')+(row.gap?'梯边还有空隙待核。':'')+(f===8?'仅示七楼来梯，未接屋面。':'')+'门扇仅作平面试算，实际开向待核。'+help
 stackButton.textContent=stack?'看本段':'八层分解';stackButton.setAttribute('aria-pressed',String(stack))
 panel.classList.toggle('stacked',stack)
 meter.max=n;index=keep?Math.min(index,n):1;meter.value=index
 if(doorZoom&&!keep)zoomDoor(true)
 const hash='#core-'+f+'-'+h.toLowerCase()+'-'+mode
 if(location.hash!==hash)history.replaceState(null,'',hash)
 draw()
}
function open(f,h,mode='plan'){
 if(!panel.open){
  origin=location.hash.startsWith('#core-')?'':location.hash
  stack=false;row=null;zoomDoor(false);angleInput.value=90;angleInput.oninput();panel.showModal();panel.scrollTop=0
 }
 state(f,h,mode)
}
function route(){
 if(!link(location.hash.slice(1))&&panel.open)panel.close()
}
function launch(target,where){
 const b=document.createElement('button');b.className='psLaunch';b.innerHTML='四厅对照 '+icon('open');b.setAttribute('aria-haspopup','dialog')
 b.onclick=()=>{
  const f=where&&building.floor>=1&&building.floor<=8?building.floor:level
  const site=where?(inStudy()?building.study:''):planSite?.site
  const h=site==='N'||site==='S'?site+((where?studyEast:planSite.east)?'B':'A'):liftTarget==='SA'?'SA':site==='L'||liftTarget?'NA':'NB'
  open(f,h)
 }
 target.append(b)
}
const name=$('.modelhead .eyebrow'),holder=document.createElement('div');holder.className='psHead';name.before(holder);holder.append(name)
launch(holder,true);launch($('.planShortcuts'),false);launch($('.studyActions'),true)
panel.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!panel.open)return
 if(b.id==='psClose'){panel.close();return}
 if(b===detailButton){
  zoomDoor(!doorZoom)
  const dy=flat.getBoundingClientRect().top-panel.querySelector('.psTop').getBoundingClientRect().bottom
  if(doorZoom&&dy<0)panel.scrollTop+=Math.floor(dy)
  return
 }
 if(b.id==='psHome'){orient();return}
 if(b.id==='psStack'){stack=!stack;orient();if(stack&&innerWidth<=600)requestAnimationFrame(()=>stackButton.scrollIntoView({block:'start',behavior:'instant'}))}
 const {storey,hall,flight}=b.dataset
 state(+(storey||row.f),hall||row.h,flight||row.mode,b===stackButton)
})
panel.addEventListener('close',()=>{
 if(panel.open)return
 if(location.hash.startsWith('#core-'))history.replaceState(null,'',location.pathname+location.search+origin)
 drag=null;hits.clear();panel.querySelector('details').open=false
})
meter.onpointerdown=()=>{if(doorZoom)zoomDoor(false)}
meter.oninput=()=>{if(doorZoom)zoomDoor(false);index=+meter.value;draw()}
function aim(c,e){
 const r=c.getBoundingClientRect(),ctx=c.getContext('2d'),x=e.clientX-r.left,y=e.clientY-r.top
 ctx.save();ctx.resetTransform();const hit=hits.get(c)?.find(([p])=>ctx.isPointInPath(p,x,y));ctx.restore()
 if(!hit||!hit[1])return
 if(c===space&&doorZoom)zoomDoor(false)
 if(stack&&c===space){
  const part=hit[1]
  if(typeof part==='number'){if(part!==row.f)state(part,row.h,row.mode);return}
  // At this scale a projected tread can be narrower than a single pixel.
  const run=t=>runId(t)===runId(part)
  if(run(row.steps[index-1]))return
  const arrival=row.mode==='in'||row.mode==='plan'&&part.layer==='UP-2'
  const f=part.from+Number(arrival)
  const n=cut(ps,f,row.h,row.mode).steps.findIndex(run)
  if(n<0)return
  index=n+1;state(f,row.h,row.mode,true)
 }
 else{index=hit[1];meter.value=index;draw()}
}
flat.onclick=e=>aim(flat,e)
const limit=x=>Math.min(stack?.82:1.45,Math.max(.18,x))
space.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 space.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle,pitch}
}
space.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!drag.moved&&Math.hypot(dx,dy)<4)return
 drag.moved=true;angle=drag.angle-dx*.011;pitch=limit(drag.pitch-dy*.007);draw()
}
space.onpointerup=e=>{if(drag?.id===e.pointerId){if(!drag.moved)aim(space,e);drag=null}}
space.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
space.onkeydown=e=>{
 if(e.key==='Home')orient()
 else if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key)){
  angle+=(e.key==='ArrowLeft'?1:e.key==='ArrowRight'?-1:0)*.12
  pitch=limit(pitch+(e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:0)*.08);draw()
 }else return
 e.preventDefault()
}
const sizeObserver=new ResizeObserver(draw);sizeObserver.observe(space);sizeObserver.observe(flat)
window.addEventListener('hashchange',route);route()
