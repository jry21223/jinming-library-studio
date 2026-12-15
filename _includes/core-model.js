/* True V4 face fragments. Positions in Blender axes with 256 display units per metre. */
const VERT=`precision highp float;
attribute vec3 xyz,normal;
attribute float kind;
uniform vec3 R,U,N;
uniform vec2 scale,shift;
uniform float offset;
varying vec3 p,n;
varying float k;
void main(){
 p=xyz/256.;
 n=normal/127.; k=kind;
 vec3 q=p+vec3(0.,0.,offset);
 gl_Position=vec4(vec2(dot(q,R),dot(q,U))*scale+shift, -dot(q,N)/420.,1.);
}`
const FRAG=`precision highp float;
uniform vec3 N;
uniform float edges,accent,fade,blueprint;
varying vec3 p,n;
varying float k;
void main(){
 if(edges>0.5){
  vec3 color=mix(vec3(.51,.78,1.),vec3(.55,1.,.86),accent);
  if(k>1.5 && k<2.5)color=mix(vec3(1.,.79,.45),color,accent);
  gl_FragColor=vec4(color,mix(.34+.36*accent,.85,blueprint)*fade);
 }else{
  vec3 norm=normalize(n)*(gl_FrontFacing?1.:-1.);
  float diffuse=max(0.,dot(norm,normalize(vec3(-.8,.14,.85))));
  float sun=pow(.5+.5*dot(norm,normalize(vec3(-.85,.2,.74))),1.85);
  float rim=pow(1.-abs(dot(norm,N)),2.);
  float sky=norm.z*.5+.5;
  float height=clamp(p.z/44.,0.,1.);
  vec3 shadow=vec3(.094,.18,.28);
  vec3 ivory=vec3(.81,.903,.97);
  vec3 glass=vec3(.035,.106,.18)+vec3(.01,.19,.30)*height;
  vec3 color=mix(shadow,ivory,clamp(.06+.52*sun+.12*diffuse+.24*sky,0.,1.));
  color+=vec3(.02,.06,.08)*height+rim*vec3(.08,.14,.16);
  if(k<.5)color*=vec3(.72,.83,.93);
  else if(k<1.5){
   color=glass+vec3(.01,.045,.061)*sin(.31*p.z+dot(p.xy,vec2(.033,.1)))+vec3(.12,.205,.235)*rim;
   if(abs(norm.z)<.2 && (length(p.xy)>43.||p.x< -18.)){
    float a=fract(sin(dot(floor(p.xy/5.)+floor(p.zz/4.),vec2(87.,28.)))*4758.);
    color=mix(color,vec3(1.,.71,.40),smoothstep(.74,.98,a)*.8);
   }
  }else if(k<2.5)color=vec3(.72,.46,.24)+vec3(.21,.27,.24)*(diffuse+sky*.21);
  else if(k<3.5)color*=vec3(.38,.57,.72);
  else if(k<4.5)color*=vec3(.50,.67,.77);
  else color+=vec3(.03,.025,.02)*sky;
  color=mix(color,vec3(.027,.83,.75)*(.4+.78*sky+.25*sun),accent*.74);
  color=mix(vec3(.047,.097,.147),color,fade);
  color=mix(color,vec3(.026,.097,.165)*(.68+.33*sky),blueprint*.91);
  gl_FragColor=vec4(color,1.);
 }
}`
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)), dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2]
// Subdivide the verified byte stream by the source object's departure floor.
// All surface bytes are retained. Only doubled wire edges at a cut are skipped.
function parts(bin,book){
 const dv=new DataView(bin),sets=new Map(),base=[]
 let ptr=0,sourceTriangles=0
 function push(key,offset,length,face){
  if(!length)return
  if(!sets.has(key))sets.set(key,{t:[],l:[]})
  sets.get(key)[face?'t':'l'].push(new Uint8Array(bin,offset,length*10))
 }
 for(let i=0;i<9;i++){
  const t=dv.getUint32(ptr,true),l=dv.getUint32(ptr+4,true)
  ptr+=8;base.push(ptr);sourceTriangles+=t
  let cur=0
  const rest=end=>{
   const stop=Math.min(end,t)
   if(cur<stop){push('F'+i,ptr+cur*10,stop-cur,true);cur=stop}
   if(cur<end){push('F'+i,ptr+cur*10,end-cur,false);cur=end}
  }
  for(const [start,n,raw] of book?.bands[i]||[]){
   if(start<cur||start+n>t+l||start<t&&start+n>t)throw Error('梯段索引与模型不一致')
   rest(start)
   const cut=raw.startsWith('-'),g=cut?raw.slice(1):raw,offset=ptr+start*10
   if(!cut)push(g,offset,n,start<t)
   if(+g[0]===i+1)push(g+'c',offset,n,start<t)
   cur=start+n
  }
  rest(t+l);ptr+=(t+l)*10
 }
 if(ptr!==bin.byteLength)throw Error('模型不完整')
 const tops={}
 for(const [key,rows] of Object.entries(book?.tops||{})){
  tops[key]=rows.map(([floor,j])=>{
   const xs=[],ys=[],zs=[]
   for(let k=0;k<6;k++){
    const off=base[floor-1]+j*30+k*10
    xs.push(35850+dv.getInt16(off,true)*1000/256)
    ys.push(41250+dv.getInt16(off+2,true)*1000/256)
    zs.push(dv.getInt16(off+4,true)*1000/256)
   }
   if(Math.min(...zs)!==Math.max(...zs))throw Error('梯面索引不符')
   return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys),zs[0],floor]
  })
 }
 const out=[]
 let count=0
 const sum=arr=>arr.reduce((n,v)=>n+v.byteLength,0)/10
 for(const [key,q] of sets){
  const t=sum(q.t),l=sum(q.l),i=key[0]==='F'?+key[1]:+key[0]-1
  if(t%3||l%2)throw Error('梯段索引不完整')
  if(!key.endsWith('c'))count+=t
  if(key[0]!=='F'&&key.length===2){
   const [n,here,,nt,nl]=book.groups[key]
   if(t!==nt*3||l!==nl*2||tops[key].length!==n||tops[key].filter(v=>v[5]===i+1).length!==here)throw Error('楼梯实面数量不符')
  }
  const raw=new Uint8Array(10*(t+l))
  let at=0
  for(const v of [...q.t,...q.l]){raw.set(v,at);at+=v.length}
  out.push({key,i,t,l,raw})
 }
 if(count!==sourceTriangles)throw Error('重排后面数不符')
 return {out,tops,sourceTriangles:count/3}
}

