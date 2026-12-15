import {renderModel} from './model.js?v=ac3851cfb3'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], ID=s=>document.getElementById(s)
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>',num=x=>x.toLocaleString('en-US')
const floorLabel=f=>f===0?'全':f===9?'RF':f+'F'
const date=t=>new Date(new Date(t).getTime()+8*3600*1000).toISOString().slice(0,16).replace('T',' ')
let status,view,imgIndex=0,busy=false,timer,vectorRev='',vectorRequest
const building={mode:'split',floor:0,gap:9,line:false,overlay:false,byFloor:true,study:'E',slice:false,conflict:false}
let level=3,variant='main',mode='mix',risk=false,testing=false,plan=null,pan=[0,0],mag=1,req=0
function toast(t){$('#toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3400)}
function active(sel,key,v){$$(sel).forEach(b=>{let q=b.dataset[key]===String(v);b.classList.toggle('on',q);b.setAttribute('aria-pressed',String(q))})}
const titleOf={E:'中庭 E 梯',N:'北翼楼梯',S:'南翼楼梯',L:'西侧电梯井'}
const hallNotes=[
 ['靠中央门厅一端敞开','从西门进去，左手北厅、右手南厅。两处入口未见横扇，侧墙双扇门通梯间。'],
 ['靠中庭进厅，另端为玻璃边线','两厅入口的西扇都与弱电间门的转动范围重叠，实际开门情况待核。'],
 ['靠中庭进厅，另端为窗','两侧墙面退让尺寸不同。南侧外井靠近折痕，门位误差较大。'],
 ['中庭和楼翼两端均可进厅','两端都是双扇门，门号不同。南侧梯间墙的取面仍待复核。'],
 ['中庭和楼翼两端均可进厅','两端双扇均朝候梯厅，通楼梯的侧门单独保留。'],
 ['从楼翼走廊进厅','中庭一侧有浅色双线，未见门扇。该处暂按连续边界保留。'],
 ['从楼翼走廊进厅，南侧门位待核','南侧走廊门靠近纸折，门位暂定。中庭一侧没有读到门扇。'],
 ['分别通向平台和楼翼走廊','平台比室内低 300 mm，门槛做法待核。井道只标到八楼楼面，井顶待核。']
]
const inStudy=()=>building.mode==='study'
let studyEast=false,studyZoom=null
function studyBox(site){
 if(site==='E')return [52350,31950,63750,50550]
 const y=site==='N'?63750:18750
 return studyEast?[63200,y-5550,77300,y+5550]:[16450,y-5550,31500,y+5550]
}
function openStudy(site='E',floor=level,scroll=true,conflict=false){
 if(!status?.stairs)return
 unbig()
 if(floor<1||floor>8)floor=level
 if(site==='E'&&floor>4)floor=3
 Object.assign(building,{mode:'study',study:site,floor,slice:false,overlay:false,conflict:site==='L'&&conflict})
 studyEast=false
 if(floor!==level)loadPlan(floor)
 buildingUI()
 if(scroll)$('#scene').scrollIntoView({behavior:'instant'})
}
function studyLink(){
 const m=location.hash.match(/^#(lifts|stairs)(?:-([1-8])(?:-([ens]|v4))?)?$/)
 if(!m)return false
 if(m[3]&&(m[1]==='lifts')!==(m[3]==='v4'))return false
 openStudy(m[1]==='lifts'?'L':(m[3]||'e').toUpperCase(),Number(m[2])||(m[1]==='lifts'?1:3),true,m[3]==='v4')
 return true
}
function studyUI(){
 const on=inStudy(),s=building.study,lift=s==='L',f=building.floor
 $('#inspector').hidden=!on
 $('.progress').hidden=on
 $('#model').classList.toggle('inspecting',on)
 for(const name of ['studyTypes','studyTools','studyCaption'])ID(name).hidden=!on
 for(const button of $$('#rail button'))button.hidden=on&&['0','9'].includes(button.dataset.f)
 $('#model .eyebrow').textContent=on?(lift?'CAD / 井道':'V4 / 梯段'):view&&view.kind!=='V4'?'V4 线框':'V4 / 空间基准'
 $('#mesh').setAttribute('aria-label',(on?titleOf[s]:'V4 图书馆')+'，可拖动旋转、滚轮缩放，方向键调整视角，Home 复位')
 if(!on)return
 active('#studyTypes button','site',s)
 const {slice}=building
 const key=f+s,stairs=status.stairs.groups[key]
 const ready=!!view?.landings.length,compare=lift&&building.conflict&&ready,lower=Math.min(7,f)
 $('#studyConflict').hidden=!lift
 $('#studyConflict').disabled=!ready
 $('#studyConflict').classList.toggle('on',compare)
 $('#studyConflict').setAttribute('aria-pressed',String(compare))
 $('#inspector').classList.toggle('difference',compare)
 $('#conflictKey').hidden=!compare
 $('#studyHeading').textContent=f+'F · '+titleOf[s]
 const [sum,here]=lift?[4,4]:stairs
 const end=f===8?'屋面':(f+1)+'F'
 const bars=compare?[view.landings.flat().length,'块中间平台',view.landings.flat().reduce((n,p)=>n+p.axes.length,0),'处参考轴交点']:lift?['8','层连续定位','4','条井道参考轴']:[String(sum),'整段踏面',String(here),'原层切片保留']
 $('#studyReadout').innerHTML=[0,2].map(j=>'<div class="inspectNum"><strong>'+bars[j]+'</strong>'+bars[j+1]+'</div>').join('')
 $('#studyCaption').textContent=lift?'1F 至 8F · '+(slice?'分层井框':'贯通位置示意')+' · '+f+'F 高亮':f+'F → '+end+' · '+titleOf[s]+' · '+(slice?'本层切片 '+here:'完整梯段 '+sum)+' 块踏面'
 if(compare)$('#studyCaption').textContent=lower+'F → '+(lower+1)+'F · 橙红为 V4 平台 · 圆点为试叠交点'
 $('#studyKey span').textContent=lift?'南北对称交集':'本层 CAD'
 $('#studyKey span+span').textContent=lift?'本层井框':'V4 踏面投影'
 $('#studyCut').textContent=lift?(slice?'看贯通':'看分层'):(slice?'看完整梯段':'看原切片')
 $('#studyCut').classList.toggle('on',slice)
 $('#studyCut').setAttribute('aria-pressed',String(slice))
 $('#studyTop').textContent=lift?'正视':'俯视'
 $('#studyMap').setAttribute('aria-label',titleOf[s]+'，'+(lift?'两处双井并排放大':s==='E'?'中庭梯段对照':studyEast?'东侧 B 梯核查':'西侧 A 梯核查')+'，北向上')
 $('#inspectOther').hidden=lift||s==='E'
 $('#inspectOther').textContent=studyEast?'看西侧 A':'看东侧 B'
 const site=lift?'#lifts-'+f+(building.conflict?'-v4':''):'#stairs-'+f+'-'+s.toLowerCase()
 if(!location.hash||location.hash==='#scene'||/^#(stairs|lifts)/.test(location.hash))history.replaceState(null,'',site)
 if(lift){
  $('#studySummary').textContent='西门向东，左北右南，每侧两井贯通一至八楼。'+f+'F '+hallNotes[f-1][0]+'。'+hallNotes[f-1][1]
  $('#studyIssue').textContent='小图绿线为厅口，浅黄为井门，净宽待核。外侧横框只标楼层高度。对称交集只供定位。V4 井壁仍有断带，原候梯厅在井道另一侧。'
  if(compare){
   $('#studySummary').textContent='西门进来左北右南，每侧两井，贯通一至八楼。图中高亮'+lower+'F 到 '+(lower+1)+'F 的两块平台。'+(f===8?'八楼显示下方一段，未向屋面延伸。':'')
   $('#studyIssue').textContent='按暂定位置叠合，四条参考轴穿过 V4 平台，距平台东边仅 25 mm。图纸局部误差可能更大。交点用来查模型错位，现场是否相交仍待量测。'
   $('#studyMap').setAttribute('aria-label',lower+'楼至'+(lower+1)+'楼中间平台的平面投影。北向上，左为北组，右为南组。每组标出两处试叠交点。')
  }else if(view&&!ready)$('#studyIssue').textContent='未能从模型中复核全部平台，本次只显示图纸井道。'
 }else if(s==='E'){
  $('#studySummary').textContent='V4 南北各 25 块踏面，汇合处已到上一楼层。原切片把两端各两块踏面分给了上一层。'
  $('#studyIssue').textContent=f===4?'图纸能确认四楼接三楼的楼梯。从四楼再上五楼的对应关系仍待核。':f===1?'一楼图纸只显示南端西跑和北端东跑。断线外用虚线表示，平台位置还要核实。':'图纸和实拍支持两列梯段与半层平台。现有 V4 的汇合位置、标高与图纸推定有差别。'
 }else{
  $('#studySummary').textContent='本翼图纸有西侧 A 和东侧 B 两处梯间。V4 只识别出一处折返梯，沿东西向行进。其两跑对应同一部楼梯。'
  const floorNote={
   1:'本层仅画出可辨的踏步横线和折断线，未用它们推算总级数。',
   5:studyEast?'候梯厅与梯间侧门已分别画出，门口净宽待核。':'位置按暂定坐标叠合。',
   8:studyEast?'东侧门号与纸上跨度不符。完整梯段含上屋面的 13 级。':'前两跑暂叠在候梯厅一带。另有上屋面 13 级，末级距屋面砖底仅 30 mm。'
  }
  $('#studyIssue').textContent=(studyEast?'东侧 B 处未找到对应的 V4 梯段。':'西侧 A 的图线沿南北向，和 V4 踏面方向不同。')+(floorNote[f]||'水平坐标为暂定试叠。')
 }
 paintStudy()
}
function paintStudy(){
 if(!inStudy())return
 const cv=$('#studyMap'),a=cv.getContext('2d'),w=cv.clientWidth,h=cv.clientHeight
 if(!w||!h)return
 const pr=Math.min(devicePixelRatio||1,2)
 cv.width=Math.round(w*pr);cv.height=Math.round(h*pr)
 a.scale(pr,pr)
 if(!plan||!view||level!==building.floor)return
 const {study:s,floor:f,slice}=building,lift=s==='L'
 const pair=lift&&building.conflict?view.landings[Math.min(7,f)-1]:null
 const rect=(q)=>[[q[0],q[1]],[q[0],q[3]],[q[2],q[3]],[q[2],q[1]],[q[0],q[1]]]
 function cell(frame,l,t,width,height,tag,j){
  a.save();a.beginPath();a.rect(l,t,width,height);a.clip()
  const [x0,y0,x1,y1]=frame,k=Math.min(width/(x1-x0),height/(y1-y0)),u=l+width/2-k*(x0+x1)/2,v=t+height/2+k*(y0+y1)/2
  function stroke(pts,col,bold,fill=null){
   a.beginPath()
   for(const [n,p] of pts.entries())n?a.lineTo(u+k*p[0],v-k*p[1]):a.moveTo(u+k*p[0],v-k*p[1])
   if(fill){a.fillStyle=fill;a.fill()}
   a.strokeStyle=col;a.lineWidth=bold;a.stroke()
  }
  for(const layer of ['grid','cad','roof','access']){
   const color=layer==='grid'?'#263e54':lift?'#4c7893':layer==='access'?'#77f7d9':'#3daea9'
   for(const p of plan.layers[layer]||[]){
    if(p.every(q=>q[0]<x0)||p.every(q=>q[0]>x1)||p.every(q=>q[1]<y0)||p.every(q=>q[1]>y1))continue
    stroke(p,color,layer==='grid'?.6:1.15)
   }
  }
  if(!lift){
   for(const door of plan.layers.liftDoor||[])stroke(door,'#a6edff',1.8)
  }
  if(lift){
   const hall=status.lobbies?.[f-1]?.[j]
   if(!pair&&hall){
    stroke(hall.outline,'transparent',1,'#66f3d235')
    for(const e of hall.entrances){stroke(e,'#0a1826',5);stroke(e,'#78ffe0',3)}
   }
   if(pair)stroke(rect(pair[j].rect),'#ff8771',1.6,'#ff695646')
   for(const r of status.shafts.shared[j])stroke(rect(r),'#65f4d6',1,'#46d3ad55')
   const r=status.shafts.levels[f-1][j]
   for(const b of r.boxes)stroke(rect(b),'#ffb66d',1.75)
   for(const q of r.liftDoors){stroke(q,'#0a1826',5);stroke(q,'#fff6bf',3)}
   if(pair)for(const [x,y] of pair[j].axes){
    a.beginPath();a.arc(u+k*x,v-k*y,3.4,0,Math.PI*2)
    a.fillStyle='#ff745d';a.fill();a.strokeStyle='#ffe4d1';a.lineWidth=1.5;a.stroke()
   }
  }else{
   for(const [x,y,b,c,z,band] of view.tops[f+s]){
    if(slice&&band!==f)continue
    stroke(rect([x,y,b,c]),'#ffb676bd',.8,'#f9a05525')
   }
  }
  a.restore()
  a.fillStyle='#b3cce1';a.font='12px system-ui';a.textAlign='center'
  a.fillText(tag,l+width/2,h-8)
 }
 if(lift){
  for(const j of [0,1]){
   const y=j?18750:63750
   const area=pair?[17000,y-4620,24650,y+4620]:[19400,y-5100,27100,y+5100]
   cell(area,j*w/2+6,13,w/2-12,h-38,j?'南侧 · 右':'北侧 · 左',j)
  }
 }else cell(studyBox(s),10,9,w-20,h-34,s==='E'?'中庭 · 北向上':studyEast?'东侧 B · 未检出同位梯段':'西侧 A · 暂定配准')
 cv.dataset.view=lift?f+'L':f+s+(studyEast?'B':'')
 cv.dataset.interval=pair?String(pair[0].f):''
}
new ResizeObserver(paintStudy).observe($('#studyMap'))
$('#studyTypes').onclick=e=>{const b=e.target.closest('[data-site]');if(b)openStudy(b.dataset.site,building.floor,false)}
$('#studyCut').onclick=()=>{building.slice=!building.slice;buildingUI()}
$('#studyConflict').onclick=()=>{building.conflict=!building.conflict;buildingUI()}
$('#studyTop').onclick=()=>building.study==='L'?view?.front():view?.top()
$('#inspectOther').onclick=()=>{studyEast=!studyEast;studyUI()}
$('#closeStudy').onclick=()=>{$('[data-mode="split"]').click();choose(0)}
$('#studyHow').onclick=()=>show('<h2>楼梯和电梯井的核查依据</h2><p>楼梯来自 V4 的实际三角面。按高度切片时，末级、平台或扶手可能落在另一层。完整梯段按出发楼层重新组合，八层另含通往屋面的末跑。原型的几何和标高保持原样。</p><h3>如何对照</h3><p>CAD 北向上。V4 踏面按东向加 35.85 m、北向加 41.25 m 试叠。模型与图纸尚未精确配准。未对应的楼梯和缺少的开口要继续核对实拍。</p><h3>电梯井</h3><p>逐层读取西侧两组双井，依照靠厅和靠翼的次序配对，南北对称核对。高亮框为各层图纸井框的共同范围。上端只画到八楼楼面，井顶和底坑仍待核查。原稿的前室与井壁另行检查。</p><h3>叠 V4 平台</h3><p>从原楼梯网格逐组读取水平朝上的平台面，保留 V4 高程。每侧以两口井共同范围的中心各取一条竖线，圆点标出竖线穿过平台的位置。七段层间分别标出两块平台，八楼查看七楼到八楼。标高基准未统一，图示只供复核。</p>')
$('#inspectPlan').onclick=()=>{
 unbig()
 if(building.study==='L')focusLift('both',building.floor)
 else{
  const pick=studyBox(building.study)
  if(level!==building.floor)loadPlan(building.floor)
  reset();studyZoom=pick;mode='mix';active('#planMode button','plan',mode);draw()
 }
 if(location.hash!=='#plans')history.replaceState(null,'','#plans')
 $('#plans').scrollIntoView({block:'start'})
}
$('#inStack').onclick=()=>{history.replaceState(null,'','#scene');openStudy('L',level)}


function buildingUI(){
 if(inStudy()&&building.floor>4&&building.study==='E')building.study='N'
 if(inStudy()&&(!building.floor||building.floor===9))building.mode='split'
 studyUI()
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
 view?.set({...building,west:f>0&&f<9&&building.mode==='solo'&&!building.overlay?status.shafts?.levels[f-1]:null,overlay:building.overlay&&vectorRev===status.id})
 if(view&&building.overlay&&vectorRev!==status.id)fetchVectors()
}
// Recolour only an existing, complete door stroke. Never bridge a gap in the CAD.
function westDoorLine(f){
 const doors=new Set()
 for(const side of status.shafts?.levels[f-1]||[]){
  for(const [a,b] of side.liftDoors){doors.add(a+'|'+b);doors.add(b+'|'+a)}
 }
 return l=>l.length===2&&doors.has(l[0]+'|'+l[1])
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
  for(const [j,row] of book.entries()){
   const isDoor=westDoorLine(j+1)
   for(const entry of row)if(entry[0]==='access'&&isDoor(entry[2]))entry[0]='liftDoor'
  }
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
 if(b.dataset.mode==='study'){openStudy(building.study,building.floor&&building.floor<=8?building.floor:level,false);return}
 if(inStudy()&&/^#(stairs|lifts)/.test(location.hash))history.replaceState(null,'','#scene')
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
  view=await renderModel($('#model'),status.base.geometry.slice(0,10),status.stairs,status.shafts)
  $('#loading').hidden=true;buildingUI()
  if(queuedWest&&building.mode==='solo'&&building.floor>0&&building.floor<9&&!building.overlay)view.west()
  queuedWest=false
  if(view.kind!=='V4')$('#wire').hidden=true
 }catch(e){$('#loading').innerHTML='模型暂未载入，<button id="again">点击重试</button>';$('#again').onclick=()=>location.reload();console.warn(e.message)}
}
const canvas=$('#plan'),c=canvas.getContext('2d')
const styles={grid:['#89a3c4',.72],cad:['#6cf3d3',1.6],access:['#ffbc7b',1.45],roof:['#71bbff',1.5],liftDoor:['#a6edff',2.15]}
let liftTarget='',fitLift=false,queuedWest=false,annexTarget=''
const liftPanel=$('#west-lifts'),liftPins=$('#liftPins')
function hallInfo(){
 const visible=!!status?.lobbies?.[level-1]&&!annexTarget&&mode!=='paper'
 $('#hallKey').hidden=!(visible&&liftTarget)
 $('#hallKey').classList.toggle('single',liftTarget==='NA'||liftTarget==='SA')
 $('#hallRoute').textContent=level+'F · '+hallNotes[level-1][0]
 const note=$('#floorPanel .entryNote')
 if(!note)return
 note.hidden=!(visible&&(level===1||liftTarget))
 note.textContent=hallNotes[level-1][1]+(level===1?' 实拍支持两厅分居入口两侧。':'')+
  (liftTarget?' 虚线框为八层共同范围，井门朝东。':' 绿色为候梯厅，橙色为井组。')+' V4 的候梯厅在井道另一侧。'
}
function liftUI(){
 const enabled=status?.shafts?.levels[level-1]?.length===2
 $('#liftOrientation').textContent=level===1?'从西门面向馆内':'西门候梯厅 · '+level+'F'
 liftPanel.hidden=!enabled||!!annexTarget
 $('#annexTools').hidden=level>3
 $('#annexNote').hidden=!annexTarget
 canvas.dataset.annex=annexTarget
 active('#annexTools button','annex',annexTarget)
 $('#westLink').classList.toggle('on',enabled&&!!liftTarget)
 if(!enabled){liftTarget='';fitLift=false}
 active('.liftTools button','lift',liftTarget)
 hallInfo()
}
function leaveAnnex(){
 if(annexTarget&&location.hash.startsWith('#annex-'))history.replaceState(null,'','#plans')
 annexTarget=''
}
function openAnnex(side,floor=level,scroll=false){
 if(!status||!['n','s'].includes(side)||floor<1||floor>3)return
 unbig()
 if(level!==floor||!plan)loadPlan(floor)
 liftTarget='';fitLift=false;annexTarget=side
 const y=side==='n'?88500:-6000
 studyZoom=[18750,y-4025,33000,y+4025]
 mode='cad';active('#planMode button','plan',mode)
 building.floor=floor;buildingUI()
 $('#annexNote strong').textContent=floor+'F · '+(side==='n'?'北':'南')+'附翼 C 梯'
 $('#annexNote span').textContent=[
  '双扇向西开。短段只画可读的踏步线，虚线表示定位轴或折断后的线迹。',
  '长跑与折返段分开画。蓝灰虚线是定位轴，门洞可从扇弧核对。',
  '仅按门带开口，梯段仍待大样确认。蓝灰虚线是定位轴。'
 ][floor-1]+' V4 此处仍为简化连接体。'
 history.replaceState(null,'','#annex-'+floor+'-'+side)
 liftUI();draw()
 if(scroll)$('#plans').scrollIntoView({behavior:'instant',block:'start'})
}
function annexLink(){
 const m=location.hash.match(/^#annex-([123])-([ns])$/)
 if(!m)return false
 openAnnex(m[2],+m[1],true);return true
}
$('#annexTools').onclick=e=>{const b=e.target.closest('[data-annex]');if(b)openAnnex(b.dataset.annex)}
$('#exitAnnex').onclick=()=>reset()
function focusLift(id='both',floor=level){
 if(!status?.westEntry)return
 if(!['both','NA','SA'].includes(id))return
 leaveAnnex()
 if(level!==floor||!plan)loadPlan(floor)
 if(mode!=='cad')$('#planMode [data-plan="cad"]').click()
 studyZoom=null;liftTarget=id;fitLift=true
 building.floor=floor;buildingUI()
 liftUI();draw()
}
function pinLobby(){
 const side={NA:'n',SA:'s',both:'both'}[liftTarget]
 if(!side)return
 history.replaceState(null,'','#lobby-'+level+'-'+side)
}
function lobbyLink(key=location.hash.slice(1)){
 const m=key.match(/^lobby-([1-8])-(n|s|both)$/)
 // A hash change can arrive while the initial status is loading. The
 // first successful load resolves the deep link against the actual plan.
 if(!m||!status?.westEntry)return false
 unbig()
 focusLift(m[2]==='both'?'both':m[2].toUpperCase()+'A',+m[1])
 pinLobby()
 $('#plans').scrollIntoView({behavior:'instant',block:'start'})
 return true
}
function showEntrance(smooth=true){
 focusLift('both',1)
 if(location.hash!=='#west-lifts')history.replaceState(null,'','#west-lifts')
 $('#plans').scrollIntoView({behavior:smooth?'auto':'instant',block:'start'})
}
$('#westLink').onclick=e=>{e.preventDefault();showEntrance()}
liftPanel.addEventListener('click',e=>{const a=e.target.closest('[data-lift]');if(a){focusLift(a.dataset.lift);pinLobby()}})
liftPins.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(b){focusLift(liftTarget===b.dataset.id?'both':b.dataset.id);pinLobby()}
})
$('#inModel').onclick=()=>{
 unbig();building.mode='solo';building.floor=level;building.overlay=false;buildingUI()
 queuedWest=!view;view?.west();location.hash='scene'
}
function showLiftPlan(w,h,x,y,width,height,inset){
 const both=liftTarget==='both',item=status.shafts.levels[level-1].find(m=>m.id===liftTarget)
 const [cx,cy]=both?[28000,41250]:[(item.shaft[0]+item.anchor[0])/2+1150,(item.shaft[1]+item.shaft[3])/2]
 const orig=Math.min((w-inset-22)/width,(h-116)/height)
 const s=Math.min((w-56)/(both?35600:14300),(h-161)/(both?55600:14000))
 mag=Math.max(.63,Math.min(32,s/orig))
 pan=[(x+width/2-cx)*mag*orig+inset/2-8,(cy+height/2-y)*mag*orig-5]
}
function paintLifts(w,h){
 if(annexTarget)return
 const show=(level===1||!!liftTarget)&&mode!=='paper'&&status.shafts&&plan
 if(!show)return
 const matrix=c.getTransform(),ratio=canvas.width/w
 const screen=([x,y])=>[(matrix.a*x+matrix.e)/ratio,(matrix.d*y+matrix.f)/ratio]
 const pts=status.shafts.levels[level-1]
 if(liftPins.dataset.level!==String(level)){
  liftPins.replaceChildren();liftPins.dataset.level=level
  for(const p of pts){
   const a=document.createElement('button')
   a.dataset.id=p.id;a.textContent=p.fromWest+' · '+p.label
   a.title=(level===1?'从西门进入，查看':level+'F · ')+p.label;liftPins.appendChild(a)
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
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
 }
 for(const [i,p] of pts.entries()){
  const [x,y]=screen(p.anchor),[l,b,r,t]=p.shaft
  const hall=status.lobbies?.[level-1]?.[i]
  if(hall)shape(hall.outline,'#66f3d244',null,0)
  else if(p.lobby)shape(p.lobby,'#66f3d244',null,0)
  for(const [x0,y0,x1,y1] of p.boxes)shape([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],'#ffd49429','#ffc075',1.6)
  if(liftTarget){
   c.setLineDash([4,3])
   for(const [x0,y0,x1,y1] of status.shafts.shared[i])shape([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],'#7bfdd61d','#7bfdd6',1)
   c.setLineDash([])
  }
  const single=liftTarget===p.id&&hall
  for(const door of p.liftDoors){
   if(single)shape(door,null,'#0a1826',7,false)
   shape(door,null,'#ffdf9b',single?4:3,false)
  }
  for(const e of hall?.entrances||(p.entrance?[p.entrance]:[])){
   shape(e,null,'#0a1826',single?8:5,false)
   shape(e,null,'#78ffe0',single?4:3,false)
   if(single)for(const pt of e){
    c.beginPath();c.arc(...screen(pt),3.8,0,Math.PI*2)
    c.fillStyle='#78ffe0';c.fill();c.strokeStyle='#0a1826';c.lineWidth=1.5;c.stroke()
   }
  }
  const a=liftPins.children[i]
  a.hidden=x<7||x>w-12||y<57||y>h-63
  if(a.hidden)continue
  // Park the label past the hall end, with a leader on the west of the
  // openings. The shaft is shorter than its lobby, especially on 2F.
  const side=single||x+150>w-41&&x>155?-1:1
  const toHall=screen([17900,41250])[1]-y
  const edge=single?hall.outline.map(pt=>screen(pt)[1]):null
  const clearance=single?Math.abs((i?Math.min(...edge):Math.max(...edge))-y)+36:Math.abs(screen(p.entrance?.[0]||[l,i===0?b:t])[1]-y)+29
  const want=Math.sign(toHall)*Math.min(Math.abs(toHall)*.59,clearance)
  const dy=Math.max(62,Math.min(h-67,y+want))-y
  const labelX=single?Math.max(w<500?119:136,screen([l,0])[0]-14):x+side*14
  a.style.top=(y+dy)+'px';a.style.left=labelX+'px'
  a.classList.toggle('left',side<0)
  a.setAttribute('aria-pressed',String(liftTarget===p.id))
  c.beginPath();c.moveTo(x,y)
  if(single)c.lineTo(Math.min(x,labelX),y)
  c.lineTo(labelX,y+dy);c.strokeStyle='#78ffdb';c.lineWidth=1.4;c.stroke()
  c.beginPath();c.arc(x,y,4.3,0,Math.PI*2);c.fillStyle='#58ffdc';c.fill()
  c.lineWidth=2;c.strokeStyle='#07251d';c.stroke()
 }
 const [wx,wy]=screen([17900,41250]),gate=liftPins.lastElementChild
 gate.hidden=level!==1||wx<55||wx>w-20||wy<60||wy>h-64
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
 if(fitLift&&liftTarget)showLiftPlan(w,h,x,y,sx,sy,inset)
 if(studyZoom){
  const [u,v,j,k]=studyZoom
  const original=Math.min((w-inset-22)/sx,(h-116)/sy)
  mag=Math.max(.63,Math.min(32,Math.min((w-inset-44)/(j-u),(h-152)/(k-v))/original))
  // The stored north edge is a maximum Y. The drawing centre is y - sy/2.
  pan=[(x+sx/2-(u+j)/2)*mag*original+inset/2-11,((v+k)/2-y+sy/2)*mag*original]
 }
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
   if(annexTarget&&k==='grid')c.setLineDash([6/s,5/s])
   c.strokeStyle=col;c.globalAlpha=k==='grid'?.57:.98;c.lineWidth=width/s*Math.min(1.4,Math.pow(mag,.13))
   c.beginPath()
   for(const l of plan.layers[k]||[]){
    c.moveTo(l[0][0],l[0][1]);for(let j=1;j<l.length;j++)c.lineTo(l[j][0],l[j][1])
   }
   c.stroke()
   if(annexTarget&&k==='grid')c.setLineDash([])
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
function drawingBounds(main){
 // A calibrated photograph may be cropped inside the outer landings.
 // Fit the drawing and the image together without shifting the image origin.
 const [left,top,width,height]=main.box
 let l=left,t=top,r=l+width,b=t-height
 for(const key of ['cad','access','roof']){
  for(const line of main.layers[key]||[])for(const [x,y] of line){
   l=Math.min(l,x);t=Math.max(t,y);r=Math.max(r,x);b=Math.min(b,y)
  }
 }
 return [l,t,r-l,t-b]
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
  const isDoor=westDoorLine(f),access=main.layers.access||[]
  const layers={...main.layers,access:access.filter(l=>!isDoor(l)),liftDoor:access.filter(isDoor)}
  plan={...(alt||main),layers,main:drawingBounds(main)}
  canvas.dataset.doorLines=layers.liftDoor.length
  $('#planIssue').textContent='';$('#scale').hidden=false
  canvas.dataset.source=f+'-'+variant;draw();paintStudy()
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
 $('#floorPanel').innerHTML='<h3><span>'+r.f+'F</span>'+r.name+'</h3><p class="minor">'+v.source+'　·　'+num(r.entities)+' 个图元　·　'+r.dimensions+' 条尺寸</p><div class="legend">'+['轴网与柱','轮廓与墙','交通与门窗','洞口与平台',...([3,4,5,6,8].includes(level)?['西侧电梯门']:[])].map((s,i)=>'<span><i style="--c:'+Object.values(styles)[i][0]+'"></i>'+s+'</span>').join('')+'</div><div class="grid">'+cells.map(([k,v,u])=>'<div><small>'+k+'</small><strong>'+v+'</strong><span>'+u+'</span></div>').join('')+'</div><p class="warn">'+v.over+' / '+v.n+' 个留出点超过 30 mm。'+(r.model!==r.z?'V4 标高差 '+(r.model>r.z?'+':'')+num(r.model-r.z)+' mm。':'')+'</p><p>'+r.notes.join(' ')+'</p><p class="minor">面积口径　'+r.scope+'。</p><div class="details">'+'<button id="toModel" class="btn">在 V4 上试叠 '+icon('cube')+'</button></div>'
 if(status.public){
  $('.legend').insertAdjacentHTML('beforeend','<span><i style="--c:#ffa294"></i>V4 投影</span>')
  $('#toModel').insertAdjacentHTML('afterend','<button class="btn" id="whatPlan">怎样看图 '+icon('info')+'</button>')
  $('#whatPlan').onclick=()=>show('<h2>怎样看图</h2><p>红色只含旧模型的部分投影和参考框，按暂定坐标叠合。完整楼梯与电梯井请在总览的「楼梯与电梯」查看。单独点 CAD 可以只看正在还原的线稿。浅蓝色短线是西侧电梯门，未画短线的层保留图纸开口。切换底图编号会改变对应的核查点和折痕区域。</p><h3>留出点</h3><p>配准图纸时，留下一些点不参与拟合，用来观察局部偏差。放大可看轴号和偏差，橙点超过 30 mm。各照片的复核点不同，不能用中位偏差比较楼层的还原完成度。</p><h3>使用范围</h3><p>本站只展示简化后的研究图，不能用来放样或导航。面积为图注与阶段推定，尚未做实测验收。</p>')
 }
 const note=document.createElement('p')
 note.className='entryNote'
 $('#floorPanel .legend').after(note)
 hallInfo()
 const detail=document.createElement('button')
 detail.textContent='楼梯与电梯';detail.className='btn';detail.id='studyFromPlan'
 detail.onclick=()=>{history.replaceState(null,'','#scene');openStudy(liftTarget?'L':level<5?'E':'N',level)}
 $('#floorPanel .details').appendChild(detail)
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
$('#floors').onclick=e=>{
 const b=e.target.closest('button');if(!b||!status)return
 const floor=+b.dataset.floor
 if(annexTarget&&floor<=3){openAnnex(annexTarget,floor);return}
 const target=liftTarget;loadPlan(floor)
 if(target){liftTarget=target;fitLift=true;liftUI();pinLobby()}
 building.floor=level;buildingUI()
}
$('#planMode').onclick=e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.plan;active('#planMode button','plan',mode);hallInfo();draw()}
$('#fold').onclick=e=>{risk=!risk;e.currentTarget.classList.toggle('on',risk);e.currentTarget.setAttribute('aria-pressed',String(risk));e.currentTarget.textContent=risk?'隐藏折痕':'显示折痕';draw()}
function reset(){
 if(liftTarget&&location.hash.startsWith('#lobby-'))history.replaceState(null,'','#plans')
 studyZoom=null;leaveAnnex();liftTarget='';fitLift=false;liftUI();pan=[0,0];mag=1;draw()
}
function magnify(v,x=0,y=0){
 fitLift=false;studyZoom=null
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
 else{studyZoom=null;pan[0]+=e.clientX-x;pan[1]+=e.clientY-y;draw()}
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
  if(lobbyLink(key))return
  if(/^annex-[123]-[ns]$/.test(key)){openAnnex(key.at(-1),+key[6],true);return}
  if(/^(stairs|lifts)(?:-[1-8](?:-[ens]|-v4)?)?$/.test(key)){
   history.replaceState(null,'','#'+key);studyLink();return
  }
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
 if(endTarget){
  if(atEnd)endTarget.reached=true
  else if(endTarget.reached||scrollY<endTarget.start-1)endTarget=null
 }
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
window.addEventListener('hashchange',()=>location.hash==='#west-lifts'?showEntrance(false):studyLink()||annexLink()||lobbyLink()||jumpTo(location.hash.slice(1),true))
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
  const [,floor,wing]=go.split('-')
  const label=go.endsWith('-v4')?'对照井道与楼梯平台':go.startsWith('stairs-')?'核对 '+floor+'F '+titleOf[wing.toUpperCase()]:go.startsWith('lifts-')?'查看 '+floor+'F 电梯井':go==='stairs'?'核对楼梯':go==='lifts'?'查看贯通井道':go==='records'?'定位这条记录':go==='west'?'查看西门电梯间':go==='plans'?'查看楼层图纸':/^[1-8]$/.test(go)?'查看 '+go+'F 图纸':'查看实拍对照'
  const related=markup(article,'button','related',(go.startsWith('lobby-')?'查看 '+floor+'F '+({n:'北侧',s:'南侧',both:'两侧'})[wing]+'候梯厅':go.startsWith('annex-')?'查看 '+floor+'F '+(wing==='n'?'北':'南')+'附翼 C 梯':label)+' ')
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
    if(/^#(stairs|lifts)/.test(location.hash))requestAnimationFrame(studyLink)
    else if(location.hash.startsWith('#annex-'))requestAnimationFrame(annexLink)
    else if(location.hash.startsWith('#lobby-'))requestAnimationFrame(()=>lobbyLink())
    else if(location.hash==='#west-lifts')requestAnimationFrame(()=>showEntrance(false))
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
