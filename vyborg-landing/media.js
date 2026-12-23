(() => {
  const $ = s => document.querySelector(s);
  const area = $('#videos'), screen = $('.cinema');
  const videos = [...screen.querySelectorAll('video')];
  const tabs = [...screen.querySelectorAll('[data-scene]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = -1, muted = true, paused = reduced.matches, visible = false;
  const play = $('#film-play'), sound = $('#film-sound');
  function icon(button, label, path) {
    button.setAttribute('aria-label',label);
    button.title = label;
    button.querySelector('path').setAttribute('d',path);
  }
  function updatePlay(){
    const stopped = videos[current].paused;
    icon(play,stopped?'Воспроизвести':'Пауза',stopped?'M7 4L20 12 7 20Z':'M8 5V19 M16 5V19');
  }
  function sync(){
    const video = videos[current];
    if (!visible || paused || document.hidden) video.pause();
    else video.play().catch(updatePlay);
    updatePlay();
  }
  function show(index){
    if(current===index)return;
    current=index;
    videos.forEach((video,i)=>{
      if(i!==index) video.pause();
      video.classList.toggle('active',i===index);
      tabs[i].setAttribute('aria-pressed',i===index);
    });
    const video=videos[index];
    screen.classList.toggle('portrait',index>0);
    $('.cinema-bg').style.backgroundImage='url("'+video.poster+'")';
    $('#clip-title').textContent=tabs[index].getAttribute('aria-label');
    video.muted=muted;
    sync();
  }
  videos.forEach(video=>{
    video.onplay=video.onpause=updatePlay;
    video.addEventListener('webkitendfullscreen',()=>{paused=video.paused;updatePlay()});
  });
  let frame=0;
  function scroll(){
    frame=0;
    if(document.fullscreenElement || videos[current]?.webkitDisplayingFullscreen)return;
    const box=area.getBoundingClientRect(),height=screen.offsetHeight;
    const active=box.top<height*.8 && box.bottom>height*.2;
    const changed=active!==visible;
    visible=active;
    if(!reduced.matches && box.height>height){
      const position=Math.max(0,Math.min(1,-box.top/(box.height-height)));
      show(Math.round(position*3));
      if(active)screen.style.setProperty('--shift',Math.min(6,Math.max(-6,(position-.5)*9-box.top/height*1.5))+'%');
    }
    if(changed)sync();
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(scroll)}
  show(0);
  scroll();
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  document.addEventListener('visibilitychange',sync);
  document.addEventListener('fullscreenchange',()=>{
    const video=videos[current];
    video.controls=!!document.fullscreenElement;
    if(!video.controls){paused=video.paused;scroll()}
  });
  function choose(index){
    const target=(index+videos.length)%videos.length;
    if(!reduced.matches){
      const box=area.getBoundingClientRect();
      window.scrollTo({top:scrollY+box.top+(box.height-screen.offsetHeight)*target/3,behavior:'instant'});
    }
    paused=false;
    show(target);
    sync();
  }
  tabs.forEach((button,i)=>button.onclick=()=>choose(i));
  play.onclick=()=>{paused=!videos[current].paused;sync()};
  sound.onclick=()=>{
    muted=!muted;
    videos[current].muted=muted;
    icon(sound,muted?'Включить звук':'Выключить звук','M3 9H7L12 5V19L7 15H3Z '+(muted?'M16 10L21 15M16 15L21 10':'M16 8Q20 12 16 16M19 5Q26 12 19 19'));
  };
  $('#film-full').onclick=()=>{
    const video=videos[current];
    if(video.requestFullscreen)video.requestFullscreen().catch(()=>video.webkitEnterFullscreen?.());
    else video.webkitEnterFullscreen?.();
  };
  function arrows(el,move){
    el.addEventListener('keydown',event=>{
      if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
      event.preventDefault();
      move(event.key==='ArrowLeft'?-1:1);
    });
  }
  function swipe(el,move){
    let start;
    el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
    el.addEventListener('touchend',e=>{
      if(!start)return;
      const end=e.changedTouches[0], dx=end.clientX-start.clientX;
      if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(end.clientY-start.clientY)*1.4){
        if(e.cancelable)e.preventDefault();
        move(dx<0?1:-1);
      }
      start=null;
    },{passive:false});
  }
  arrows(screen,delta=>choose(current+delta));
  swipe(screen,delta=>choose(current+delta));

  const strip=$('#boatgallery'), photos=[...strip.children], full=$('.photo-open img');
  let index=0,opening=null;
  function select(i){
    index=(i+photos.length)%photos.length;
    const item=photos[index];
    photos.forEach(button=>button.setAttribute('aria-current',button===item));
    full.src=item.dataset.full;
    full.alt=item.dataset.caption;
    $('.photo-stage').style.setProperty('--still','url("'+full.src+'")');
    $('.photo-labels span').textContent=full.alt;
    $('.photo-labels output').textContent=(index+1)+' / '+photos.length;
    strip.scrollTo({left:strip.scrollLeft+item.getBoundingClientRect().left-strip.getBoundingClientRect().left-(strip.clientWidth-item.offsetWidth)/2,behavior:reduced.matches?'instant':'smooth'});
  }
  select(0);
  // The existing lightbox handles the full gallery when the large image is opened.
  strip.addEventListener('click',e=>{
    const item=e.target.closest('button');
    if(!item || item===opening)return;
    e.stopPropagation();
    select(photos.indexOf(item));
  },true);
  const viewer=$('#image-viewer');
  $('.photo-open').onclick=()=>{
    opening=photos[index];
    opening.click();
    opening=null;
    viewer.addEventListener('close',()=>{
      const selected=photos.findIndex(photo=>photo.dataset.full===$('#viewer-image').getAttribute('src'));
      if(selected>=0)select(selected);
      $('.photo-open').focus({preventScroll:true});
    },{once:true});
  };
  $('.deck-prev').onclick=()=>select(index-1);
  $('.deck-next').onclick=()=>select(index+1);
  arrows($('.photo-deck'),delta=>select(index+delta));
  swipe($('.photo-open'),delta=>select(index+delta));
  swipe($('#viewer-image'),delta=>$(delta<0?'[data-prev]':'[data-next]').click());
})();