// Intersect each pair of shared CAD axes with the actual upward V4 surfaces.
// Include only a single verified rectangular landing made from two triangles.
// Do not move the mesh in Z or extrapolate above 8F.
function landingChecks(out,shafts){
 if(!shafts?.shared)return []
 const intervals=[]
 for(let f=1;f<shafts.z.length;f++){
  const pair=[]
  for(const [j,side] of ['N','S'].entries()){
   const row=out.find(r=>r.key===f+side)
   if(!row)return []
   const axes=shafts.shared[j].map(([l,b,r,t])=>[(l+r)/2,(b+t)/2])
   const dv=new DataView(row.raw.buffer,row.raw.byteOffset,row.t*10),faces=[]
   for(let i=0;i<dv.byteLength;i+=30){
    if(dv.getInt8(i+8)!==127)continue
    const z=dv.getInt16(i+4,true)
    if(z!==dv.getInt16(i+14,true)||z!==dv.getInt16(i+24,true))continue
    const top=z*1000/256
    if(top<=shafts.z[f-1]||top>=shafts.z[f])continue
    const tri=[i,i+10,i+20].map(p=>[35850+dv.getInt16(p,true)*1000/256,41250+dv.getInt16(p+2,true)*1000/256])
    const xs=tri.map(p=>p[0]),ys=tri.map(p=>p[1])
    const rect=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]
    if(axes.every(([x,y])=>rect[0]<x&&x<rect[2]&&rect[1]<y&&y<rect[3]))faces.push({tri,top,rect})
   }
   if(faces.length!==2)return []
   const {top,rect}=faces[0]
   const corners=faces.flatMap(({tri})=>tri)
   const span=(x,y)=>corners.filter(p=>p[0]===x&&p[1]===y).length
   const a=span(rect[0],rect[1]),b=span(rect[2],rect[3]),c=span(rect[0],rect[3]),d=span(rect[2],rect[1])
   if(faces[1].top!==top||a!==b||c!==d||a+c!==3||!a||!c||faces.some(({tri})=>new Set(tri.map(String)).size!==3))return []
   pair.push({rect,top,axes,side,f})
  }
  intervals.push(pair)
 }
 return intervals
}

