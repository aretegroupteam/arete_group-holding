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
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.12,68)
 scene.background=new T.Color(0x0a0909)
 scene.fog=new T.FogExp2(0x1b1612,.033)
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
 add(scene,new T.HemisphereLight(0xffecce,0x665a54,1.15))
 const sun=add(scene,new T.DirectionalLight(0xffe8bc,2.7),5,10,6)
 sun.castShadow=true
 sun.shadow.mapSize.set(768,768)
 Object.assign(sun.shadow.camera,{left:-10,right:10,top:9,bottom:-9,near:.3,far:34})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.026
 scene.add(sun.target)
 const key=add(scene,new T.PointLight(0xffce86,105,19))
 const mirror=new Reflector(new T.PlaneGeometry(60,190),{textureWidth:512,textureHeight:384,multisample:0,color:0x67615c,clipBias:.002})
 mirror.rotation.x=-pi/2;add(scene,mirror,0,0,-60)
 const inscription=texture(1024,1024,c=>{
  c.translate(512,512);c.font='bold 27px Georgia';c.textAlign='center';c.fillStyle='#ffe4ac'
  const words='ARETE GROUP   ✦   '.repeat(5)
  for(const letter of words){c.fillText(letter,0,-459);c.rotate(tau/words.length)}
 })
 const rooms=[],picks=[],objects=[],step=24
 let portrait=false,spacing=4,selected=-1
 function hall(i){
  if(rooms[i])return rooms[i]
  const room=group(scene,0,0,-step*i)
  const center=group(room),animated=[]
  rooms[i]={room,center,animated}
  // Fluted walls open onto the next gallery.
  for(const side of [-1,1]){
   repeat(room,box,stone,48,(o,k)=>{
    o.position.set(side*(9.6+.45*Math.cos(k*.25)),6,11.5-k*.5)
    o.scale.set(1.3,14,.43)
   })
   repeat(room,box,bronze,48,(o,k)=>{
    o.position.set(side*(8.93+.45*Math.cos(k*.25)),6,11.5-k*.5)
    o.scale.set(.05,14,.032)
   })
   for(let k=0;k<6;k++){
    const z=10-k*4
    block(room,light,side*8.65,5,z,.055,10,.075)
    glow(room,gold,side*8.55,5,z,1.6,14,.5)
   }
   for(const x of [3.6,3.72,8.4])block(room,x===3.6?light:bronze,side*x,.012,0,.022,.018,24)
  }
  repeat(room,box,black,24,(o,k)=>{o.position.set(0,11.6,k-12);o.scale.set(20,1,.82)})
  for(let z=-10;z<12;z+=2)block(room,stone,0,.003,z,19,.002,.022)
  if(i===0||i===5){
   const portal=group(center,0,5.1,0)
   for(const [r,t,m,z] of [[3.04,.035,light,-.32],[3.18,.085,bronze,-.38],[3.36,.018,light,-.42],[3.7,.025,bronze,-.5],[5.8,.13,black,-5],[5.61,.026,light,-5]])circle(portal,m,r,t,0,0,z)
   const wheel=repeat(portal,box,brass,156,(o,k)=>{
    const a=tau*k/156
    o.position.set(Math.sin(a)*3.55,Math.cos(a)*3.55,-.46);o.rotation.z=-a;o.scale.set(.022,k%3?.12:.31,.06)
   })
   animated.push(t=>wheel.rotation.z=t*.036)
   const seal=mesh(portal,new T.PlaneGeometry(5.84,5.84),new T.MeshBasicMaterial({map:inscription,transparent:true,depthWrite:false}),0,0,-.2)
   animated.push(t=>seal.rotation.z=-.022*t)
   const mark=i===0?monogram(portal,brass):mesh(portal,new T.TorusKnotGeometry(1.26,.285,240,18),brass)
   animated.push((t,u)=>{mark.rotation.y=(i? t*.3:.18*Math.sin(t*.76))+u;mark.position.y=.12*Math.sin(t)})
   glow(portal,0xffad42,0,0,-1,12,12,.46)
   for(let k=0;k<9;k++)drum(center,k%2?bronze:stone,3.2-k*.24,.15,k*.15)
   drum(center,light,1.36,.045,1.3)
   glow(center,0xffba51,0,1.45,0,7,1.4,.92)
   for(const side of [-1,1]){
    repeat(center,box,stone,23,(o,k)=>{
     const h=3+Math.sin(k*.26)*2.2+k*.27
     o.position.set(side*(4.1+k*.18),h/2,1.4-k*.38)
     o.scale.set(.17,h,.35)
    })
   }
  }else if(i===1){
   const helix=group(center)
   repeat(helix,box,brass,48,(o,k)=>{
    o.rotation.y=k*.115;o.position.y=(k-24)*.14;o.scale.set(4.5,.085,.72)
   })
   animated.push((t,u)=>helix.rotation.y=t*.23+u)
   circle(center,light,3.8,.032,0,0,-1.5)
  }else if(i===2){
   const core=mesh(center,new T.IcosahedronGeometry(1.24,0),brass)
   animated.push((t,u)=>core.rotation.set(t*.25,t*.21+u,0))
   for(let k=0;k<4;k++){
    const pivot=group(center),r=2+k*.4
    circle(pivot,k%2?brass:light,r,k%2?.066:.021)
    mesh(pivot,new T.SphereGeometry(.22,24,16),brass,r,0,0)
    animated.push((t,u)=>pivot.rotation.set(k*.75+t*.2,u+k*.4,t*.4+k))
   }
  }else if(i===3){
   for(let k=0;k<4;k++){
    const base=group(center),obj=group(base)
    const accent=[0xff5679,0x639aff,0x47d5cf,0xe788d0][k]
    const mat=metal(accent,.25,.68)
    if(k===0)for(let n=-4;n<=4;n++){
     const leaf=block(obj,n%2?brass:mat,n*.19,0,0,.075,1.7,1.28);leaf.rotation.z=-n*.13
    }
    if(k===1)for(let n=0;n<4;n++)block(obj,n%2?mat:brass,(n-1.5)*.46,n*.22-.3,0,.36,.84+n*.42,.95)
    if(k===2)for(let n=0;n<6;n++){
     const slab=block(obj,n%2?mat:brass,0,(n-2.5)*.32,0,1.6,.17,1.6);slab.rotation.y=n*.18
    }
    if(k===3)for(let n=0;n<3;n++)circle(obj,n===1?brass:mat,1,.105).rotation.y=n*pi/3
    circle(base,lit(accent),1.47,.023,0,0,-.42)
    glow(base,accent,0,0,-.68,5,5,.62)
    drum(base,black,1.24,.35,-1.7);drum(base,lit(accent),1.23,.04,-1.51)
    const hit=mesh(base,new T.SphereGeometry(1.48,16,12),new T.MeshBasicMaterial({visible:false}))
    hit.userData.index=k;picks.push(hit);objects.push(base)
    animated.push((t,u)=>{
     obj.rotation.y=t*.32+.45+u;obj.position.y=.1*Math.sin(t+k)
     const s=state.hover===k||state.focus===k?1.22:1
     obj.scale.setScalar(state.paused?s:T.MathUtils.lerp(obj.scale.x,s,.12))
    })
   }
  }else{
   for(let k=0;k<18;k++){
    const a=k*.21-2.2
    const slab=block(center,k%4?stone:brass,Math.cos(a)*2,(k-8)*.36,Math.sin(a)*2,1.75,.23,1.1)
    slab.rotation.y=-a
    block(center,light,slab.position.x,slab.position.y+.13,slab.position.z,1.7,.018,1.08).rotation.y=-a
   }
   animated.push((t,u)=>center.rotation.y=u+.2*t)
  }
  if([1,2,4].includes(i))glow(center,gold,0,0,-3,13,13,.45)
  room.traverse(o=>{
   if(o.isMesh&&o.material.isMeshStandardMaterial){
    o.castShadow=true;o.receiveShadow=true
   }
  })
  return rooms[i]
 }
 const focus=new V()
 const ray=new T.Raycaster(),pointer=new T.Vector2(),aim=new V()
 let time=0,position=state.progress,last=0,frame=0,drag=null,turn=0,spin=0,zoom=0,tx=0,ty=0,mx=0,my=0,entry=location.hash||state.paused?0:1
 const dustGeometry=new T.BufferGeometry()
 const pts=Float32Array.from({length:3300},(_,i)=>i%3===0?Math.random()*19-9.5:i%3===1?Math.random()*11:Math.random()*22-11)
 dustGeometry.setAttribute('position',new T.BufferAttribute(pts,3))
 const dust=add(scene,new T.Points(dustGeometry,new T.PointsMaterial({size:.095,map:haze,color:gold,transparent:true,depthWrite:false,blending:T.AdditiveBlending})))
 function resize(){
  camera.aspect=innerWidth/innerHeight;portrait=camera.aspect<=1
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio,portrait?1.3:1.6,1850/innerWidth))
  renderer.setSize(innerWidth,innerHeight,false)
  draw()
 }
 function layout(i){
  const {center}=hall(i)
  const scale=Math.min(1,camera.aspect*1.24)
  if(i===0||i===5){
   center.scale.setScalar(1)
   center.children[0].scale.setScalar(portrait?scale*.85:.81)
   center.children[0].position.y=portrait?5.35:5.38
  }else if(i===3){
   spacing=Math.min(4.42,2.66*camera.aspect)
   objects.forEach((b,k)=>{
    b.scale.setScalar(portrait?Math.min(.7,camera.aspect*1.16):Math.min(1,spacing/3.7))
    b.position.set(portrait?(k%2-.5)*5.2*camera.aspect:(k-1.5)*spacing,portrait?(k<2?5.48:2.03):3.68,0)
   })
  }else{
   center.position.set(portrait?0:(i===2?-1:1)*Math.min(4,2.45*camera.aspect),portrait?6.26:3.82,0)
   center.scale.setScalar(portrait?Math.min(.58,scale*.79):Math.min(1,camera.aspect*.72))
  }
 }
 function pick(e){
  pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
  if(Math.abs(position-3)>.08)return -1
  ray.setFromCamera(pointer,camera)
  return ray.intersectObjects(picks,false)[0]?.object.userData.index??-1
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,turn,e.clientY]}
 canvas.onpointermove=e=>{
  state.hover=pick(e)
  canvas.style.cursor=state.hover>=0?'pointer':drag?'grabbing':'grab'
  if(drag)turn=drag[1]+(e.clientX-drag[0])*.012
  if(!state.paused){mx=pointer.x;my=pointer.y}
  draw()
 }
 canvas.onpointerup=e=>{
  const k=pick(e)
  if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[2])<9&&k>=0)state.open(k)
  drag=null
 }
 canvas.onpointercancel=canvas.onpointerleave=()=>{drag=null;state.hover=-1;mx=my=0}
 function draw(){if(!frame&&!document.hidden)frame=requestAnimationFrame(render)}
 function render(now){
  frame=0
  const dt=Math.min(.06,(now-last)/1000)
  if(!state.paused&&dt<.024){draw();return}
  last=now
  const blend=state.paused?1:1-Math.exp(-dt*8)
  if(!state.paused)time+=dt
  position+=(state.progress-position)*blend
  if(Math.abs(position-state.progress)<.0001)position=state.progress
  entry=state.paused?0:Math.max(0,entry-dt*.3)
  spin+=(turn-spin)*blend;tx+=(mx-tx)*blend;ty+=(my-ty)*blend
  if(state.focus>=0)selected=state.focus
  zoom+=((state.focus>=0&&Math.abs(position-3)<.2?1:0)-zoom)*blend
  const z=-position*step
  sun.position.set(6,12,z+8)
  sun.target.position.set(0,2,z)
  sun.target.updateMatrixWorld()
  for(let i=0;i<6;i++){
   if(i>=position-.54&&i<position+1.4){
    layout(i);rooms[i].room.visible=true
    rooms[i].center.visible=i-position<.84
    rooms[i].animated.forEach(f=>f(time,spin))
   }else if(rooms[i])rooms[i].room.visible=false
  }
  const destination=objects[selected]?.position
  if(destination){
   if(zoom<.02)focus.copy(destination)
   else focus.lerp(destination,blend)
  }
  if(rooms[3]?.room.visible)for(const [k,o] of objects.entries()){
   const factor=(k===selected?1:1-zoom*.985)
   o.scale.multiplyScalar(factor)
  }
  const arc=Math.sin(pi*position)
  const x=arc*1.6+tx*.42+zoom*(focus.x+(portrait?0:Math.min(3,camera.aspect*1.58)))
  const y=3.8+ty*.22+arc*arc*.82+zoom*(focus.y-3.8-(portrait?1.75:0))
  camera.position.set(x,y,z+12+entry*entry*7-zoom*(portrait?5.3:4.8))
  aim.set(x*.87+zoom*x*.13+arc*.65-tx*.27,y-ty*.18,z)
  camera.lookAt(aim)
  camera.rotateZ(.034*arc)
  key.position.set(x+2.3,7.5,z+3.8)
  dust.position.set(tx*.72,Math.sin(time*.31)*.38+ty*.48,z+2)
  dust.rotation.y=time*.016
  sun.intensity=2.5+.25*Math.sin(time)
  renderer.render(scene,camera)
  if(!state.paused)draw()
 }
 state.draw=draw
 addEventListener('resize',resize)
 document.addEventListener('visibilitychange',draw)
 resize()
}
