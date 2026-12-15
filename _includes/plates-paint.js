/* PS1 | plates-paint.js */
// Both views consume the same PS1 boxes. Only the display gap changes in the stack.
const teal='#236860',blue='#285674',rust='#99422e',ink='#233743'
const topFace=([x,y,r,t,b,z])=>[[x,y,z],[r,y,z],[r,t,z],[x,t,z]]
const runId=part=>part.from+'-'+(part.layer==='UP'||part.layer==='IN-1'?0:1)
const identity=part=>runId(part)+'-'+part.i
function drawPlate(canvas,cutaway,kind,theta,tilt,focus){
 const {f,h,frame,z}=cutaway,flat=kind==='plan',stack=kind==='stack'
 const W=canvas.clientWidth,H=canvas.clientHeight,q=Math.min(3,devicePixelRatio||1)
 if(!W||!H)return []
 canvas.width=Math.round(W*q);canvas.height=Math.round(H*q)
 const ctx=canvas.getContext('2d'),hits=[],A=Math.sin(theta),B=Math.cos(theta),S=Math.sin(tilt),C=Math.cos(tilt)
 ctx.scale(q,q);ctx.lineJoin='round';ctx.textBaseline='middle';ctx.lineCap='round'
 const project=([x,y,z])=>flat?[x,-y]:[B*x+A*y,(A*x-B*y)*S-C*z]
 const rows=stack?ps.z.map((_,i)=>cut(ps,i+1,h,i===7?'plan':'up')):[cutaway]
 const geometry=[],outlines=[],labels=[],keys=new Set(cutaway.steps.map(identity))
 for(const row of rows){
  const shift=stack?(row.f-1)*1750:0,base=row.z+shift
  if(stack)labels.push([[frame[0],(frame[1]+frame[3])/2,base],row.f])
  for(const well of row.wells)outlines.push({coords:topFace([...well,base,base]),well:true,active:row.f===f})
  for(const [x,y,t] of row.lifts)outlines.push({coords:[[x,y,base],[x,t,base]],active:row.f===f})
  const [x,y,t]=row.door
  outlines.push({coords:[[x,y,base],[x,t,base]],door:true,active:row.f===f})
  if(!flat)for(const bar of row.guards)outlines.push({coords:topFace(bar.map((v,i)=>i>3?v+shift:v)),guard:true,active:row.f===f})
  if(stack&&row.f===8)continue
  for(const p of [...row.steps,...row.landings]){
   const platform=row.landings.includes(p),box=p.box.slice();box[4]+=shift;box[5]+=shift
   const picked=!platform&&identity(p)===focus
   const hot=!stack||(platform?cutaway.landings.some(a=>a.i===p.i&&a.from===p.from):keys.has(identity(p)))
   const col=!hot?['#e1dfd7','#bfbbb0','#ccc8bf','#a39f94']:picked?['#f7c04b','#a15d0e','#df9622','#764400']:p.from===f?['#c9dbe5','#497590','#779ab1',blue]:['#efd0b6','#ac674a','#d08c65',rust]
   geometry.push({p,box,col,picked,platform})
  }
 }
 const pts=outlines.flatMap(o=>o.coords).concat(geometry.flatMap(({box})=>[...topFace(box),...topFace(box).map(([x,y])=>[x,y,box[4]])]),labels.map(l=>l[0]))
 if(flat)pts.push([frame[0],frame[1],z],[frame[2],frame[3],z])
 const xy=pts.map(project),x=xy.map(p=>p[0]),y=xy.map(p=>p[1]),l=Math.min(...x),r=Math.max(...x),a=Math.min(...y),b=Math.max(...y)
 const pad=stack?86:flat?20:32,scale=Math.min((W-pad)/(r-l),(H-(stack?45:flat?18:30))/(b-a))
 const px=v=>{const [x,y]=project(v);return [W/2+(x-(l+r)/2)*scale,H/2+(y-(a+b)/2)*scale]}
 function path(points,fill,line,width=1,closed=true){
  const p=new Path2D();points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));if(closed)p.closePath()
  if(fill){ctx.fillStyle=fill;ctx.fill(p)}
  if(line){ctx.lineWidth=width;ctx.strokeStyle=line;ctx.stroke(p)}return p
 }
 function label(v,name,color,size=12){ctx.fillStyle=color;ctx.font='500 '+size+'px system-ui,sans-serif';ctx.textAlign='center';ctx.fillText(name,...v)}
 if(stack){
  for(const [pt,n] of labels){
   const y=px(pt)[1];path([[40,y],[W-8,y]],null,n===f?'#bf8571':'#e1ddd3',n===f?1.4:.75,false)
  }
 }
 for(const o of outlines){
  const points=o.coords.map(px),color=o.active?teal:'#a6bab1'
  if(o.guard){ctx.setLineDash([3,3]);path(points,null,ink,1);ctx.setLineDash([])}
  else if(o.well){
   path(points,o.active?'#dfece8':null,color,flat?1.4:1)
   if(flat){const [[x,y],,[u,v]]=points;label([(x+u)/2,(y+v)/2],'井',teal,W<300?11:13)}
  }else{
   path(points,null,o.door?(o.active?rust:'#ae9e92'):color,stack?1.5:3,false)
   if(flat&&o.door)label([points[0][0]-25,(points[0][1]+points[1][1])/2],'梯门',rust,11)
  }
 }
 // A box fully behind another on a separating axis must be painted first.
 const order=[],seen=new Set()
 function visit(o){
  if(seen.has(o))return
  seen.add(o)
  if(!flat)for(const v of geometry){
   if(stack&&v.p.from!==o.p.from)continue
   const m=o.box,n=v.box;let behind=false,ahead=false
   for(const [i,j,s] of [[0,2,A],[1,3,-B],[4,5,1]]){
    if(Math.abs(s)<1e-8)continue
    if(n[j]<=m[i])s>0?behind=true:ahead=true
    if(m[j]<=n[i])s>0?ahead=true:behind=true
   }
   if(behind&&!ahead)visit(v)
  }
  order.push(o)
 }
 geometry.forEach(visit)
 for(const {p,box,col,picked,platform} of order){
  const top=topFace(box).map(px),bottom=topFace(box).map(([x,y])=>px([x,y,box[4]]))
  const weight=stack?.45:flat?.8:.68
  function face(points,fill){
   const shape=path(points,fill,col[3],picked&&!stack?1.5:weight)
   hits.push([shape,platform?0:stack?p:cutaway.steps.indexOf(p)+1])
  }
  if(!flat)for(const [i,j,k] of [[A>0?1:3,A>0?2:0,1],[B>0?0:2,B>0?1:3,2]])face([bottom[i],bottom[j],top[j],top[i]],col[k])
  face(top,col[0])
  if(flat&&platform){const [[x,y],,[u,v]]=top;label([(x+u)/2,(y+v)/2],(p.from===f?'+':'−')+Math.abs(box[5]-z)/1000,col[3],u-x<32?10:12)}
 }
 if(flat){
  for(const side of ['IN-1','IN','UP','UP-2']){
   const run=cutaway.steps.filter(s=>s.layer===side);if(!run.length)continue
   const center=({box:[x,y,r,t]})=>px([(x+r)/2,(y+t)/2,z]);const [u,v]=center(run[1]),[,w]=center(run.at(-2)),s=Math.sign(w-v)
   const color=run[0].from===f?blue:rust
   path([[u,v],[u,w],[u-4,w-7*s],[u,w],[u+4,w-7*s]],null,'#fffefa',4,false)
   path([[u,v],[u,w],[u-4,w-7*s],[u,w],[u+4,w-7*s]],null,color,1.6,false)
  }
  if(cutaway.conflict&&cutaway.mode!=='in')path(topFace([...cutaway.conflict,z,z]).map(px),null,'#ad2c26',2)
  ctx.setLineDash([3,3]);for(const rect of cutaway.guards)path(topFace(rect).map(px),null,ink,1.2);ctx.setLineDash([])
  label([W-23,16],'北 ↑',ink,11)
  const L=scale*2000
  path([[12,H-15],[12,H-11],[12+L,H-11],[12+L,H-15]],null,ink,1,false);label([12+L/2,H-23],'2 m',ink,11)
 }
 const centers=labels.map(([pt])=>px(pt)[1])
 for(const [,n] of labels){
  const y=centers[n-1],p=new Path2D()
  const top=n===8?y-22:Math.max(y-22,(y+centers[n])/2)
  const bottom=n===1?y+22:Math.min(y+22,(y+centers[n-2])/2)
  label([18,y],n+'F',n===f?rust:ink)
  p.rect(0,top,44,bottom-top);hits.push([p,n])
 }
 canvas.dataset.parts=geometry.length;canvas.dataset.frame=[f,h,cutaway.mode,kind].join('-')
 return hits.reverse()
}
