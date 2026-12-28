(()=>{
const city='Санкт-Петербург',q=id=>document.getElementById(id)
const ports=[
['Веста','Центральный яхт-клуб','Петровская коса, 6',30.24786,59.96429,'sail','vesta'],
['Катамаран · Нева','Яхт-клуб «Нева»','наб. Мартынова, 92',30.24655,59.97718,'cat','catamaran'],
['Катамаран · Балтиец','Яхт-клуб «Балтиец»','Яхт-клуб Балтиец',30.13333,59.86157,'cat','catamaran'],
['Прогулочный катер','Набережная реки Ждановки','наб. реки Ждановки',30.28303,59.95495,'open','krytyy-kater'],
['Катер Condor','Набережная реки Ждановки','наб. реки Ждановки',30.28358,59.95512,'closed','condor'],
['Monte Carlo','Императорский яхт-клуб','наб. Мартынова, 94',30.24432,59.97711,'motor','sealine-f43'],
['Dominator','Императорский яхт-клуб','наб. Мартынова, 94',30.24385,59.97722,'motor','dominator'],
['Фаворит','Яхт-клуб «Фаворит»','ул. Цветущий Мыс, 1',28.7362,60.69753,'port',null,'Выборг'],
['Лагуна','Лагуна','Заозёрная ул., 12',30.167,61.0402,'port',null,'Приозерск']
].map(([name,club,street,lng,lat,type,slug,town=city],id)=>({name,club,street,xy:[lng,lat],type,slug,town,id}))
const route=p=>'https://yandex.ru/maps/?rtext=~'+encodeURIComponent(p.town+', '+p.street)+'&rtt=auto'
const icons={}
function icon(type){
 const sail=type==='sail'||type==='cat',port=type==='port'
 return 'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><g stroke="#12364c" stroke-width="2" stroke-linejoin="round">'+(port?'<circle cx="60" cy="62" r="36" fill="#15374b"/><path d="M60 48v38M42 57h36M36 68Q60 104 84 68" stroke="#ffde96" stroke-width="5" fill="none"/><circle cx="60" cy="41" r="6" fill="none" stroke="#ffde96" stroke-width="4"/>':'<path d="M7 88L112 81L93 104L27 110Z" fill="#fafcff"/><path d="M12 95L106 88L102 94L17 101Z" fill="#1154a0"/>'+(sail?'<path d="M56 91V5M56 9Q38 47 12 80L56 75Z" fill="#f7fdff"/><path d="M61 12Q102 47 105 80L61 75Z" fill="white"/><path d="M64 17Q98 52 103 79L92 78Z" fill="#1764b0"/>':'<path d="M20 88L42 64H77L100 82Z" fill="#f3fafb"/><path d="M35 79L45 67H75L89 78Z" fill="#0a3850"/>'+(type==='motor'?'<path d="M40 63L53 48H73L87 63Z" fill="#fff"/>':'')))+'</g></svg>')
}
async function models(){
 const T=await import('/vyborg-landing/islands-upgrade/vendor/three.module.js')
 const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(300,300)
 for(const type of ['sail','cat','motor','open','closed']){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,5,-5,.1,80)
 cam.position.set(9,5,15);cam.lookAt(0,0,0)
 const lit=new T.DirectionalLight(0xfff7e3,2.3);lit.position.set(4,12,6);scene.add(lit,new T.HemisphereLight(0xffffff,0x84abc7,2))
 const ship=new T.Group();scene.add(ship)
 function mesh(g,color,x,y,z){let m=new T.Mesh(g,new T.MeshStandardMaterial({color,side:T.DoubleSide}));m.position.set(x,y,z);ship.add(m);return m}
 function box(a,b,c,x,y,z,col){return mesh(new T.BoxGeometry(a,b,c),col,x,y,z)}
 const blue=0x13518e,white=0xf8fcff,glass=0x123449,wood=0xd49e62,sailing=type==='sail'||type==='cat',cat=type==='cat'
 function hull(z){
 let shape=new T.Shape();shape.moveTo(-3,-.65);shape.lineTo(1,-.7);shape.quadraticCurveTo(2.5,-.65,3.9,0);shape.quadraticCurveTo(2.5,.65,1,.7);shape.lineTo(-3,.65);shape.closePath()
 for(const [y,d,c] of [[0,.78,white],[.12,.16,blue],[.79,.04,wood]]){
 let m=mesh(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),c,0,y,z)
 m.rotation.x=-Math.PI/2;m.scale.y=cat?.57:sailing?1:1.55;if(c===blue){m.scale.x=1.015;m.scale.y*=1.03}
 }
 for(let j=0;j<5;j++)box(.22,.12,.04,-2.5+j*.87,.53,z+(cat?.4:sailing?.71:1.09),glass)
 }
 if(cat){hull(-1.2);hull(1.2);box(5,.22,2.6,-.5,.76,0,white)}else hull(0)
 if(type!=='open'){
 let w=cat?2.4:sailing?1.12:1.96
 box(3,.65,w,-.4,1.12,0,white);box(2.9,.33,w+.04,-.35,1.28,0,glass);box(3.3,.12,w+.14,-.48,1.52,0,white)
 if(type==='motor'){box(2,.63,1.55,-.65,1.83,0,glass);box(2.6,.13,1.67,-.85,2.21,0,white);box(.08,.83,.08,-1.3,2.6,0,white)}
 }else{for(const x of [-2,-.7,1])box(.5,.37,1.8,x,1,0,white);box(.09,.59,1.8,.65,1.23,0,glass).rotation.z=.45}
 if(sailing){
 box(.085,7.5,.085,.15,4.5,0,glass)
 function panel(a,b,c,col){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c],3));g.computeVertexNormals();mesh(g,col,0,0,0)}
 panel([0,8.18,0],[-3.3,1.9,.65],[0,1.9,0],white)
 panel([0,8.18,0],[-3.3,1.9,.65],[-2.8,1.9,.65],blue)
 panel([.29,7.6,0],[.36,1.4,0],[3.62,1.18,-.45],white)
 panel([.29,7.6,0],[3.62,1.18,-.45],[3.12,1.18,-.46],blue)
 box(3.5,.09,.08,-1.52,1.86,.3,blue);ship.position.y=-3.9
 }else{ship.position.y=-1;ship.scale.setScalar(1.26)}
 r.render(scene,cam);icons[type]=r.domElement.toDataURL();ship.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
 }
 r.dispose();r.forceContextLoss()
 document.querySelectorAll('.pin img').forEach(el=>el.src=icons[el.dataset.type]||el.src)
}
function marker(p,click){
 const el=document.createElement('button');el.className='pin';el.innerHTML='<img data-type="'+p.type+'" src="'+(icons[p.type]||icon(p.type))+'" alt=""><span>'+p.name+'</span>';el.onclick=click;return el
}
const groups=['Все точки',city,'Выборг','Приозерск']
let current
function atlas(node,list,focus=false){
 const link=document.createElement('a');link.className='maplink';link.target='_blank';link.rel='noopener'
 let pins=[],map,active
 function choose(p){
 active=p
 link.hidden=false;link.href=route(p);link.textContent='Маршрут · '+p.name+' ↗'
 pins.forEach(([pt,el])=>el.classList.toggle('active',pt===p))
 if(!focus)document.querySelectorAll('#ports button').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.id===p.id))
 pins.forEach(([,el])=>el.style.translate="0px 0px")
 if(map)map.flyTo({center:p.xy,zoom:16.4,pitch:43,bearing:-16,duration:focus?0:600})
 else draw()
 }
 let canvas,center=list[0].xy,z=focus?16:10
 function draw(){
 if(!canvas)return
 if(active){center=active.xy;z=16}
 const n=2**z,project=([x,y])=>[(x+180)/360*n,(1-Math.asinh(Math.tan(y*Math.PI/180))/Math.PI)/2*n],c=project(center)
 const w=node.clientWidth,h=node.clientHeight
 canvas.innerHTML=''
 for(let x=Math.floor(c[0]-w/512);x<=c[0]+w/512;x++)for(let y=Math.floor(c[1]-h/512);y<=c[1]+h/512;y++){
 const img=new Image();img.src='https://tile.openstreetmap.org/'+z+'/'+x+'/'+y+'.png';img.style.cssText='position:absolute;max-width:none;width:256px;height:256px;left:'+Math.round((x-c[0])*256+w/2)+'px;top:'+Math.round((y-c[1])*256+h/2)+'px';canvas.append(img)}
 for(let [p,el] of pins){let [x,y]=project(p.xy);el.style.left=((x-c[0])*256+w/2)+'px';el.style.top=((y-c[1])*256+h/2)+'px';el.style.transform='translate(-50%,-100%)';canvas.append(el)}
 arrange()
 }
 try{
 const M=window.maplibregl
 if(!M)throw Error()
 map=new M.Map({container:node,style:{version:8,sources:{coast:{type:'raster',tiles:['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],tileSize:256,attribution:'<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>'}},layers:[{id:'water',type:'raster',source:'coast',paint:{'raster-saturation':-.34,'raster-contrast':-.09}}]},center:list[0].xy,zoom:14,maxZoom:18,attributionControl:true})
 map.addControl(new M.NavigationControl());map.addControl(new M.FullscreenControl());map.scrollZoom.disable()
 if(list.length>1){const bounds=new M.LngLatBounds();list.forEach(p=>bounds.extend(p.xy));map.fitBounds(bounds,{padding:{top:115,left:68,right:78,bottom:102},duration:0,maxZoom:13})}
 }catch{map=null;canvas=document.createElement('div');node.append(canvas);node.insertAdjacentHTML('beforeend','<small style="position:absolute;bottom:0;right:0;background:#082530;z-index:4">© OpenStreetMap</small>');if(list.length>1){center=list.length===3?[29.45,60.49]:[30.21,59.92];z=list.length===3?7:10}}
 node.append(link);link.hidden=true
 for(const p of list){
 const el=marker(p,()=>p.cluster?group(1):choose(p));pins.push([p,el])
 if(map)new maplibregl.Marker({element:el,anchor:'bottom'}).setLngLat(p.xy).addTo(map)
 }
 function arrange(){
 if(!map&&!canvas)return
 const taken=[]
 const w=node.clientWidth,h=node.clientHeight
 const slots=[]
 const cols=w<480?3:4
 for(let y of [77,168,259,350])for(let i=0;i<cols;i++)slots.push([48+i*(w-124)/(cols-1),y])
 for(let [p,el] of pins){
 let {x,y}=map?map.project(p.xy):{x:parseFloat(el.style.left),y:parseFloat(el.style.top)},dx=0,dy=0
 el.style.visibility='visible'
 if(!map&&active&&p!==active){el.style.visibility="hidden";continue}
 if(active&&p!==active&&Math.hypot(x-map.project(active.xy).x,y-map.project(active.xy).y)<110){el.style.visibility='hidden';continue}
 if(!active&&x>=0&&y>=0&&x<=node.clientWidth&&y<=node.clientHeight){
 const offsets=[]
 const dxStep=node.clientWidth<480?93:120
 for(let dy of [0,-94,94,188,-188,282,-282])for(let dx of [0,-1,1,-2,2,-3,3])offsets.push([dx*dxStep,dy])
 offsets.sort((a,b)=>Math.hypot(...a)-Math.hypot(...b))
 const good=offsets.find(([a,b])=>x+a>55&&x+a<node.clientWidth-47&&y+b>70&&y+b<node.clientHeight-24&&!taken.some(([u,v])=>Math.abs(x+a-u)<dxStep-1&&Math.abs(y+b-v)<90))
 if(list.length===3){dx=0;dy=0}else if(list.length>1 && ((map && map.getZoom()<12.5)||!map)){
 const fixed=[4,0,6,5,8,1,2]
 let idx=fixed[list.indexOf(p)]

 if(cols===4)idx=Math.floor(idx/3)*4+idx%3
 const pos=slots[idx];dx=pos[0]-x;dy=pos[1]-y
 }else if(good)[dx,dy]=good
 taken.push([x+dx,y+dy])
 }
 el.style.translate=dx+'px '+dy+'px';el.style.setProperty('--ox',dx+'px');el.style.setProperty('--oy',dy+'px')
 el.style.setProperty('--line',Math.hypot(dx,dy)+'px');el.style.setProperty('--angle',Math.atan2(-dy,-dx)+'rad')
 }
 }
 if(map){map.on('moveend',arrange);map.on('load',arrange);map.on('resize',arrange);arrange()}else draw()
 if(list.length===1)choose(list[0])
 if(map){map.once('idle',arrange);requestAnimationFrame(()=>{if(node.isConnected&&node.querySelector('canvas'))arrange()})}
 return {choose,remove(){map?.remove();node.replaceChildren()}}
}
function group(i){
 const items=ports.filter(p=>!i||p.town===groups[i]);current?.remove()
 q('ports').replaceChildren();Array.from(q('areas').children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 items.forEach(p=>{
 const b=document.createElement('button');b.dataset.id=p.id;b.innerHTML='<b>'+p.name+'</b><span>'+p.town+' · '+p.street+'</span>';b.onclick=()=>{current.choose(p);q('chart').scrollIntoView({block:'center'})};q('ports').append(b)
 })
 const overview=[{...ports[0],id:-1,cluster:true,name:'Петербург · 7',xy:[30.26,59.95]},ports[7],ports[8]]
 current=atlas(q('chart'),i?items:overview)
 if(!i)q('ports').querySelectorAll('button').forEach((b,j)=>{b.onclick=()=>{group(j<7?1:j===7?2:3);current.choose(items[j]);q('chart').scrollIntoView({block:'center'})}})
}
groups.forEach((n,i)=>{let b=document.createElement('button');b.textContent=n;b.onclick=()=>group(i);q('areas').append(b)})
const photos=['sailing/sailing-07','@102','@14','kater/kater-01','kater/kater-04','sealine/sealine-cover','dominator/dominator-cover','@18','@12']
const live=new Map()
const lazy=new IntersectionObserver(entries=>{
 for(const e of entries){
  const node=e.target,p=ports[+node.dataset.port]
  if(e.isIntersecting&&!live.has(node))live.set(node,atlas(node,[p],true))
  else if(!e.isIntersecting&&live.has(node)&&!node.contains(document.fullscreenElement)){live.get(node).remove();live.delete(node)}
 }
},{rootMargin:'220px'})
ports.forEach(p=>{
 const article=document.createElement('article'),photo=photos[p.id]
 const example=photo.startsWith('@')
 const src=p.slug==='catamaran'?'/media28/hero-1448.webp':p.slug==='condor'?'/media28/7.webp':p.slug==='krytyy-kater'?'/media28/17.webp':p.id===8?'/new/ladoga.webp':example?'/vyborg-landing/assets/photos/'+photo.slice(1)+'.webp':'/media2/original/public/progulki-po-vode/full-'+photo+'.webp'
 article.innerHTML='<div class="dock-info"><small>'+p.town+'</small><h3>'+p.name+'</h3><p>'+p.club+(p.club.toLowerCase()===p.street.toLowerCase()?'':' · '+p.street)+'</p></div><figure><img loading="lazy" src="'+src+'" alt="'+(example?'Фотография из галереи прогулок':p.name)+'">'+(example?'<figcaption>Иллюстрация из галереи '+(p.id===8?'Ладоги':'Выборгских шхер')+'</figcaption>':'')+'</figure><div class="smallmap" data-port="'+p.id+'"></div><div class="dock-actions"><a href="'+route(p)+'" target="_blank" rel="noopener">Построить маршрут ↗</a>'+(p.slug?'<a href="/'+p.slug+'/">Карточка судна →</a>':'<a href="/arenda-yahty/">Выбрать судно →</a>')+'</div>'
 const info=article.querySelector('.dock-info')
 const connect=document.createElement('div')
 connect.className='dock-connect'
 connect.setAttribute('role','group')
 connect.setAttribute('aria-label','Связаться по поводу прогулки: '+p.name)
 connect.innerHTML='<a class="dock-phone" href="tel:+79213968419"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 2H3Q2 2 2 4a18 18 0 0 0 18 18q2 0 2-2v-4l-6-2-2 3a16 16 0 0 1-7-7l3-2-2-6Z"/></svg>Позвонить</a>'
 for(const service of ['Telegram','MAX','WhatsApp']){
  const el=document.querySelector('.contact-row [aria-label="'+service+'"]').cloneNode(true)
  el.replaceChildren(el.querySelector('img'))
  el.title=service
  if(service==='WhatsApp')el.href+='?text='+encodeURIComponent('Здравствуйте! Интересует прогулка: '+p.name+' ('+p.club+'). Подскажите свободные даты и стоимость.')
  connect.append(el)
 }
 const heading=document.createElement('div')
 heading.append(...info.childNodes)
 info.append(heading,connect)
 q('berths').append(article)
 lazy.observe(article.querySelector('.smallmap'))
})
group(1)
if(window.maplibregl)models().catch(()=>{})
})()
