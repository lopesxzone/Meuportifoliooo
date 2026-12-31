import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import {draw} from './scene'
const $=s=>document.querySelector(s)
const data=[
['Brazilcar','Automotivo','Uma visita à loja começa com um passeio em torno do Jeep Compass. A rolagem leva o visitante da vista externa até o interior do carro e apresenta o catálogo.','car.webp','brazilcar'],
['Cia do EPI','Catálogo multimarcas','Uma central com três vitrines. O visitante escolhe entre Cia do EPI, Aço e Cia e Bendle, consulta as categorias e monta o pedido para enviar pelo WhatsApp.','hero-epi.webp','cia-do-epi'],
['Shopping do Policial','Fardamentos','Catálogo de artigos militares com personalização de camisas e bordados. O cliente pode conferir o nome no sutache antes de enviar o pedido.','fabrica.webp','shopping-do-policial'],
['Gabriel César','Biografia interativa','Uma linha do tempo reúne fotos, vídeos e momentos da trajetória de Gabriel César em Parnamirim.','colete-gc.jpg','gabriel-cesar'],
['Queiroz Odontologia','Clínica','Uma apresentação da clínica, dos planos e do espaço de atendimento com agendamento pelo WhatsApp.','hero.jpg','odonto-queiroz'],
['Barbearia Cordeiro','Agendamento','A agenda mostra horários disponíveis para cada serviço e permite à barbearia bloquear períodos e gerenciar reservas.',null,'cordeiro-barbee'],
['Coisas da Juh','Loja virtual','Uma gráfica com produtos personalizados, cálculo de preço por medida ou quantidade e carrinho que organiza os detalhes do pedido para o WhatsApp.'],
['Casa do Sofá Design','Móveis e decoração','Projeto de apresentação de estofados e reformas para uma loja de Parnamirim.'],
['Dr. Wittally Lima','Odontologia','Site de apresentação profissional com informações sobre a clínica e os tratamentos odontológicos.'],
['LOPESX Analytics','Sistema privado','Painel privado para acompanhar os acessos aos sites e as interações com links de apresentação comercial.'],
['Aço e Cia','Cia do EPI','Vitrine de materiais para construção e serralheria. Para conferir os produtos, escolha Aço e Cia na central de catálogos.','hero-aco.webp','cia-do-epi'],
['Bendle','Cia do EPI','Catálogo de moda com seleção de peças e pedido pelo WhatsApp. Selecione Bendle na central para entrar na vitrine.','hero-bendle.webp','cia-do-epi']
]
const arrow=$('.contact svg').outerHTML
const modal=$('dialog')
// Mantém os projetos adicionais separados do pacote compilado.
const novos=document.createDocumentFragment()
const sites=new Set(data.filter(p=>p[4]).map(p=>'https://'+p[4]+'.vercel.app/'))
for(const {nome,categoria,descricao,url,imagem} of window.projetosNovos || []){
 if(!url?.startsWith('https://') || sites.has(url))continue
 sites.add(url)
 const el=document.createElement('button')
 el.className='row novo'
 const thumb=document.createElement('img')
 if(imagem?.startsWith('https://')){
  thumb.alt=''
  thumb.className='miniatura'
  thumb.loading='lazy'
  thumb.onerror=()=>thumb.remove()
  thumb.src=imagem
  el.append(thumb)
 }
 const caption=document.createElement('span')
 caption.textContent=nome
 const tag=document.createElement('small')
 tag.textContent=categoria
 caption.append(tag)
 const icon=document.createElement('b')
 icon.innerHTML=arrow
 el.append(caption,icon)
 el.onclick=()=>{
  const article=$('article')
  article.innerHTML='<small></small><h2></h2><p></p><a class="cta" target="_blank" rel="noopener">Visitar site '+arrow+'</a>'
  article.querySelector('small').textContent=categoria
  article.querySelector('h2').textContent=nome
  article.querySelector('p').textContent=descricao
  article.querySelector('a').href=url
  if(thumb.isConnected){
   const photo=thumb.cloneNode()
   photo.className='amostra'
   photo.onerror=()=>photo.remove()
   article.querySelector('h2').before(photo)
  }
  modal.showModal();modal.scrollTop=0;lenis?.stop()
 }
 novos.append(el)
}
$('#list').prepend(novos)
data.forEach(([name,type,desc,img,url],idx)=>{
 let el=document.createElement('button'),photo=img?'<img loading="lazy" alt="" src="img/'+img+'">':''
 el.className=idx<4?'card':'row'
 el.innerHTML=idx<4?'<div class="pic">'+photo+'</div><div class="row">'+name+'<small>'+type+'</small><b>'+arrow+'</b></div>':name+'<small>'+type+'</small><b>'+arrow+'</b>'
 el.onclick=()=>{
 $('article').innerHTML='<small>'+type+'</small>'+photo+'<h2>'+name+'</h2><p>'+desc+'</p>'+(url?'<a class="cta" target="_blank" rel="noopener" href="https://'+url+'.vercel.app/">Visitar '+(idx>=10?'central':'site')+' '+arrow+'</a>':'')
 modal.showModal();modal.scrollTop=0;lenis?.stop()
 }
 $(idx<4?'#grid':'#list').append(el)
})
$('dialog button').onclick=()=>modal.close()
modal.onclose=()=>lenis?.start()
modal.onclick=e=>{if(e.target===modal)modal.close()}
gsap.registerPlugin(ScrollTrigger)
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let lenis=reduced?null:new Lenis({anchors:true,duration:1.05})
let stage=0,now=0
function render(p){
 now=p;draw(p)
 stage=p<.26?0:p<.7?1:2
 $('output').value='0'+(stage+1)
 $('.track div').style.width=(stage+1)*100/3+'%'
 let v=Math.max(0,1-p*4.8)
 gsap.set('#intro',{opacity:v,x:-60*(1-v),visibility:v?'visible':'hidden'})
}
render(0)
window.addEventListener('resize',()=>render(now))
if(lenis){
 lenis.on('scroll',ScrollTrigger.update)
 gsap.ticker.add(t=>lenis.raf(t*1000))
 let proxy={p:0}
 gsap.to(proxy,{p:1,ease:'none',onUpdate:()=>render(proxy.p),scrollTrigger:{trigger:'#inicio',start:'top top',end:'bottom bottom',scrub:.22}})
 document.querySelectorAll('.steps button').forEach((el,i)=>el.onclick=()=>{
 let next=stage+(i?1:-1)
 lenis.scrollTo(next===3?'#projetos':[0,.48,.79][(next+3)%3]*($('#inicio').offsetHeight-$('#stage').offsetHeight))
 })
 gsap.utils.toArray('.card').forEach(el=>gsap.from(el,{y:45,opacity:0,duration:.65,scrollTrigger:{trigger:el,start:'top 97%'}}))
}
