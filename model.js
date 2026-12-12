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
export async function renderModel(el,rev){
 const canvas=el.querySelector('#mesh'), gl=canvas.getContext('webgl',{antialias:true,preserveDrawingBuffer:false,alpha:true,premultipliedAlpha:false})
 const c=el.querySelector('#draft'),ctx=c.getContext('2d')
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
   return {paths:[...paths.values()],hull,dz:(levels[i].model-levels[i].z)/1000}
  })
  queue()
 }
 const res=await fetch('v4.bin?v='+rev)
 if(!res.ok)throw Error(res.status)
 const bin=await res.arrayBuffer(),data=new DataView(bin)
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
 let ptr=0
 for(let i=0;i<9;i++){
  const t=data.getUint32(ptr,true),l=data.getUint32(ptr+4,true);ptr+=8
  const raw=new Uint8Array(bin,ptr,10*(t+l));let buffer
  if(gl){buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,raw,gl.STATIC_DRAW)}
  const support=new Map(),lines=[]
  for(let j=t;j<t+l;j++){
   const k=ptr+j*10,x=data.getInt16(k,true)/256,y=data.getInt16(k+2,true)/256,z=data.getInt16(k+4,true)/256
   if(!gl)lines.push([x,y,z])
   const id=Math.floor(x/5)*500+Math.floor(y/5),bucket=support.get(id)||[x,y,z,x,y,z]
   bucket[0]=Math.min(x,bucket[0]);bucket[1]=Math.min(y,bucket[1]);bucket[2]=Math.min(z,bucket[2])
   bucket[3]=Math.max(x,bucket[3]);bucket[4]=Math.max(y,bucket[4]);bucket[5]=Math.max(z,bucket[5]);support.set(id,bucket)
  }
  view.push({i,buffer,t,l,lines,hull:[...support.values()]})
  ptr+=raw.length
 }
 if(ptr!==bin.byteLength)throw Error('模型不完整')
 let w=0,h=0,pr=1,f=0,mode='split',blue=false,yaw=-2.57,pitch=.49,space=9,target=9,zoom=1,pan=[0,0],frame=0,count=0,shown=true
 const ax=gl&&['xyz','normal','kind'].map(x=>gl.getAttribLocation(program,x))
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)')
 function draw(){
  frame=0
  if(!shown||document.hidden||!w||!h)return
  if(reduce.matches||Math.abs(space-target)<.04)space=target
  else space+=(target-space)*.17
  const A=Math.cos(yaw),B=Math.sin(yaw),C=Math.cos(pitch),D=Math.sin(pitch)
  const R=[-B,A,0],U=[-A*D,-B*D,C],N=[A*C,B*C,D]
  const list=view.filter(q=>mode!=='solo'||q.i+1===f)
  const cad=showCad&&vectors[f-1]
  let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity
  for(const row of list){
   const z0=row.i*space;row.lift=z0
   const layers=[{box:row.hull,offset:z0}]
   if(cad&&row.i+1===f)layers.push({box:cad.hull,offset:z0+(byFloor?cad.dz:0)})
   for(const {box,offset} of layers)for(const b of box){
    const xr=R[0]*b[0],yr=R[0]*b[3],xt=R[1]*b[1],yt=R[1]*b[4]
    const a=U[0]*b[0],aa=U[0]*b[3],t=U[1]*b[1],tt=U[1]*b[4]
    xmin=Math.min(xmin,Math.min(xr,yr)+Math.min(xt,yt));xmax=Math.max(xmax,Math.max(xr,yr)+Math.max(xt,yt))
    ymin=Math.min(ymin,Math.min(a,aa)+Math.min(t,tt)+(b[2]+offset)*C)
    ymax=Math.max(ymax,Math.max(a,aa)+Math.max(t,tt)+(b[5]+offset)*C)
   }
  }
  const focus=centerWest&&lifts?.length===2
  const scale=zoom*(focus?Math.min((w-12)/46,(h-26)/62):Math.min((w-14)/(xmax-xmin),(h-20)/(ymax-ymin)))
  const mid=focus?[-21.3,0,2.05]:null
  const cx=w/2+pan[0]-(focus?dot(R,mid):(xmax+xmin)/2)*scale,cy=h/2+pan[1]+(focus?dot(U,mid):(ymax+ymin)/2)*scale
  const proj=(p,z=0)=>[cx+scale*dot(R,p),cy-scale*(dot(U,p)+z*C)]
  ctx.setTransform(pr,0,0,pr,0,0);ctx.clearRect(0,0,w,h)
  if(mode!=='solo'){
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
     gl.uniform1f(uniform.accent,!cad&&hi&&mode!=='solo'?1:0)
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
     const p=proj(q.lines[i],q.lift),q2=proj(q.lines[i+1],q.lift)
     ctx.moveTo(...p);ctx.lineTo(...q2)
    }
    ctx.stroke()
   }
  }
  ink.setTransform(pr,0,0,pr,0,0);ink.clearRect(0,0,w,h)
  if(cad){
   const colors={cad:'#6cf3d3',access:'#ffbc7b',roof:'#71bbff'}
   ink.lineJoin='round';ink.lineWidth=w<500?1:1.35
   for(const {cat,z,path} of cad.paths){
    const line=new Path2D()
    line.addPath(path,new DOMMatrix([scale*R[0],-scale*U[0],scale*R[1],-scale*U[1],cx,cy-(z+view[f-1].lift+(byFloor?cad.dz:0))*C*scale]))
    ink.strokeStyle=colors[cat];ink.stroke(line)
   }
  }
  if(lifts){
   ink.save()
   ink.font='600 12px system-ui';ink.textBaseline='middle'
   for(let i=0;i<lifts.length;i++){
    const row=lifts[i],[x1,y1,x2,y2]=row.model
    const pt=(x,y)=>proj([(x-35850)/1000,(y-41250)/1000,2.05])
    const [x,y]=pt((x1+x2)/2,(y1+y2)/2)
    if(x<0||x>w||y<0||y>h)continue
    ink.fillStyle='#63f9dc55';ink.strokeStyle='#6ff3d0';ink.lineWidth=1.8
    ink.beginPath();ink.moveTo(...pt(x1,y1))
    for(const p of [[x1,y2],[x2,y2],[x2,y1]])ink.lineTo(...pt(...p))
    ink.closePath();ink.fill();ink.stroke()
    const txt='V4 · '+row.label,k=Math.ceil(ink.measureText(txt).width)+20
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
  el.dataset.lifts=lifts?'v4':'off'
  el.dataset.frames=++count;el.dataset.engine=gl?'webgl':'canvas'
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
 function reset(){centerWest=false;yaw=-2.57;pitch=mode==='solo'?.9:.49;zoom=1;pan=[0,0];queue()}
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
 return {projectLines,west(){centerWest=true;yaw=-Math.PI/2;pitch=1.32;zoom=1;pan=[0,0];queue()},set(state){
    lifts=state.west||null
    if(!lifts&&centerWest)reset()
    f=state.floor;blue=state.line;showCad=state.overlay;byFloor=state.byFloor
    if((mode==='solo')!==(state.mode==='solo')){mode=state.mode;reset()}
    mode=state.mode;target=mode==='split'?state.gap:0
    if(mode==='solo')space=target
    queue()
   },zoom(v){zoom=clamp(zoom*v,.65,5);queue()},reset,
   kind:gl?'V4':'V4 · 线框兼容模式'}
}
