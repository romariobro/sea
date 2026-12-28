(()=>{
const q=id=>document.getElementById(id),all=JSON.parse(q('fleet').textContent),money=v=>v?v.toLocaleString('ru-RU')+' ₽':'По запросу'
let selected=all.find(a=>a.slug===new URLSearchParams(location.search).get('boat'))||all[0],hours=2,i=0
let type="",guests=0
function reveal(el){
 if(!el)return
 const line=el.parentElement,b=el.getBoundingClientRect(),bounds=line.getBoundingClientRect()
 if(b.left<bounds.left||b.right>bounds.right)line.scrollLeft+=b.left-bounds.left-(line.clientWidth-b.width)/2
}
function show(n){
 let scenes=selected.scenes;i=(n+scenes.length)%scenes.length
 q('big').src=scenes[i][0];q('big').alt=scenes[i][1]
 q('viewer').querySelector('img').src=scenes[i][0]
 Array.from(q('strip').children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 reveal(q('strip').children[i])
}
function calc(){
 const {title:name,rate}=selected,duration=hours.toLocaleString('ru-RU')+' ч'
 q('hours').textContent=duration;q('minus').disabled=hours<=2
 q('eq').textContent=rate?money(rate)+' / час × '+duration:'Индивидуальный тариф'
 q('total').textContent=money(rate*hours)
 q('send').href='https://wa.me/79213968419?text='+encodeURIComponent('Здравствуйте! Интересует '+name+', '+duration+(guests?', гостей — '+guests:'')+(rate?'. Расчёт — '+money(rate*hours):'')+'. Уточните стоимость и доступность.')
}
function render(){
 document.querySelectorAll('.filters [data-type],.filters [data-guests]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.type?b.dataset.type===type:+b.dataset.guests===guests))
 const list=all.filter(a=>(!type||a.kind===type)&&a.guests>=guests)
 q('calc').hidden=!list.length
 q('choice').innerHTML=list.length?'':'Нет судов по этим условиям. Измените тип или число гостей.'
 const catalog=q('catalog')
 if(catalog)catalog.innerHTML=''
 if(!list.length)return
 if(!list.includes(selected))selected=list[0]
 for(const a of list){
 const b=document.createElement('button')
 b.innerHTML='<img src="'+a.scenes[0][0]+'" alt="">'+a.label;b.setAttribute('aria-pressed',a===selected);b.onclick=()=>{selected=a;render()};q('choice').append(b)
 if(!catalog)continue
 const card=document.createElement('article')
 card.innerHTML='<a href="/'+a.slug+'/"><img loading="lazy" src="'+a.scenes[0][0]+'" alt="'+a.name+'"></a><div><small>'+(a.slug==='condor'?'Катер · ':'До '+a.guests+' гостей · ')+a.crew+'</small><h3>'+a.title+'</h3><p>'+a.intro+'</p><b>'+(a.rate?money(a.rate)+'/ч · '+money(a.rate*2)+' за 2 ч':'Цена по запросу')+'</b><a href="/'+a.slug+'/">Подробнее ↗</a><div class="book-pair"><a href="tel:+79213968419">Позвонить</a><a class="reserve" href="https://wa.me/79213968419?text='+encodeURIComponent('Здравствуйте! Хочу забронировать '+a.name+'. Подскажите свободные даты.')+'">Забронировать</a></div><button>Рассчитать стоимость</button></div>'
 card.querySelector('button').onclick=()=>{selected=a;render();q('calc').scrollIntoView({block:'start'})};q('catalog').append(card)
 }
 q('cat').textContent=(selected.slug==='condor'?'Катер · ':'До '+selected.guests+' гостей · ')+selected.crew
 q('boat').textContent=selected.title;q('intro').textContent=selected.intro
 q('fullcard').href='/'+selected.slug+'/'
 q('strip').innerHTML=selected.scenes.map(([src,alt])=>'<button><img src="'+src+'" alt="'+alt+'"></button>').join('')
 Array.from(q('strip').children).forEach((b,j)=>b.onclick=()=>show(j))
 reveal(q('choice').querySelector('[aria-pressed=true]'))
 show(0);calc()
}
q('minus').onclick=()=>{hours=Math.max(2,hours-.5);calc()};q('plus').onclick=()=>{hours+=.5;calc()}
document.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>{type=type===b.dataset.type?'':b.dataset.type;selected=null;render()})
document.querySelectorAll('[data-guests]').forEach(b=>b.onclick=()=>{guests=guests===+b.dataset.guests?0:+b.dataset.guests;selected=null;render()})
q('reset').onclick=()=>{guests=0;type='';hours=2;selected=all[0];render()}
q('prev').onclick=()=>show(i-1);q('next').onclick=()=>show(i+1)
q('big').onclick=q('zoom').onclick=()=>q('viewer').showModal();q('viewer').onclick=()=>q('viewer').close()
document.addEventListener('keydown',e=>{if(q('viewer').open&&['ArrowLeft','ArrowRight'].includes(e.key))show(i+(e.key==='ArrowLeft'?-1:1))})
let start
for(const el of [q('big'),q('viewer')]){el.ontouchstart=e=>start=e.touches[0].clientX;el.ontouchend=e=>{let d=e.changedTouches[0].clientX-start;if(Math.abs(d)>45)show(i-Math.sign(d))}}
render()
})()
