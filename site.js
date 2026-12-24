const data=[
['Academy','Educação financeira','A trilha Access começa pelo orçamento pessoal e avança até investimentos e custódia de ativos digitais. A formação está em desenvolvimento.','arete-academy-pied','#902d45','M2 13 20 4l18 9-18 9z M8 17v10q12 9 24 0V17M37 14v15','Access',['Aulas gravadas','Exercícios e questionários','Relatório de maturidade financeira']],
['Tech','Tecnologia e gestão','Criamos sites, lojas virtuais, sistemas e identidades visuais para empresas. A equipe comercial também pode acessar seu sistema de gestão aqui.','aretesistem','#35577d','M5 34V22h6v12z M17 34V15h6v19z M29 34V6h6v28z','Sistema interno',['Acesso da equipe','Login com e-mail e senha','Cadastro de usuário']],
['Obras','Construção','Acompanhe várias obras no mesmo painel. Compare o andamento das tarefas com o cronograma, organize compras e confira os gastos de cada projeto.','arete-obras-manager','#925128','M3 35h34M6 35V12l16-7v30M22 14l12 5v16M11 16l6-2m-6 8 6-2m-6 8 6-2M27 22h3m-3 6h3','Obras Manager',['Orçamento e financeiro','Cronograma e tarefas','Compras e suprimentos']],
['Wealth','Investimentos','A Arete Wealth reúne educação financeira, organização patrimonial e tecnologia para quem quer planejar seus investimentos com uma visão de longo prazo.','arete-wealth-dist','#702f53','M3 29 15 17l7 6L37 7M26 7h11v11M4 35h32','Patrimônio',['Educação financeira','Inteligência patrimonial','Visão de longo prazo']]]
const $=s=>document.querySelector(s),icon=d=>'<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>',url=i=>'https://'+data[i][3]+'.vercel.app/'
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const opening=$('#opening')
function dismiss(){
 if(!opening.isConnected)return
 opening.remove()
 if(landing&&location.hash==="#"+landing.id){
  window.scrollTo({top:landing.getBoundingClientRect().top+scrollY,behavior:"instant"})
  update()
 }
}
opening.onclick=dismiss
if(reduced)setTimeout(dismiss,1400)
else {setTimeout(dismiss,3150);addEventListener('keydown',dismiss,{once:true});addEventListener('wheel',dismiss,{once:true});addEventListener('touchmove',dismiss,{once:true})}
const previews=[
'<small>ARETE ACADEMY　 /　 ACCESS</small><strong>Entenda seu dinheiro.<br><i>Decida com autonomia.</i></strong><div class="book"><span>Fundamentos</span><span>Investimentos</span><span>Ativos digitais</span></div>',
'<small>ARETE GROUP</small><div class="login"><b>Sistema Interno de Gestão</b><span>E-mail</span><span>Senha</span><b>Entrar no sistema</b></div>',
'<small>ARETE OBRAS　　 Gestão　 Planos　 Segurança</small><strong>Suas obras em um só lugar.</strong><div class="chart">Cronograma <span></span>Orçamento <span></span>Compras <span></span></div>',
'<small>AW　 /　 ARETE WEALTH</small><strong>Seu patrimônio.<br><i>Uma visão maior.</i></strong><div class="rings"></div><b>Educação. Tecnologia. Perspectiva.</b>']
const goals=[
['Aprender sobre dinheiro','Comece pelo módulo de fundamentos da Academy. Use seu orçamento mensal como ponto de partida antes de avançar para alocação de ativos e segurança digital.'],
['Acessar a área comercial','Se você faz parte da equipe de vendas, abra o sistema interno. Na primeira visita, procure a opção de cadastro abaixo do formulário de entrada.'],
['Organizar uma obra','Comece pelo orçamento do projeto. No Obras Manager, acompanhe as compras e o cronograma para identificar a tempo uma etapa que esteja ficando mais cara ou demorando além do previsto.'],
['Planejar meu patrimônio','Explore a seção Ecossistema da Wealth para conhecer as modalidades da plataforma e entender como elas relacionam educação financeira e planejamento de longo prazo.']]
const stops=[...document.querySelectorAll('main section')]
const names=['Início','O grupo','Ecossistema','Verticais','Serviços','Projetos','Guia','Contato']
const world={data,progress:0,focus:-1,paused:reduced,hover:-1,open:select}
const dialog=$('#detail')
let page=-1, active=0
function go(i){
  const section=stops[i]
  const hash='#'+section.id
  if(location.hash!==hash)history.pushState(null,'',hash)
  // Cross directly between the two orbit views without sweeping through the galleries.
  const wrap=Math.abs(i-page)===stops.length-1
  section.scrollIntoView({behavior:wrap||reduced?'instant':'smooth',block:'start'})
  update()
}
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]')
  if(!link||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  const i=stops.findIndex(section=>'#'+section.id===link.hash)
  if(i<0)return
  e.preventDefault()
  go(i)
})
stops.forEach((section,i)=>{
  $('nav').innerHTML+='<a href="#'+section.id+'">'+names[i]+'</a>'
})
function update(){
  const extent=stops.at(-1).getBoundingClientRect().top-stops[0].getBoundingClientRect().top
  world.progress=Math.min(stops.length-1,Math.max(0,scrollY*(stops.length-1)/Math.max(1,extent)))
  path.time(world.progress)
  $('#pins').inert=world.progress>.2
  const i=Math.round(world.progress)
  if(page!==i){
    page=i
    $('nav').querySelectorAll('a').forEach((a,j)=>a.setAttribute('aria-current',i===j?'location':'false'))
    $('#current').textContent=names[i]
    $('#advance').textContent=i===stops.length-1?'Voltar ao início':'Continuar'
  }
  stops.forEach((s,j)=>{
    const delta=Math.abs(j-world.progress)
    s.inert=j!==i
    s.style.opacity=s.classList.contains('studio')?1:Math.max(0,1-delta*1.24)
  })
  world.covered=world.progress>=4&&world.progress<=5&&!dialog.open
  world.draw?.()
}
// Each stop shares one timeline, including direct hash navigation.
const view=world.view={orbit:0,elevation:.54,range:1,offset:0,exhibit:0,lux:22}
const path=gsap.timeline({paused:true,defaults:{duration:1,ease:'power1.inOut'}})
path.to(view,{orbit:.54,elevation:.29,range:.59,offset:.23,lux:31})
    .to(view,{orbit:-.42,elevation:.84,range:1.06,offset:-.24,lux:19})
    .to(view,{orbit:0,elevation:.22,range:1,offset:0,exhibit:1,lux:16})
    .to(view,{orbit:.24,elevation:.4,range:1.14,offset:0,exhibit:0,lux:15})
    .to(view,{orbit:.32,elevation:.46,range:1.08,offset:0,lux:17})
    .to(view,{orbit:.48,elevation:.42,range:.84,offset:.23,exhibit:0,lux:27})
    .to(view,{orbit:0,elevation:.39,range:.83,offset:0,lux:39})
