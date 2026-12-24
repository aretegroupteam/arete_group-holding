import {emblem,polish} from './emblems.js'
import * as T from './three.js'
import {Reflector} from './Reflector.js'

const pi=Math.PI, tau=2*pi, V=T.Vector3
const gold=0xc7d1e0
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
export function init(state){
 const canvas=document.querySelector('canvas')
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.24,440)
 scene.background=new T.Color(0x111920)
 scene.fog=new T.FogExp2(0x111920,.001)
 // Procedural studio lighting reflected in polished surfaces.
 const env=texture(1024,512,c=>{
   c.fillStyle='#181614';c.fillRect(0,0,1024,512)
   for(const [x,y,w,h,col] of [[0,20,1024,84,'#e5ecf7'],[40,50,108,290,'#f9fbff'],[240,170,32,210,'#b2c2d9'],[370,130,205,155,'#fffffc'],[600,0,36,300,'#dce7f7'],[755,100,164,234,'#f4f6f9'],[0,350,1024,18,'#8496ab']]){
    c.fillStyle=col;c.fillRect(x,y,w,h)
   }
 })
 env.mapping=T.EquirectangularReflectionMapping
 const pm=new T.PMREMGenerator(renderer),map=pm.fromEquirectangular(env)
 scene.environment=map.texture;pm.dispose();env.dispose()
 const metal=(color,roughness=.26,metalness=.86)=>new T.MeshStandardMaterial({color,roughness,metalness,envMapIntensity:1.65})
 const bronze=metal(0x626976),stone=metal(0x201e20,.38),black=metal(0x0f1013,.28),brass=metal(0xfcc069,.18)
 const light=lit(0xffe1a4),dim=lit(0x966736)
 add(scene,new T.HemisphereLight(0xe6f0ff,0x6a6866,1.12))
 // One fixed softbox casts shadows. The moving fill lights remain unshadowed.
 const sun=add(scene,new T.DirectionalLight(0xe2edff,.93),-7,12,4)
 const spot=add(scene,new T.SpotLight(0xffefd9,920,31,.79,.74,2),-6,10,-4)
 spot.target.position.set(-2,0,0)
 scene.add(spot.target)
 // Cool edge opposite the warm key, without another shadow pass.
 add(scene,new T.DirectionalLight(0xbad8ff,.52),7,3,-6)
 spot.castShadow=true
 const shadowSize=innerWidth>900?1024:512
 spot.shadow.mapSize.set(shadowSize,shadowSize)
 spot.shadow.camera.near=1
 spot.shadow.normalBias=.028
 spot.shadow.bias=-.00024
 const key=add(scene,new T.PointLight(0xd5e1f4,22,13),0,6,3)
 const steel=metal(0x475463,.31),glass=metal(0x1b2c3a,.15,.72),ivory=metal(0xb1b6bb,.41,.42)
 const warm=lit(0xffdba0),pale=lit(0x978367)
 // A satin floor keeps fine edges near the pedestals and diffuses grazing reflections.
 const mirror=Reflector.ReflectorShader
 const mirrorShader={...mirror,
  uniforms:{...mirror.uniforms,source:{value:spot.position},studioLight:{value:new T.Vector2()},pixel:{value:new T.Vector2()}},
  vertexShader:mirror.vertexShader.replace('varying vec4 vUv;', 'varying vec4 vUv; varying vec3 floorPos;')
    .replace('vUv = textureMatrix','floorPos = (modelMatrix * vec4(position,1.)).xyz; vUv = textureMatrix'),
  fragmentShader:mirror.fragmentShader.replace('varying vec4 vUv;', 'varying vec4 vUv; varying vec3 floorPos; uniform vec2 studioLight, pixel; uniform vec3 source;')
    .replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
     vec2 uv = vUv.xy / vUv.w;
     vec2 p = floorPos.xz;
     float grazing = 1. - abs(normalize(cameraPosition - floorPos).y);
     vec2 blur = pixel * vec2(.58,1.18) * (.58 + grazing + .032*length(p));
     vec3 reflected = texture2D(tDiffuse,uv).rgb * .44;
     reflected += .14 * (texture2D(tDiffuse,uv+blur).rgb + texture2D(tDiffuse,uv-blur).rgb
       + texture2D(tDiffuse,uv+vec2(blur.x,-blur.y)).rgb + texture2D(tDiffuse,uv+vec2(-blur.x,blur.y)).rgb);
     vec2 delta=(p-studioLight)*vec2(.14,.21);
     float pool=exp(-dot(delta,delta));
     float fade=exp(-.0045*dot(p,p));
     vec3 surface=mix(vec3(.004,.006,.009),vec3(.005,.008,.011),fade);
     surface+=pool*vec3(.02,.025,.031);
     // The footprint stays anchored to the floor. Its specular lobe follows the viewing angle.
     vec3 L=normalize(source-floorPos);
     vec3 V=normalize(cameraPosition-floorPos);
     float cone=smoothstep(.704,.979,dot(L,normalize(source-vec3(-2.,0.,0.))));
     float spec=max(0.,dot(reflect(-L,vec3(0.,1.,0.)),V));
     vec2 foot=(p-vec2(-2.8,-.1))*vec2(.17,.21);
     float direct=.058*exp(-dot(foot,foot))+.023*pow(L.y,19.);
     surface+=vec3(1.,.91,.80)*cone*(1.32*direct+.19*pow(spec,28.)+.31*pow(spec,155.));
     surface+=min(reflected,vec3(1.4))*(.21+.27*grazing*grazing)*fade;
     surface=mix(surface,vec3(.005605,.009721,.014444),smoothstep(26.,100.,length(p)));
    `).replace('blendOverlay( base.rgb, color )','surface')
 }
 const ground=new Reflector(new T.PlaneGeometry(240,240),{shader:mirrorShader,textureWidth:1,textureHeight:1,clipBias:.003,multisample:0})
 ground.rotation.x=-pi/2;add(scene,ground,0,-1.1,0)
 const floorShadow=mesh(scene,ground.geometry,new T.ShadowMaterial({opacity:.74,depthWrite:false}),0,-1.09,0)
 floorShadow.rotation.x=-pi/2;floorShadow.receiveShadow=true
 const cursor=new T.Vector2(),follow=new T.Vector2()
 addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse')cursor.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
 },{passive:true})
 document.documentElement.addEventListener('pointerleave',()=>cursor.set(0,0))
 addEventListener('blur',()=>cursor.set(0,0))
 const campus=group(scene),hub=group(campus)
 const accents=[0xd1b9a6,0x759dcf,0xefaa6e,0xad6473]
 const roads=[]
 const positions=[[-5.52,-5.65],[-4.96,5.06],[4.96,5.06],[5.52,-5.65]]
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
 const alloy=metal(0x9da5af,.32,.74),edge=metal(0xdce1e7,.19,.73)
 function pedestal(node,r,color){
  drum(node,steel,r,.36,-.31)
  rim(node,r-.01,-.135,alloy,.023)
  drum(node,black,r*.91,.085,-.1)
  drum(node,polish(metal(color,.38,.64),true),r*.858,.23,.048)
  rim(node,r*.858,.15,edge,.018)
  const shadow=mesh(node,new T.PlaneGeometry(r*3.3,r*3.3),new T.MeshBasicMaterial({map:haze,color:0x000000,transparent:true,opacity:.95,depthWrite:false}),0,-.55,0)
  shadow.rotation.x=-pi/2
 }
 pedestal(hub,3.09,0xbfc5ce)
 const mark=emblem(hub,-1,0xe1e5eb)
 const ins=texture(1024,192,c=>{
  c.font='bold 128px Georgia';c.textAlign='center';c.fillStyle='#20242b';c.fillText('A R E T E',512,135)
 })
 const lettering=mesh(hub,new T.PlaneGeometry(3.56,.66),new T.MeshBasicMaterial({map:ins,transparent:true}),0,.17,1.74)
 lettering.rotation.x=-pi/2
 const lineMat=lit(0x404952)
 for(const r of [6.45,7.98,10.6,13.8,17.4])rim(campus,r,-.76,lineMat,.009)
 for(let i=0;i<2;i++)block(campus,lineMat,0,-.76,0,i?18:.018,.015,i?.018:18)
 for(let i=0;i<8;i++){
  const p=group(campus,7.98*Math.sin(i*pi/4),-.74,7.98*Math.cos(i*pi/4))
  drum(p,lineMat,.104,.028,0)
 }
 const badges=[],architectures=[]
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
  const road=group(campus);roads.push(road);road.rotation.y=Math.atan2(x,z)
  block(road,alloy,0,-.28,len*.5,.7,.19,len)
  for(const side of [-1,1])block(road,edge,side*.34,-.185,len*.5,.018,.01,len)
  const base=group(scene,x,0,z),tower=group(base,0,.08,0)
  buildings.push(base)
  pedestal(base,2.18,accents[i])
  badges.push(emblem(tower,i,accents[i]))
  const architecture=group(tower)
  building(i,architecture)
  architectures.push(architecture)
  const hit=mesh(base,new T.CylinderGeometry(1.84,2.03,heights[i]+.68,24),new T.MeshBasicMaterial({visible:false}),0,heights[i]*.5,0)
  hit.userData.id=i;targets.push(hit)
  lamps.push(add(base,new T.PointLight(accents[i],2,6),0,3,2))
 }
 scene.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial){o.castShadow=true;o.receiveShadow=true}})
 const dust=new T.BufferGeometry()
 dust.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1200},(_,i)=>i%3===1?Math.random()*7:Math.random()*28-14),3))
 const flecks=add(scene,new T.Points(dust,new T.PointsMaterial({color:gold,size:.055,map:haze,opacity:.62,transparent:true,depthWrite:false})))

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
   const screen=mesh(scene,new T.PlaneGeometry(4.15,3.24),new T.MeshBasicMaterial({map:poster,transparent:true,depthWrite:false}))
   targets.push(screen);screen.userData.id=i;return screen
 }
 let revolution=0,travel=state.progress
 let width,height,aspect,phone,time=0,frame=0,last=0,yaw=0,tilt=0,angle=0,drag,focus=-1
 function pick(e){
  if(state.covered)return -1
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
 const guidePanel=document.querySelector('#guia .side')
 const ecoPanel=document.querySelector('#universo .side')
 const header=document.querySelector('header')
 function resize(){
  width=innerWidth;height=innerHeight;aspect=width/height;phone=aspect<=1
  renderer.setPixelRatio(Math.min(devicePixelRatio,phone?1.4:1.65,2100/width))
  renderer.setSize(width,height,false)
  const ratio=Math.min(1,Math.sqrt((phone?310000:960000)/(width*height)))
  const rw=Math.ceil(width*ratio),rh=Math.ceil(height*ratio)
  ground.getRenderTarget().setSize(rw,rh)
  ground.material.uniforms.pixel.value.set(1/rw,1/rh)
  draw()
 }
 function draw(){if(!frame&&!document.hidden)frame=requestAnimationFrame(render)}
 function render(now){
  frame=0
  const elapsed=(now-last)/1000,dt=Math.min(.08,elapsed)
  if(!state.paused&&dt<.026){draw();return}
  last=now
  const ease=state.paused?1:1-Math.exp(-dt*6)
  if(!state.paused){
   time+=dt
   follow.lerp(cursor,1-Math.exp(-dt*3.4))
  }
  if(!drag)angle*=1-ease*.48
  yaw+=(angle+follow.x*.083-yaw)*ease
  tilt+=(follow.y*.042-tilt)*ease
  mark.position.y=.19+Math.sin(time*.68)*.017
  flecks.rotation.y=time*.009+yaw*.12
  const view=state.view
  const moving=state.paused?1:1-Math.exp(-dt*8)
  const previous=travel
  travel=lerp(travel,state.progress,moving)
  const progress=travel,step=Math.abs(previous-travel)
  stage=lerp(stage,view.exhibit,moving)
  azimuth=lerp(azimuth,view.orbit*stage,moving)
  elevation=lerp(elevation,view.elevation,moving)
  span=lerp(span,view.range,moving)
  offset=lerp(offset,view.offset,moving)
  lightLevel=lerp(lightLevel,view.lux,moving)
  if(state.focus>=0){focus=state.focus;prepare(focus)}
  zoom=lerp(zoom,state.focus<0?0:1,moving)
  const vertical=phone?0:offset
  mark.rotation.y=azimuth*.72
  const front=(1-stage)*(1-zoom)
  const scale=phone?Math.max(32,28/aspect):Math.max(33,32/aspect)
  camera.zoom=1+front*1.55
  const overview=scale*span
  ground.position.y=-1.1-(phone?stage*5:0)
  const gallery=phone?Math.max(30,17.5/aspect):Math.max(23,31/aspect)
  const dist=lerp(overview,gallery,stage)
  const eye=focus<0?0:focus
  const pitch=lerp(elevation+tilt+(phone?.026:0)*front,[.28,.34,.21,.37][eye],zoom)
  const distance=lerp(dist,phone?Math.max(20,8.8/aspect):Math.max(10,14/aspect),zoom)*camera.zoom
  // Keep one continuous camera phase. The gallery follows it to stay readable.
  const end=T.MathUtils.smoothstep(progress,6,7)
  const groupView=(1-T.MathUtils.smoothstep(Math.abs(progress-1),0,1))*front
  if(!state.paused&&!drag&&state.focus<0&&!document.getElementById('opening')&&!document.querySelector('dialog[open]')){
   const reading=Math.max(0,1-Math.min(Math.abs(progress-2),Math.abs(progress-6)))
   const cruise=tau/(44+10*groupView+8*reading)
   revolution=(revolution+Math.min(.1,elapsed)*cruise+Math.min(step*(phone?.16:.22),dt*.52))%tau
  }
  const drift=.105*Math.sin(time*.43)*(1-zoom)*(1-.65*stage)*Math.min(1,progress)*(1-end)
  const orbit=lerp(azimuth,[-.34,.44,.31,-.43][eye],zoom)+yaw+drift+revolution
  const diagonal=Math.sin(2*orbit)**2*front*Math.max(0,1-progress)
  const compact=phone&&height<700
  const intro=front*Math.max(0,1-progress)
  let clearance=1+(phone ? .26 : .23)*diagonal+end*(phone ? .42 : .085)
    +groupView*(phone ? (compact ? .98 : .68) : .34)
    -intro*(phone ? (compact ? 0 : .045) : .04)
  // Fit all four rims, including the nearest one, through a full revolution.
  const guide=front*Math.max(0,1-Math.abs(progress-6))
  const ecosystem=front*Math.max(0,1-Math.abs(progress-2))
  if(phone && front>0 && progress<2){
   const sin=Math.sin(orbit),cos=Math.cos(orbit)
   const halfWidth=Math.tan(camera.fov*pi/360)*aspect/camera.zoom
   const reach=1-.21*groupView
   for(const [x,z] of positions){
    const lateral=Math.abs(x*cos-z*sin)*reach+2.24*(1-.46*groupView)
    const forward=(x*sin+z*cos)*reach*Math.cos(pitch)
    const fit=(lateral/(.95*halfWidth)+forward)/distance
    clearance=Math.max(clearance,lerp(1,fit,front*front))
   }
  }
  // Frame the entire swept volume, not just the currently visible angle.
  const editorial=guide+ecosystem
  let centerY=.5
  if(editorial>0){
   const panel=guide>ecosystem?guidePanel:ecoPanel
   const tangent=Math.tan(camera.fov*pi/360)/camera.zoom
   const radius=10.2
   const halfWidth=tangent*aspect*(phone ? .91 : aspect<1.45 ? .39 : .43)
   let fit=radius*Math.hypot(1/halfWidth,Math.cos(pitch))+1.2
   if(phone){
    const top=header.offsetHeight+6,bottom=panel.offsetTop-10
    const band=Math.max(90,bottom-top)
    const extent=radius*Math.sin(pitch)+2.15*Math.cos(pitch)
    fit=Math.max(fit,extent*height/(band*tangent)+radius*Math.cos(pitch)+1)
    centerY=(top+bottom)/(2*height)
   }
   clearance=lerp(clearance,Math.max(1,fit/distance),editorial)
  }
  hub.rotation.y=revolution
  hub.scale.setScalar(Math.max(.001,1-T.MathUtils.smoothstep(stage,0,.66)))
  campus.visible=stage<.995&&zoom<.95
  campus.position.y=-stage*4-zoom*3
  key.intensity=1.14*lightLevel
  key.color.set(gold).lerp(tint.set(accents[eye]),zoom)
  const sinPhase=Math.sin(revolution),cosPhase=Math.cos(revolution)
  buildings.forEach((b,i)=>{
    const [x,z]=positions[i]
    const reveal=clamp((zoom-.12)*1.8,0,1)
    b.rotation.y=revolution
    badges[i].visible=reveal<.995
    badges[i].scale.setScalar(1-reveal)
    architectures[i].visible=reveal>.005
    architectures[i].scale.setScalar(reveal)
    const gx=phone?(i%2-.5)*5.8:(i-1.5)*4.85
    const gz=phone?(i<2?-2:2):0
    const reach=1-.21*groupView
    roads[i].scale.z=reach
    b.position.set(lerp(x*reach,gx*cosPhase+gz*sinPhase,stage),phone?stage*(i<2?3.16:-2.8):0,lerp(z*reach,gz*cosPhase-gx*sinPhase,stage))
    if(i!==focus)b.position.y-=zoom*11
    const retreat=Math.max(0,1-Math.abs(progress-1))*(1-zoom)
    b.scale.setScalar(1-retreat*.46-end*.32)
    b.position.y-=retreat*.13+end*.09
    if(details[i]){
     details[i].visible=i===focus&&zoom>.3
     details[i].scale.y=Math.max(.01,(zoom-.3)/.7)
    }
    if(stage>.08&&!surfaces[i])surfaces[i]=panel(i)
    if(surfaces[i]){
     const screen=surfaces[i]
     screen.material.opacity=T.MathUtils.smoothstep(stage,.56,.96)*(1-T.MathUtils.smoothstep(zoom,0,.4))
     screen.visible=screen.material.opacity>.01
     screen.rotation.y=revolution
     screen.position.copy(b.position)
     screen.translateZ(-2)
     screen.position.y+=2.8-(1-stage)*6-zoom*7
     screen.scale.setScalar(phone?(height<700?.87:1.05):1)
    }
    b.visible=zoom<.98||i===focus
    b.children[0].position.y=lerp(b.children[0].position.y,state.hover===i?.32:.12,ease)
  })
  if(focus>=0){
    const b=buildings[focus]
    if(zoom<.17||state.paused)detailTarget.copy(b.position)
    else detailTarget.lerp(b.position,moving)
  }
  target.set(0,lerp(.42,1.55,stage)+editorial*.82,0)
  target.lerp(v.copy(detailTarget).setY(detailTarget.y+1.15),zoom)
  const lx=follow.x*5+Math.sin(time*.39)*2.1
  const lz=follow.y*3+Math.cos(time*.34)*1.05
  key.position.copy(target).add(v.set(1+lx,4.3,2.8-lz))
  sun.position.set(-7+lx*.52,12,4-lz*.72)
  ground.material.uniforms.studioLight.value.set(lx*1.35,-2-lz*1.5)
  floorShadow.position.y=ground.position.y+.008
  floorShadow.visible=renderer.shadowMap.enabled
  camera.position.setFromSphericalCoords(distance*clearance,pi/2-pitch-.13*diagonal,orbit).add(target)
  camera.lookAt(target)
  const landscape=height<=540&&!phone
  const side=lerp(vertical-(phone?0:.02*groupView)+(landscape?.24*end:0),phone?0:-.19,zoom)
  const up=end*(phone ? .09 : landscape ? -.07 : .038)+groupView*(phone ? (compact ? .043 : .011) : 0)+lerp(lerp(phone?.132:.091,phone?.22:0,Math.min(1,Math.abs(offset)*5)),phone?.28:0,zoom)
  camera.setViewOffset(width,height,-side*width,height*lerp(lerp(up,-.045,stage*(1-zoom)),.5-centerY,phone?editorial:0),width,height)
  camera.updateMatrixWorld()
  buildings.forEach((b,i)=>{
    const on=state.hover===i&&state.focus<0
    b.children[0].scale.setScalar(1+.018*(lamps[i].intensity-3)/33)
    lamps[i].intensity+=((on?36:3)-lamps[i].intensity)*ease
    if(state.progress>.33)return
    const el=labels[i]
    // Tuck the rear label onto its own base when it passes behind the monogram.
    const across=b.position.x*Math.cos(orbit)-b.position.z*Math.sin(orbit)
    const behind=b.position.x*Math.sin(orbit)+b.position.z*Math.cos(orbit)<0
    const rear=behind ? 1-T.MathUtils.smoothstep(Math.abs(across),1.9,4.7) : 0
    const shift=2.4-1.48*rear
    v.copy(b.position)
    v.x+=shift*Math.sin(orbit)
    v.z+=shift*Math.cos(orbit)
    v.y=lerp(phone?-1.04:-.67,.3,rear)
    v.project(camera)
    el.style.setProperty('--shade',String(.82*rear))
    el.style.transform='translate('+((1+v.x)*width/2)+'px,'+((1-v.y)*height/2)+'px) translate(-50%,-50%)'
    el.classList.toggle('lit',on)
  })
  if(state.focus>=0)mouse.set(0,0)
  renderer.render(scene,camera)
  if(!state.paused&&(!state.covered||Math.abs(travel-state.progress)>.001))draw()
 }
 new ResizeObserver(draw).observe(guidePanel)
 new ResizeObserver(draw).observe(ecoPanel)
 state.draw=draw
 addEventListener('resize',resize)
 document.addEventListener('visibilitychange',draw)
 resize()
}
