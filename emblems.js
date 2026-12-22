import * as T from './three.js'

// All coordinates share the 100-unit grid used by the wordmark.
const ribbon=[
 'M 3 91 L 40 14 Q 50 -5 60 14 L 68 31 Q 80 58 53 61 L 44 61 Q 34 61 29 73 Q 21 93 3 91 Z',
 'M 10 87 Q 20 86 26 71 Q 32 57 44 57 L 53 57 Q 74 54 64 33 L 56 16 Q 50 4 44 16 Z'
]
const cross='M 21 76 L 46 24 L 43 17 L 46 12 L 62 44 L 59 49 L 49 30 L 29 70 Z'
const foot='M 64 62 L 68 59 L 76 75 Q 82 86 90 87 L 72 48 L 74 41 L 97 91 Q 80 93 72 77 Z'
function path(source){
 const shape=new T.Shape()
 const tokens=source.split(' ')
 const n=()=>Number(tokens.shift())
 while(tokens.length){
  switch(tokens.shift()){
   case 'M':shape.moveTo(n(),-n());break
   case 'L':shape.lineTo(n(),-n());break
   case 'Q':shape.quadraticCurveTo(n(),-n(),n(),-n());break
   case 'Z':shape.closePath()
  }
 }
 return shape
}
const cache=new Map()
function casting(node,material,d,depth=4){
 const key=d.toString()+depth
 if(!cache.has(key)){
  const outline=path(d[0])
  for(const hole of d.slice(1))outline.holes.push(path(hole))
  const geo=new T.ExtrudeGeometry(outline,{depth,bevelSegments:4,bevelThickness:.63,bevelSize:.58,curveSegments:18})
  cache.set(key,geo)
 }
 const obj=new T.Mesh(cache.get(key),material)
 node.add(obj)
}
function line(node,m,coords,w=1.45){
 const pts=coords.map(([x,y])=>new T.Vector3(x,-y,1))
 for(let i=1;i<pts.length;i++){
  const rod=new T.Mesh(new T.TubeGeometry(new T.LineCurve3(pts[i-1],pts[i]),1,w,10,false),m)
  node.add(rod)
 }
 for(const pt of pts){
  const joint=new T.Mesh(new T.SphereGeometry(w,10,8),m)
  joint.position.copy(pt);node.add(joint)
 }
}
export function emblem(parent,i,color){
 const root=new T.Group(),mark=new T.Group(),badge=new T.Group()
 parent.add(root);root.add(mark);mark.add(badge)
 const unit=i===-1?.047:.035
 mark.scale.setScalar(unit)
 mark.position.set((i<0?-50:-47)*unit,91*unit,-.08)
 const finish=new T.MeshStandardMaterial({color,metalness:.78,roughness:.25,envMapIntensity:1.23})
 polish(finish)
 casting(mark,finish,ribbon)
 casting(mark,finish,[cross])
 if(i===-1||i===3)casting(mark,finish,[foot])
 badge.position.z=7
 badge.position.y=4
 if(i===0){
  for(const side of [-1,1]){
   const page=new T.Group();badge.add(page);page.position.x=80;page.scale.x=side
   line(page,finish,[[0,89],[0,65],[7,62],[15,61],[15,84],[8,84],[0,89]],1.28)
   line(page,finish,[[16,65],[20,65],[20,89],[9,88],[0,91]],1.08)
  }
 }else if(i===1){
  for(let k=0;k<3;k++){
   const x=65+k*8,y=72-k*6
   line(badge,finish,[[x,y],[x+5,y+6],[x+5,80-k*6],[x+11+6*k,91]],1.35)
   const ring=new T.Mesh(new T.TorusGeometry(2.35,1.2,10,32),finish)
   ring.position.set(x-1.6,-y+1.8,1);badge.add(ring)
  }
 }else if(i===2){
  line(badge,finish,[[59,90],[59,86],[98,86],[98,90],[59,90]],1.3)
  line(badge,finish,[[62,86],[62,80],[64,74],[69,69],[74,67],[74,76]],1.45)
  line(badge,finish,[[95,86],[95,80],[93,74],[88,69],[83,67],[83,76]],1.45)
  line(badge,finish,[[74,68],[74,65],[83,65],[83,68]],1.45)
 }else if(i===3){
  casting(badge,finish,['M 23 92 L 43 71 L 50 78 L 62 65 L 68 71 L 94 49 L 90 46 L 102 43 L 99 55 L 96 52 L 68 77 L 62 71 L 50 84 L 43 77 L 28 92 Z'],2)
 }
 root.rotation.x=-.26
 const trim=new T.MeshStandardMaterial({color,roughness:.32,metalness:.58,envMapIntensity:1.05})
 badge.children.forEach(o=>{o.material=trim})
 // A recessed dark edge separates the engraved symbol from its plinth.
 if(i>=0){
  const relief=badge.clone()
  relief.position.z-=1.65
  relief.position.y-=.35
  const patina=new T.MeshStandardMaterial({color:0x151b25,roughness:.4,metalness:.7})
  relief.children.forEach(o=>{o.material=patina;o.scale.x*=1.014})
  mark.add(relief)
 }
 return root
}

// Polished faces catch bands of light from the studio windows.
// The bevel uses the view normal, so its highlights change with the camera.
export function polish(material,disc=false){
 material.customProgramCacheKey=()=>disc?'brushed-disc':'polished-edge'
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 localPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalPoint=position;')
  shader.fragmentShader='varying vec3 localPoint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>', (disc?`
   vec2 p=localPoint.xz;
   float a=atan(p.y,p.x);
   float stripe=pow(abs(sin(a*2.0+0.5)),6.0);
   float rim=smoothstep(0.7,1.7,length(p));
   float side=1.-abs(dot(normalize(normal),normalize(vViewPosition)));
   vec3 tint=mix(diffuseColor.rgb,vec3(.26,.28,.31),.48);
   float value=.31+.13*stripe+.10*cos(p.x*2.3-p.y)+.17*rim;
   value*=1.-.58*exp(-9.*p.y*p.y);
   outgoingLight=tint*value+outgoingLight*.21+vec3(stripe*.035);
   if(side>.67)outgoingLight*=.58;
  `:`
   vec3 N=normalize(normal);
   vec3 eye=normalize(vViewPosition);
   float angle=abs(dot(N,eye));
   float edge=1.-smoothstep(.62,.88,angle);
   float t=localPoint.y*.011-localPoint.x*.002+(eye.x*.12);
   float light=.13+.7*pow(.5+.5*cos(t*7.+1.35),2.)+.42*exp(-pow(abs((t+.23)*9.),2.));
   light+=.22*exp(-pow(abs((t+.8)*15.),2.));
   vec3 face=diffuseColor.rgb*light+outgoingLight*.095;
   vec3 bevel=diffuseColor.rgb*(.07+1.45*pow(abs(N.x*.53+N.y*.83),4.)) + vec3(.28*pow(abs(N.x),5.));
   outgoingLight=mix(face,bevel,edge);
   outgoingLight+=vec3(.18)*exp(-pow(abs((angle-.72)*15.),2.));
  `)+'\n#include <opaque_fragment>')
 }
 return material
}
