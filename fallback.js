const canvas=$('canvas'),ctx=canvas.getContext('2d'),{sin,cos,PI,random}=Math,control=$('#motion')
let visible=false,w,h,scale,px=0,py=0,x=0,y=0,time=0,last=0,paused=matchMedia('(prefers-reduced-motion:reduce)').matches
const dust=Array.from({length:1400},()=>[random()-.5,random()-.5,random()**5,random()*6])
const points=Array.from({length:640},(_,j)=>{
let t=j*PI/320
return [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-sin(3*t),cos(t)+4*cos(2*t),-sin(t)+4*sin(2*t),t]})
function draw(){
ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(w*.51,h*.515)
ctx.globalCompositeOperation='lighter'
ctx.fillStyle='#ffbe68'
for(let [u,v,r,t] of dust){ctx.globalAlpha=r*(.46+.3*sin(t+time))*Math.max(0,1-4*(u*u+v*v));ctx.fillRect(u*w+6*sin(time+t),v*h+8*cos(time+t),1+r,1+r)}
let a=.26*sin(time*.6)+x+.32*scrollY/h,b=.22*cos(time*.49)+y,c=.21+.18*sin(time*.35)+scrollY/h*.34
ctx.rotate(c)
for(let k=0;k<92;k++){
let f=k*PI/46+time*.23,r=.58+.08*cos(3*f+time),bright=(.5+.5*cos(5*f))**3
ctx.beginPath()
for(let j=0;j<=640;j++){
let [X,Y,Z,dx,dy,t]=points[j%640],m=Math.hypot(dx,dy),angle=f+t*2+.42*sin(t*3+time),d=r*cos(angle)
X+=dy/m*d;Y-=dx/m*d;Z+=r*sin(angle)
let U=X*cos(a)+Z*sin(a),V=Y*cos(b)-(Z*cos(a)-X*sin(a))*sin(b),s=scale*(1+.045*Z)
let u=U*s,v=V*s
ctx.lineTo(u,v)
if((j+k)%3===0){
let l=.55+.45*sin(j*71+k*377+time),size=(.42+l*1.15)*scale/90
ctx.globalAlpha=(.14+.7*bright)*l;ctx.fillRect(u,v,size,size)
}
}
ctx.strokeStyle=k%4?'#ffa842':'#ffe4a1';ctx.globalAlpha=.09+bright*.29;ctx.lineWidth=.48+bright*.48;ctx.stroke()
}
ctx.restore()
}
function resize(){let d=Math.min(devicePixelRatio,1.6);w=canvas.clientWidth;h=canvas.clientHeight;canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d);scale=Math.min(w/7.65,h/7.45);draw()}
function frame(now){if(!paused&&visible&&now-last>32){time+=Math.min(60,now-last)*.00056;last=now;x+=(px-x)*.065;y+=(py-y)*.065;draw()}if(visible&&!paused)requestAnimationFrame(frame)}
addEventListener('pointermove',e=>{px=(e.clientX/innerWidth-.5)*.95;py=(e.clientY/innerHeight-.5)*.85})
function state(){control.classList.toggle('paused',paused);control.setAttribute('aria-label',paused?'Animar escultura':'Pausar animação')}
control.onclick=()=>{paused=!paused;state();if(!paused)requestAnimationFrame(frame)};state();addEventListener('resize',resize);resize();new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible&&!paused)requestAnimationFrame(frame)}).observe(canvas)
