---
layout: null
---
{% capture core %}{% include core-app.js %}{% endcapture %}{% capture before %}import {renderModel} from './model.js?v=ac3851cfb3'
{% endcapture %}{% capture after %}import {renderModel} from './model.js?v=c353ab4588'
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}const building={mode:'split',floor:0,gap:9,line:false,overlay:false,byFloor:true,study:'E',slice:false,conflict:false}
{% endcapture %}{% capture after %}const building={mode:'solid',floor:0,gap:9,line:false,overlay:false,byFloor:true,study:'E',slice:false,conflict:false}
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
 $('#model .eyebrow').textContent=on?(lift?'井道对照':'楼梯对照'):view&&view.kind!=='V4'?'建筑线框':'建筑模型'
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} if(inStudy()&&(!building.floor||building.floor===9))building.mode='split'
{% endcapture %}{% capture after %} const f=building.floor
 if(f===9||!f){
  building.overlay=false
  if(inStudy())building.mode='split'
 }
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} const f=building.floor
 if(f===9||!f)building.overlay=false
{% endcapture %}{% capture after %}{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} const go={scene:'查看分层模型',plans:'查看楼层图纸',evidence:'查看实拍对照',records:'查看更新记录'}
{% endcapture %}{% capture after %} const go={scene:'查看建筑模型',plans:'查看楼层图纸',evidence:'查看实拍对照',records:'查看更新记录'}
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} const top=scrollY+nodes[i].getBoundingClientRect().top-logTop()
{% endcapture %}{% capture after %} // A fractional scroll target can leave the selected stamp just below its sticky edge.
 const top=Math.ceil(scrollY+nodes[i].getBoundingClientRect().top-logTop())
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
{% endcapture %}{% assign core = core | replace_first: before, after %}{{ core }}