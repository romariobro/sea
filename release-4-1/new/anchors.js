(()=>{
 const toggle=document.getElementById('nz-toggle'),menu=document.getElementById('nz-menu')
 function show(open){
  toggle.setAttribute('aria-expanded',String(open))
  toggle.setAttribute('aria-label',open?'Закрыть меню':'Меню')
  menu.hidden=!open
 }
 toggle.onclick=()=>show(menu.hidden)
 document.addEventListener('click',e=>{if(!toggle.contains(e.target))show(false)})
 document.addEventListener('keydown',e=>{if(!menu.hidden&&e.key==='Escape'){show(false);toggle.focus()}})
 document.addEventListener('focusin',e=>{if(!menu.contains(e.target)&&e.target!==toggle)show(false)})
})()
