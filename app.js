---
layout: null
---
{% capture core %}{% include core-app.js %}{% endcapture %}{% capture before %}import {renderModel} from './model.js?v=ac3851cfb3'
{% endcapture %}{% capture after %}{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}const building={mode:'split',floor:0,gap:9,line:false,overlay:false,byFloor:true,study:'E',slice:false,conflict:false}
{% endcapture %}{% capture after %}const building={mode:'solid',floor:0,gap:9,line:false,overlay:false,byFloor:true,study:'E',slice:false,conflict:false}
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} ['靠中庭进厅，另端为窗','两侧墙面退让尺寸不同。南侧外井靠近折痕，门位误差较大。'],
{% endcapture %}{% capture after %} ['靠中庭进厅，另端为窗','两翼入口西扇与弱电间门的试绘开门范围重叠。南侧水间靠近折痕，门宽待核。'],
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}let studyEast=false,studyZoom=null
{% endcapture %}{% capture after %}let studyEast=false,studyZoom=null,planSite=null
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}function openStudy(site='E',floor=level,scroll=true,conflict=false){
{% endcapture %}{% capture after %}function openStudy(site='E',floor=level,scroll=true,conflict=false,east=false){
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} studyEast=false
{% endcapture %}{% capture after %} studyEast=east&&'NS'.includes(site)
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} const m=location.hash.match(/^#(lifts|stairs)(?:-([1-8])(?:-([ens]|v4))?)?$/)
 if(!m)return false
 if(m[3]&&(m[1]==='lifts')!==(m[3]==='v4'))return false
 openStudy(m[1]==='lifts'?'L':(m[3]||'e').toUpperCase(),Number(m[2])||(m[1]==='lifts'?1:3),true,m[3]==='v4')
{% endcapture %}{% capture after %} const m=location.hash.match(/^#(lifts|stairs)(?:-([1-8])(?:-([ens]|v4)(-b)?)?)?$/)
 if(!m)return false
 if(m[3]&&(m[1]==='lifts')!==(m[3]==='v4')||m[4]&&!['n','s'].includes(m[3]))return false
 openStudy(m[1]==='lifts'?'L':(m[3]||'e').toUpperCase(),Number(m[2])||(m[1]==='lifts'?1:3),true,m[3]==='v4',!!m[4])
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} $('.progress').hidden=on
 $('#model').classList.toggle('inspecting',on)
 for(const name of ['studyTypes','studyTools','studyCaption'])ID(name).hidden=!on
 for(const button of $$('#rail button'))button.hidden=on&&['0','9'].includes(button.dataset.f)
 $('#model .eyebrow').textContent=on?(lift?'CAD / 井道':'V4 / 梯段'):view&&view.kind!=='V4'?'V4 线框':'V4 / 空间基准'
{% endcapture %}{% capture after %} $('.progress').hidden=on
 $('.process').hidden=on
 $('#model').classList.toggle('inspecting',on)
 $('#model').classList.toggle('blueprint',(on&&lift)||(!on&&building.overlay))
 $('#model').dataset.mode=building.mode
 for(const name of ['studyTypes','studyTools','studyCaption'])ID(name).hidden=!on
 for(const button of $$('#rail button'))button.hidden=on&&['0','9'].includes(button.dataset.f)
 $('#model .eyebrow').textContent=on?(lift?'西侧井道':'V4 楼梯'):view&&view.kind!=='V4'?'V4 线框':'V4 原稿'
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} const bars=compare?[view.landings.flat().length,'块中间平台',view.landings.flat().reduce((n,p)=>n+p.axes.length,0),'处参考轴交点']:lift?['8','层连续定位','4','条井道参考轴']:[String(sum),'整段踏面',String(here),'原层切片保留']
{% endcapture %}{% capture after %} const bars=compare?[view.landings.flat().length,'块中间平台',view.landings.flat().reduce((n,p)=>n+p.axes.length,0),'处参考轴交点']:lift?['8','层连续定位','4','条井道参考轴']:[String(sum),'V4 整段踏面',String(here),'V4 原切片保留']
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} const site=lift?'#lifts-'+f+(building.conflict?'-v4':''):'#stairs-'+f+'-'+s.toLowerCase()
{% endcapture %}{% capture after %} if(studyEast){
  $('#studyHeading').textContent=f+'F · '+(s==='N'?'东北':'东南')+'厅图纸'
  $('#studyCaption').textContent='旧稿仅有一部翼梯 · 东侧 B 梯请看「四厅对照」'
 }
 const site=lift?'#lifts-'+f+(building.conflict?'-v4':''):'#stairs-'+f+'-'+s.toLowerCase()+(studyEast?'-b':'')
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}  reset();studyZoom=pick;mode='mix';active('#planMode button','plan',mode);draw()
{% endcapture %}{% capture after %}  reset();studyZoom=pick;planSite={site:building.study,east:studyEast};mode='mix';active('#planMode button','plan',mode);draw()
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}$('#inStack').onclick=()=>{history.replaceState(null,'','#scene');openStudy('L',level)}
{% endcapture %}{% capture after %}$('#inStack').onclick=()=>{history.replaceState(null,'','#scene');openStudy('L',level)}
// Keep published events immutable. Resolve older links only when both the
// permanent entry ID and the original key agree, including same-second IDs.
const destinations=new Map()
function relate(old,key,ids){
 for(const stamp of ids.split(' '))destinations.set('log-'+stamp+'/'+old,key)
}
relate('west','west-facade','20261215144703 20261215143729 20261215143443')
relate('outside','west-facade','20261215124328 20261215123953 20261215120850')
relate('stairs','core-8-sb-in','20261213233803 20261215022201')
relate('stairs','core-1-sa-up','20261213212537 20261213215303')
relate('stairs-1-s','core-1-sa-up','20261213202614')
relate('stairs','core-2-sb-plan','20261214101500 20261214033056 20261214020300 20261214092854')
relate('stairs','core-2-sa-plan','20261213223032 20261214160712 20261213215338')
relate('stairs','stairs-3-n','20261212194816')
relate('stairs-2-n','core-2-na-plan','20261213172115 20261213162123')
relate('west','core-2-sa-plan','20261215120155')
relate('lifts-4','core-4-nb-plan','20261215075212')
relate('lifts','core-2-na-plan','20261213225609')
relate('hall','core-1-na-plan','20261214032700')
relate('hall','2','20261214020200')
relate('sun','hall','20261215075416')
relate('outside','1','20261214020714 20261214013606')
relate('records','scene','20261215073326 20261215064741')
relate('plans','8','20261214093458 20261213214953')
function relatedLabel(key,example){
 const [kind,floor,wing,flight]=key.split('-')
 const hall={na:'西北',nb:'东北',sa:'西南',sb:'东南'}[wing]
 if(kind==='core'){
  const span=flight==='in'?'从 '+(floor-1)+'F 来':flight==='up'?'上行至 '+(+floor+1)+'F':'本层平面'
  return (example?'示例 · ':'对照 ')+floor+'F '+hall+'厅 · '+span
 }
 if(kind==='stairs')return '核对 V4 '+(floor?floor+'F '+titleOf[wing.toUpperCase()]:'中庭梯')
 if(kind==='lifts')return wing==='v4'?'对照井道与楼梯平台':'查看 '+(floor?floor+'F ':'')+'西侧井道'
 if(kind==='lobby')return '查看 '+floor+'F '+({n:'北侧',s:'南侧',both:'两侧'})[wing]+'候梯厅'
 if(kind==='annex')return '查看 '+floor+'F '+(wing==='n'?'北':'南')+'附翼 C 梯'
 if(/^[1-8]$/.test(key))return '查看 '+key+'F 图纸'
 const pic=status.gallery.find(row=>row[0]===key)
 if(pic)return '实拍 · '+pic[2]+' '+pic[1]
 return ({'west-facade':'查看西门外观',west:'查看西门电梯间',records:'定位这条记录',plans:'查看楼层图纸',scene:'查看整馆模型'})[key]||'查看实拍对照'
}
let facadeOrigin=''
function showFacade(origin=''){
 if(!status)return
 unbig();queuedWest=false
 if(origin){
  history.replaceState(null,'','#'+origin)
  history.pushState({facadeOrigin:origin},'','#west-facade')
 }
 facadeOrigin=history.state?.facadeOrigin
 Object.assign(building,{mode:'solid',floor:0,line:false,overlay:false})
 buildingUI();view?.reset()
 if(origin)$('#mesh').focus({preventScroll:true})
 $('#model').scrollIntoView({behavior:'instant',block:'start'})
}
$('#facadeBack').onclick=()=>{
 unbig()
 if(history.state?.facadeOrigin)history.back()
 else if(facadeOrigin&&ID(facadeOrigin))jumpTo(facadeOrigin)
 else location.hash='records'
}
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} if(inStudy()&&(!building.floor||building.floor===9))building.mode='split'
 studyUI()
{% endcapture %}{% capture after %} const f=building.floor
 if(f===9||!f){
  building.overlay=false
  if(inStudy())building.mode='split'
 }
 if(location.hash==='#west-facade'&&(building.mode!=='solid'||f))history.replaceState(null,'','#scene')
 const facade=location.hash==='#west-facade'
 $('#facadeNote').hidden=!facade
 $('#modelTools').hidden=$('#hint').hidden=facade
 studyUI()
 if(facade)$('#mesh').setAttribute('aria-describedby','facadeText')
 else $('#mesh').removeAttribute('aria-describedby')
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} const f=building.floor
 if(f===9||!f)building.overlay=false
{% endcapture %}{% capture after %}{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} $('#toPlan').href=f===9?'#evidence':'#plans'
 $('#hint').textContent=f===9?'屋面 · 机房':f?status.floors[f-1].name:'拖动旋转 · 双击复位'
 view?.set({...building,west:f>0&&f<9&&building.mode==='solo'&&!building.overlay?status.shafts?.levels[f-1]:null,overlay:building.overlay&&vectorRev===status.id})
{% endcapture %}{% capture after %} $('#toPlan').href=f===9?'#evidence':'#plans-'+(f||level)
 $('#hint').textContent=f===9?'屋面 · 机房':f?status.floors[f-1].name:'拖动旋转 · 双击复位'
 view?.set({...building,facade,west:f>0&&f<9&&building.mode==='solo'&&!building.overlay?status.shafts?.levels[f-1]:null,overlay:building.overlay&&vectorRev===status.id})
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} if(b.dataset.mode==='study'){openStudy(building.study,building.floor&&building.floor<=8?building.floor:level,false);return}
 if(inStudy()&&/^#(stairs|lifts)/.test(location.hash))history.replaceState(null,'','#scene')
{% endcapture %}{% capture after %} if(b.dataset.mode==='study'){
  history.replaceState(null,'','#scene')
  openStudy(building.study,building.floor&&building.floor<=8?building.floor:level,false);return
 }
 if(location.hash==='#west-facade'||inStudy()&&/^#(stairs|lifts)/.test(location.hash))history.replaceState(null,'','#scene')
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}$('#toPlan').onclick=e=>{unbig();if(building.floor===9){e.preventDefault();photo('roof')}}
function unbig(){$$('.big').forEach(el=>el.classList.remove('big'))}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')unbig()
{% endcapture %}{% capture after %}$('#toPlan').onclick=e=>{
 unbig()
 if(building.floor===9){e.preventDefault();photo('roof')}
 else if(e.currentTarget.hash===location.hash){e.preventDefault();planLink()}
}
function unbig(restore=false){
 const box=$('.big')
 if(!box)return
 box.classList.remove('big')
 const button=box.querySelector('[data-view=expand],[data-paper=expand]')
 button.setAttribute('aria-pressed','false')
 if(restore)button.focus({preventScroll:true})
}
function expand(button){
 const box=button.closest('#model,#sheet')
 if(box.classList.contains('big'))return unbig(true)
 unbig();box.classList.add('big')
 button.setAttribute('aria-pressed','true');button.focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{
 if(!document.querySelector('dialog[open]')){
  if(e.key==='Escape')unbig(true)
  const box=e.key==='Tab'&&$('.big')
  if(box){
   const items=[...box.querySelectorAll('button:enabled, a[href], input:enabled, select:enabled, [tabindex="0"]')].filter(x=>x.getClientRects().length)
   const first=items[0],last=items.at(-1)
   if(!box.contains(document.activeElement)||document.activeElement===(e.shiftKey?first:last)){
    e.preventDefault();(e.shiftKey?last:first).focus()
   }
  }
 }
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} if(a==='expand')$('#model').classList.toggle('big')
{% endcapture %}{% capture after %} if(a==='expand')expand(b)
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}async function start(){
 try{
{% endcapture %}{% capture after %}async function start(retry=false){
 $('#loading').textContent='正在载入建筑模型'
 try{
  const modelPath='./model.js?v=78582f2093'
  const {renderModel}=await import(retry?modelPath+(modelPath.includes('?')?'&':'?')+'retry='+Date.now():modelPath)
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} }catch(e){$('#loading').innerHTML='模型暂未载入，<button id="again">点击重试</button>';$('#again').onclick=()=>location.reload();console.warn(e.message)}
{% endcapture %}{% capture after %} }catch(e){
  $('#loading').innerHTML='模型暂未载入，<button id="again">点击重试</button>'
  $('#again').onclick=()=>start(true);console.warn(e.message)
 }
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} const visible=!!status?.lobbies?.[level-1]&&!annexTarget&&mode!=='paper'
{% endcapture %}{% capture after %} const visible=!!status?.lobbies?.[level-1]&&!annexTarget&&mode!=='paper'&&mode!=='halls'
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} liftTarget='';fitLift=false;annexTarget=side
{% endcapture %}{% capture after %} liftTarget='';fitLift=false;annexTarget=side;planSite=null
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} studyZoom=null;liftTarget=id;fitLift=true
{% endcapture %}{% capture after %} studyZoom=null;planSite=null;liftTarget=id;fitLift=true
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} liftPins.hidden=true
{% endcapture %}{% capture after %} liftPins.hidden=true
 plateKit.prepare(mode==='halls'&&!!plan?.halls)
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} if(mode!=='cad'&&plan.pic){
{% endcapture %}{% capture after %} if(mode!=='cad'&&mode!=='halls'&&plan.pic){
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}   for(const l of plan.layers[k]||[]){
{% endcapture %}{% capture after %}   for(const l of (mode==='halls'?plan.halls:plan.layers)[k]||[]){
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} if(status.public && mode!=='cad'){
{% endcapture %}{% capture after %} if(mode==='halls')plateKit.paint(c,s,level)
 if(status.public && mode!=='cad'&&mode!=='halls'){
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} paintLifts(w,h)
{% endcapture %}{% capture after %} if(mode!=='halls')paintLifts(w,h)
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}  plan={...(alt||main),layers,main:drawingBounds(main)}
{% endcapture %}{% capture after %}  plan={...(alt||main),layers,main:drawingBounds(main),halls:plateKit.layers(f,r.digest,main.layers,isDoor)}
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} $('#floorPanel .legend').after(note)
{% endcapture %}{% capture after %} $('#floorPanel .legend').after(note);plateKit.legend()
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} detail.onclick=()=>{history.replaceState(null,'','#scene');openStudy(liftTarget?'L':level<5?'E':'N',level)}
{% endcapture %}{% capture after %} detail.onclick=()=>{history.replaceState(null,'','#scene');openStudy(liftTarget?'L':planSite?.site||(level<5?'E':'N'),level,true,false,!!planSite?.east)}
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}$('#floors').innerHTML=Array.from({length:8},(_,i)=>'<button data-floor="'+(i+1)+'">'+(i+1)+'F</button>').join('')
{% endcapture %}{% capture after %}$('#floors').innerHTML=Array.from({length:8},(_,i)=>'<button data-floor="'+(i+1)+'">'+(i+1)+'F</button>').join('')
function planLink(){
 const match=location.hash.match(/^#plans-([1-8])$/)
 if(!match||!status)return false
 const f=+match[1]
 unbig()
 mode='mix';active('#planMode button','plan',mode)
 if(level!==f||variant!=='main')loadPlan(f)
 else reset()
 if(inStudy())building.mode='split'
 building.floor=f;buildingUI()
 $('#plans').scrollIntoView({behavior:'instant',block:'start'})
 return true
}
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} const target=liftTarget;loadPlan(floor)
 if(target){liftTarget=target;fitLift=true;liftUI();pinLobby()}
{% endcapture %}{% capture after %} const target=liftTarget,leavingAnnex=!!annexTarget;loadPlan(floor)
 if(target){liftTarget=target;fitLift=true;liftUI();pinLobby()}
 else if(!leavingAnnex)history.replaceState(null,'','#plans-'+floor)
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} studyZoom=null;leaveAnnex();liftTarget='';fitLift=false;liftUI();pan=[0,0];mag=1;draw()
{% endcapture %}{% capture after %} studyZoom=null;planSite=null;leaveAnnex();liftTarget='';fitLift=false;liftUI();pan=[0,0];mag=1;draw()
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}canvas.onkeydown=e=>{if(e.key==='Home')reset();else if(['+','=','-'].includes(e.key))magnify(e.key==='-'?.75:1.3)}
$$('[data-paper]').forEach(b=>b.onclick=()=>{
 const a=b.dataset.paper
 if(a==='expand')$('#sheet').classList.toggle('big')
{% endcapture %}{% capture after %}canvas.onkeydown=e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return
 if(e.key==='Home')reset()
 else if(['+','=','-'].includes(e.key))magnify(e.key==='-'?.75:1.3)
 else return
 e.preventDefault()
}
$$('[data-paper]').forEach(b=>b.onclick=()=>{
 const a=b.dataset.paper
 if(a==='expand')expand(b)
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} show('<button class="bigshot" aria-label="切换原图大小"><img src="images/'+key+'.webp?v='+status.id+'" alt="'+title+'"></button><div class="caption"><button class="btn" id="next">下一张</button><button class="btn" id="prev">上一张</button><b>'+f+' · '+title+'</b><p>'+name+'　'+t+'　'+(i+1)+' / '+status.gallery.length+'</p><p>'+note+'</p></div>','photo')
{% endcapture %}{% capture after %} show('<button class="bigshot" aria-label="切换原图大小"><img src="images/'+key+'.webp?v='+status.id+'" alt="'+title+'"></button><div class="caption"><button class="btn" id="next">下一张</button><button class="btn" id="prev">上一张</button><b>'+f+' · '+title+'</b><p>'+name+'　'+t+'　'+(i+1)+' / '+status.gallery.length+'</p><p>'+note+'</p></div>','photo')
 const image=$('.bigshot img'),box=image.parentElement
 image.onerror=()=>{
  box.textContent='实拍未载入，点击重试'
  box.className='bigshot failed';box.removeAttribute('aria-label')
  box.onclick=()=>photo(id)
 }
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} const go={scene:'查看分层模型',plans:'查看楼层图纸',evidence:'查看实拍对照',records:'查看更新记录'}
 show('<span class="eyebrow">'+String(i+1).padStart(2,'0')+' / 07　·　估算 '+pct+'%</span><h2>'+name+'</h2><h3>已有成果</h3><p>'+done+'</p><h3>还需核对</h3><p>'+limit+'</p><p class="minor">总进度权重 '+weight+'%　·　包括可复用的 V4 成果</p><a class="btn" href="#'+where+'" id="stageLink">'+go[where]+icon('arrow')+'</a>')
 $('#stageLink').onclick=()=>$('#modal').close()
{% endcapture %}{% capture after %} const go={scene:'查看建筑模型',plans:'查看楼层图纸',evidence:'查看实拍对照',records:'查看更新记录'}
 show('<span class="eyebrow">'+String(i+1).padStart(2,'0')+' / 07　·　估算 '+pct+'%</span><h2>'+name+'</h2><h3>已有成果</h3><p>'+done+'</p><h3>还需核对</h3><p>'+limit+'</p><p class="minor">总进度权重 '+weight+'%　·　包括可复用的 V4 成果</p><a class="btn" href="#'+where+'" id="stageLink">'+go[where]+icon('arrow')+'</a>')
 const link=$('#stageLink')
 if(name==='交互漫游'){
  link.href='#core-2-sb-plan';link.innerHTML='打开四厅对照 '+icon('open')
  link.onclick=e=>{e.preventDefault();$('#modal').close();plateKit.link(link.hash.slice(1))}
 }else link.onclick=()=>$('#modal').close()
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}$('#method').onclick=$('#calc').onclick=why
document.addEventListener('click',e=>{
{% endcapture %}{% capture after %}$('#method').onclick=$('#calc').onclick=why
function overview(){
 unbig()
 if(!status)return
 Object.assign(building,{mode:'solid',floor:0,line:false,overlay:false})
 buildingUI();view?.reset()
}
function renderFocus(text){
 const intro=$('#focusText')
 intro.textContent=text
 if(text!=='从一楼走到二楼东南厅，下一段楼梯在哪里？打开「四厅对照」，在「本层平面」和「上行整段」之间切换。')return
 const button=document.createElement('button')
 button.type='button';button.textContent='「四厅对照」';button.setAttribute('aria-haspopup','dialog')
 button.onclick=()=>plateKit.link('core-2-sb-plan')
 const [before,after]=text.split(button.textContent)
 intro.replaceChildren(before,button,after)
}
// Use the guided example only on a fresh overview. The floor and local
// inspector keep their own context after the visitor makes a selection.
$('#model').addEventListener('click',e=>{
 if(!building.floor&&!inStudy()&&e.target.closest('.psHead .psLaunch')&&$('#focusText button')){
  e.stopPropagation();plateKit.link('core-2-sb-plan')
 }
},true)
function followRecord(button){
 const key=button.dataset.destination||button.dataset.go,id=button.closest('article').id
 if(key==='west-facade')return showFacade(id)
 if(key==='records')return jumpTo(id)
 if(status.gallery.some(row=>row[0]===key))return photo(key)
 // Back should land on the record even when it was reached by scrolling.
 history.replaceState({returnTo:id},'','#'+id)
 if(key.startsWith('core-')){
  history.pushState(null,'','#'+id)
  plateKit.link(key)
  return
 }
 const target=/^[1-8]$/.test(key)?'plans-'+key:key==='west'?'west-lifts':key
 history.pushState(null,'','#'+target)
 if(target==='scene'){
  overview();$('#scene').scrollIntoView({behavior:'instant'})
 }else if(target==='plans')$('#plans').scrollIntoView({behavior:'instant'})
 else routeBoard()
 const model=target==='scene'||/^(stairs|lifts)/.test(target)
 $(model?'#mesh':'#plan').focus({preventScroll:true})
}
document.addEventListener('click',e=>{
 if(e.target.closest('a[href="#scene"]')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)overview()
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} if(b.dataset.go){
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
{% endcapture %}{% capture after %} if(b.dataset.go)followRecord(b)
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} const top=scrollY+nodes[i].getBoundingClientRect().top-logTop()
 endTarget=top>=document.documentElement.scrollHeight-innerHeight-1?{index:i,start:scrollY}:null
 if(!initial)history.replaceState(null,'','#'+id)
 window.scrollTo({top,behavior:initial?'instant':'auto'})
 if(!initial&&document.activeElement!==picker)nodes[i].focus({preventScroll:true})
}
{% endcapture %}{% capture after %} // A fractional scroll target can leave the selected stamp just below its sticky edge.
 const top=Math.ceil(scrollY+nodes[i].getBoundingClientRect().top-logTop())
 endTarget=top>=document.documentElement.scrollHeight-innerHeight-1?{index:i,start:scrollY}:null
 if(!initial)history.replaceState(null,'','#'+id)
 if(!$('#facadeNote').hidden)buildingUI()
 window.scrollTo({top,behavior:initial?'instant':'auto'})
 if((!initial&&document.activeElement!==picker)||history.state?.returnTo===id)nodes[i].focus({preventScroll:true})
}
$('#skipTimeline').onclick=()=>{if(nodes[activeEntry])jumpTo(nodes[activeEntry].id)}
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}window.addEventListener('hashchange',()=>location.hash==='#west-lifts'?showEntrance(false):studyLink()||annexLink()||lobbyLink()||jumpTo(location.hash.slice(1),true))
{% endcapture %}{% capture after %}function routeBoard(){
 if(!status)return
 if(location.hash==='#west-facade')return showFacade()
 if(!$('#facadeNote').hidden)buildingUI()
 if(location.hash==='#west-lifts')return showEntrance(false)
 studyLink()||annexLink()||lobbyLink()||planLink()||jumpTo(location.hash.slice(1),true)
}
window.addEventListener('hashchange',routeBoard)
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}  const [,floor,wing]=go.split('-')
  const label=go.endsWith('-v4')?'对照井道与楼梯平台':go.startsWith('stairs-')?'核对 '+floor+'F '+titleOf[wing.toUpperCase()]:go.startsWith('lifts-')?'查看 '+floor+'F 电梯井':go==='stairs'?'核对楼梯':go==='lifts'?'查看贯通井道':go==='records'?'定位这条记录':go==='west'?'查看西门电梯间':go==='plans'?'查看楼层图纸':/^[1-8]$/.test(go)?'查看 '+go+'F 图纸':'查看实拍对照'
  const related=markup(article,'button','related',(go.startsWith('lobby-')?'查看 '+floor+'F '+({n:'北侧',s:'南侧',both:'两侧'})[wing]+'候梯厅':go.startsWith('annex-')?'查看 '+floor+'F '+(wing==='n'?'北':'南')+'附翼 C 梯':label)+' ')
{% endcapture %}{% capture after %}  const key=destinations.get(id+'/'+go)||go
  const related=markup(article,'button','related',relatedLabel(key,key!==go&&key.endsWith('-plan'))+' ')
  if(key!==go||key==='west-facade')related.dataset.destination=key
  if(key.startsWith('core-')||status.gallery.some(row=>row[0]===key))related.setAttribute('aria-haspopup','dialog')
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} $('#focusText').textContent=a.focus
{% endcapture %}{% capture after %} renderFocus(a.focus)
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}  if(first||next.id!==status.id){
{% endcapture %}{% capture after %}  if(first||next.id!==status.id){
   if(first&&/^#plans-[1-8]$/.test(location.hash))level=+location.hash.at(-1)
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}    if(/^#(stairs|lifts)/.test(location.hash))requestAnimationFrame(studyLink)
    else if(location.hash.startsWith('#annex-'))requestAnimationFrame(annexLink)
    else if(location.hash.startsWith('#lobby-'))requestAnimationFrame(()=>lobbyLink())
    else if(location.hash==='#west-lifts')requestAnimationFrame(()=>showEntrance(false))
    else if(location.hash.startsWith('#log-'))requestAnimationFrame(()=>jumpTo(location.hash.slice(1),true))
    else if(location.hash&&['#scene','#plans','#records','#evidence'].includes(location.hash))requestAnimationFrame(()=>$(location.hash).scrollIntoView({behavior:'instant'}))
   }else toast('已载入最新进度')
  }else if(manual)toast('当前为最新同步版本 · '+date(status.time))
  $('#linkStatus').textContent='已同步 '+date(status.time).slice(11);$('#sync').classList.remove('wait')
{% endcapture %}{% capture after %}    requestAnimationFrame(()=>{
     if(['#scene','#plans','#records','#evidence'].includes(location.hash))$(location.hash).scrollIntoView({behavior:'instant'})
     else routeBoard()
    })
   }else toast('已载入最新进度')
  }else if(manual)toast('当前为最新同步版本 · '+date(status.time))
  const label=location.protocol==='file:'?'已同步 ':'更新于 '
  $('#linkStatus').textContent=label+date(status.time).slice(5).replace('-','.')
  $('#sync').classList.remove('wait')
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} $$('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+key))
{% endcapture %}{% capture after %} $$('nav a').forEach(a=>{
  const current=a.hash==='#'+key
  if(a.classList.contains('on')===current)return
  a.classList.toggle('on',current)
  if(current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')
 })
{% endcapture %}{% assign core = core | replace_first: before, after %}{{ core }}{% include plates-data.js %}{% include plates-levels.js %}{% include plates-paint.js %}{% include plates.js %}{% include plates-plan.js %}