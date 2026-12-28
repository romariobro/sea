(()=>{
const mode='quick'
const root=byId('estimate'),box=root.querySelector('.estimate-box'),picker=root.querySelector('.picker'),duration=root.querySelector('.duration')
const make=(tag,cls,html='')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e}
root.dataset.pick=mode
const names=['Яхта Vesta','Катамаран','Condor','Прогулочный','RoyalCrown','Monte Carlo','Dominator']
const cost=(b,n)=>b.rate?rubles(b.rate*n):'По запросу'
const compare=mode==='compare'
const href=make('a','boat-link','О судне ↗')
byId('capacity').after(href)
const right=make('div','boat-meta')
byId('capacity').before(right);right.append(byId('capacity'),href)
const toolbar=make('div','pick-tools')
const count=make('span','pick-count'),all=make('button','pick-all','Все суда ↗')
toolbar.append(count,all)
const group=make('div','fleet-panel')
strip.before(group);group.append(toolbar,strip)
const dialog=make('dialog','fleet-dialog','<header><strong>Выберите судно</strong><button aria-label="Закрыть">×</button></header><p></p>')
dialog.setAttribute('aria-label','Выбор судна')
root.append(dialog)
dialog.querySelector('button').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog && (e.clientX<dialog.getBoundingClientRect().left||e.clientX>dialog.getBoundingClientRect().right||e.clientY<dialog.getBoundingClientRect().top||e.clientY>dialog.getBoundingClientRect().bottom))dialog.close()}
all.onclick=()=>{dialog.showModal();dialog.querySelector('[aria-pressed=true]')?.focus()}
const rows=boats.map((b,i)=>{
 const e=buttons[i],img=e.firstChild
 e.replaceChildren(img,make('span','item-copy','<b>'+names[i]+'</b><small>До '+b.guests+' гостей</small>'),make('strong','item-price'))
 const row=make('button','fleet-row')
 row.append(img.cloneNode(),make('span','item-copy','<b>'+b.name+'</b><small>До '+b.guests+' гостей</small>'),make('strong','item-price'))
 row.onclick=()=>{dialog.close();choose(i)}
 dialog.append(row);return row
})
let guests=0
const filters=make('div','pick-guests','<span>Сколько гостей?</span>')
if(mode==='guests'){
 box.prepend(filters)
 const exact=make('select','exact-guests')
 exact.setAttribute('aria-label','Точное число гостей')
 exact.add(new Option('Ещё',''))
 for(let n=1;n<=15;n++)exact.add(new Option(n,n))
 function filter(n){
  guests=n
  for(const c of filters.querySelectorAll('button'))c.setAttribute('aria-pressed',String(+c.value===n))
  exact.value=[0,6,8,10,12].includes(n)?'':String(n)
  buttons.forEach((el,i)=>{el.hidden=rows[i].hidden=boats[i].guests<n})
  choose(buttons[selected].hidden?buttons.findIndex(x=>!x.hidden):selected)
 }
 for(const n of [0,6,8,10,12]){
  const e=make('button','',n||'Все');e.value=n;e.setAttribute('aria-label',n?'Для '+n+' гостей':'Без фильтра')
  e.setAttribute('aria-pressed',String(n===0))
  e.onclick=()=>filter(n)
  filters.append(e)
 }
 exact.onchange=()=>filter(+exact.value)
 filters.append(exact)
}
const shortcuts=make('div','time-picks')
for(const h of [2,3,4]){const e=make('button','',h+' ч');e.onclick=()=>{hours=h;calculate()};shortcuts.append(e)}
duration.querySelector('.stepper').before(shortcuts)
duration.querySelector('span').textContent='Длительность'
if(compare){box.prepend(duration);picker.prepend(group)}
const update=()=>{
 const visible=buttons.filter(x=>!x.hidden),active=buttons[selected]
 const label=hours.toLocaleString('ru-RU')+' ч'
 count.textContent=compare?'Стоимость за '+label:(mode==='guests'?'Подходит':'Выбор судна')+'  ·  '+(visible.indexOf(active)+1)+' / '+visible.length
 all.textContent=guests?'Сравнить ↗':'Все суда ↗'
 dialog.querySelector('p').textContent='Стоимость за '+label+(guests?' · Гостей: '+guests:'')
 href.href=cards[selected].querySelector('h3 a').getAttribute('href')
 boats.forEach((b,i)=>{
 const price=cost(b,compare?hours:1)+(compare||!b.rate?'':'/ч')
 buttons[i].querySelector('strong').textContent=price
 buttons[i].setAttribute('aria-label',b.name+', до '+b.guests+' гостей, '+price)
 rows[i].querySelector('strong').textContent=cost(b,hours)
 rows[i].setAttribute('aria-pressed',String(i===selected))
 })
 Array.from(shortcuts.children).forEach((e,i)=>e.setAttribute('aria-pressed',String(i+2===hours)))
 const order=byId('order')
 if(guests)order.href+=encodeURIComponent(' Гостей: '+guests+'.')
 strip.scrollLeft=active.offsetLeft-(strip.clientWidth-active.offsetWidth)/2
}
const calc=calculate
calculate=()=>{calc();update()}
calculate()
})()
