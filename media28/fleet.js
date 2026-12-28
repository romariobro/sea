(()=>{
const wall=document.querySelector('.fleet-wall'),tiles=[...wall.children],dialog=document.querySelector('#fleet-light'),image=dialog.querySelector('img')
function layout(){
 const gap=innerWidth<=760?4:8,cols=innerWidth<=760?2:3
 const width=(wall.clientWidth-(cols+1)*gap)/cols
 const heights=Array(cols).fill(0)
 wall.style.position='relative';wall.style.display='block'
 tiles.forEach(a=>{
  const col=heights.indexOf(Math.min(...heights)),im=a.firstElementChild
  const h=width*Number(im.getAttribute('height'))/Number(im.getAttribute('width'))
  Object.assign(a.style,{position:'absolute',width:width+'px',height:h+'px',left:(gap+col*(width+gap))+'px',top:heights[col]+'px'})
  heights[col]+=h+gap
 })
 wall.style.height=Math.max(...heights)+'px'
}
layout()
window.addEventListener('resize',layout)
let current=0,delta=0,last=0,touch
function show(i){
 current=(i+tiles.length)%tiles.length
 const a=tiles[current]
 image.src=a.href;image.alt=a.firstElementChild.alt
 dialog.querySelector('span').textContent=image.alt
 dialog.querySelector('b').textContent=(current+1)+' / '+tiles.length
}
tiles.forEach((a,i)=>a.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey)return
 e.preventDefault();show(i);dialog.showModal()
})
dialog.querySelector('.fl-close').onclick=()=>dialog.close()
dialog.querySelector('.fl-prev').onclick=()=>show(current-1)
dialog.querySelector('.fl-next').onclick=()=>show(current+1)
dialog.onkeydown=e=>{
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
  e.preventDefault();show(current+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1))
 }
}
dialog.addEventListener('wheel',e=>{
 if(e.ctrlKey)return
 e.preventDefault()
 const now=performance.now(),dy=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
 if(now-last<300)return
 delta+=dy*(e.deltaMode?18:1)
 if(Math.abs(delta)>=35){show(current+Math.sign(delta));last=now;delta=0}
},{passive:false})
dialog.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null}
dialog.ontouchend=e=>{
 if(!touch||window.visualViewport?.scale>1)return
 const dx=touch.clientX-e.changedTouches[0].clientX,dy=touch.clientY-e.changedTouches[0].clientY
 touch=null
 if(Math.max(Math.abs(dx),Math.abs(dy))>44)show(current+Math.sign(Math.abs(dx)>Math.abs(dy)?dx:dy))
}
})()
