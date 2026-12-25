(()=>{
const btn=document.querySelector('#nz-toggle'),menu=document.querySelector('#nz-menu')
function toggle(v){btn.setAttribute('aria-expanded',v);menu.classList.toggle('shown',v);btn.textContent=v?'Закрыть ×':'Меню ☰'}
const copy=document.getElementById('nz-copy')
copy.onclick=async()=>{try{await navigator.clipboard.writeText('+79213968419');copy.textContent='Номер скопирован'}catch{copy.textContent='Выделите номер выше'}}
btn.onclick=()=>toggle(!menu.classList.contains('shown'))
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
document.addEventListener('click',e=>{if(!e.target.closest('#nz-head'))toggle(false);if(e.target.closest('[data-max],#inside .home-max-trigger'))document.querySelector('#nz-max').showModal()})
})()
;(()=>{
 const grid=document.querySelector('#prices .trip-products')||document.querySelector('#catalog')
 if(!grid)return
 const catalog=grid.id==='catalog'
 const observer=new MutationObserver(layout)
 function layout(){
  observer.disconnect()
  grid.querySelectorAll(':scope > .fleet-wave').forEach(el=>el.remove())
  const columns=catalog?(matchMedia('(max-width:620px)').matches?1:matchMedia('(max-width:960px)').matches?2:3):1
  Array.from(grid.children).forEach((card,i)=>{
   if(!i||i%columns)return
   const line=document.createElement('div')
   line.className='fleet-wave'
   line.setAttribute('aria-hidden','true')
   line.innerHTML='<img src="/new/wave.svg?v=single" alt="" width="52" height="16">'
   card.before(line)
  })
  if(catalog)observer.observe(grid,{childList:true})
 }
 layout()
 if(catalog)for(const width of [620,960])matchMedia('(max-width:'+width+'px)').addEventListener('change',layout)
})()

;(()=>{
 const button=document.querySelector('[data-hero-book]')
 if(!button)return
 const desktop=matchMedia('(hover: hover) and (pointer: fine)')
 function update(){
  button.href=desktop.matches?'https://web.max.ru/':'tel:+79213968419'
  button.target=desktop.matches?'_blank':'_self'
  button.rel='noopener'
 }
 update();desktop.addEventListener('change',update)
 button.addEventListener('click',()=>{if(desktop.matches)document.querySelector('#nz-max').showModal()})
})()
