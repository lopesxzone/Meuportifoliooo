import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import {draw} from './scene'
const $=s=>document.querySelector(s)
const data=[
 ['Vitrine automotiva','A proposta é explorar um veículo por dentro e por fora. Nesta amostra, alterne entre os dados da ficha técnica.'],
 ['Central de catálogos','Três vitrines em um só lugar. A ideia é deixar o visitante escolher o setor, conferir os produtos e montar um pedido para enviar por mensagem.'],
 ['Bordado personalizado','Uma prévia mostra como o nome vai ficar no bordado antes de fechar o pedido. Experimente digitar um nome abaixo.'],
 ['Biografia interativa','Uma linha do tempo organiza momentos de uma trajetória por ano. As datas e os eventos desta demonstração são fictícios.'],
 ['Clínica odontológica','Página que reúne tratamentos, planos e um atalho para solicitar uma consulta.'],
 ['Agenda de barbearia','O cliente escolhe o serviço e vê os horários livres. A equipe pode bloquear períodos e gerenciar reservas.'],
 ['Gráfica online','Uma loja de personalizados que calcula preços por medida ou quantidade e reúne os detalhes do pedido no carrinho.'],
 ['Mostruário de estofados','Uma galeria de modelos e tecidos ajuda o visitante a escolher o acabamento e solicitar um orçamento de reforma.'],
 ['Perfil de dentista','Apresentação profissional com informações sobre tratamentos, localização e atendimento.'],
 ['LOPESX Analytics','Painel privado que desenvolvi para acompanhar visitas aos meus sites e interações com links de apresentação.','Projeto pessoal'],
 ['Materiais de construção','Vitrine de materiais para obras e serralheria, com seleção de itens para orçamento.'],
 ['Catálogo de moda','Uma vitrine para escolher peças, cores e tamanhos e enviar o pedido por mensagem.']
]
const samples=[
 [['Motor','1.5 turbo'],['Câmbio','Automático'],['Autonomia','620 km']],
 [['Proteção','Luvas e capacetes'],['Construção','Perfis e chapas'],['Vestuário','Camisas e calças']],
 [['Seu nome','LOPES']],
 [['2021','Primeira exposição'],['2023','Novo ateliê'],['2025','Oficina aberta']]
]
const arrow=$('.contact svg').outerHTML
const modal=$('dialog')
function preview(i){
 return '<div class="sample s'+i+'"><div class="sheet"><small>'+samples[i][0][0]+'</small><strong>'+samples[i][0][1]+'</strong><div class="lines"></div></div></div>'
}
data.forEach(([name,desc,status='Projeto conceitual'],idx)=>{
 const el=document.createElement('button')
 const caption='<span class="caption">'+name+'<small>'+status+'</small></span><b>'+arrow+'</b>'
 el.className=idx<4?'card':'row'
 el.innerHTML=idx<4?'<div class="pic" aria-hidden="true">'+preview(idx)+'</div><div class="row">'+caption+'</div>':caption
 el.onclick=()=>{
  $('article').innerHTML='<small>'+status+'</small><h2 id="project-name">'+name+'</h2><p>'+desc+'</p>'
  if(idx<4){
   $('article').insertAdjacentHTML('beforeend',preview(idx)+'<div class="controls"></div>')
   const value=$('article strong'), label=$('article .sheet small')
   if(idx===2){
    $('.controls').innerHTML='<label>Nome no bordado<input maxlength="12" placeholder="LOPES" autocomplete="off"></label>'
    $('article input').oninput=e=>value.textContent=e.target.value.trim().toUpperCase()||'LOPES'
   }else samples[idx].forEach(([key,text],i)=>{
    const button=document.createElement('button')
    button.textContent=key
    button.setAttribute('aria-pressed',i===0)
    button.onclick=()=>{
     label.textContent=key
     value.textContent=text
     document.querySelectorAll('.controls button').forEach(btn=>btn.setAttribute('aria-pressed',btn===button))
    }
    $('.controls').append(button)
   })
  }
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
