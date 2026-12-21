import * as T from './three.js'
import {Reflector} from './Reflector.js'

const pi=Math.PI, tau=2*pi, V=T.Vector3
const gold=0xf4c57c
function add(parent,obj,x=0,y=0,z=0){
 parent.add(obj);obj.position.set(x,y,z);return obj
}
function group(p,...xyz){return add(p,new T.Group(),...xyz)}
function mesh(p,g,m,...xyz){return add(p,new T.Mesh(g,m),...xyz)}
function lit(color){return new T.MeshBasicMaterial({color})}
const box=new T.BoxGeometry()
function block(p,m,x,y,z,w,h,d){
 const o=mesh(p,box,m,x,y,z);o.scale.set(w,h,d);return o
}
function circle(p,m,r,t,x=0,y=0,z=0){
 return mesh(p,new T.TorusGeometry(r,t,8,96),m,x,y,z)
}
function drum(p,m,r,h,y){
 return mesh(p,new T.CylinderGeometry(r,r,h,64),m,0,y,0)
}
function repeat(p,geom,mat,n,place){
 const instances=add(p,new T.InstancedMesh(geom,mat,n))
 for(let i=0;i<n;i++){
  const o=new T.Object3D()
  place(o,i);o.updateMatrix();instances.setMatrixAt(i,o.matrix)
 }
 return instances
}
function texture(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h
 paint(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
const haze=texture(256,256,c=>{
 const g=c.createRadialGradient(128,128,0,128,128,128)
 g.addColorStop(0,'white');g.addColorStop(.2,'#ffffff88');g.addColorStop(1,'#ffffff00')
 c.fillStyle=g;c.fillRect(0,0,256,256)
})
function glow(p,color,x,y,z,w,h,opacity){
 const s=add(p,new T.Sprite(new T.SpriteMaterial({map:haze,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending})),x,y,z)
 s.scale.set(w,h,1);return s
}
function monogram(p,metal){
 const mark=group(p)
 for(const profile of [[[1,43],[23,2],[27,2],[10,43]],[[14,43],[26,17],[29,24],[24,35],[34,35],[38,43]],[[41,43],[28,12],[30,7],[50,43]]]){
  const shape=new T.Shape(profile.map(([x,y])=>new T.Vector2((x-25)/14,(22-y)/14)))
  mesh(mark,new T.ExtrudeGeometry(shape,{depth:.32,bevelThickness:.048,bevelSize:.036,bevelSegments:3}),metal,0,0,-.16)
 }
 return mark
}
export function init(state){
 const canvas=document.querySelector('canvas')
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=innerWidth>900
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.12,160)
 scene.background=new T.Color(0x0b1016)
 scene.fog=new T.FogExp2(0x131d25,.009)
 // Procedural studio lighting reflected in polished surfaces.
 const env=texture(1024,512,c=>{
   c.fillStyle='#181614';c.fillRect(0,0,1024,512)
   for(const [x,y,w,h,col] of [[0,20,1024,84,'#ffe1af'],[40,50,108,290,'#fffbe6'],[240,170,32,210,'#ffdb95'],[370,130,205,155,'#fffffc'],[600,0,36,300,'#f5c377'],[755,100,164,234,'#fff1d0'],[0,350,1024,18,'#af8453']]){
    c.fillStyle=col;c.fillRect(x,y,w,h)
   }
 })
 env.mapping=T.EquirectangularReflectionMapping
 const pm=new T.PMREMGenerator(renderer),map=pm.fromEquirectangular(env)
 scene.environment=map.texture;pm.dispose();env.dispose()
 const metal=(color,roughness=.26,metalness=.86)=>new T.MeshStandardMaterial({color,roughness,metalness,envMapIntensity:1.65})
 const bronze=metal(0x89623a),stone=metal(0x201e20,.38),black=metal(0x0f1013,.28),brass=metal(0xfcc069,.18)
 const light=lit(0xffe1a4),dim=lit(0x966736)
 add(scene,new T.HemisphereLight(0xe6f0ff,0x6a6866,1.25))
 const sun=add(scene,new T.DirectionalLight(0xffebcd,2.15),-7,12,4)
 sun.castShadow=true
 sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-10,right:10,top:9,bottom:-9,near:.3,far:34})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.026
 scene.add(sun.target)
 const key=add(scene,new T.PointLight(0xffce86,22,13),0,6,3)
 const steel=metal(0x475463,.31),glass=metal(0x1b2c3a,.15,.72),ivory=metal(0xc4b497,.41,.42)
 const warm=lit(0xffdba0),pale=lit(0x978367)
 const mirrorShader={...Reflector.ReflectorShader,fragmentShader:Reflector.ReflectorShader.fragmentShader.replace(
  'blendOverlay( base.rgb, color )','vec3(.004,.007,.011) + min(base.rgb,vec3(1.)) * .078'
 )}
 const ground=new Reflector(new T.PlaneGeometry(140,140),{shader:mirrorShader,textureWidth:640,textureHeight:384,color:0x353e45,clipBias:.003,multisample:0})
 ground.rotation.x=-pi/2;add(scene,ground,0,-1.1,0)
 const campus=group(scene),hub=group(campus)
 const accents=[0xce8975,0x829eb9,0x70a6a1,0xc79baf]
 const positions=[[-6.3,-4.5],[-4.35,3.45],[4.35,3.45],[6.3,-4.5]]
 const buildings=[],targets=[],lamps=[],labels=[...document.querySelectorAll('#pins button')]
 const heights=[2.8,2.5,2.6,3.25]
 function rim(p,r,y,m,t=.016){
  const ring=circle(p,m,r,t,0,y,0);ring.rotation.x=-pi/2;return ring
 }
 function fins(p,m,n,r,h,y){
  return repeat(p,box,m,n,(o,k)=>{
   const a=tau*k/n
   o.position.set(r*Math.sin(a),y,r*Math.cos(a));o.rotation.y=a
   o.scale.set(.045,h,.15)
  })
 }
 function levels(p,m,n,y,dy,w,d,h){
  return repeat(p,box,m,n,(o,k)=>{
   o.position.y=y+k*dy;o.scale.set(w,h,d)
  })
 }
 for(const [r,y,h,m] of [[3,-.47,.44,black],[2.88,-.2,.15,bronze],[2.83,-.04,.18,steel],[2.36,.14,.2,stone],[2,.35,.24,bronze],[1.91,.48,.12,black]])drum(hub,m,r,h,y)
 for(const r of [2.92,2.59,2.5,2.06])rim(hub,r,r>2.86?-.17:.06,r>2.55?warm:bronze)
 fins(hub,bronze,140,2.95,.35,-.46)
 const mark=monogram(hub,brass);mark.position.y=2.47;mark.rotation.x=-.17
 glow(hub,0xeaba76,0,2.45,-.75,7,6,.25)
 const ins=texture(1024,192,c=>{
  c.font='500 105px Georgia';c.textAlign='center';c.fillStyle='#ffe3ae';c.fillText('A R E T E',512,135)
 })
 const lettering=mesh(hub,new T.PlaneGeometry(3.75,.7),new T.MeshBasicMaterial({map:ins,transparent:true}),0,.61,1.76)
 lettering.rotation.x=-.29
 for(const r of [8.85,9,10.6,13.2,16])rim(campus,r,-.8,r<9?pale:steel,.009)
 repeat(campus,box,bronze,180,(o,k)=>{
  const a=tau*k/180;o.rotation.y=a;o.position.set(9.15*Math.sin(a),-.8,9.15*Math.cos(a));o.scale.set(.014,.02,k%5?.12:.27)
 })
 function building(i,p){
  const accent=metal(accents[i],.33,.62)
  if(i===0){
   // Reading pavilion with an arcade around a recessed core.
   drum(p,glass,1.17,2.08,1.16)
   fins(p,ivory,32,1.45,2.02,1.17)
   for(let j=0;j<6;j++)rim(p,1.2,.36+j*.33,accent,.044)
   drum(p,ivory,1.7,.16,2.22);drum(p,accent,1.52,.14,2.37)
   drum(p,stone,1.39,.09,2.48);rim(p,1.34,2.53,warm)
   const dome=mesh(p,new T.SphereGeometry(.98,40,14,0,tau,0,pi/2),glass,0,2.54,0)
   dome.scale.y=.36
   rim(p,1,2.55,bronze,.06)
  }else if(i===1){
   for(let j=0;j<3;j++){
    const tower=group(p,(j-1)*.9,0,(j-1)*-.38)
    const h=1.48+j*.54
    block(tower,glass,0,h/2,0,.78,h,1.63)
    levels(tower,accent,6+2*j,.18,.245,.83,1.71,.042)
    block(tower,steel,0,h,0,.84,.11,1.72)
    block(tower,warm,0,h-.09,.82,.76,.028,.02)
    for(const x of [-.38,.38])block(tower,ivory,x,h/2,.83,.05,h,.06)
   }
  }else if(i===2){
   block(p,glass,.1,1.23,0,1.75,2.46,1.5)
   levels(p,ivory,5,.22,.56,2.83,2.14,.106)
   for(const x of [-1.28,1.28])for(const z of [-.94,.94])block(p,accent,x,1.33,z,.12,2.55,.13)
   for(let j=0;j<4;j++){
    const beam=block(p,steel,0,1.33,j%2?1:-1,.089,3.6,.1)
    beam.rotation.z=j<2?.79:-.79
   }
   levels(p,warm,4,.15,.56,2.68,2.04,.02)
  }else{
   drum(p,glass,1.16,3,1.65)
   for(let j=0;j<11;j++){
    const tier=group(p,0,.2+j*.29,0);tier.rotation.y=j*.105
    block(tier,j%2?accent:bronze,0,0,0,2.48,.097,2.32)
    block(tier,glass,0,.135,0,2.26,.19,2.13)
   }
   rim(p,1.06,3.37,warm,.023)
  }
 }
 for(let i=0;i<4;i++){
  const [x,z]=positions[i],len=Math.hypot(x,z)
  const road=group(campus);road.rotation.y=Math.atan2(x,z)
  block(road,steel,0,-.25,len*.5,.85,.26,len)
  for(const side of [-1,1])block(road,warm,side*.37,-.107,len*.5,.027,.014,len)
  const base=group(scene,x,0,z),tower=group(base,0,.08,0)
  buildings.push(base)
  drum(base,black,2.05,.54,-.36);drum(base,steel,1.96,.16,-.02)
  rim(base,2.01,-.1,lit(accents[i]),.026);rim(base,1.8,.07,bronze)
  building(i,tower)
  const hit=mesh(base,new T.CylinderGeometry(1.84,2.03,heights[i]+.68,24),new T.MeshBasicMaterial({visible:false}),0,heights[i]*.5,0)
  hit.userData.id=i;targets.push(hit)
  lamps.push(add(base,new T.PointLight(accents[i],2,6),0,3,2))
 }
 scene.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial){o.castShadow=true;o.receiveShadow=true}})
 const dust=new T.BufferGeometry()
 dust.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1200},(_,i)=>i%3===1?Math.random()*7:Math.random()*28-14),3))
 const flecks=add(scene,new T.Points(dust,new T.PointsMaterial({color:gold,size:.055,map:haze,opacity:.62,transparent:true,depthWrite:false})))
 const sky=glow(scene,0x759cba,0,3,-16,58,18,.29)
 const mouse=new T.Vector2(),ray=new T.Raycaster()
 const v=new V(),target=new V()
 const {lerp,clamp}=T.MathUtils
 const details=[],surfaces=[]
 let request,zoom=0,stage=0,azimuth=0,elevation=.54,span=1,offset=0,lightLevel=22
 const detailTarget=new V(),tint=new T.Color()
 function prepare(i){
   if(details[i]||request)return
   request=import('./exhibits.js').then(({buildExhibit})=>{
     details[i]=buildExhibit(i,buildings[i],{block,group,repeat,box,steel,bronze,black,ivory,warm,glass,rim,drum,glow,colors:accents})
     draw()
   }).finally(()=>{request=null})
 }
 function panel(i){
   const [name,field,,,tone]=state.data[i]
   const poster=texture(768,600,(c,w,h)=>{
    c.fillStyle=tone;c.fillRect(0,0,w,h)
    c.fillStyle='#0e111a99';c.fillRect(0,0,w,h)
    c.strokeStyle='#f6e7cd66';c.lineWidth=1.5
    for(let k=0;k<25;k++){
     c.beginPath()
     if(i===0)c.arc(384,410,105+k*13,pi,tau)
     if(i===1)c.rect(k*31,140+Math.sin(k*.15)*90,25,490)
     if(i===2){c.moveTo(0,150+k*17);c.lineTo(w,k*20);c.lineTo(580-k*18,h)}
     if(i===3)c.ellipse(384,320,135+k*13,90+k*6,-.5,0,tau)
     c.stroke()
    }
    c.fillStyle='#faf1de';c.font='46px Georgia';c.fillText(name,36,64)
    c.font='23px Arial';c.fillText(field,36,101)
   })
   const screen=mesh(scene,new T.PlaneGeometry(4.15,3.24),new T.MeshBasicMaterial({map:poster}))
   targets.push(screen);screen.userData.id=i;return screen
 }
 let width,height,aspect,phone,time=0,frame=0,last=0,yaw=0,tilt=0,angle=0,drag,focus=-1
 function pick(e){
  mouse.set(e.clientX/width*2-1,1-e.clientY/height*2)
  ray.setFromCamera(mouse,camera)
  return ray.intersectObjects(targets.filter(o=>o.visible&&o.parent.visible),false)[0]?.object.userData.id??-1
 }
 canvas.onpointermove=e=>{
  const k=pick(e)
  state.hover=k
  canvas.style.cursor=k>=0?'pointer':'grab'
  if(drag)angle=drag[2]+(e.clientX-drag[0])*.004
  draw()
 }
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,angle];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointerup=e=>{
  const i=pick(e)
  if(drag&&Math.hypot(drag[0]-e.clientX,drag[1]-e.clientY)<8&&i>=0)state.open(i)
  drag=null
 }
 canvas.onpointerleave=canvas.onpointercancel=()=>{state.hover=-1;drag=null;mouse.set(0,0);draw()}
 function resize(){
  width=innerWidth;height=innerHeight;aspect=width/height;phone=aspect<1
  renderer.setPixelRatio(Math.min(devicePixelRatio,phone?1.4:1.65,2100/width))
  renderer.setSize(width,height,false)
  draw()
 }
 function draw(){if(!frame&&!document.hidden)frame=requestAnimationFrame(render)}
 function render(now){
  frame=0
  const dt=Math.min(.08,(now-last)/1000)
  if(!state.paused&&dt<.026){draw();return}
  last=now
  const ease=state.paused?1:1-Math.exp(-dt*6)
  if(!state.paused)time+=dt
  if(!drag)angle*=1-ease*.48
  yaw+=(angle+(state.paused?0:mouse.x*.054)-yaw)*ease
  tilt+=((state.paused?0:mouse.y*.028)-tilt)*ease
  mark.position.y=2.5+Math.sin(time*.68)*.042
  flecks.rotation.y=time*.009+yaw*.12
  const view=state.view
  const moving=state.paused?1:1-Math.exp(-dt*8)
  stage=lerp(stage,view.exhibit,moving)
  azimuth=lerp(azimuth,view.orbit,moving)
  elevation=lerp(elevation,view.elevation,moving)
  span=lerp(span,view.range,moving)
  offset=lerp(offset,view.offset,moving)
  lightLevel=lerp(lightLevel,view.lux,moving)
  if(state.focus>=0){focus=state.focus;prepare(focus)}
  zoom=lerp(zoom,state.focus<0?0:1,moving)
  const vertical=phone?0:offset
  mark.rotation.y=azimuth*.72
  const scale=phone?Math.max(22,29/aspect):Math.max(27,32/aspect)
  const overview=scale*span
  ground.position.y=-1.1-(phone?stage*5:0)
  const gallery=phone?Math.max(25,17.5/aspect):Math.max(23,31/aspect)
  const dist=lerp(overview,gallery,stage)
  const eye=focus<0?0:focus
  const pitch=lerp(elevation+tilt,[.28,.34,.21,.37][eye],zoom)
  const distance=lerp(dist,phone?Math.max(20,8.8/aspect):Math.max(10,14/aspect),zoom)
  const orbit=lerp(azimuth,[-.34,.44,.31,-.43][eye],zoom)+yaw
  hub.scale.setScalar(Math.max(.001,1-stage*1.6))
  campus.visible=stage<.995&&zoom<.95
  campus.position.y=-stage*4-zoom*3
  key.intensity=lightLevel
  key.color.set(gold).lerp(tint.set(accents[eye]),zoom)
  buildings.forEach((b,i)=>{
    const [x,z]=positions[i]
    const gx=phone?(i%2-.5)*5.8:(i-1.5)*4.85
    const gz=phone?(i<2?-2:2):0
    b.position.set(lerp(x,gx,stage),phone?stage*(i<2?3.16:-2.8):0,lerp(z,gz,stage))
    if(i!==focus)b.position.y-=zoom*11
    const retreat=Math.max(0,1-Math.abs(state.progress-1),state.progress-4)*(1-zoom)
    b.scale.setScalar(1-retreat*.58)
    b.position.y-=retreat*1.5
    if(details[i]){
     details[i].visible=i===focus&&zoom>.3
     details[i].scale.y=Math.max(.01,(zoom-.3)/.7)
    }
    if(stage>.08&&!surfaces[i])surfaces[i]=panel(i)
    if(surfaces[i]){
     const screen=surfaces[i]
     screen.visible=stage>.25&&zoom<.7
     screen.position.copy(b.position);screen.position.z-=2
     screen.position.y+=2.8-(1-stage)*6-zoom*7
     screen.scale.setScalar(phone?1.05:1)
    }
    b.visible=zoom<.98||i===focus
    b.children[0].position.y=lerp(b.children[0].position.y,state.hover===i?.21:.08,ease)
  })
  if(focus>=0){
    const b=buildings[focus]
    if(zoom<.17||state.paused)detailTarget.copy(b.position)
    else detailTarget.lerp(b.position,moving)
  }
  target.set(0,lerp(.9,1.55,stage),0)
  target.lerp(v.copy(detailTarget).setY(detailTarget.y+1.15),zoom)
  key.position.copy(target).add(v.set(1,4,3))
  camera.position.setFromSphericalCoords(distance,pi/2-pitch,orbit).add(target)
  camera.lookAt(target)
  const side=lerp(vertical,phone?0:-.19,zoom)
  const up=lerp(lerp(phone?.132:.086,phone?.22:0,Math.min(1,Math.abs(offset)*5)),phone?.28:0,zoom)
  camera.setViewOffset(width,height,-side*width,height*lerp(up,-.045,stage*(1-zoom)),width,height)
  camera.updateMatrixWorld()
  buildings.forEach((b,i)=>{
    const on=state.hover===i&&state.focus<0
    b.children[0].scale.setScalar(1+.018*(lamps[i].intensity-3)/33)
    lamps[i].intensity+=((on?36:3)-lamps[i].intensity)*ease
    if(state.progress>.33)return
    const el=labels[i]
    v.copy(b.position);v.y+=positions[i][1]<0?heights[i]+1.33:(phone?-2.25:-1.64);v.project(camera)
    el.style.transform='translate('+((1+v.x)*width/2)+'px,'+((1-v.y)*height/2)+'px) translate(-50%,-50%)'
    el.classList.toggle('lit',on)
  })
  if(state.focus>=0)mouse.set(0,0)
  renderer.render(scene,camera)
  if(!state.paused)draw()
 }
 state.draw=draw
 addEventListener('resize',resize)
 document.addEventListener('visibilitychange',draw)
 resize()
}
