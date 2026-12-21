const data=[
['Academy','Educação financeira','A trilha Access começa pelo orçamento pessoal e avança até investimentos e custódia de ativos digitais. A formação está em desenvolvimento.','arete-academy-pied','#902d45','M2 13 20 4l18 9-18 9z M8 17v10q12 9 24 0V17M37 14v15','Access',['Aulas gravadas','Exercícios e questionários','Relatório de maturidade financeira']],
['Gestão','Vendas e operação','O sistema interno da Arete Group é a porta de entrada para a equipe comercial. Acesse com seu e-mail e senha ou solicite um cadastro na página de entrada.','aretesistem','#2759b7','M5 34V22h6v12z M17 34V15h6v19z M29 34V6h6v28z','Sistema interno',['Acesso da equipe','Login com e-mail e senha','Cadastro de usuário']],
['Obras','Construção','Acompanhe várias obras no mesmo painel. Compare o andamento das tarefas com o cronograma, organize compras e confira os gastos de cada projeto.','arete-obras-manager','#146d79','M3 35h34M6 35V12l16-7v30M22 14l12 5v16M11 16l6-2m-6 8 6-2m-6 8 6-2M27 22h3m-3 6h3','Obras Manager',['Orçamento e financeiro','Cronograma e tarefas','Compras e suprimentos']],
['Wealth','Investimentos','A vertical da Arete dedicada a investimentos e patrimônio está em desenvolvimento. O acesso à plataforma está temporariamente indisponível.','arete-wealth','#906d32','M3 29 15 17l7 6L37 7M26 7h11v11M4 35h32','Patrimônio',['Em desenvolvimento','Acesso indisponível']]]
const $=s=>document.querySelector(s),icon=d=>'<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>',url=i=>'https://'+data[i][3]+'.vercel.app/'
function select(i,scroll){
const [name,area,copy,slug,tone,path,title,items]=data[i],detail=$('#detail')
document.querySelectorAll('#verticais button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
detail.style.cssText='--tone:'+tone+';--shade:'+tone+'61;--accent:color-mix(in srgb,'+tone+',white 44%)'
detail.innerHTML='<div><label>'+area+'</label><h2>Arete '+name+'</h2><p>'+copy+'</p>'+(i===3?'<a href="'+url(i)+'" target="_blank" rel="noopener">Verificar disponibilidade</a>':'<a class="cta" target="_blank" rel="noopener" href="'+url(i)+'">Acessar '+name+'</a>')+'</div><article>'+icon(path)+'<b>'+title+'</b>'+items.map(x=>'<div>'+x+'</div>').join('')+'</article>'
if(scroll){$('#verticais').scrollIntoView();if(!matchMedia('(prefers-reduced-motion:reduce)').matches)detail.animate([{opacity:.4,transform:'translateY(15px)'},{}],400)}
}
data.forEach(([name,,,,,path],i)=>{
let b=document.createElement('button');b.innerHTML=icon(path)+'Arete '+name;b.onclick=()=>select(i,true);$('#verticais').append(b)
$('#links').innerHTML+=i===3?'<span>Arete Wealth · Indisponível</span>':'<a target="_blank" rel="noopener" href="'+url(i)+'">Arete '+name+'</a>'
})
select(0,false);$('#access').onclick=()=>$('dialog').showModal();$('#close').onclick=()=>$('dialog').close()
