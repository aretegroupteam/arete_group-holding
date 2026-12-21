// A closed trefoil swept by a fluted circular profile.
function sculpture(){
  const vertices=[],indices=[],steps=480,sides=80,tau=Math.PI*2
  const {sin,cos,hypot}=Math
  for(let j=0;j<=steps;j++){
    const t=j*tau/steps
    const X=sin(t)+2*sin(2*t),Y=cos(t)-2*cos(2*t),Z=1.12*sin(3*t)
    const dx=cos(t)+4*cos(2*t),dy=-sin(t)+4*sin(2*t),dz=3.36*cos(3*t)
    const h=hypot(dx,dy),l=hypot(h,dz)
    for(let k=0;k<=sides;k++){
      const u=k*tau/sides,a=u+2*t+.4*sin(t*3)
      const p=cos(a),q=sin(a),r=.655+.025*cos(u*20)
      const nx=(dy*p+dx*dz*q/l)/h,ny=(-dx*p+dy*dz*q/l)/h,nz=-h*q/l
      vertices.push(X+r*nx,Y+r*ny,Z+r*nz,nx,ny,nz,u,t)
      if(j<steps&&k<sides){
        const i=j*(sides+1)+k,b=i+sides+1
        indices.push(i,b,i+1,b,b+1,i+1)
      }
    }
  }
  return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices)}
}
const vertex=`
attribute vec3 pos,normal;
attribute vec2 uv;
uniform vec3 angle;
uniform vec2 scale;
varying vec3 n,v;
varying vec2 st;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 turn(vec3 a){
 a.yz=rot(angle.x)*a.yz;
 a.xz=rot(angle.y)*a.xz;
 a.xy=rot(angle.z)*a.xy;
 return a;
}
void main(){
 v=turn(pos); n=turn(normal); st=uv;
 gl_Position=vec4(v.xy*scale,-v.z*.13,1.-v.z*.048);
}`
const fragment=`
precision highp float;
varying vec3 n,v;
varying vec2 st;
uniform float clock;
float strip(float x,float w){return exp(-x*x*w);}
void main(){
 vec3 eye=normalize(vec3(0.,0.,20.8)-v);
 vec3 N=normalize(n);
 float groove=sin(st.x*20.);
 N=normalize(N+.11*groove*vec3(N.y,-N.x,N.x));
 vec3 R=reflect(-eye,N);
 float edge=pow(1.-max(0.,dot(eye,N)),3.);
 float s=R.y+.37*R.x+.12*sin(clock);
 float light=.085+.18*max(N.y,0.)+.68*strip(s-.57,9.)+1.65*strip(s-.63,260.)
  +.8*strip(s+.85,58.)+1.1*strip(R.x+.76,180.)+.55*strip(R.z-.2,120.)+edge*.92;
 float line=.5+.5*cos(st.x*20.);
 light*=.38+.62*smoothstep(.0,.27,line);
 light+=.36*strip(line-.34,240.)+.04*sin(st.x*320.);
 light*=smoothstep(-2.6,.7,v.z)*.72+.28;
 vec3 gold=vec3(1.,.71,.36)*light+vec3(.26,.32,.43)*max(0.,light-.86);
 gl_FragColor=vec4(gold,1.);
}`
function startScene(canvas){
  const gl=canvas.getContext('webgl',{antialias:true,alpha:true,powerPreference:'low-power'})
  if(!gl)throw Error('WebGL indisponível')
  const program=gl.createProgram()
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const mesh=sculpture()
  for(const [target,values] of [[gl.ARRAY_BUFFER,mesh.vertices],[gl.ELEMENT_ARRAY_BUFFER,mesh.indices]]){
    gl.bindBuffer(target,gl.createBuffer())
    gl.bufferData(target,values,gl.STATIC_DRAW)
  }
  for(const [attr,size,offset] of [['pos',3,0],['normal',3,12],['uv',2,24]]){
    const id=gl.getAttribLocation(program,attr)
    gl.enableVertexAttribArray(id)
    gl.vertexAttribPointer(id,size,gl.FLOAT,false,32,offset)
  }
  gl.enable(gl.DEPTH_TEST)
  const [angle,scale,clock]=['angle','scale','clock'].map(key=>gl.getUniformLocation(program,key))
  let visible=false,paused=reduced,frame=0,previous=0,time=0,x=0,y=0,dx=0,dy=0,spin=0
  const control=$('#motion')
  function paint(){
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniform3f(angle,.18*Math.cos(time)+y,x+.27*Math.sin(time*.7)+spin,.32+.18*Math.sin(time*.6))
    gl.uniform1f(clock,time)
    gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_SHORT,0)
  }
  function tick(now){
    if(now-previous>28){
      time+=Math.min(now-previous,60)*.00048
      previous=now
      x+=(dx+scrollY/innerHeight*.86-x)*.08
      y+=(dy-y)*.08
      paint()
    }
    frame=requestAnimationFrame(tick)
  }
  function update(){
    cancelAnimationFrame(frame)
    if(visible&&!paused&&!document.hidden)frame=requestAnimationFrame(tick)
    control.classList.toggle('paused',paused)
    control.setAttribute('aria-label',paused?'Animar escultura':'Pausar animação')
  }
  control.onclick=()=>{paused=!paused;update()}
  document.addEventListener('visibilitychange',update)
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()}).observe(canvas)
  new ResizeObserver(()=>{
    const ratio=Math.min(devicePixelRatio,1.65)
    const w=canvas.width=canvas.clientWidth*ratio,h=canvas.height=canvas.clientHeight*ratio
    gl.viewport(0,0,w,h)
    const radius=Math.min(w,h)/3.93
    gl.uniform2f(scale,radius/w,radius/h)
    paint()
  }).observe(canvas)
  canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
  canvas.onpointermove=e=>{
    if(paused)return
    if(canvas.hasPointerCapture(e.pointerId))spin+=e.movementX*.012
    const rect=canvas.getBoundingClientRect()
    dx=((e.clientX-rect.left)/rect.width-.5)*.96
    dy=((e.clientY-rect.top)/rect.height-.5)*.8
  }
  canvas.onpointerleave=()=>{dx=dy=0}
  canvas.onwebglcontextlost=e=>{e.preventDefault();paused=true;update()}
  canvas.onwebglcontextrestored=()=>startScene(canvas)
}
try{startScene($('canvas'))}catch(error){
  console.warn(error.message)
  $('canvas').replaceWith($('canvas').cloneNode())
  const backup=document.createElement('script')
  backup.src='fallback.js'
  document.head.append(backup)
}