addEventListener('scroll',update,{passive:true})
addEventListener('resize',update)
addEventListener('pageshow',update)
addEventListener('scrollend',()=>{
  update()
  if(!opening.isConnected&&Math.abs(page-world.progress)<.015&&location.hash!=='#'+stops[page].id){
   history.replaceState(null,'','#'+stops[page].id)
  }
})
update()
studio()
// Restore the requested chapter after the initial scroll measurements.
const landing=Array.from(stops).find(section=>'#'+section.id===location.hash)
if(landing)addEventListener('load',()=>requestAnimationFrame(()=>{
  if(location.hash==='#'+landing.id && opening.isConnected){
   landing.scrollIntoView({behavior:'instant'})
   update()
  }
}),{once:true})
$('#advance').onclick=()=>go((page+1)%stops.length)
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}})
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
document.addEventListener('click',e=>{
 if(e.target!==$('#menu')){$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded',false)}
})
function select(i){
  active=(i+4)%4
  const [name,area,copy,slug,tone,path,title,items]=data[active]
  world.focus=active;world.hover=-1
  world.draw?.()
  dialog.style.setProperty('--tone',tone)
  $('#content').innerHTML=`<small>${area}</small><h2>Arete ${name}</h2><p>${copy}</p>
  ${active===1?'<button class="cta" id="seeServices">Conhecer serviços</button>':''}
  <a class="${active===1?'systemLink':'cta'}" href="${url(active)}" target="_blank" rel="noopener noreferrer">${active===1?'Acesso da equipe':'Acessar '+name}</a>
  <div class="preview"><div class="mock m${active}">${previews[active]}</div></div>
  <small class="note">Prévia ilustrativa · ${title}</small>
  <ul>${items.map(item=>'<li>'+item+'</li>').join('')}</ul>
`
  if(active===1)$('#seeServices').onclick=()=>{dialog.close();go(stops.indexOf($('#servicos')))}
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  gsap.killTweensOf('#content');gsap.set('#content',{opacity:1,y:0})
  if(!world.paused)gsap.fromTo('#content',{opacity:0,y:8},{opacity:1,y:0,delay:.18,duration:.4,overwrite:true})
}
dialog.onclose=()=>{world.focus=-1;world.hover=-1;world.draw?.()}
$('#prev').onclick=()=>select(active-1)
$('#next').onclick=()=>select(active+1)
dialog.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))select(active+(e.key==='ArrowLeft'?-1:1))}
let start
dialog.ontouchstart=e=>start=e.touches[0]
dialog.ontouchend=e=>{const d=e.changedTouches[0];if(start&&Math.abs(d.clientX-start.clientX)>60&&Math.abs(d.clientY-start.clientY)<50)select(active+(d.clientX>start.clientX?-1:1))}
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.parentElement.close())
$('#access').onclick=$('#finish').onclick=()=>$('#platforms').showModal()
$('#help').onclick=()=>$('#info').showModal()
// Stack the recommendations in a shared grid cell so the choices never jump.
const answers=goals.map(([,text],i)=>{
  const row=document.createElement('div')
  const copy=document.createElement('p'),button=document.createElement('button')
  copy.textContent=text
  button.className='cta'
  button.textContent='Conhecer Arete '+data[i][0]
  button.onclick=()=>select(i)
  row.append(copy,button)
  $('#answer').append(row)
  return row
})
function recommend(i){
  document.querySelectorAll('#goals button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  answers.forEach((row,j)=>{
    row.inert=i!==j
    row.style.visibility=i===j?'visible':'hidden'
  })
}
data.forEach(([name,area,,,tone,path],i)=>{
  const b=document.createElement('button')
  b.innerHTML=icon(path)+name
  b.onclick=()=>select(i)
  const pin=document.createElement('button');pin.textContent=name;pin.onclick=b.onclick;pin.onpointerenter=()=>{world.hover=i;world.draw?.()};pin.onpointerleave=()=>{world.hover=-1;world.draw?.()};$('#pins').append(pin)
  b.onpointerenter=()=>world.hover=i
  b.onpointerleave=()=>world.hover=-1
  $('#choices').append(b)
  const g=document.createElement('button')
  g.textContent=goals[i][0];g.onclick=()=>recommend(i)
  $('#goals').append(g)
  $('#links').innerHTML+='<a target="_blank" rel="noopener noreferrer" href="'+url(i)+'">Arete '+name+'<span>'+area+'</span></a>'
})
recommend(0)
function motion(){
 $('#motion').textContent=world.paused?'▷':'Ⅱ'
 $('#motion').setAttribute('aria-label',world.paused?'Animar percurso':'Pausar animação')
 document.body.classList.toggle('paused',world.paused)
 world.draw?.()
}
$('#motion').onclick=()=>{world.paused=!world.paused;motion()}
motion()
import('./art.js?v=orbit6').then(m=>m.init(world)).catch(error=>{
 console.warn(error)
 document.body.classList.add('lite')
 import('./fallback.js').then(m=>m.showDirectory()).catch(()=>{})
})
