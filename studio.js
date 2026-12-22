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
 let active=1
 function showService(i){
  const [title,headline,copy,items,related]=services[i]
  Array.from(tabs.children).forEach((b,n)=>b.setAttribute('aria-pressed',n===i))
  $('#offer').innerHTML=`<h3>${headline}</h3><p>${copy}</p><ul>${items.split('|').map(x=>'<li>'+x+'</li>').join('')}</ul>
  <div class="actions"><a class="cta" target="_blank" rel="noopener" href="${whatsapp('Gostaria de um orçamento para '+title.toLowerCase()+'.')}">Pedir orçamento</a><a href="#portfolio" id="related">Ver exemplo</a></div>`
  $('#related').onclick=()=>showProject(related)
 }
 function showProject(index){
  active=(index+projects.length)%projects.length
  const [title,category,brief,result,url]=projects[active]
  Array.from(rail.children).forEach((b,n)=>b.setAttribute('aria-pressed',n===active))
  const chosen=rail.children[active]
  rail.scrollLeft=chosen.offsetLeft-rail.offsetWidth/2+chosen.offsetWidth/2
  $('#workSample').innerHTML=`<a class="display" href="${url}" target="_blank" rel="noopener" aria-label="Abrir projeto ${title}"><img src="portfolio/${active}.jpg" alt="Página de ${title}"></a>
  <div><small>${category}</small><h3>${title}</h3><p>${brief} ${result}</p><div class="actions">
  <a class="cta" target="_blank" rel="noopener" href="${url}">Ver projeto</a>
  <a target="_blank" rel="noopener" href="${whatsapp('Vi o projeto '+title+' no portfólio e gostaria de conversar sobre algo parecido.') }">Quero algo parecido</a></div></div>`
  $('#count').textContent=(active+1)+' de '+projects.length
  if(!world.paused)$('#workSample').animate([{opacity:.45,transform:'translateY(6px)'},{opacity:1,transform:'none'}],280)
 }
 services.forEach(([title],i)=>{
  const b=document.createElement('button');b.textContent=title;b.onclick=()=>showService(i);tabs.append(b)
 })
 projects.forEach(([title],i)=>{
  const b=document.createElement('button')
  b.setAttribute('aria-label','Mostrar '+title);b.title=title
  b.innerHTML=`<img loading="lazy" src="portfolio/${i}.jpg" alt="">`
  b.onclick=()=>showProject(i);rail.append(b)
 })
 $('#backWork').onclick=()=>showProject(active-1)
 $('#forwardWork').onclick=()=>showProject(active+1)
 $('#portfolio').onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();showProject(active+(e.key==='ArrowRight'?1:-1));rail.children[active].focus({preventScroll:true})
 }
 $('#talk').href=whatsapp('Quero conversar sobre um projeto sob medida.')
 showService(0);showProject(active)
}
