---
layout: null
---
{% capture core %}{% include core-model.js %}{% endcapture %}{% capture before %}uniform float offset;
varying vec3 p,n;
varying float k;
{% endcapture %}{% capture after %}uniform float offset,groundPass;
varying vec3 p,n;
varying float k;
varying vec2 clipXY;
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} vec3 q=p+vec3(0.,0.,offset);
 gl_Position=vec4(vec2(dot(q,R),dot(q,U))*scale+shift, -dot(q,N)/420.,1.);
{% endcapture %}{% capture after %} vec3 q=p+vec3(0.,0.,offset);
 if(groundPass>.5)q=vec3(p.xy+p.z*vec2(.35,-.24),0.);
 gl_Position=vec4(vec2(dot(q,R),dot(q,U))*scale+shift, -dot(q,N)/420.,1.);
 clipXY=gl_Position.xy;
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}uniform float edges,accent,fade,blueprint;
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
{% endcapture %}{% capture after %}uniform float edges,accent,fade,blueprint,groundPass,overlay;
varying vec3 p,n;
varying float k;
varying vec2 clipXY;
void main(){
 if(groundPass>.5){
  float shade=1.-smoothstep(.93,1.,max(abs(clipXY.x),abs(clipXY.y)));
  gl_FragColor=vec4(.24,.22,.18,.18*shade);return;
 }
 // Warm stone, inked edges and muted glazing on a paper ground.
 vec3 paper=vec3(.967,.955,.926);
 vec3 ink=vec3(.102,.176,.227);
 vec3 red=vec3(.59,.169,.122);
 if(edges>0.5){
  vec3 edge=mix(ink,red,accent);
  gl_FragColor=vec4(edge,mix(.37+.18*accent,.94,blueprint)*fade);
 }else{
  vec3 norm=normalize(n)*(gl_FrontFacing?1.:-1.);
  float sun=max(0.,dot(norm,normalize(vec3(-.86,.41,1.))));
  float sky=.5+.5*norm.z;
  float h=clamp(p.z/42.,0.,1.);
  vec3 shade=vec3(.38,.36,.325);
  vec3 stone=vec3(1.,.935,.797);
  vec3 color=mix(shade,stone,.16+.59*sun+.29*sky);
  if(k<.5)color*=vec3(.93,.915,.92);
  else if(k<1.5){
   float reflected=.23+.52*h+.15*sun+.07*sky;
   color=mix(vec3(.063,.125,.173),vec3(.475,.601,.642),reflected);
  }else if(k<2.5)color=mix(vec3(.48,.265,.155),vec3(.97,.724,.42),.35*sky+.58*sun);
  else if(k<3.5)color=mix(ink,vec3(.72,.694,.623),.35*sky+.31*sun);
  else if(k<4.5)color*=vec3(.845,.85,.845);
  color=mix(color,red*(.63+.38*sky+.42*sun),.71*accent);
  color=mix(color,paper,blueprint*.94);
  vec3 ground=overlay>.5?vec3(.115,.183,.247):paper;
  gl_FragColor=vec4(mix(ground,color,fade),1.);
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}
export async function renderModel(el,rev,book,shafts){
 const canvas=el.querySelector('#mesh'), gl=canvas.getContext('webgl',{antialias:true,preserveDrawingBuffer:false,alpha:true,premultipliedAlpha:false})
 // Software WebGL fallbacks can also struggle to tessellate the entire
 // building as one accelerated canvas path. Keep the line pass in 2D.
{% endcapture %}{% capture after %}
// Canvas fallback only. Index the same quantised vertices once per source
// group. A surface ID distinguishes real changes of material, normal or floor
// without outlining the diagonal between two coplanar triangles.
function softwareModel(){
 const layer=document.createElement('canvas'),paint=layer.getContext('2d',{willReadFrequently:true})
 const surfaces=[null]
 let pixels,depth,ids
 function mesh(data,t){
  const group=surfaces.length
  const vertices=new Map(),positions=[],indices=new Uint32Array(t),faces=new Uint32Array(t/3),colors=new Map()
  for(let i=0;i<t;i++){
   const k=i*10,x=data.getInt16(k,true),y=data.getInt16(k+2,true),z=data.getInt16(k+4,true)
   const key=x*4294967296+y*65536+z
   if(!vertices.has(key)){vertices.set(key,positions.length);positions.push(x/256,y/256,z/256)}
   indices[i]=vertices.get(key)
   if(i%3)continue
   const tag=data.getUint32(k+6,true)
   if(!colors.has(tag)){
    const n=[data.getInt8(k+6),data.getInt8(k+7),data.getInt8(k+8)]
    const axis=n.findIndex(v=>Math.abs(v)===127)
    const plane=axis>=0&&n.every((v,j)=>!v||j===axis)?axis:-1
    const face={id:surfaces.length,n,kind:data.getUint8(k+9),z:z/256,group,plane}
    colors.set(tag,face);surfaces.push(face)
   }
   // Preserve the exact plane of parallel walls and individual treads.
   const {id,plane}=colors.get(tag)
   faces[i/3]=id*65536+(plane<0?0:data.getUint16(k+plane*2,true))
  }
  return {indices,faces,xyz:Float32Array.from(positions),screen:new Float32Array(positions.length),colors:[...colors.values()]}
 }
 function draw(ctx,list,{w,h,R,U,N,cx,cy,scale,f,cad,blue,accent,whole,moving}){
  // Supersample small views. Bound the reusable buffers on expanded screens.
  const ratio=Math.min(moving?1:2,Math.sqrt((moving?144000:1250000)/(w*h)))
  const width=Math.max(1,Math.round(w*ratio)),height=Math.max(1,Math.round(h*ratio)),s=scale*ratio
  if(layer.width!==width||layer.height!==height||!pixels){
   layer.width=width;layer.height=height;pixels=paint.createImageData(width,height)
   depth=new Float32Array(width*height);ids=new Uint32Array(width*height)
  }
  depth.fill(-Infinity);ids.fill(0)
  const palette=new Uint8ClampedArray(surfaces.length*8)
  for(const {soft,i,lift} of list){
   const {indices,faces,xyz,screen:p,colors}=soft
   const hi=f===i+1,hot=accent&&hi,fade=cad?(hi?.57:.24):(!f||hi?1:.48)
   for(const {id,n,kind,z} of colors){
    // The same light direction and material families as the shader.
    const d=Math.hypot(...n)*(dot(n,N)<0?-1:1),sky=.5+.5*n[2]/d
    const sun=Math.max(0,(-.86*n[0]+.41*n[1]+n[2])/(1.38*d))
    const lit=.16+.59*sun+.29*sky,glass=.23+.52*z/42+.15*sun+.07*sky
    const mix=(a,b,t)=>a+(b-a)*t
    for(let j=0;j<3;j++){
     const paper=[247,244,236][j],ink=[26,45,58][j],red=[150,43,31][j],ground=cad?[29,47,63][j]:paper
     let v=mix([97,92,83][j],[255,238,203][j],lit)
     if(kind===0)v*=.92
     if(kind===1)v=mix([16,32,44][j],[121,153,164][j],glass)
     if(kind===2)v=mix([122,68,40][j],[247,185,107][j],.35*sky+.58*sun)
     if(kind===3)v=mix(ink,[184,177,159][j],.35*sky+.31*sun)
     if(kind===4)v*=.85
     if(hot)v=mix(v,red*(.63+.38*sky+.42*sun),.71)
     v=mix(ground,blue?mix(v,paper,.94):v,fade)
     palette[id*8+j]=v;palette[id*8+4+j]=mix(v,hot?red:ink,fade*(blue?.95:.60))
    }
    palette[id*8+3]=palette[id*8+7]=255
   }
   for(let j=0;j<xyz.length;j+=3){
    const x=xyz[j],y=xyz[j+1],z=xyz[j+2]+lift
    p[j]=cx*ratio+s*(x*R[0]+y*R[1])-.5
    p[j+1]=cy*ratio-s*(x*U[0]+y*U[1]+z*U[2])-.5
    p[j+2]=x*N[0]+y*N[1]+z*N[2]
   }
   raster(indices,faces,p,width,height,depth,ids,whole)
  }
  const rgba=new Uint32Array(pixels.data.buffer),swatches=new Uint32Array(palette.buffer)
  outline(rgba,swatches,ids,width)
  paint.putImageData(pixels,0,0);ctx.drawImage(layer,0,0,w,h)
 }
 function raster(indices,faces,p,width,height,depth,ids,whole){
   for(let j=0;j<indices.length;j+=3){
    const id=faces[j/3]
    let a=indices[j],b=indices[j+1],c=indices[j+2],tmp
    // Only the combined building is closed. Keep both sides at every cut.
    if(whole&&(p[b]-p[a])*(p[c+1]-p[a+1])>=(p[c]-p[a])*(p[b+1]-p[a+1]))continue
    if(p[a+1]>p[b+1]){tmp=a;a=b;b=tmp}
    if(p[b+1]>p[c+1]){tmp=b;b=c;c=tmp}
    if(p[a+1]>p[b+1]){tmp=a;a=b;b=tmp}
    const y0=Math.max(0,Math.ceil(p[a+1])),end=Math.min(height,Math.ceil(p[c+1]))
    if(y0>=end)continue
    const ab=p[b]-p[a],ac=p[c]-p[a],dy=p[c+1]-p[a+1],mid=p[b+1]-p[a+1]
    const det=ab*dy-ac*mid
    if(!det)continue
    const dz=( (p[b+2]-p[a+2])*dy-(p[c+2]-p[a+2])*mid )/det
    const dx=ac/dy,dzdy=(p[c+2]-p[a+2])/dy
    // Sample pixel centres in half-open spans shared by adjacent triangles.
    for(let y=y0;y<end;y++){
     const v=y-p[a+1],x=p[a]+v*dx
     const other=v<mid?p[a]+v*ab/mid:p[b]+(v-mid)*(ac-ab)/(dy-mid)
     const left=Math.max(0,Math.ceil(Math.min(x,other))),right=Math.min(width,Math.ceil(Math.max(x,other)))
     let z=p[a+2]+v*dzdy+(left-x)*dz
     for(let k=y*width+left,stop=y*width+right;k<stop;k++,z+=dz){
      if(z>depth[k]+.0001){depth[k]=z;ids[k]=id}
     }
    }
   }
 }
 function crease(a,b){
  if(a===b)return false
  if(!b)return true
  const x=surfaces[a>>>16],y=surfaces[b>>>16]
  return x===y||x.group!==y.group||x.kind!==y.kind||Math.abs(dot(x.n,y.n))<14500
 }
 function outline(rgba,swatches,ids,width){
  for(let k=0;k<ids.length;k++){
   const id=ids[k]
   if(!id){rgba[k]=0;continue}
   const edge=crease(id,ids[k-1])||crease(id,ids[k-width])||!ids[k+1]||!ids[k+width]
   rgba[k]=swatches[(id>>>16)*2+(edge?1:0)]
  }
 }
 return {mesh,draw}
}

export async function renderModel(el,rev,book,shafts){
 const canvas=el.querySelector('#mesh'), gl=canvas.getContext('webgl',{antialias:true,preserveDrawingBuffer:false,alpha:true,premultipliedAlpha:false})
 const software=gl?null:softwareModel()
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}  for(const k of ['R','U','N','scale','shift','offset','edges','accent','fade','blueprint'])uniform[k]=gl.getUniformLocation(program,k)
{% endcapture %}{% capture after %}  for(const k of ['R','U','N','scale','shift','offset','edges','accent','fade','blueprint','groundPass','overlay'])uniform[k]=gl.getUniformLocation(program,k)
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}  const support=new Map(),lines=[]
  for(let j=t;j<t+l;j++){
   const k=j*10,x=data.getInt16(k,true)/256,y=data.getInt16(k+2,true)/256,z=data.getInt16(k+4,true)/256
   if(!gl)lines.push([x,y,z])
{% endcapture %}{% capture after %}  const support=new Map(),soft=software?.mesh(data,t)
  for(let j=t;j<t+l;j++){
   const k=j*10,x=data.getInt16(k,true)/256,y=data.getInt16(k+2,true)/256,z=data.getInt16(k+4,true)/256
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}  const row={key,i,buffer,t,l,lines,hull:[...support.values()]}
{% endcapture %}{% capture after %}  const row={key,i,buffer,t,l,soft,hull:[...support.values()]}
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} let study='E',slice=false,conflict=false
 let w=0,h=0,pr=1,f=0,mode='split',blue=false,yaw=-2.57,pitch=.49,space=9,target=9,zoom=1,pan=[0,0],frame=0,count=0,shown=true
 const ax=gl&&['xyz','normal','kind'].map(x=>gl.getAttribLocation(program,x))
{% endcapture %}{% capture after %} let study='E',slice=false,conflict=false,facade=false
 let w=0,h=0,pr=1,f=0,mode='solid',blue=false,yaw=-2.70,pitch=.36,space=0,target=0,zoom=1,pan=[0,0],frame=0,count=0,shown=true
 const ax=gl&&['xyz','normal','kind'].map(x=>gl.getAttribLocation(program,x))
 const attributes=gl&&[[3,gl.SHORT,0],[3,gl.BYTE,6],[1,gl.UNSIGNED_BYTE,9]]
 function bindMesh(buffer){
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  for(let j=0;j<ax.length;j++){
   const [components,type,offset]=attributes[j]
   gl.enableVertexAttribArray(ax[j]);gl.vertexAttribPointer(ax[j],components,type,false,10,offset)
  }
 }
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}   ctx.strokeStyle='rgba(132,194,227,.14)';ctx.lineWidth=.7;ctx.beginPath()
{% endcapture %}{% capture after %}   if(mode==='solid'&&space===0){
    const [gx,gy]=proj([0,0,0]);ctx.save();ctx.translate(gx,gy)
    ctx.scale(Math.max(1,scale*75),Math.max(1,scale*65*D))
    const shade=ctx.createRadialGradient(0,0,.1,0,0,1)
    shade.addColorStop(0,'rgba(74,56,38,.20)');shade.addColorStop(1,'rgba(74,56,38,0)')
    ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore()
   }
   ctx.strokeStyle='rgba(89,94,86,.16)';ctx.lineWidth=.7;ctx.beginPath()
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}   gl.uniform1f(uniform.blueprint,blue?1:0)
{% endcapture %}{% capture after %}   gl.uniform1f(uniform.blueprint,blue?1:0)
   gl.uniform1f(uniform.overlay,cad?1:0)
   // Project only the assembled whole onto the ground. Do not change the
   // model, depth buffer, picking data or floor bounds for the illustration.
   if(mode==='solid'&&!f&&!blue&&space===0){
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.uniform1f(uniform.groundPass,1)
    for(const {buffer,t} of list){bindMesh(buffer);gl.drawArrays(gl.TRIANGLES,0,t)}
    gl.enable(gl.DEPTH_TEST)
   }
   gl.uniform1f(uniform.groundPass,0)
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}     gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
     for(let j=0;j<3;j++){gl.enableVertexAttribArray(ax[j]);gl.vertexAttribPointer(ax[j],j===2?1:3,[gl.SHORT,gl.BYTE,gl.UNSIGNED_BYTE][j],false,10,[0,6,9][j])}
{% endcapture %}{% capture after %}     bindMesh(buffer)
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}  }else{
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
{% endcapture %}{% capture after %}  }else software.draw(ctx,list,{w,h,R,U,N,cx,cy,scale,f,cad,blue,moving:pts.size||space!==target,whole:mode==='solid'&&space===0,accent:!cad&&mode!=='solo'&&!inspecting})
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} for(const evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,e=>pts.delete(e.pointerId))
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0016),.65,5);queue()},{passive:false})
 function reset(){
  centerWest=false
  // Mirrored wing views clear the landing wall; see the tread visibility samples.
  yaw=mode==='study'?(study==='L'?-2.79:study==='E'?.39:study==='N'?-1:1):-2.57
  pitch=mode==='study'?(study==='L'?.42:study==='E'?.55:1.10):mode==='solo'?.9:.49
{% endcapture %}{% capture after %} for(const evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,e=>{
  if(pts.delete(e.pointerId)&&software&&!pts.size)queue()
 })
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0016),.65,5);queue()},{passive:false})
 function front(){yaw=-Math.PI;pitch=.09;zoom=1;pan=[0,0];queue()}
 function reset(){
  centerWest=false
  if(facade)return front()
  // Mirrored wing views clear the landing wall; see the tread visibility samples.
  yaw=mode==='study'?(study==='L'?-2.79:study==='E'?.39:study==='N'?-1:1):-2.70
  pitch=mode==='study'?(study==='L'?.42:study==='E'?.55:1.10):mode==='solo'?.9:.36
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %} return {projectLines,tops,landings,front(){yaw=-Math.PI;pitch=.09;zoom=1;pan=[0,0];queue()},top(){yaw=-Math.PI/2;pitch=Math.PI/2;zoom=1;pan=[0,0];queue()},west(){centerWest=true;yaw=-Math.PI/2;pitch=1.32;zoom=1;pan=[0,0];queue()},set(state){
{% endcapture %}{% capture after %} return {projectLines,tops,landings,front,top(){yaw=-Math.PI/2;pitch=Math.PI/2;zoom=1;pan=[0,0];queue()},west(){centerWest=true;yaw=-Math.PI/2;pitch=1.32;zoom=1;pan=[0,0];queue()},set(state){
{% endcapture %}{% assign core = core | replace_first: before, after %}{% capture before %}    if(refocus)reset()
    target=mode==='split'?state.gap:0
    if(mode==='solo'||mode==='study')space=target
    queue()
   },zoom(v){zoom=clamp(zoom*v,.65,5);queue()},reset,
   kind:gl?'V4':'V4 · 线框兼容模式'}
{% endcapture %}{% capture after %}    if(refocus||facade!==!!state.facade){facade=!!state.facade;reset()}
    target=mode==='split'?state.gap:0
    if(facade||mode==='solo'||mode==='study')space=target
    queue()
   },zoom(v){zoom=clamp(zoom*v,.65,5);queue()},reset,
   kind:'V4'}
{% endcapture %}{% assign core = core | replace_first: before, after %}{{ core }}