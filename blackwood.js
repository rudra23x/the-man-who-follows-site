'use strict';
// A first-person viewer for the exported R4 level. Coordinates stay in UE axes, in metres.
const $=s=>document.querySelector(s), canvas=$('canvas'), gl=canvas.getContext('webgl2',{antialias:true,alpha:false});
const vertex=`#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in vec4 a;
layout(location=4) in vec4 b;
layout(location=5) in vec4 c;
uniform vec3 base,extent,eye,right,up,front;
uniform vec2 lens;
uniform bool depthPass;
out vec3 p,n,light;
out vec2 tex;
void main(){
 vec4 v=vec4(base+extent*position,1.);
 p=vec3(dot(v,a),dot(v,b),dot(v,c));
 n=normalize(vec3(dot(normal,a.xyz),dot(normal,b.xyz),dot(normal,c.xyz)));
 tex=uv;
 light=vec3((p.xy-vec2(110.,12.)-(p.z-5.6)*vec2(.65,.88))/26.,(9.-p.z)/18.);
 vec3 d=p-eye;
 float z=dot(front,d);
 gl_Position=depthPass?vec4(light,1.):vec4(dot(right,d)*lens.x,dot(up,d)*lens.y,z*1.002-.1001,z);
}`;
const fragment=`#version 300 es
precision highp float;
precision highp sampler2DArray;
precision highp sampler2DShadow;
uniform sampler2DArray layers;
uniform sampler2D occlusion;
uniform sampler2DShadow shadows;
uniform bool depthPass;
uniform vec3 eye;
uniform float layer;
uniform int kind;
in vec3 p,n,light;
in vec2 tex;
out vec4 color;
void main(){
 vec2 uv=kind==3?p.xy*.22:tex;
 vec4 sampleColor=texture(layers,vec3(uv,layer));
 if(sampleColor.a<.38) discard;
 if(depthPass){color=vec4(1.);return;}
 vec3 view=eye-p;float dist=length(view);view/=dist;
 vec3 N=normalize(n);
 vec3 sun=normalize(vec3(.65,.88,1.));
 float nl=dot(N,sun);
 float lambert=kind==1?.3+.7*abs(nl):max(0.,nl);
 vec3 q=.5+.5*light;
 float shade=0.;
 q.z-=.00045+.001*(1.-abs(nl));
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)shade+=texture(shadows,q+vec3(float(i),float(j),0.)/2048.)/9.;
 vec2 bounds=min(p.xy-vec2(102.,2.5),vec2(118.,15.5)-p.xy);
 float room=smoothstep(-.1,1.5,min(bounds.x,bounds.y))*(1.-smoothstep(8.9,9.3,p.z));
 vec3 base=sampleColor.rgb;
 if(kind==3)base*=vec3(.82,.98,.73);
 if(kind==1)base*=vec3(.89,1.,.79);
 vec3 fill=vec3(.49,.58,.64)*(.84+.16*N.z);
 vec3 lamp=vec3(0.);
 for(int i=0;i<3;i++){
  vec3 ray=vec3(105.5+float(i)*4.5,10.,8.68)-p;
  lamp+=vec3(1.,.69,.36)*(.18+.82*max(0.,dot(N,normalize(ray))))/(1.+.35*dot(ray,ray));
 }
 vec3 rgb=base*(fill*(1.-.47*room)+vec3(.73,.62,.45)*lambert*shade+lamp*room);
 if(kind==4)rgb=vec3(1.,.78,.42);
 if(kind==2)rgb=mix(vec3(.14,.23,.25),vec3(.78,.83,.81),pow(1.-abs(dot(view,N)),3.));
 if(layer==1.)rgb+=vec3(.1,.12,.13)*pow(1.-abs(dot(view,N)),4.);
 vec2 coords=(p.xy-vec2(90.,-8.))/vec2(40.,42.);
 float ao=textureLod(occlusion,coords,4.).r*.48+textureLod(occlusion,coords,2.).r*.52;
 rgb*=mix(.48+.52*ao,1.,smoothstep(5.95,7.,p.z));
 float mist=smoothstep(8.,29.,dist);
 rgb=mix(rgb,vec3(.54,.625,.635),mist);
 color=vec4(rgb,1.);
}`;
function program(vs,fs){
 const p=gl.createProgram();
 for(const [type,text] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
 const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 return p
}
let scene,sky,nav,skyAngle,skyLens;
const u={},batches=[];
async function load(){
 if(!gl)throw Error('WebGL 2 unavailable');
 scene=program(vertex,fragment);
 for(const name of 'layers occlusion shadows kind layer base extent eye right up front depthPass lens'.split(' '))u[name]=gl.getUniformLocation(scene,name);
 sky=program(`#version 300 es
 out vec2 pos;
 void main(){pos=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(pos,1.,1.);}`,`#version 300 es
 precision highp float;
 in vec2 pos;uniform vec3 angle;uniform vec2 lens;out vec4 color;
 void main(){
 vec3 d=normalize(vec3(pos/lens,1.));
 float z=d.y*cos(angle.y)+d.z*sin(angle.y);
 float l=d.z*cos(angle.y)-d.y*sin(angle.y);
 vec3 ray=vec3(d.x*cos(angle.x)+l*sin(angle.x),d.x*sin(angle.x)-l*cos(angle.x),z);
 float sun=max(0.,dot(ray,normalize(vec3(.65,.88,1.))));
 color=vec4(mix(vec3(.54,.625,.635),vec3(.17,.36,.53),smoothstep(.0,.87,z))+vec3(.62,.46,.27)*pow(sun,16.),1.);
 }`);
 skyAngle=gl.getUniformLocation(sky,'angle');skyLens=gl.getUniformLocation(sky,'lens');
 const res=await fetch('cedar.bin.gz');
 if(!res.ok)throw Error('Missing district');
 let buf=await res.arrayBuffer();
 if(new Uint8Array(buf)[0]===31)buf=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const len=new DataView(buf).getUint32(0,true),parts=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,len)));
 nav=new Uint8Array(buf,4+len,840*800);
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(buf,4+len+nav.length),gl.STATIC_DRAW);
 // WebGL requires separate vertex and element buffers.
 for(const [offset,n,count,num,layer,kind,base,extent] of parts){
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  for(const [loc,size,type,off] of [[0,3,gl.UNSIGNED_SHORT,0],[1,3,gl.BYTE,6],[2,2,gl.HALF_FLOAT,10]]){
   gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,type,loc!==2,16,offset+off)
  }
  const index=offset+n*16,from=4+len+nav.length+index;
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(buf,from,count),gl.STATIC_DRAW);
  const transforms=new Float32Array(buf,from+count*4,num*12);
  const dynamic=kind===1&&num>3&&Math.max(...extent)<5;
  const instance=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,instance);
  gl.bufferData(gl.ARRAY_BUFFER,transforms,dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
  for(let j=0;j<3;j++){
   gl.enableVertexAttribArray(3+j);gl.vertexAttribPointer(3+j,4,gl.FLOAT,false,48,j*16);gl.vertexAttribDivisor(3+j,1)
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  batches.push({vao,count,num,layer,kind,base,extent,instance,transforms,visible:dynamic?new Float32Array(num*12):null})
 }
 gl.bindVertexArray(null);
 const T=gl.TEXTURE_2D_ARRAY;
 gl.bindTexture(T,gl.createTexture());
 const total=1+Math.max(...parts.map(p=>p[4]));
 gl.texStorage3D(T,10,gl.RGBA8,512,512,total);
 const tile=document.createElement('canvas');tile.width=tile.height=512;const ctx=tile.getContext('2d');
 for(let i=0;i<total;i+=25){
  const img=new Image();img.src='images/cedar'+(i/25)+'.webp';await img.decode();
  for(let j=0;j<25&&i+j<total;j++){
   ctx.clearRect(0,0,512,512);ctx.drawImage(img,j%5*512,Math.floor(j/5)*512,512,512,0,0,512,512);
   gl.texSubImage3D(T,0,0,0,i+j,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,tile)
  }
 }
 gl.generateMipmap(T);
 const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
 if(aniso)gl.texParameterf(T,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
 const S=gl.TEXTURE_2D,depth=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(S,depth);
 gl.texStorage2D(S,1,gl.DEPTH_COMPONENT24,2048,2048);
 gl.texParameteri(S,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
 gl.texParameteri(S,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(S,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(S,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(S,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.bindFramebuffer(gl.FRAMEBUFFER,gl.createFramebuffer());
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,S,depth,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow target unavailable');
 gl.bindTexture(S,null);gl.enable(gl.DEPTH_TEST);gl.viewport(0,0,2048,2048);
 gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(scene);gl.uniform1i(u.shadows,1);gl.uniform1i(u.occlusion,2);gl.uniform1i(u.layers,0);
 draw(true);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(S,depth);
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(S,gl.createTexture());
 gl.texImage2D(S,0,gl.R8,800,840,0,gl.RED,gl.UNSIGNED_BYTE,nav.map(h=>h?255:0));
 gl.generateMipmap(S);gl.uniform1i(u.occlusion,2);
 resize();render();
 if(gl.getError())throw Error('Renderer setup failed');
 $('#enter').textContent='Walk Cedar Lane →';$('#enter').disabled=false
}
function draw(depth){
 gl.uniform1i(u.depthPass,depth?1:0);
 for(const o of batches){
  let num=o.num;
  if(o.visible){
   num=0;
   for(let j=0;j<o.transforms.length;j+=12){
    const dx=o.transforms[j+3]-x,dy=o.transforms[j+7]-y;
    if(dx*dx+dy*dy>(depth?25:110)||(!depth&&dx*Math.sin(yaw)-dy*Math.cos(yaw)<-1))continue;
    o.visible.set(o.transforms.subarray(j,j+12),12*num++)
   }
   if(!num)continue;
   gl.bindBuffer(gl.ARRAY_BUFFER,o.instance);gl.bufferSubData(gl.ARRAY_BUFFER,0,o.visible,0,num*12)
  }
  gl.uniform3fv(u.base,o.base);gl.uniform3fv(u.extent,o.extent);
  gl.uniform1f(u.layer,o.layer);gl.uniform1i(u.kind,o.kind);
  gl.bindVertexArray(o.vao);gl.drawElementsInstanced(gl.TRIANGLES,o.count,gl.UNSIGNED_INT,0,num)
 }
 gl.bindVertexArray(null)
}
let x,y,z,yaw,pitch,last,raf,active=false,dirty=true;
const keys=new Set(),enter=$('#enter'),screenPanel=$('#screen');
function height(a,b){return nav[Math.floor((b+8)*20)*800+Math.floor((a-90)*20)]}
function reset(){x=110;y=24;z=7.31;yaw=0;pitch=-.045;dirty=true}
reset();
function resize(){
 const d=Math.min(devicePixelRatio,1920/innerWidth,1440/innerHeight,2);
 canvas.width=Math.round(innerWidth*d);canvas.height=Math.round(innerHeight*d);dirty=true
}
onresize=resize;
function render(){
 const w=canvas.width,h=canvas.height,aspect=w/h;
 const lens=[Math.min(1.46,1.5/aspect),Math.min(1.46*aspect,1.5)];
 gl.viewport(0,0,w,h);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);
 gl.useProgram(sky);gl.uniform3f(skyAngle,yaw,pitch,0);gl.uniform2fv(skyLens,lens);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.DEPTH_TEST);gl.useProgram(scene);
 const a=Math.sin(yaw),b=Math.cos(yaw),r=Math.sin(pitch),t=Math.cos(pitch);
 gl.uniform2fv(u.lens,lens);gl.uniform3f(u.eye,x,y,z);
 gl.uniform3f(u.right,b,a,0);gl.uniform3f(u.front,a*t,-b*t,r);gl.uniform3f(u.up,-a*r,b*r,t);
 draw(false);
 $('#place').textContent=y>16?'Cedar Lane':y<2.5?'Receiving yard':x>102&&x<118?'Mercer Supply':'Service lane';
 $('#hint').textContent=x<94||x>126||y< -4||y>29?'Edge of the map excerpt':matchMedia('(pointer:coarse)').matches?'Left side to walk · Right to look':'WASD to walk · Drag or Q/E to turn · Esc to pause';
 dirty=false
}
let move=null,look=null;
function frame(now){
 const dt=Math.min(.09,(now-last)/1000);last=now;
 walk(dt);
 if(dirty)render();
 raf=requestAnimationFrame(frame)
}
function walk(dt){
 const held=(a,b)=>Number(keys.has(a)||keys.has(b));
 const f=held('w','arrowup')-held('s','arrowdown')-(move?.v||0),s=held('d','arrowright')-held('a','arrowleft')+(move?.u||0);
 const turn=held('e','')-held('q','');
 if(turn){yaw+=turn*dt*1.9;dirty=true}
 const step=dt*3.25/Math.max(1,Math.hypot(f,s));
 const dx=step*(f*Math.sin(yaw)+s*Math.cos(yaw)),dy=step*(s*Math.sin(yaw)-f*Math.cos(yaw));
 if(dx||dy){
  for(let j=0;j<6;j++){
   const a=x+dx/6,b=y+dy/6;
   if(a>93&&a<127&&height(a,y))x=a;
   if(b> -5&&b<30&&height(x,b))y=b
  }
  dirty=true
 }
 const dz=6.64+height(x,y)/200-z;
 if(Math.abs(dz)>.001){z+=dz*Math.min(1,dt*12);dirty=true}
}
function pause(){
 if(!active)return;
 active=false;cancelAnimationFrame(raf);keys.clear();move=look=null;$('#stick').style.display='none';
 screenPanel.hidden=false;$('footer').hidden=true;$('header div').hidden=true;enter.textContent='Resume walk →';enter.focus()
}
enter.onclick=()=>{
 active=true;screenPanel.hidden=true;$('footer').hidden=false;$('header div').hidden=false;
 dirty=true;last=performance.now();raf=requestAnimationFrame(frame)
};
$('#reset').onclick=reset;$('#pause').onclick=pause;
onkeydown=e=>{if(!active)return;if(e.key==='Escape')return pause();keys.add(e.key.toLowerCase());if(e.key.startsWith('Arrow'))e.preventDefault()};
onkeyup=e=>keys.delete(e.key.toLowerCase());
onblur=pause;document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
canvas.onpointerdown=e=>{
 if(!active)return;
 canvas.setPointerCapture(e.pointerId);
 const p={id:e.pointerId,x:e.clientX,y:e.clientY,u:0,v:0};
 if(e.pointerType!=='mouse'&&p.x<innerWidth*.47){
  move=p;Object.assign($('#stick').style,{display:'block',left:p.x-40+'px',top:p.y-40+'px'});$('#stick i').style.transform='none'
 }else look=p
};
canvas.onpointermove=e=>{
 if(e.pointerId===look?.id){
  yaw+=(e.clientX-look.x)*.005;pitch=Math.max(-1.3,Math.min(1.3,pitch-(e.clientY-look.y)*.005));
  look.x=e.clientX;look.y=e.clientY;dirty=true
 }else if(e.pointerId===move?.id){
  const a=e.clientX-move.x,b=e.clientY-move.y,r=Math.max(42,Math.hypot(a,b));
  move.u=a/r;move.v=b/r;$('#stick i').style.transform='translate('+move.u*30+'px,'+move.v*30+'px)'
 }
};
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{
 if(e.pointerId===move?.id){move=null;$('#stick').style.display='none'}
 if(e.pointerId===look?.id)look=null
};
function failed(error){
 console.error(error);pause();enter.hidden=true;$('#help').hidden=true;
 $('#note').textContent='Could not load the 3D map. Try reloading in a current browser with WebGL 2 enabled, or return to the gallery above.'
}
canvas.addEventListener('webglcontextlost',failed);
load().catch(failed);

