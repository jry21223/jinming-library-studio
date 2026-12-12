import {renderModel} from './model.js?v=dbbbe39dee'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], ID=s=>document.getElementById(s)
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>',num=x=>x.toLocaleString('en-US')
const floorLabel=f=>f===0?'全':f===9?'RF':f+'F'
const date=t=>new Date(new Date(t).getTime()+8*3600*1000).toISOString().slice(0,16).replace('T',' ')
let status,view,imgIndex=0,busy=false,timer,vectorRev='',vectorRequest
const building={mode:'split',floor:0,gap:9,line:false,overlay:false,byFloor:true}
let level=3,variant='main',mode='mix',risk=false,testing=false,plan=null,pan=[0,0],mag=1,req=0
function toast(t){$('#toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3400)}
function active(sel,key,v){$$(sel).forEach(b=>{let q=b.dataset[key]===String(v);b.classList.toggle('on',q);b.setAttribute('aria-pressed',String(q))})}
function buildingUI(){
 active('#rail button','f',building.floor);active('#modes button','mode',building.mode)
 $('#wire').classList.toggle('on',building.line);$('#wire').setAttribute('aria-pressed',String(building.line))
 $('#spread').hidden=building.mode!=='split'
 const f=building.floor
 if(f===9||!f)building.overlay=false
 $('#overlay').disabled=f===9||!view
 $('#overlay').classList.toggle('on',building.overlay)
 $('#overlay').setAttribute('aria-pressed',String(building.overlay))
 $('#datum').hidden=!building.overlay
 $('#zswitch').textContent=building.byFloor?'按本层对齐':'图纸原标高'
 $('#toPlan').innerHTML=f===9?'查看屋面实拍 '+icon('open'):(f?floorLabel(f)+' 平面图':'查看平面图')+' '+icon('open')
 $('#toPlan').href=f===9?'#evidence':'#plans'
 $('#hint').textContent=f===9?'屋面 · 机房':f?status.floors[f-1].name:'拖动旋转 · 双击复位'
 view?.set({...building,west:f===1&&building.mode==='solo'&&!building.overlay?status.westEntry:null,overlay:building.overlay&&vectorRev===status.id})
 if(view&&building.overlay&&vectorRev!==status.id)fetchVectors()
}
async function fetchVectors(){
 const rev=status.id
 if(vectorRequest===rev)return
 vectorRequest=rev
 try{
  const r=await fetch('vector.json?v='+rev)
  if(!r.ok)throw Error(r.status)
  const book=await r.json()
  if(rev!==status.id)return
  view.projectLines(book,status.floors);vectorRev=rev
 }catch(e){
  if(rev!==status.id)return
  building.overlay=false;toast('CAD 线稿未载入，请重试')
 }finally{if(vectorRequest===rev){vectorRequest=null;buildingUI()}}
}
function choose(f){
 building.floor=f
 if(!f&&building.mode==='solo')building.mode='split'
 if(f&&f<9&&f!==level)loadPlan(f)
 buildingUI()
}
$('#rail').innerHTML=[0,9,8,7,6,5,4,3,2,1].map(f=>'<button data-f="'+f+'" title="'+(f===0?'查看全楼':f===9?'屋顶层':f+' 层')+'">'+floorLabel(f)+'</button>').join('')
$('#rail').onclick=e=>{const b=e.target.closest('button');if(b&&status)choose(+b.dataset.f)}
$('#modes').onclick=e=>{
 const b=e.target.closest('button');if(!b||!status)return
 building.mode=b.dataset.mode
 if(building.mode==='solo'&&!building.floor)building.floor=level
 buildingUI()
}
$('#gap').oninput=e=>{building.gap=Number(e.target.value);view?.set(building)}
$('#wire').onclick=()=>{if(!status)return;building.line=!building.line;buildingUI()}
$('#overlay').onclick=()=>{
 if(!status||!view||building.floor===9)return
 building.overlay=!building.overlay
 if(building.overlay){
  building.mode='solo'
  if(!building.floor)building.floor=level
 }
 buildingUI()
}
$('#zswitch').onclick=()=>{building.byFloor=!building.byFloor;buildingUI()}
$('#overInfo').onclick=()=>{
 const r=status.floors[building.floor-1]
 show('<h2>'+r.f+'F · CAD 试叠</h2><p>绿色为轮廓与墙，橙色为交通与门窗，蓝色为平台和洞口。线稿来自当前 DXF，覆盖在 V4 原稿上。向西平移 35.85 m、向南平移 41.25 m 的配准仍待确认。</p><h3>按本层对齐</h3><p>本层图纸 '+(r.z/1000).toFixed(3)+' m 对齐 V4 本层 '+(r.model/1000).toFixed(3)+' m，保留本层内部高差。</p><h3>图纸原标高</h3><p>直接沿用图注标高，可以看出竖向差异。分层展示另加了相同的显示间距。线稿只用来发现待核位置，未修改原模型。</p>')
}
$('#toPlan').onclick=e=>{unbig();if(building.floor===9){e.preventDefault();photo('roof')}}
function unbig(){$$('.big').forEach(el=>el.classList.remove('big'))}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')unbig()
 if($('#modal').open&&$('#modal').classList.contains('photo')){
  if(e.key==='ArrowLeft')nextPhoto(-1)
  if(e.key==='ArrowRight')nextPhoto(1)
 }
})
$$('[data-view]').forEach(b=>b.onclick=()=>{
 const a=b.dataset.view
 if(a==='expand')$('#model').classList.toggle('big')
 else if(a==='reset')view?.reset()
 else view?.zoom(a==='up'?1.28:.78)
})
async function start(){
 try{
  view=await renderModel($('#model'),status.base.geometry.slice(0,10))
  $('#loading').hidden=true;buildingUI()
  if(queuedWest&&building.mode==='solo'&&building.floor===1&&!building.overlay)view.west()
  queuedWest=false
  if(view.kind!=='V4'){$('#wire').hidden=true;$('#model .eyebrow').textContent='V4 线框'}
 }catch(e){$('#loading').innerHTML='模型暂未载入，<button id="again">点击重试</button>';$('#again').onclick=()=>location.reload();console.warn(e.message)}
}
const canvas=$('#plan'),c=canvas.getContext('2d')
const styles={grid:['#89a3c4',.72],cad:['#6cf3d3',1.6],access:['#ffbc7b',1.45],roof:['#71bbff',1.5]}
let liftTarget='',fitLift=false,queuedWest=false
const liftPanel=$('#west-lifts'),liftPins=$('#liftPins')
function liftUI(){
 const enabled=level===1&&status?.westEntry?.length===2
 liftPanel.hidden=!enabled
 $('#westLink').classList.toggle('on',enabled&&!!liftTarget)
 if(!enabled){liftTarget='';fitLift=false}
 active('.liftTools button','lift',liftTarget)
}
function focusLift(id='both'){
 if(!status?.westEntry)return
 if(!['both','NA','SA'].includes(id))return
 if(level!==1||!plan)loadPlan(1)
 if(mode!=='cad')$('#planMode [data-plan="cad"]').click()
 liftTarget=id;fitLift=true
 building.floor=1;buildingUI()
 liftUI();draw()
}
function showEntrance(smooth=true){
 focusLift()
 if(location.hash!=='#west-lifts')history.replaceState(null,'','#west-lifts')
 $('#plans').scrollIntoView({behavior:smooth?'auto':'instant',block:'start'})
}
$('#westLink').onclick=e=>{e.preventDefault();showEntrance()}
liftPanel.addEventListener('click',e=>{const a=e.target.closest('[data-lift]');if(a)focusLift(a.dataset.lift)})
liftPins.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(b)focusLift(liftTarget===b.dataset.id?'both':b.dataset.id)
})
$('#inModel').onclick=()=>{
 unbig();building.mode='solo';building.floor=1;building.overlay=false;buildingUI()
 queuedWest=!view;view?.west();location.hash='scene'
}
function showLiftPlan(w,h,x,y,width,height,inset){
 const both=liftTarget==='both',item=status.westEntry.find(m=>m.id===liftTarget)
 const [cx,cy]=both?[28000,41250]:[(item.shaft[0]+item.anchor[0])/2+1150,(item.shaft[1]+item.shaft[3])/2]
 const orig=Math.min((w-inset-22)/width,(h-116)/height)
 const s=Math.min((w-56)/(both?35600:14300),(h-161)/(both?55600:14000))
 mag=Math.max(.63,Math.min(32,s/orig))
 pan=[(x+width/2-cx)*mag*orig+inset/2-8,(cy+height/2-y)*mag*orig-5]
}
function paintLifts(w,h){
 const show=level===1&&mode!=='paper'&&status.westEntry&&plan
 if(!show)return
 const matrix=c.getTransform(),ratio=canvas.width/w
 const screen=([x,y])=>[(matrix.a*x+matrix.e)/ratio,(matrix.d*y+matrix.f)/ratio]
 const pts=status.westEntry
 if(!liftPins.children.length){
  for(const p of pts){
   const a=document.createElement('button')
   a.dataset.id=p.id;a.textContent=p.fromWest+' · '+p.label
   a.title='从西门进入，查看'+p.label;liftPins.appendChild(a)
  }
  const gate=document.createElement('span');gate.textContent='西门 →';liftPins.appendChild(gate)
 }
 liftPins.hidden=false
 c.save()
 c.setTransform(ratio,0,0,ratio,0,0);c.globalAlpha=1;c.setLineDash([]);c.lineJoin='round'
 function shape(points,fill,stroke,width,closed=true){
  c.beginPath()
  points.forEach((xy,i)=>i?c.lineTo(...screen(xy)):c.moveTo(...screen(xy)))
  if(closed)c.closePath()
  if(fill){c.fillStyle=fill;c.fill()}
  c.lineWidth=width;c.strokeStyle=stroke;c.stroke()
 }
 for(const [i,p] of pts.entries()){
  const [x,y]=screen(p.anchor),[l,b,r,t]=p.shaft
  shape(p.lobby,'#66f3d244','#7bfdd6',1.75)
  shape([[l,b],[r,b],[r,t],[l,t]],'#ffd49429','#ffc075',1.6)
  for(const door of p.liftDoors)shape(door,null,'#ffdf9b',3,false)
  shape(p.entrance,null,'#eafff8',2.4,false)
  const a=liftPins.children[i]
  a.hidden=x<7||x>w-12||y<57||y>h-63
  if(a.hidden)continue
  const side=x+150>w-41&&x>155?-1:1
  // Place the caption on the hall side of the threshold at every zoom.
  const toHall=screen([17900,41250])[1]-y
  const clearance=Math.abs(screen(p.entrance[0])[1]-y)+29
  const want=Math.sign(toHall)*Math.min(Math.abs(toHall)*.59,clearance)
  const dy=Math.max(62,Math.min(h-67,y+want))-y
  a.style.top=(y+dy)+'px';a.style.left=x+side*14+'px'
  a.classList.toggle('left',side<0)
  a.setAttribute('aria-pressed',String(liftTarget===p.id))
  c.beginPath();c.moveTo(x,y);c.lineTo(x+side*14,y+dy);c.strokeStyle='#78ffdb';c.lineWidth=1.4;c.stroke()
  c.beginPath();c.arc(x,y,4.3,0,Math.PI*2);c.fillStyle='#58ffdc';c.fill()
  c.lineWidth=2;c.strokeStyle='#07251d';c.stroke()
 }
 const [wx,wy]=screen([17900,41250]),gate=liftPins.lastElementChild
 gate.hidden=wx<55||wx>w-20||wy<60||wy>h-64
 gate.style.top=wy+'px';gate.style.left=wx-4+'px'
 c.restore()
}
function draw(){
 const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2)
 if(!w||!h)return
 canvas.width=w*dpr;canvas.height=h*dpr
 liftPins.hidden=true
 if(!plan)return
 const [x,y,sx,sy]=plan.main
 const inset=w<500?37:56
 if(fitLift&&liftTarget&&level===1)showLiftPlan(w,h,x,y,sx,sy,inset)
 const s=mag*Math.min((w-inset-22)/sx,(h-116)/sy)
 const left=(w-inset-sx*s)/2+pan[0],top=(h-sy*s)/2+pan[1]
 c.setTransform(dpr,0,0,dpr,0,0)
 if(mode!=='cad'&&plan.pic){
  c.globalAlpha=mode==='paper'?1:.5
  if(mode==='mix'){c.filter='invert(100%) brightness(1.4)';c.globalCompositeOperation='lighter'}
  const [ox,oy,ww,hh]=plan.box
  c.drawImage(plan.pic,left+(ox-x)*s,top+(y-oy)*s,ww*s,hh*s)
  c.globalAlpha=1;c.filter='none';c.globalCompositeOperation='source-over'
 }
 c.translate(left-s*x,top+s*y);c.scale(s,-s)
 if(mode!=='paper'){
  c.lineJoin='round'
  for(const [k,[col,width]] of Object.entries(styles)){
   c.strokeStyle=col;c.globalAlpha=k==='grid'?.57:.98;c.lineWidth=width/s*Math.min(1.4,Math.pow(mag,.13))
   c.beginPath()
   for(const l of plan.layers[k]||[]){
    c.moveTo(l[0][0],l[0][1]);for(let j=1;j<l.length;j++)c.lineTo(l[j][0],l[j][1])
   }
   c.stroke()
  }
  c.globalAlpha=1
 }
 if(status.public && mode!=='cad'){
  c.globalAlpha=mode==='paper'?1:.78;c.strokeStyle='#ffa294';c.lineJoin='round'
  c.lineWidth=(mode==='paper'?1.9:1.45)/s;c.beginPath()
  for(const l of plan.layers.base||[]){
   c.moveTo(l[0][0],l[0][1]);for(let j=1;j<l.length;j++)c.lineTo(l[j][0],l[j][1])
  }
  c.stroke();c.globalAlpha=1
 }
 if(risk){
  c.fillStyle='#ff72402d';c.strokeStyle='#ff9b78';c.lineWidth=1/s;c.setLineDash([4/s,4/s])
  for(const [_,x1,y1,x2,y2] of plan.risk){
   c.fillRect(x1,y1,x2-x1,y2-y1);c.strokeRect(x1,y1,x2-x1,y2-y1)
  }
 }
 if(testing){
  c.setLineDash([]);c.lineWidth=1.15/s
  for(const [label,px,py,err] of plan.marks){
   c.beginPath();c.arc(px,py,4/s,0,Math.PI*2)
   c.fillStyle=err>30?'#ff8965':'#52ebcc';c.fill()
   c.strokeStyle='#0e1b29';c.stroke()
   if(mag>2.2){
    c.save();c.translate(px+8/s,py-2/s);c.scale(1/s,-1/s);c.font='12px system-ui'
    const str=label+' · '+Math.round(err)+' mm'
    c.fillStyle='#0a1726e6';c.fillRect(-3,-13,c.measureText(str).width+6,17)
    c.fillStyle='#fff';c.fillText(str,0,0);c.restore()
   }
  }
 }
 paintLifts(w,h)
 const size=[100,50,20,10,5,2,1,.5,.2,.1].find(v=>v*s*1000<w*.23)||.05
 $('#scale').textContent=size+' m';$('#scale').style.width=(size*s*1000)+'px'
}
new ResizeObserver(draw).observe(canvas)
const cache=new Map()
async function layer(f,key){
 const name=f+(key==='main'?'':'-'+key),rev=status.floors[f-1].digest+'-'+status.id
 const id=name+':'+rev
 if(!cache.has(id)){
  const pic=null
  const response=await fetch('plans/'+name+'.json?v='+rev)
  if(!response.ok)throw Error(response.status)
  const item=await response.json();if(pic)await pic.decode()
  item.pic=pic;cache.set(id,item)
  if(cache.size>4)cache.delete(cache.keys().next().value)
 }
 return cache.get(id)
}
async function loadPlan(f,k='main',keep=false){
 const seq=++req;level=f;liftUI()
 active('#floors button','floor',level)
 const r=status.floors[f-1]
 variant=r.variants.find(a=>a.code===k)?.code||'main'
 $('#underlay').innerHTML=r.variants.map(({source,code})=>'<option value="'+code+'">'+source+'</option>').join('')
 $('#underlay').value=variant
 $('#underlay').disabled=r.variants.length===1
 report();plan=null;canvas.dataset.source='';$('#scale').hidden=true
 if(keep)draw();else reset()
 $('#planIssue').textContent='载入 '+f+'F 图纸'
 try{
  const [main,alt]=await Promise.all([layer(f,'main'),variant==='main'?null:layer(f,variant)])
  if(req!==seq)return
  plan={...(alt||main),layers:main.layers,main:main.box}
  $('#planIssue').textContent='';$('#scale').hidden=false
  canvas.dataset.source=f+'-'+variant;draw()
 }catch(e){
  if(seq===req){
   $('#planIssue').innerHTML='图纸未载入，<button>点击重试</button>'
   $('#planIssue button').onclick=()=>loadPlan(level,variant,true)
  }
 }
}
function fileLink(){return ""}
function report(){
 const r=status.floors[level-1],v=r.variants.find(a=>a.code===variant)
 const cells=[['图纸标高',(r.z/1000).toFixed(3),'m'],['V4 标高',(r.model/1000).toFixed(3),'m'],['图注建筑面积',num(r.area),'㎡'],['候选投影面积',num(+r.polygon.toFixed(1)),'㎡'],['留出点中位偏差',v.median.toFixed(1),'mm'],['最大偏差',Number(v.peak).toFixed(1),'mm']]
 $('#floorPanel').innerHTML='<h3><span>'+r.f+'F</span>'+r.name+'</h3><p class="minor">'+v.source+'　·　'+num(r.entities)+' 个图元　·　'+r.dimensions+' 条尺寸</p><div class="legend">'+['轴网与柱','轮廓与墙','交通与门窗','洞口与平台'].map((s,i)=>'<span><i style="--c:'+Object.values(styles)[i][0]+'"></i>'+s+'</span>').join('')+'</div><div class="grid">'+cells.map(([k,v,u])=>'<div><small>'+k+'</small><strong>'+v+'</strong><span>'+u+'</span></div>').join('')+'</div><p class="warn">'+v.over+' / '+v.n+' 个留出点超过 30 mm。'+(r.model!==r.z?'V4 标高差 '+(r.model>r.z?'+':'')+num(r.model-r.z)+' mm。':'')+'</p><p>'+r.notes.join(' ')+'</p><p class="minor">面积口径　'+r.scope+'。</p><div class="details">'+'<button id="toModel" class="btn">在 V4 上试叠 '+icon('cube')+'</button></div>'
 if(status.public){
  $('.legend').insertAdjacentHTML('beforeend','<span><i style="--c:#ffa294"></i>V4 投影</span>')
  $('#toModel').insertAdjacentHTML('afterend','<button class="btn" id="whatPlan">怎样看图 '+icon('info')+'</button>')
  $('#whatPlan').onclick=()=>show('<h2>怎样看图</h2><p>红色是旧模型楼板等构件的俯视投影，按暂定坐标叠合。单独点 CAD 可以只看正在还原的线稿。切换底图编号会改变对应的核查点和折痕区域。</p><h3>留出点</h3><p>配准图纸时，留下一些点不参与拟合，用来观察局部偏差。放大可看轴号和偏差，橙点超过 30 mm。各照片的复核点不同，不能用中位偏差比较楼层的还原完成度。</p><h3>使用范围</h3><p>本站只展示简化后的研究图，不能用来放样或导航。面积为图注与阶段推定，尚未做实测验收。</p>')
 }
 if(level===1){
  const note=document.createElement('p')
  note.className='entryNote'
  note.textContent='西门入馆，左手北厅、右手南厅。绿色是图纸前室，橙色是电梯井组。实拍支持两厅分居入口两侧。V4 的梯门次序与纸图相反，位置分开显示。'
  $('#floorPanel .legend').after(note)
 }
 $('#toModel').onclick=()=>{
  building.mode='solo';building.floor=level;building.overlay=true;buildingUI()
  location.hash='scene'
 }
}
$('#underlay').onchange=e=>{
 if(status.public&&!testing)$('#points').click()
 loadPlan(level,e.target.value,true)
}
$('#points').onclick=e=>{
 testing=!testing;e.currentTarget.classList.toggle('on',testing);e.currentTarget.setAttribute('aria-pressed',String(testing))
 if(testing)toast('橙色点超过 30 mm，放大可看轴号与偏差')
 draw()
}
$('#floors').innerHTML=Array.from({length:8},(_,i)=>'<button data-floor="'+(i+1)+'">'+(i+1)+'F</button>').join('')
$('#floors').onclick=e=>{const b=e.target.closest('button');if(!b||!status)return;loadPlan(+b.dataset.floor);building.floor=level;buildingUI()}
$('#planMode').onclick=e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.plan;active('#planMode button','plan',mode);draw()}
$('#fold').onclick=e=>{risk=!risk;e.currentTarget.classList.toggle('on',risk);e.currentTarget.setAttribute('aria-pressed',String(risk));e.currentTarget.textContent=risk?'隐藏折痕':'显示折痕';draw()}
function reset(){liftTarget='';fitLift=false;liftUI();pan=[0,0];mag=1;draw()}
function magnify(v,x=0,y=0){
 fitLift=false
 const n=Math.min(32,Math.max(.63,mag*v)),r=n/mag
 x+=(canvas.clientWidth<500?37:56)/2
 pan=[x+(pan[0]-x)*r,y+(pan[1]-y)*r];mag=n;draw()
}
canvas.addEventListener('wheel',e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0017),e.offsetX-canvas.clientWidth/2,e.offsetY-canvas.clientHeight/2)},{passive:false})
let pointers=new Map()
const gap=()=>{const [a,b]=pointers.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY])}
canvas.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return
 fitLift=false
 const [x,y]=pointers.get(e.pointerId),n=pointers.size===2?gap():0
 pointers.set(e.pointerId,[e.clientX,e.clientY])
 if(n>0){const [a,b]=pointers.values(),r=canvas.getBoundingClientRect();magnify(gap()/n,(a[0]+b[0]-r.width)/2-r.left,(a[1]+b[1]-r.height)/2-r.top)}
 else{pan[0]+=e.clientX-x;pan[1]+=e.clientY-y;draw()}
}
for(const e of ['pointerup','lostpointercapture','pointercancel'])canvas.addEventListener(e,q=>pointers.delete(q.pointerId))
canvas.ondblclick=reset
canvas.onkeydown=e=>{if(e.key==='Home')reset();else if(['+','=','-'].includes(e.key))magnify(e.key==='-'?.75:1.3)}
$$('[data-paper]').forEach(b=>b.onclick=()=>{
 const a=b.dataset.paper
 if(a==='expand')$('#sheet').classList.toggle('big')
 else if(a==='reset')reset()
 else magnify(a==='up'?1.3:.75)
})
function show(inside,type='note'){
 $('#modal').className=type;$('#inside').innerHTML=inside
 if(!$('#modal').open)$('#modal').showModal()
 $('#x').focus({preventScroll:true});$('#modal').scrollTop=0
}
$('#x').onclick=()=>$('#modal').close()
$('#modal').onclick=e=>{if(e.target===$('#modal'))$('#modal').close()}
function photo(id){
 const i=status.gallery.findIndex(r=>r[0]===id)
 if(i<0)return
 imgIndex=i
 const [key,title,f,name,t,note]=status.gallery[i]
 show('<button class="bigshot" aria-label="切换原图大小"><img src="images/'+key+'.webp?v='+status.id+'" alt="'+title+'"></button><div class="caption"><button class="btn" id="next">下一张</button><button class="btn" id="prev">上一张</button><b>'+f+' · '+title+'</b><p>'+name+'　'+t+'　'+(i+1)+' / '+status.gallery.length+'</p><p>'+note+'</p></div>','photo')
 $('.bigshot').onclick=e=>{
  const box=e.currentTarget,q=box.getBoundingClientRect(),a=(e.clientX-q.left)/q.width,b=(e.clientY-q.top)/q.height
  if(box.classList.toggle('zoom')){box.scrollLeft=a*box.scrollWidth-q.width*.5;box.scrollTop=b*box.scrollHeight-q.height*.5}
 }
 $('#next').onclick=()=>nextPhoto(1);$('#prev').onclick=()=>nextPhoto(-1)
}
function nextPhoto(step){photo(status.gallery[(imgIndex+step+status.gallery.length)%status.gallery.length][0])}
const stageRow=([name,weight,pct],i,method=false)=>'<button class="stage '+(i===status.phase?'active':'')+'" data-stage="'+i+'"><b>'+String(i+1).padStart(2,'0')+'</b><span>'+name+'</span>'+(method?'<small>权重 '+weight+'%</small>':'<i><span style="width:'+pct+'%"></span></i>')+'<em>'+pct+'%</em>'+icon('arrow')+'</button>'
function stage(i){
 const [name,weight,pct,done,limit,where]=status.stages[i]
 const go={scene:'查看分层模型',plans:'查看楼层图纸',evidence:'查看实拍对照',records:'查看更新记录'}
 show('<span class="eyebrow">'+String(i+1).padStart(2,'0')+' / 07　·　估算 '+pct+'%</span><h2>'+name+'</h2><h3>已有成果</h3><p>'+done+'</p><h3>还需核对</h3><p>'+limit+'</p><p class="minor">总进度权重 '+weight+'%　·　包括可复用的 V4 成果</p><a class="btn" href="#'+where+'" id="stageLink">'+go[where]+icon('arrow')+'</a>')
 $('#stageLink').onclick=()=>$('#modal').close()
}
function why(){
 if(!status)return
 show('<h2>进度怎么算</h2><p>按七个阶段的预计工作量加权求和，四舍五入至整数。阶段进度由项目记录估算，计入可复用的 V4 工作。点击每行可查看已完成和待核内容。</p>'+status.stages.map((x,i)=>stageRow(x,i,true)).join('')+'<p class="minor">图纸精度、实拍一致性和设备性能单独检查。进度值不代表验收分数或工期承诺。</p>')
}
$('#method').onclick=$('#calc').onclick=why
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-stage],[data-photo],[data-go]')
 if(!b||!status)return
 if(b.dataset.stage!==undefined)stage(+b.dataset.stage)
 if(b.dataset.photo)photo(b.dataset.photo)
 if(b.dataset.go){
  const key=b.dataset.go
  if(key==='records'){jumpTo(b.closest('article').id);return}
  if(key==='west'){showEntrance();return}
  if(!isNaN(Number(key))){choose(Number(key));location.hash='plans'}
  else if(key==='plans')location.hash='plans'
  else photo(key)
 }
})
// Every timestamp stays inside its own row. CSS handles the physical handoff.
// The scroll reader only updates the colour, accessible state and mobile picker.
const list=$('#timeline'),picker=$('#jump'),feed=$('#events'),rail=$('.logIndex')
let nodes=[],links=[],activeEntry=-1,endTarget=null
function selectEntry(i){
 if(i<0||!nodes[i])return
 activeEntry=i
 links.forEach((a,k)=>{
  if(k===i)a.setAttribute('aria-current','location')
  else a.removeAttribute('aria-current')
  a.parentElement.classList.toggle('pinned',k===i)
  nodes[k].toggleAttribute('data-current',k===i)
 })
 picker.value=nodes[i].id
 $('#currentTime').textContent=links[i].querySelector('time').textContent+' · '+links[i].querySelector('small').textContent
}
function measureLog(){
 const h=$('header').getBoundingClientRect().height
 $('#records').style.setProperty('--topbar',h+'px')
 if(list.offsetWidth){
  const sizes=nodes.map(n=>n.getBoundingClientRect().height)
  links.forEach((a,j)=>a.parentElement.style.height=sizes[j]+'px')
 }
}
function logTop(){
 return $('header').getBoundingClientRect().bottom+(picker.offsetWidth?rail.getBoundingClientRect().height:0)
}
function followLog(){
 if(!nodes.length)return
 const edge=logTop()+1
 const max=document.documentElement.scrollHeight-innerHeight
 const atEnd=scrollY>=max-1
 let lo=0,hi=nodes.length
 while(lo<hi){
  const mid=(lo+hi)>>1
  if(nodes[mid].getBoundingClientRect().top<=edge)lo=mid+1
  else hi=mid
 }
 if(!atEnd&&endTarget!==null&&scrollY<endTarget.start-1)endTarget=null
 const i=atEnd?(endTarget?.index??nodes.length-1):Math.max(0,lo-1)
 if(i!==activeEntry)selectEntry(i)
}
function jumpTo(id,initial=false){
 const i=nodes.findIndex(n=>n.id===id)
 if(i<0)return
 selectEntry(i);measureLog()
 const top=scrollY+nodes[i].getBoundingClientRect().top-logTop()
 endTarget=top>=document.documentElement.scrollHeight-innerHeight-1?{index:i,start:scrollY}:null
 if(!initial)history.replaceState(null,'','#'+id)
 window.scrollTo({top,behavior:initial?'instant':'auto'})
 if(!initial&&document.activeElement!==picker)nodes[i].focus({preventScroll:true})
}
list.onclick=e=>{
 const a=e.target.closest('a')
 if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault();jumpTo(a.hash.slice(1))
}
picker.onchange=()=>jumpTo(picker.value)
window.addEventListener('hashchange',()=>location.hash==='#west-lifts'?showEntrance(false):jumpTo(location.hash.slice(1),true))
const logObserver=new ResizeObserver(()=>{measureLog();followLog()})
function renderLog(events){
 const selection=nodes[activeEntry]?.id
 const bar=logTop()
 const reading=nodes.find(n=>n.getBoundingClientRect().bottom>bar+1)
 const offset=reading?.getBoundingClientRect().top
 const preserve=reading&&feed.getBoundingClientRect().top<bar+1
 const oldFocus=document.activeElement?.closest('#timeline a')?.hash
 endTarget=null
 logObserver.disconnect()
 const ordered=events.slice().sort((a,b)=>Date.parse(b[0])-Date.parse(a[0]))
 const markup=(parent,tag,cls='',text='')=>{
  const el=document.createElement(tag)
  if(cls)el.className=cls
  if(text)el.textContent=text
  parent.appendChild(el);return el
 }
 list.replaceChildren();picker.replaceChildren();feed.replaceChildren()
 const seen=new Set()
 for(const [time,tag,title,detail,go] of ordered){
  const clock=date(time)+':'+new Date(time).toISOString().slice(17,19)
  const short=clock.slice(5)
  let id='log-'+time.replace(/\D/g,'')
  while(seen.has(id))id+='-2'
  seen.add(id)
  const a=markup(markup(list,'li'),'a')
  a.href='#'+id;a.title=title
  a.setAttribute('aria-label','跳到 '+clock+' '+tag+' '+title)
  markup(a,'time','',short).dateTime=time
  markup(a,'small','',tag)
  markup(a,'span','pinTitle',title)
  markup(picker,'option','',short+' · '+tag+'　'+title).value=id
  const article=markup(feed,'article','update')
  article.tabIndex=-1;article.id=id;article.setAttribute('aria-labelledby',id+'-title')
  const info=markup(article,'div','updateInfo')
  const when=markup(info,'a','entryLink');when.href='#'+id
  markup(when,'time','',clock).dateTime=time
  markup(when,'b','',tag)
  const h=markup(article,'h3');h.id=id+'-title'
  const titleLink=markup(h,'a','entryLink',title);titleLink.href='#'+id
  const notes=markup(article,'ul')
  for(const line of detail.match(/[^。！？\n]+[。！？]?/g)||[detail])markup(notes,'li','',line)
  const label=go==='records'?'定位这条记录':go==='west'?'查看西门电梯间':go==='plans'?'查看楼层图纸':/^[1-8]$/.test(go)?'查看 '+go+'F 图纸':'查看实拍对照'
  const related=markup(article,'button','related',label+' ')
  related.dataset.go=go;related.insertAdjacentHTML('beforeend',icon('open'))
 }
 nodes=[...feed.children];links=$$('#timeline a')
 rail.hidden=!nodes.length
 if(!nodes.length){feed.textContent='暂无更新记录';return}
 selectEntry(Math.max(0,nodes.findIndex(n=>n.id===(selection||location.hash.slice(1)))))
 measureLog()
 for(const el of [$('header'),feed,...nodes])logObserver.observe(el)
 if(preserve&&ID(reading.id)){
  const dy=ID(reading.id).getBoundingClientRect().top-offset
  if(Math.abs(dy)>1)window.scrollBy({top:dy,behavior:'instant'})
 }
 if(oldFocus)links.find(a=>a.hash===oldFocus)?.focus({preventScroll:true})
}
feed.addEventListener('click',e=>{
 const a=e.target.closest('a.entryLink')
 if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault();jumpTo(a.hash.slice(1))
})
function populate(){
 const a=status
 if(a.public){
  $('#downloads').hidden=true;$('#policy').parentElement.classList.add('public')
  $('[data-plan=paper]').textContent='V4'
  $('#plan').setAttribute('aria-label','CAD 与 V4 投影对照，可拖动平移、滚轮缩放')
  $('#underlay').setAttribute('aria-label','选择折痕与留出点组')
  $('#underlay').title='切换折痕、留出点与偏差统计所用的图纸版本'
 }

 $('#total').textContent=a.total;$('#bar div').style.width=a.total+'%';$('#bar').setAttribute('aria-valuenow',a.total)
 $('#phase').textContent=a.stages[a.phase][0]+'中'
 $('#stages').innerHTML=a.stages.map((r,i)=>stageRow(r,i)).join('')
 $('#focusText').textContent=a.focus
 $('#metrics').innerHTML=[[a.files,'份素材核查'],[a.films,'段实拍索引'],['8 / 8','层平面图'],[a.entities,'个 CAD 图元'],[a.dimensions,'条原生尺寸']].map(([v,t])=>'<div class="metric"><strong>'+num(v)+'</strong><span>'+t+'</span></div>').join('')
 $('#gallery').innerHTML=a.gallery.map(([key,title,f,name,t])=>'<button class="shot" data-photo="'+key+'"><span class="poster"><img loading="lazy" src="images/'+key+'.webp?v='+a.id+'" alt="'+title+'"><mark>'+f+'</mark></span><strong>'+icon('open')+title+'</strong><small>'+name+' · '+t+'</small></button>').join('')
 renderLog(a.events)
 $('#about').textContent='八张主图统计图元和原生尺寸，不重复计入合图与附图。现场录像共约 '+Math.round(a.seconds/60)+' 分钟，已按原片分段抽查，另标出 '+a.cuts+' 处机内分段。'
 $('#stamp').textContent='数据更新于 '+date(a.time)+' · 北京时间'
 $('#policy').textContent='页面打开时每 45 秒检查一次已同步的进展。阶段估算随复核结果调整，尚未同步的工作不会提前计入。'
 $('#version').textContent='V4 · '+a.base.base+'  /  '+a.id.slice(0,6)
 $('#sync').title='北京 '+date(a.time)+' 更新 · 点击立即检查'
}
async function sync(manual=false){
 if(busy)return
 busy=true
 const abort=new AbortController(),t=setTimeout(()=>abort.abort(),15000)
 try{
  if(manual)$('#linkStatus').textContent='检查中'
  const req=await fetch('status.json?check='+Date.now(),{cache:'no-store',signal:abort.signal})
  if(!req.ok)throw Error(req.status)
  const next=await req.json(),first=!status
  if(!Array.isArray(next.floors)||next.floors.length!==8||!next.base||!next.stages)throw Error('数据不全')
  const script=$('script[type="module"][src]')
  const running=first?(script&&new URL(script.src).searchParams.get('v')):status.build
  if(running&&running!==next.build){
   const url=new URL(location.href)
   if(url.searchParams.get('v')!==next.build){
    url.searchParams.set('v',next.build);location.replace(url);return
   }
  }
  if(first||next.id!==status.id){
   status=next;populate();buildingUI();loadPlan(level,variant,!first)
   if(first){
    start()
    if(location.hash==='#west-lifts')requestAnimationFrame(()=>showEntrance(false))
    else if(location.hash.startsWith('#log-'))requestAnimationFrame(()=>jumpTo(location.hash.slice(1),true))
    else if(location.hash&&['#scene','#plans','#records','#evidence'].includes(location.hash))requestAnimationFrame(()=>$(location.hash).scrollIntoView({behavior:'instant'}))
   }else toast('已载入最新进度')
  }else if(manual)toast('当前为最新同步版本 · '+date(status.time))
  $('#linkStatus').textContent='已同步 '+date(status.time).slice(11);$('#sync').classList.remove('wait')
 }catch(e){
  $('#linkStatus').textContent='同步失败 · 重试';$('#sync').classList.add('wait')
  if(!status)$('#loading').textContent='数据暂不可用，点击上方重试'
  if(manual)toast('未能连接，稍后自动重试')
 }finally{busy=false;clearTimeout(t)}
}
$('#sync').onclick=()=>sync(true)
setInterval(()=>{if(!document.hidden)sync()},45000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
function position(){
 followLog()
 let key='scene'
 for(const el of $$('main section'))if(el.getBoundingClientRect().top<innerHeight*.38)key=el.id
 if(innerHeight+scrollY>=document.body.scrollHeight-5)key='records'
 $$('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+key))
}
document.addEventListener('scroll',position,{passive:true})
position();sync()