export async function renderModel(el,rev,book,shafts){
 const canvas=el.querySelector('#mesh'), gl=canvas.getContext('webgl',{antialias:true,preserveDrawingBuffer:false,alpha:true,premultipliedAlpha:false})
 // Software WebGL fallbacks can also struggle to tessellate the entire
 // building as one accelerated canvas path. Keep the line pass in 2D.
 const c=el.querySelector('#draft'),ctx=c.getContext('2d',{willReadFrequently:!gl})
 const marks=el.querySelector('#delta'),ink=marks.getContext('2d')
 let showCad=false,byFloor=true,vectors=[],lifts=null,centerWest=false
 function projectLines(book,levels){
  if(book.length!==8||levels.length!==8)throw Error('图层不齐')
  vectors=book.map((row,i)=>{
   let paths=new Map(),hull=[]
   for(const [cat,elev,line] of row){
    const z=elev/1000,k=cat+'-'+z
    if(!paths.has(k))paths.set(k,{cat,z,path:new Path2D()})
    const {path}=paths.get(k)
    let first=true,xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity
    for(const [x0,y0] of line){
     const x=(x0-35850)/1000,y=(y0-41250)/1000
     if(first){path.moveTo(x,y);first=false}else path.lineTo(x,y)
     xmin=Math.min(xmin,x);xmax=Math.max(xmax,x)
     ymin=Math.min(ymin,y);ymax=Math.max(ymax,y)
    }
    hull.push([xmin,ymin,z,xmax,ymax,z])
   }
   return {paths:[...paths.values()].sort((a,b)=>Number(a.cat==='liftDoor')-Number(b.cat==='liftDoor')),hull,dz:(levels[i].model-levels[i].z)/1000}
  })
  queue()
 }
 const res=await fetch('v4.bin?v='+rev)
 if(!res.ok)throw Error(res.status)
 const bin=await res.arrayBuffer()
 if(book&&!book.hash.startsWith(rev))throw Error('模型版本不符')
 const {out,tops,sourceTriangles}=parts(bin,book)
 const landings=landingChecks(out,shafts)
 el.dataset.triangles=sourceTriangles
 let view=[],uniform={},program
 if(gl){
  program=gl.createProgram()
  for(const [kind,src] of [[gl.VERTEX_SHADER,VERT],[gl.FRAGMENT_SHADER,FRAG]]){
   const s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
   gl.attachShader(program,s)
  }
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  for(const k of ['R','U','N','scale','shift','offset','edges','accent','fade','blueprint'])uniform[k]=gl.getUniformLocation(program,k)
 }
 const clips=new Map()
 for(const {key,i,t,l,raw} of out){
  const data=new DataView(raw.buffer)
  let buffer
  if(gl){buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,raw,gl.STATIC_DRAW)}
  const support=new Map(),lines=[]
  for(let j=t;j<t+l;j++){
   const k=j*10,x=data.getInt16(k,true)/256,y=data.getInt16(k+2,true)/256,z=data.getInt16(k+4,true)/256
   if(!gl)lines.push([x,y,z])
   const id=Math.floor(x/5)*500+Math.floor(y/5),bucket=support.get(id)||[x,y,z,x,y,z]
   bucket[0]=Math.min(x,bucket[0]);bucket[1]=Math.min(y,bucket[1]);bucket[2]=Math.min(z,bucket[2])
   bucket[3]=Math.max(x,bucket[3]);bucket[4]=Math.max(y,bucket[4]);bucket[5]=Math.max(z,bucket[5]);support.set(id,bucket)
  }
  const row={key,i,buffer,t,l,lines,hull:[...support.values()]}
  if(key.endsWith('c'))clips.set(key.slice(0,2),row)
  else view.push(row)
 }
 for(const part of view)if(clips.has(part.key))clips.get(part.key).hull=part.hull
 let study='E',slice=false,conflict=false
 let w=0,h=0,pr=1,f=0,mode='split',blue=false,yaw=-2.57,pitch=.49,space=9,target=9,zoom=1,pan=[0,0],frame=0,count=0,shown=true
 const ax=gl&&['xyz','normal','kind'].map(x=>gl.getAttribLocation(program,x))
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)')
 function draw(){
  frame=0
  if(!shown||document.hidden||!w||!h)return
  el.dataset.engine=gl?'webgl':'canvas'
  if(reduce.matches||Math.abs(space-target)<.04)space=target
  else space+=(target-space)*.17
  const A=Math.cos(yaw),B=Math.sin(yaw),C=Math.cos(pitch),D=Math.sin(pitch)
  const R=[-B,A,0],U=[-A*D,-B*D,C],N=[A*C,B*C,D]
  const inspecting=mode==='study',key=f+study
  if(inspecting&&study==='L'){
   if(gl){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}
   drawStack({ctx,ink,w,h,pr,yaw,pitch,zoom,pan,shafts,f,slice,landings:conflict?landings:[]})
   el.dataset.crossings=conflict?landings.flat().reduce((n,p)=>n+p.axes.length,0):0
   el.dataset.study='L';el.dataset.treads='0';el.dataset.cad='off';el.dataset.lifts='stack';el.dataset.frames=++count
   return
  }
  const list=inspecting?(slice?[clips.get(key)]:view.filter(q=>q.key===key)):view.filter(q=>mode!=='solo'||q.i+1===f)
  const cad=!inspecting&&showCad&&vectors[f-1]
  let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity
  for(const row of list){
   const z0=row.i*space;row.lift=z0
   const layers=[{box:row.hull,offset:z0}]
   if(cad&&row.i+1===f&&row.key[0]==='F')layers.push({box:cad.hull,offset:z0+(byFloor?cad.dz:0)})
   for(const {box,offset} of layers)for(const b of box){
    const xr=R[0]*b[0],yr=R[0]*b[3],xt=R[1]*b[1],yt=R[1]*b[4]
    const a=U[0]*b[0],aa=U[0]*b[3],t=U[1]*b[1],tt=U[1]*b[4]
    xmin=Math.min(xmin,Math.min(xr,yr)+Math.min(xt,yt));xmax=Math.max(xmax,Math.max(xr,yr)+Math.max(xt,yt))
    ymin=Math.min(ymin,Math.min(a,aa)+Math.min(t,tt)+(b[2]+offset)*C)
    ymax=Math.max(ymax,Math.max(a,aa)+Math.max(t,tt)+(b[5]+offset)*C)
   }
  }
  const focus=centerWest&&lifts?.length===2
  const scale=zoom*(inspecting ? .88 : 1)*(focus?Math.min((w-12)/46,(h-26)/62):Math.min((w-14)/(xmax-xmin),(h-20)/(ymax-ymin)))
  const mid=focus?[-21.3,0,lifts[0].modelZ/1000]:null
  const cx=w/2+pan[0]-(focus?dot(R,mid):(xmax+xmin)/2)*scale,cy=h/2+pan[1]+(focus?dot(U,mid):(ymax+ymin)/2)*scale
  const proj=(p,z=0)=>[cx+scale*dot(R,p),cy-scale*(dot(U,p)+z*C)]
  ctx.setTransform(pr,0,0,pr,0,0);ctx.clearRect(0,0,w,h)
  if(mode!=='solo'&&!inspecting){
   ctx.strokeStyle='rgba(132,194,227,.14)';ctx.lineWidth=.7;ctx.beginPath()
   for(let i=-10;i<=10;i++){
    for(const [p0,p1] of [[[-120,i*12,-1],[120,i*12,-1]],[[i*12,-120,-1],[i*12,120,-1]]]){
     ctx.moveTo(...proj(p0));ctx.lineTo(...proj(p1))
    }
   }
   ctx.stroke()
  }
  if(gl){
   gl.viewport(0,0,canvas.width,canvas.height)
   gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
   gl.uniform3fv(uniform.R,R);gl.uniform3fv(uniform.U,U);gl.uniform3fv(uniform.N,N)
   gl.uniform2f(uniform.scale,2*scale/w,2*scale/h);gl.uniform2f(uniform.shift,2*cx/w-1,1-2*cy/h)
   gl.uniform1f(uniform.blueprint,blue?1:0)
   for(const edge of [false,true]){
    gl.uniform1f(uniform.edges,edge?1:0)
    if(edge){
     gl.disable(gl.POLYGON_OFFSET_FILL);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
    }else{gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,1);gl.disable(gl.BLEND)}
    for(const {buffer,i,t,l,lift} of list){
     const hi=f===i+1
     gl.uniform1f(uniform.accent,!cad&&hi&&mode!=='solo'&&!inspecting?1:0)
     gl.uniform1f(uniform.fade,cad?(hi?.57:.24):(!f||hi?1:.48))
     gl.uniform1f(uniform.offset,lift)
     gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
     for(let j=0;j<3;j++){gl.enableVertexAttribArray(ax[j]);gl.vertexAttribPointer(ax[j],j===2?1:3,[gl.SHORT,gl.BYTE,gl.UNSIGNED_BYTE][j],false,10,[0,6,9][j])}
     gl.drawArrays(edge?gl.LINES:gl.TRIANGLES,edge?t:0,edge?l:t)
    }
   }
  }else{
   for(const q of list){
    ctx.strokeStyle=f===q.i+1?(cad?'#a5cae65c':'#70ffe6'):f?'#99dafb24':'#9ccff878';ctx.lineWidth=.7
    ctx.beginPath()
    for(let i=0;i<q.lines.length;i+=2){
     if(i&&i%512===0){ctx.stroke();ctx.beginPath()}
     const p=proj(q.lines[i],q.lift),q2=proj(q.lines[i+1],q.lift)
     ctx.moveTo(...p);ctx.lineTo(...q2)
    }
    ctx.stroke()
   }
  }
  ink.setTransform(pr,0,0,pr,0,0);ink.clearRect(0,0,w,h)
  if(cad){
   const colors={cad:'#6cf3d3',access:'#ffbc7b',roof:'#71bbff',liftDoor:'#a6edff'}
   ink.lineJoin='round';ink.lineWidth=w<500?1:1.35
   for(const {cat,z,path} of cad.paths){
    const line=new Path2D()
    line.addPath(path,new DOMMatrix([scale*R[0],-scale*U[0],scale*R[1],-scale*U[1],cx,cy-(z+(f-1)*space+(byFloor?cad.dz:0))*C*scale]))
    ink.lineWidth=(w<500?1:1.35)*(cat==='liftDoor'?1.5:1)
    ink.strokeStyle=colors[cat];ink.stroke(line)
   }
  }
  if(lifts){
   ink.save()
   ink.font='600 12px system-ui';ink.textBaseline='middle'
   for(let i=0;i<lifts.length;i++){
    const row=lifts[i],[x1,y1,x2,y2]=row.model
    const pt=(x,y)=>proj([(x-35850)/1000,(y-41250)/1000,row.modelZ/1000])
    const [x,y]=pt((x1+x2)/2,(y1+y2)/2)
    if(x<0||x>w||y<0||y>h)continue
    ink.fillStyle='#63f9dc55';ink.strokeStyle='#6ff3d0';ink.lineWidth=1.8
    ink.beginPath();ink.moveTo(...pt(x1,y1))
    for(const p of [[x1,y2],[x2,y2],[x2,y1]])ink.lineTo(...pt(...p))
    ink.closePath();ink.fill();ink.stroke()
    // row.model is the V4 waiting lobby floor, not the paper shaft footprint.
    const txt=row.id==='NA'?'V4 · 北侧候梯厅':'V4 · 南侧候梯厅'
    const k=Math.ceil(ink.measureText(txt).width)+20
    const side=x+k+21>w?-1:1
    const top=Math.min(h-16,Math.max(16,y+(i?1:-1)*14))
    const u=Math.max(1,Math.min(w-k-1,x+(side<0?-k-18:18)))
    ink.lineWidth=1.3;ink.beginPath();ink.moveTo(x,y);ink.lineTo(side<0?u+k:u,top);ink.stroke()
    ink.beginPath();ink.arc(x,y,3.8,0,Math.PI*2);ink.fillStyle='#78ffdb';ink.fill()
    ink.fillStyle='#09231fee';ink.beginPath();ink.roundRect(u,top-13,k,26,5);ink.fill()
    ink.fillStyle='#b1ffea';ink.fillText(txt,u+10,top)
   }
   ink.restore()
  }
  el.dataset.study=inspecting?key:'off'
  el.dataset.crossings=0
  el.dataset.treads=inspecting?book.groups[key][slice?1:0]:0
  el.dataset.lifts=lifts?'v4':'off'
  el.dataset.frames=++count
  el.dataset.cad=cad?f+'F-'+(byFloor?'v4':'paper'):'off'
  if(space!==target)queue()
 }
 function queue(){if(!frame&&shown)frame=requestAnimationFrame(draw)}
 function size(){
  w=canvas.clientWidth;h=canvas.clientHeight;pr=Math.min(devicePixelRatio||1,2)
  if(!w||!h)return
  for(const item of [c,canvas,marks]){item.width=Math.round(w*pr);item.height=Math.round(h*pr)}queue()
 }
 new ResizeObserver(size).observe(canvas)
 new IntersectionObserver(([e])=>{shown=e.isIntersecting;queue()}).observe(canvas)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)queue()})
 let pts=new Map(),last
 function span(){const [a,b]=pts.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
 canvas.addEventListener('pointerdown',e=>{
  canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY])
  if(pts.size===2)last=span()
 })
 canvas.addEventListener('pointermove',e=>{
  if(!pts.has(e.pointerId))return
  const [x,y]=pts.get(e.pointerId),dx=e.clientX-x,dy=e.clientY-y
  pts.set(e.pointerId,[e.clientX,e.clientY])
  if(pts.size===2){const s=span();zoom=clamp(zoom*s/Math.max(2,last),.65,5);last=s}
  else if(e.shiftKey||e.buttons===2){pan=[pan[0]+dx,pan[1]+dy]}
  else{yaw-=dx*.008;pitch=clamp(pitch+dy*.006,.02,1.56)}
  queue()
 })
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,e=>pts.delete(e.pointerId))
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0016),.65,5);queue()},{passive:false})
 function reset(){
  centerWest=false
  // Mirrored wing views clear the landing wall; see the tread visibility samples.
  yaw=mode==='study'?(study==='L'?-2.79:study==='E'?.39:study==='N'?-1:1):-2.57
  pitch=mode==='study'?(study==='L'?.42:study==='E'?.55:1.10):mode==='solo'?.9:.49
  zoom=1;pan=[0,0];queue()
 }
 canvas.ondblclick=reset
 canvas.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','-','=','+'].includes(e.key))return
  e.preventDefault()
  if(e.key==='Home')reset()
  else if(e.key==='+'||e.key==='='||e.key==='-')zoom=clamp(zoom*(e.key==='-'?.8:1.25),.65,5)
  else{yaw+=e.key==='ArrowLeft'?.15:e.key==='ArrowRight'?-.15:0;pitch=clamp(pitch+(e.key==='ArrowUp'?.1:e.key==='ArrowDown'?-.1:0),.02,1.56)}
  queue()
 }
 size()
 return {projectLines,tops,landings,front(){yaw=-Math.PI;pitch=.09;zoom=1;pan=[0,0];queue()},top(){yaw=-Math.PI/2;pitch=Math.PI/2;zoom=1;pan=[0,0];queue()},west(){centerWest=true;yaw=-Math.PI/2;pitch=1.32;zoom=1;pan=[0,0];queue()},set(state){
    lifts=state.west||null
    if(!lifts&&centerWest)reset()
    f=state.floor;blue=state.line;showCad=state.overlay;byFloor=state.byFloor
    const refocus=(mode==='solo')!==(state.mode==='solo')||(mode==='study')!==(state.mode==='study')||state.mode==='study'&&study!==state.study
    mode=state.mode;study=state.study;slice=state.slice;conflict=state.conflict
    if(refocus)reset()
    target=mode==='split'?state.gap:0
    if(mode==='solo'||mode==='study')space=target
    queue()
   },zoom(v){zoom=clamp(zoom*v,.65,5);queue()},reset,
   kind:gl?'V4':'V4 · 线框兼容模式'}
}
// Orthographic reading of the two west groups. Floor z values are from the
// drawings. The shared prisms denote overlap of the plan references only.
function drawStack({ctx:c,ink,w,h,pr,yaw,pitch,zoom,pan,shafts,f,slice,landings}){
 for(const a of [c,ink]){
  a.setTransform(pr,0,0,pr,0,0);a.clearRect(0,0,w,h)
 }
 const A=Math.cos(yaw),B=Math.sin(yaw),C=Math.cos(pitch),D=Math.sin(pitch)
 const proj=(x,y,z)=>[-B*(x-21825)+A*(y-41250),D*(A*(x-21825)+B*(y-41250))-C*(z-17300)]
 const corners=(r,z)=>[[r[0],r[1],z],[r[2],r[1],z],[r[2],r[3],z],[r[0],r[3],z]]
 const board=[17400,13800,27500,68700],zs=shafts.z
 const points=[...corners(board,zs[0]),...corners(board,zs.at(-1))].map(p=>proj(...p))
 const x=points.map(p=>p[0]),y=points.map(p=>p[1])
 const s=zoom*Math.min((w-48)/(Math.max(...x)-Math.min(...x)),(h-67)/(Math.max(...y)-Math.min(...y)))
 const left=w/2+pan[0]-(Math.max(...x)+Math.min(...x))*s/2
 const top=h/2+pan[1]-(Math.max(...y)+Math.min(...y))*s/2
 const map=p=>{const q=proj(...p);return [left+s*q[0],top+s*q[1]]}
 function path(pts,edge,fill,thick=1){
  c.beginPath()
  pts.forEach((p,i)=>i?c.lineTo(...map(p)):c.moveTo(...map(p)))
  if(pts.length>2)c.closePath()
  if(fill){c.fillStyle=fill;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=thick;c.stroke()}
 }
 const tint=['#60ecd4','#75bdff']
 const pad=[[17800,59770,26400,67730],[17800,14770,26400,22730]]
 for(const [i,z] of zs.entries()){
  const selected=i===f-1
  const from=[21825,22500,z],to=[21825,60000,z]
  c.setLineDash(selected?[]:[3,5])
  path([from,to],selected?'#c3e7ff9c':'#80b9dd36',null,selected?1.4:1)
  c.setLineDash([])
  for(const side of [0,1]){
   const col=tint[side]
   // Level guides are open in the middle, including at each shaft position.
   path(corners(pad[side],z),selected?col:col+'61',null)
  }
 }
 if(!slice){
  for(const j of [0,1])for(const r of shafts.shared[j]){
   const low=corners(r,zs[0]),hi=corners(r,zs.at(-1)),col=tint[j]
   for(let k=0;k<4;k++){
    const a=(k+1)%4
    path([low[k],low[a],hi[a],hi[k]],null,col+['15','22','27','09'][k])
    path([low[k],hi[k]],col+'ad')
   }
   path(hi,col,col+'6b')
   path(low,col,null)
  }
 }
 for(const [i,z] of zs.entries()){
  const selected=i===f-1
  shafts.levels[i].forEach((item,j)=>{
   for(const r of item.boxes)path(corners(r,z),selected?'#fffacb':tint[j]+(slice?'fe':'bd'),selected?'#ffe7915a':tint[j]+'20',selected?2:1)
   for(const segment of item.liftDoors)path(segment.map(p=>[...p,z]),selected?'#ffbb63':'#ffcf93ca',null,selected?3.5:2)
  })
 }
 if(landings.length){
  const active=Math.min(f,landings.length)
  c.save()
  for(const {rect,top,axes,f:lower} of landings.flat()){
   const hot=active===lower
   path(corners(rect,top),hot?'#ffb19b':'#ff8f868c',hot?'#fa684dcc':'#ff634143',hot?1.7:1)
   for(const [x,y] of axes){
    const [u,v]=map([x,y,top])
    c.beginPath();c.arc(u,v,hot?3.4:2,0,Math.PI*2)
    c.fillStyle=hot?'#fff0e1':'#ff8c80';c.fill()
    c.strokeStyle=hot?'#b83121':'#52212a';c.lineWidth=hot?1.7:.8;c.stroke()
   }
  }
  c.restore()
 }
 function label(text,p,color,em=false){
  const [x,y]=map(p)
  ink.font=(em?'600 ':'')+(w<400?11:13)+'px system-ui';ink.textAlign='center';ink.textBaseline='middle'
  const l=ink.measureText(text).width+12
  if(x<0||x>w||y<0||y>h)return
  const loc=Math.max(l/2,Math.min(w-l/2,x))
  ink.beginPath();ink.roundRect(loc-l/2,y-10,l,20,4)
  ink.fillStyle=em?'#d4fff3':'#0b1929ed';ink.fill()
  ink.fillStyle=color;ink.fillText(text,loc,y)
 }
 for(const [i,z] of zs.entries()){
  if(C*s*4600<22&&i!==f-1)continue
  label((i+1)+'F',[21825,41250,z],i===f-1?'#0d2735':'#bfd3e5',i===f-1)
 }
 for(let j=0;j<2;j++){
  const r=pad[j]
  label(j?'南侧 · 右':'北侧 · 左',[(r[0]+r[2])/2,(r[1]+r[3])/2,zs.at(-1)+2800],tint[j])
 }
 c.textAlign='start';c.textBaseline='alphabetic'
}
