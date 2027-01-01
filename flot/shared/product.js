const one = selector => document.querySelector(selector);
const {scenes,rate,name}=JSON.parse(one('#boat-data').textContent);
const gallery = one('.thumbs');
const dialog = one('#photo-viewer');
const main = one('#mainPhoto');
const large = one('#full');
const buttons = scenes.map(([number,alt],index)=>{
 const button=document.createElement('button');
 const thumb=new Image();
 thumb.src=nzThumb(number);
 thumb.alt='';
 button.setAttribute('aria-label',alt);
 button.append(thumb);
 button.onclick=()=>select(index);
 gallery.append(button);
 return button;
});
let active=0;
function select(index){
 active=(index+scenes.length)%scenes.length;
 const button=buttons[active];
 main.src=scenes[active][0];
 main.alt=scenes[active][1];
 if(dialog.open){large.src=main.src;large.alt=main.alt;}
 buttons.forEach((b,n)=>b.setAttribute('aria-pressed',n===active));
 document.querySelectorAll('.count').forEach(el=>el.textContent=(active+1)+' / '+scenes.length);
 gallery.scrollLeft+=button.getBoundingClientRect().left-gallery.getBoundingClientRect().left-(gallery.clientWidth-button.offsetWidth)/2;
}
select(0);
one('#open').onclick=one('.zoom').onclick=()=>{dialog.showModal();select(active)};
one('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
for(const [key,direction] of [['.prev',-1],['.next',1]]){
 document.querySelectorAll(key).forEach(b=>b.onclick=()=>select(active+direction));
}
document.addEventListener('keydown',e=>{
 if(!dialog.open&&!one('.gallery').contains(document.activeElement))return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();
  select(active+(e.key==='ArrowRight'?1:-1));
 }
});
for (const el of [main,large]){
 let x,y;
 el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
 el.addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-x;
  if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y)){
   if(e.cancelable)e.preventDefault();
   select(active+(dx<0?1:-1));
  }
 },{passive:false});
}
let hours=2;
function update(n){
 hours=Math.max(2,n);
 const duration=hours.toLocaleString('ru-RU')+' ч';
 const price=rate?(hours*rate).toLocaleString('ru-RU')+' ₽':'По запросу';
 one('#duration').textContent=duration;
 one('#price').textContent=price;
 one('#less').disabled=hours===2;
 const text='Здравствуйте! Интересует '+name+' на '+duration+'. '+(rate?'Стоимость по расчёту — '+price+'. ':'Подскажите стоимость. ')+'Какие даты свободны?';
 one('#book').href='https://wa.me/79213968419?text='+encodeURIComponent(text);
}
one('#less').onclick=()=>update(hours-.5);
one('#more').onclick=()=>update(hours+.5);
update(hours);

const contactDialog = one('#home-max-contact');
for (const button of document.querySelectorAll('.home-max-trigger')) {
  button.addEventListener('click', () => contactDialog.showModal());
}
contactDialog.addEventListener('click', event => {
  if (event.target === contactDialog) contactDialog.close();
});
