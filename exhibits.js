// Site-specific architectural settings, built only on the first visit.
export function buildExhibit(i,p,kit){
 const {block,group,repeat,box,steel,bronze,black,ivory,warm,glass,rim,drum,glow,colors}=kit
 const root=group(p)
 glow(root,colors[i],0,2,-4,16,12,.46)
 if(i===0){
   // Stacked reading galleries curve around the rotunda.
   for(let j=0;j<5;j++){
     const balcony=group(root,0,j*.86,0)
     repeat(balcony,box,bronze,33,(o,k)=>{
       const a=(k-16)*.083
       o.position.set(Math.sin(a)*6.5,.1,-Math.cos(a)*6.5)
       o.rotation.y=-a;o.scale.set(.56,.09,.82)
     })
     repeat(balcony,box,bronze,145,(o,k)=>{
       const a=(k-72)*.019
       o.position.set(Math.sin(a)*6.5,.44,-Math.cos(a)*6.5)
       o.rotation.y=-a;o.scale.set(.065,.47+Math.sin(k*24)*.14,.38)
     })
   }
 }else if(i===1){
   // A staggered facade echoes the three office towers.
   for(let k=-4;k<=4;k++){
     const m=group(root,1.65*k,0,-5.8+Math.abs(k)*.4)
     const h=3.8+Math.cos(k*1.5)*1.2
     block(m,glass,0,h/2,0,1.55,h,1)
     repeat(m,box,steel,7,(o,n)=>{o.position.set((n-3)*.22,h/2,.52);o.scale.set(.04,h,.08)})
     block(m,warm,0,h,.49,1.5,.018,.06)
   }
 }else if(i===2){
   // Transverse steel trusses and exposed bays.
   for(let k=0;k<6;k++){
     const frame=group(root,0,0,-3.3-k*1.7)
     for(const s of [-1,1]){
       block(frame,steel,s*4,2.45,0,.18,5.5,.18)
       block(frame,ivory,s*2,4.55,0,4.22,.12,.14).rotation.z=-s*.25
       block(frame,bronze,s*3.48,3.64,0,.1,1.68,.13).rotation.z=s*.71
     }
     block(frame,steel,0,4.1,0,8.2,.14,.18)
     block(frame,warm,0,4.01,0,7.9,.014,.04)
   }
 }else{
   // Concentric terraces and a stepped bronze skyline.
   for(let k=0;k<7;k++)rim(root,2.35+k*.44,-.48+k*.05,k%2?bronze:steel,.042)
   repeat(root,box,bronze,72,(o,k)=>{
     const a=(k-36)*.036,h=3.45+Math.sin(a*5)*1.42
     o.position.set(Math.sin(a)*6.75,h/2,-Math.cos(a)*6.75)
     o.rotation.y=-a;o.scale.set(.18,h,.5)
   })
 }
 return root
}
