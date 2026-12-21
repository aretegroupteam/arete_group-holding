const data=[
['Academy','Educação financeira','A trilha Access começa pelo orçamento pessoal e avança até investimentos e custódia de ativos digitais. A formação está em desenvolvimento.','arete-academy-pied','#902d45','M2 13 20 4l18 9-18 9z M8 17v10q12 9 24 0V17M37 14v15','Access',['Aulas gravadas','Exercícios e questionários','Relatório de maturidade financeira']],
['Gestão','Vendas e operação','O sistema interno da Arete Group é a porta de entrada para a equipe comercial. Acesse com seu e-mail e senha ou solicite um cadastro na página de entrada.','aretesistem','#2759b7','M5 34V22h6v12z M17 34V15h6v19z M29 34V6h6v28z','Sistema interno',['Acesso da equipe','Login com e-mail e senha','Cadastro de usuário']],
['Obras','Construção','Acompanhe várias obras no mesmo painel. Compare o andamento das tarefas com o cronograma, organize compras e confira os gastos de cada projeto.','arete-obras-manager','#146d79','M3 35h34M6 35V12l16-7v30M22 14l12 5v16M11 16l6-2m-6 8 6-2m-6 8 6-2M27 22h3m-3 6h3','Obras Manager',['Orçamento e financeiro','Cronograma e tarefas','Compras e suprimentos']],
['Wealth','Investimentos','A Arete Wealth reúne educação financeira, organização patrimonial e tecnologia para quem quer planejar seus investimentos com uma visão de longo prazo.','arete-wealth-dist','#702f53','M3 29 15 17l7 6L37 7M26 7h11v11M4 35h32','Patrimônio',['Educação financeira','Inteligência patrimonial','Visão de longo prazo']]]
const $=s=>document.querySelector(s),icon=d=>'<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>',url=i=>'https://'+data[i][3]+'.vercel.app/'
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const opening=$('#opening')
function dismiss(){opening.remove()}
opening.onclick=dismiss
if(reduced||location.hash)dismiss()
else {setTimeout(dismiss,3100);addEventListener('keydown',dismiss,{once:true});addEventListener('wheel',dismiss,{once:true});addEventListener('touchmove',dismiss,{once:true})}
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
let active=0
function select(i,scroll=false){
active=(i+4)%4;i=active
const [name,area,copy,slug,tone,path,title,items]=data[i],detail=$('#detail')
document.querySelectorAll('#verticais button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
document.querySelectorAll('#marks span').forEach((b,j)=>b.classList.toggle('on',i===j))
document.body.style.setProperty('--tone',tone)
detail.innerHTML=`<div><label>${area}</label><h2>Arete ${name}</h2><p>${copy}</p><ul>${items.map(x=>'<li>'+x+'</li>').join('')}</ul><a class="cta" target="_blank" rel="noopener" href="${url(i)}">Acessar ${name}</a></div>
<div class="stage"><div class="screen"><div class="bar">● ● ●　 ${slug}.vercel.app</div><div class="mock m${i}">${previews[i]}</div></div><small>Prévia ilustrativa · ${title}</small></div>`
if(scroll)$('#verticais').scrollIntoView()
if(!reduced){
$('.screen').animate([{opacity:.2,transform:'perspective(900px) translateX(10%) rotateY(-42deg)'},{}],650)
$('.stage').onpointermove=e=>{let r=e.currentTarget.getBoundingClientRect();$('.screen').style.transform='perspective(950px) rotateY('+((e.clientX-r.left)/r.width*24-12)+'deg) rotateX('+(9-(e.clientY-r.top)/r.height*18)+'deg)'}
$('.stage').onpointerleave=()=>$('.screen').style.transform=''
}
}
function recommend(i){
document.querySelectorAll('#goals button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
$('#answer').innerHTML='<h3>Arete '+data[i][0]+'</h3><p>'+goals[i][1]+'</p><button class="cta">Ver na vitrine</button>'
$('#answer button').onclick=()=>{select(i,true);$('#verticais button[aria-pressed=true]').focus({preventScroll:true})}
}
data.forEach(([name,,,,tone,path],i)=>{
let b=document.createElement('button');b.innerHTML=icon(path)+'Arete '+name;b.onclick=()=>select(i,true);$('#verticais').append(b)
$('#links').innerHTML+='<a target="_blank" rel="noopener" href="'+url(i)+'">Arete '+name+'</a>'
$('#marks').append(document.createElement('span'))
let g=document.createElement('button');g.textContent=goals[i][0];g.onclick=()=>recommend(i);$('#goals').append(g)
let plate=document.createElement('button');plate.style.cssText='--i:'+i+';--ink:'+tone;plate.innerHTML=icon(path)+'<span>'+name+'</span>';plate.onclick=()=>select(i,true);$('#layers').append(plate)
})
select(0);recommend(0)
$('#access').onclick=()=>$('dialog').showModal();$('#close').onclick=()=>$('dialog').close()
$('#next').onclick=()=>select(active+1);$('#prev').onclick=()=>select(active-1)
let start
$('#detail').ontouchstart=e=>start=e.touches[0]
$('#detail').ontouchend=e=>{let t=e.changedTouches[0],d=t.clientX-start.clientX;if(Math.abs(d)>55&&Math.abs(d)>Math.abs(t.clientY-start.clientY))select(active-Math.sign(d))}
if(!reduced){
let observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.animate([{opacity:0,transform:'translateY(44px)'},{}],{duration:800,easing:'ease-out'});observer.unobserve(target)}}))
document.querySelectorAll('#grupo>div,#guia,#faq,#institucional').forEach(el=>observer.observe(el))
function turn(){let offset=$('#layers').getBoundingClientRect().top/innerHeight;$('#layers').style.setProperty('--turn',Math.min(20,Math.max(-20,(offset-.3)*45))+'deg')}
addEventListener('scroll',turn);turn()
}

const toggle=$('#toggle')
function menu(open){
  toggle.setAttribute('aria-expanded',String(open))
  toggle.textContent=open?'Fechar':'Menu'
  $('#menu').classList.toggle('expanded',open)
}
toggle.onclick=()=>menu(toggle.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(e.target!==toggle)menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
$('#finish').onclick=$('#access').onclick
$('#switcher').addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')select(active+(e.key==='ArrowLeft'?-1:1))
})
if(!reduced){
  const reveal=new IntersectionObserver(events=>{
    for(const e of events)if(e.isIntersecting){
      e.target.classList.add('entered')
      reveal.unobserve(e.target)
    }
  })
  reveal.observe($('#closing'))
  if(matchMedia('(pointer:fine)').matches){
    document.addEventListener('pointermove',e=>{
      const b=e.target.closest('.cta,#access')
      if(!b)return
      const r=b.getBoundingClientRect()
      b.style.translate=(e.clientX-r.left-r.width/2)*.1+'px '+(e.clientY-r.top-r.height/2)*.16+'px'
      b.onpointerleave=()=>b.style.translate=''
    })
  }
}
