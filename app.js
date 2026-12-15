---
layout: null
---
{% capture core %}{% include core-app.js %}{% endcapture %}{% capture before %}import {renderModel} from './model.js?v=ac3851cfb3'
{% endcapture %}{% capture after %}import {renderModel} from './model.js?v=b1fc521cf5'
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}const building={mode:'split',floor:0,gap:9,line:false,overlay:false,byFloor:true,study:'E',slice:false,conflict:false}
{% endcapture %}{% capture after %}const building={mode:'solid',floor:0,gap:9,line:false,overlay:false,byFloor:true,study:'E',slice:false,conflict:false}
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
// These published records predate a dedicated exterior destination. Keep
// their source fields intact and resolve only the six original log links.
const facadeLogs=new Set([
 'log-20261215144703','log-20261215143729','log-20261215143443',
 'log-20261215124328','log-20261215123953','log-20261215120850'
])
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
{% endcapture %}{% capture after %}{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} view?.set({...building,west:f>0&&f<9&&building.mode==='solo'&&!building.overlay?status.shafts?.levels[f-1]:null,overlay:building.overlay&&vectorRev===status.id})
{% endcapture %}{% capture after %} view?.set({...building,facade,west:f>0&&f<9&&building.mode==='solo'&&!building.overlay?status.shafts?.levels[f-1]:null,overlay:building.overlay&&vectorRev===status.id})
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} if(inStudy()&&/^#(stairs|lifts)/.test(location.hash))history.replaceState(null,'','#scene')
{% endcapture %}{% capture after %} if(location.hash==='#west-facade'||inStudy()&&/^#(stairs|lifts)/.test(location.hash))history.replaceState(null,'','#scene')
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} if(e.key==='Escape')unbig()
{% endcapture %}{% capture after %} if(e.key==='Escape'&&!$('#plates')?.open)unbig()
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
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} studyZoom=null;leaveAnnex();liftTarget='';fitLift=false;liftUI();pan=[0,0];mag=1;draw()
{% endcapture %}{% capture after %} studyZoom=null;planSite=null;leaveAnnex();liftTarget='';fitLift=false;liftUI();pan=[0,0];mag=1;draw()
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} const go={scene:'查看分层模型',plans:'查看楼层图纸',evidence:'查看实拍对照',records:'查看更新记录'}
{% endcapture %}{% capture after %} const go={scene:'查看建筑模型',plans:'查看楼层图纸',evidence:'查看实拍对照',records:'查看更新记录'}
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}  const key=b.dataset.go
{% endcapture %}{% capture after %}  const key=b.dataset.destination||b.dataset.go
  if(key==='west-facade'){showFacade(b.closest('article').id);return}
  if(key.startsWith('core-')){plateKit.link(key);return}
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} const top=scrollY+nodes[i].getBoundingClientRect().top-logTop()
 endTarget=top>=document.documentElement.scrollHeight-innerHeight-1?{index:i,start:scrollY}:null
 if(!initial)history.replaceState(null,'','#'+id)
{% endcapture %}{% capture after %} // A fractional scroll target can leave the selected stamp just below its sticky edge.
 const top=Math.ceil(scrollY+nodes[i].getBoundingClientRect().top-logTop())
 endTarget=top>=document.documentElement.scrollHeight-innerHeight-1?{index:i,start:scrollY}:null
 if(!initial)history.replaceState(null,'','#'+id)
 if(!$('#facadeNote').hidden)buildingUI()
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}window.addEventListener('hashchange',()=>location.hash==='#west-lifts'?showEntrance(false):studyLink()||annexLink()||lobbyLink()||jumpTo(location.hash.slice(1),true))
{% endcapture %}{% capture after %}window.addEventListener('hashchange',()=>{
 if(location.hash==='#west-facade')return showFacade()
 if(!$('#facadeNote').hidden)buildingUI()
 if(location.hash==='#west-lifts')return showEntrance(false)
 studyLink()||annexLink()||lobbyLink()||jumpTo(location.hash.slice(1),true)
})
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}  const related=markup(article,'button','related',(go.startsWith('lobby-')?'查看 '+floor+'F '+({n:'北侧',s:'南侧',both:'两侧'})[wing]+'候梯厅':go.startsWith('annex-')?'查看 '+floor+'F '+(wing==='n'?'北':'南')+'附翼 C 梯':label)+' ')
{% endcapture %}{% capture after %}  const related=markup(article,'button','related',(go.startsWith('lobby-')?'查看 '+floor+'F '+({n:'北侧',s:'南侧',both:'两侧'})[wing]+'候梯厅':go.startsWith('annex-')?'查看 '+floor+'F '+(wing==='n'?'北':'南')+'附翼 C 梯':label)+' ')
  if(go.startsWith('core-'))related.textContent='对照 '+floor+'F '+({na:'西北',nb:'东北',sa:'西南',sb:'东南'})[wing]+'厅 '
  if(go==='west-facade'||(go==='west'||go==='outside')&&facadeLogs.has(id)){
   related.dataset.destination='west-facade';related.textContent='查看西门外观 '
  }
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}    else if(location.hash==='#west-lifts')requestAnimationFrame(()=>showEntrance(false))
{% endcapture %}{% capture after %}    else if(location.hash==='#west-lifts')requestAnimationFrame(()=>showEntrance(false))
    else if(location.hash==='#west-facade')requestAnimationFrame(()=>showFacade())
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}  $('#linkStatus').textContent='已同步 '+date(status.time).slice(11);$('#sync').classList.remove('wait')
{% endcapture %}{% capture after %}  const label=location.protocol==='file:'?'已同步 ':'更新于 '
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