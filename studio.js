// Public work and commercial channel from Arete's original project catalog.
const services=[
 ['Sites profissionais','Apresente sua empresa','Organizamos seus serviços, diferenciais e canais de atendimento em um site institucional ou em uma página de campanha.','Layout para celular|Formulário de contato|Otimização para buscas',0],
 ['Lojas online','Do catálogo ao pedido','Reunimos produtos, pagamentos e pedidos em uma loja que a sua equipe pode administrar.','Catálogo de produtos|Pagamento online|Painel de pedidos',4],
 ['Sistemas sob medida','Organize a operação','Desenhamos o sistema a partir da rotina da equipe, do cadastro de um cliente até a consulta dos resultados.','Acesso por login|Agenda e cadastros|Relatórios',1],
 ['Página central','Um endereço para a marca','Reunimos serviços, redes sociais e contatos em uma página própria para compartilhar em campanhas e apresentações.','Domínio próprio|Links organizados|Visual personalizado',8],
 ['Bio do Instagram','Da rede social ao contato','Criamos uma página para o link da bio que ajuda o visitante a escolher entre seu catálogo, sua loja e o WhatsApp.','Navegação móvel|Contagem de cliques|Links de contato',9],
 ['Identidade visual','Uma marca reconhecível','Criamos o logotipo e definimos as cores e a tipografia que dão unidade às suas apresentações e canais digitais.','Logo em alta resolução|Variações de cor|Manual de marca',5]
]
const demoBase='https://aretegroupp.vercel.app/projects/'
const projects=[
 ['BM Barbearia e Cosméticos','Site institucional','A barbearia precisava reunir serviços, produtos e agendamento em um só endereço.','Criamos uma vitrine de cosméticos e um caminho direto para agendar pelo WhatsApp.','https://kaio-dev2.github.io/BArbearia-daniel/'],
 ['AviVet','Agendamento online','A clínica de medicina aviária dependia do telefone para marcar consultas.','O site apresenta os serviços, cadastra tutores e permite solicitar o agendamento online.','https://clinica-veterinaria-gamma.vercel.app/'],
 ['KaizenFit','Plataforma de saúde','Treinos, alimentação e evolução física ficavam em aplicativos diferentes.','A plataforma reúne o acompanhamento em um painel com metas, sequência de treinos e conquistas.','https://kaizen-fit-x.vercel.app/'],
 ['Contabilidade Dashboard','Sistema financeiro','A equipe acompanhava receitas, despesas e impostos em planilhas separadas.','O painel organiza o faturamento mensal, os gastos por categoria, o lucro e as obrigações fiscais.','https://contabilidade-dashboard.vercel.app/'],
 ['Samshine Beauty','Catálogo digital','A divulgação dos perfumes dependia de grupos de WhatsApp.','A vitrine apresenta produtos e avaliações e encaminha o pedido à consultora pelo WhatsApp.','https://lorvenshenry.github.io/samshine/#prova'],
 ['Neos Agência','Posicionamento digital','A agência precisava explicar sua atuação e transformar o interesse em conversas comerciais.','Uma página reúne serviços, equipe, depoimentos e um convite para receber um e-book.',demoBase+'neosagencia.html'],
 ['Método Fit 2.0','Página de inscrição','O programa de treinos precisava de um canal próprio para receber inscrições.','A página explica o método, apresenta benefícios e conduz o visitante à inscrição.','https://metodo-fit-20-fit.vercel.app/'],
 ['LiNutri pelo Mundo','Site profissional','A nutricionista Ligia Ferreira queria atender brasileiros que vivem no exterior.','O site reúne modalidades de consultoria, guias por país e um manual para intercambistas.',demoBase+'linutri.html'],
 ['Arraia Mídias','Portfólio audiovisual','O estúdio precisava facilitar a apresentação dos trabalhos a novos clientes.','Organizamos os vídeos por categoria e apresentamos os serviços e as etapas de produção.',demoBase+'arraia-midias.html'],
 ['Dandara Thereza','Página de vendas','A criadora precisava apresentar sua comunidade aos seguidores das redes sociais.','A página reúne a proposta do grupo, depoimentos e um acesso direto à assinatura.',demoBase+'dandara.html']
]
function whatsapp(message){
 return 'https://wa.me/5547933801637?text='+encodeURIComponent('Olá, Arete! '+message)
}
function studio(){
 const tabs=document.querySelector('#serviceList'),rail=document.querySelector('#projectRail')
 const offer=$('#offer')
 const art=[
  '<div class="window architect"><b>FORMA　/　ARQUITETURA</b><strong>Espaços<br>que inspiram.</strong><i>Conheça o estúdio　↗</i></div>',
  '<div class="window shop"><b>ÉLAN　　 /　　 COLEÇÃO</b><strong>Essência<br>de âmbar.</strong><i>Adicionar à sacola　＋</i><u>ÉLAN</u></div>',
  '<div class="window system"><b>ARETE　　 /　　 VISÃO GERAL</b><strong>Receita mensal</strong><svg viewBox="0 0 270 65"><path fill="#88cafa26" stroke="#92d2ff" d="M0 54L30 39 48 44 88 20 120 35 152 25 180 30 220 8 240 16 270 2V65H0Z"/></svg></div>',
  '<div class="window hub"><b>ESTÚDIO　 /　 01</b><strong>Todos os canais.</strong><i>Portfólio　↗</i><i>Contato　↗</i><i>Agenda　↗</i></div>',
  '<div class="phone"><b>LM</b><strong>@luizamoraes</strong><i>Minha loja</i><i>Agendamentos</i><i>Fale comigo</i></div>',
  '<div class="stationery"><strong>V</strong><b>V E R O</b></div><div class="swatch"></div>'
 ]
 function tilt(el){
  el.onpointermove=e=>{
   if(world.paused||e.pointerType!=='mouse')return
   const r=el.getBoundingClientRect()
   el.style.setProperty('--yaw',((e.clientX-r.left)/r.width-.5)*9+'deg')
   el.style.setProperty('--pitch',(.5-(e.clientY-r.top)/r.height)*7+'deg')
  }
  el.onpointerleave=()=>{el.style.removeProperty('--yaw');el.style.removeProperty('--pitch')}
 }
 function showService(i){
  const [title,headline,copy,items,related]=services[i]

  $('#offer').innerHTML=`<div><small>Arete Tech · ${title}</small><h3>${headline}</h3><p>${copy}</p><ul>${items.split('|').map(x=>'<li>'+x+'</li>').join('')}</ul></div>
  <div class="actions"><a class="cta" target="_blank" rel="noopener noreferrer" href="${whatsapp('Gostaria de um orçamento para '+title.toLowerCase()+'.')}">Pedir orçamento</a><a href="#portfolio" id="related">Ver exemplo</a></div>`
  $('#related').onclick=()=>showProject(related)
 }
 function showWork(i){
  const [title,category,brief,result,url]=projects[i]

  $('#workSample').innerHTML=`<div><small>${category}</small><h3>${title}</h3><p>${brief} ${result}</p></div><div class="actions">
  <a class="cta" target="_blank" rel="noopener noreferrer" href="${url}">Ver projeto ↗</a>
  <a target="_blank" rel="noopener noreferrer" href="${whatsapp('Vi o projeto '+title+' na seção Projetos e gostaria de conversar sobre algo parecido.')}">Quero algo parecido</a></div>`
 }
 function carousel(rail,entries,panel,count,previous,next,render,cover,initial){
 const stage=rail.closest('section'),total=entries.length
 stage.addEventListener('pointermove',e=>{
  if(world.paused||e.pointerType!=='mouse')return
  stage.style.setProperty('--beam-x',(e.clientX/innerWidth-.5)*42+'vw')
  stage.style.setProperty('--beam-y',(e.clientY/innerHeight-.5)*18+'vh')
 })
 stage.addEventListener('pointerleave',()=>{
  stage.style.removeProperty('--beam-x')
  stage.style.removeProperty('--beam-y')
 })
 let active=initial,preview=-1,position=initial,goal=null,touching=false,held=false
 function describe(i){
  if(preview===i)return
  preview=i
  Array.from(rail.children).forEach((b,n)=>b.setAttribute('aria-pressed',n===i))
  render(i)
  count.textContent=(i+1)+' de '+total
  if(!world.paused)panel.animate([{opacity:.55,transform:'translateY(5px)'},{}],220)
 }
 const wrap=n=>(n%total+total)%total
 const shortest=n=>wrap(n+total/2)-total/2
 // Reserve room for the projected outer corners, including pointer tilt.
 let railWidth,cardWidth,cardHeight
 const bounds=new ResizeObserver(measure)
 function measure(){
  railWidth=rail.clientWidth
  cardWidth=rail.firstElementChild.offsetWidth
  cardHeight=rail.firstElementChild.offsetHeight
  layout()
 }
 function layout(){
  active=wrap(Math.round(position))
  Array.from(rail.children).forEach((b,i)=>{
   const d=shortest(i-position),a=Math.abs(d)
   const hidden=a>=1.96
   if(b.inert!==(a>1.48))b.inert=a>1.48
   b.style.visibility=hidden?'hidden':'visible'
   if(hidden)return
   const bend=Math.sin(Math.min(a,1.8)*.83)
   const depth=1-Math.cos(a*.92)
   const desired=(89*bend+8*d*d+12*Math.sin(Math.min(a,1)*Math.PI)**2)
   const angle=42*bend*Math.PI/180
   const edge=(railWidth/2-7)/cardWidth
   const limit=edge*(1+235*depth/1150)-.5*(Math.cos(angle)+edge*cardWidth/1150*Math.sin(angle))-.045*cardHeight/cardWidth
   const x=Math.sign(d)*Math.min(desired,100*Math.max(0,limit))
   // Project the fixed upper-left light into each moving cover's local space.
   const incidence=Math.exp(-2.2*(x/100+.34)**2)
   b.style.setProperty('--x',x+'%')
   b.style.setProperty('--glint',(18-x*.88)+'%')
   b.style.setProperty('--lit',incidence.toFixed(3))
   b.style.setProperty('--angle',(-Math.sign(d)*42*bend)+'deg')
   b.style.setProperty('--depth',(-235*depth)+'px')
   b.style.opacity=Math.min(1,(1.96-a)*1.65)
   b.style.zIndex=String(200-Math.round(a*80))
  })
 }
 function selectCard(index){
  const i=wrap(index)
  goal=position+shortest(i-position)
  if(world.paused||stage.inert){position=i;goal=null;layout()}
  describe(i)
 }
 entries.forEach(([title],i)=>{
  const b=document.createElement('button')
  b.setAttribute('aria-label','Mostrar '+title);tilt(b)
  b.innerHTML=`<div class="face">${cover(i)}<span>${title}</span></div>`
  const reflection=b.firstElementChild.cloneNode(true)
  reflection.className='reflection'
  reflection.setAttribute('aria-hidden','true')
  reflection.querySelector('span').remove()
  b.append(reflection)
  b.addEventListener("pointermove",e=>{if(e.pointerType==='mouse'&&(e.movementX||e.movementY))describe(i)})
  b.onfocus=()=>{if(b.matches(':focus-visible'))selectCard(i);else describe(i)}
  b.onclick=()=>selectCard(i);rail.append(b)
 })
 bounds.observe(rail)
 bounds.observe(rail.firstElementChild)
 measure()
 let startX=null
 rail.ontouchstart=e=>{touching=true;startX=e.touches[0].clientX}
 rail.ontouchend=e=>{
  touching=false
  const dx=e.changedTouches[0].clientX-startX
  if(Math.abs(dx)>45)selectCard(active-Math.sign(dx))
 }
 rail.ontouchcancel=()=>{touching=false}
 rail.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'&&(e.movementX||e.movementY))held=true
 })
 rail.addEventListener('pointerleave',e=>{
  held=false
  if(e.pointerType==='mouse'&&preview!==active&&goal===null)selectCard(preview)
 })
 let last=0,frame=0
 function animate(now){
  frame=0
  if(stage.inert||document.hidden){held=touching=false;last=0;return}
  const dt=last?Math.min(.12,(now-last)/1000):0
  last=now
  if(!world.paused&&!opening.isConnected&&!document.querySelector('dialog[open]')){
   if(goal!==null){
    position+=(goal-position)*(1-Math.exp(-dt*7))
    if(Math.abs(goal-position)<.002){position=wrap(goal);goal=null}
    layout()
   }else if(!held&&!touching&&!stage.querySelector(':focus-visible')&&
            !panel.matches(':hover')&&!stage.querySelector('.workHead button:hover')){
    position=wrap(position+dt/6)
    layout()
    describe(active)
   }
  }
  if(!world.paused)frame=requestAnimationFrame(animate)
 }
 function resume(){
  if(!frame&&!stage.inert&&!document.hidden){last=0;frame=requestAnimationFrame(animate)}
 }
 new MutationObserver(resume).observe(stage,{attributes:true,attributeFilter:['inert']})
 new MutationObserver(resume).observe(document.body,{attributes:true,attributeFilter:['class']})
 document.addEventListener('visibilitychange',resume)
 layout()
 resume()
 previous.onclick=()=>selectCard(preview-1)
 next.onclick=()=>selectCard(preview+1)
 stage.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();const i=wrap(active+(e.key==='ArrowRight'?1:-1));selectCard(i);rail.children[i].focus({preventScroll:true})
 }
 selectCard(initial)
 return selectCard
 }
 const showProject=carousel(rail,projects,$('#workSample'),$('#count'),$('#backWork'),$('#forwardWork'),showWork,i=>`<img draggable="false" src="portfolio/${i}.jpg" alt="">`,1)
 carousel(tabs,services,offer,$('#serviceCount'),$('#prevService'),$('#nextService'),showService,i=>`<div aria-hidden="true" class="art scene${i}">${art[i]}</div>`,0)
 $('#talk').href=whatsapp('Quero conversar sobre um projeto sob medida.')

}
