'use strict';
const byId = id => document.getElementById(id);
const cards = [...document.querySelectorAll('.trip-card')];
const boats = [{"name": "Парусная яхта Vesta", "label": "Парусная яхта", "card": 0, "photo": 0, "rate": 7500, "guests": 8, "crew": "Капитан включён"}, {"name": "Катамаран", "label": "Катамаран", "card": 1, "photo": 0, "rate": 10000, "guests": 11, "crew": "Капитан включён"}, {"name": "Катер Condor", "label": "Катер", "card": 2, "photo": 0, "rate": 8000, "guests": 6, "crew": "Капитан включён"}, {"name": "Прогулочный катер", "label": "Прогулочный катер", "card": 3, "photo": 0, "rate": 9000, "guests": 8, "crew": "Капитан включён"}, {"name": "Катер RoyalCrown", "label": "Катер", "card": 4, "photo": 0, "rate": 10000, "guests": 8, "crew": "Капитан включён"}, {"name": "Моторная яхта Monte Carlo", "label": "Моторная яхта", "card": 5, "photo": 0, "rate": 25000, "guests": 11, "crew": "Капитан и матрос-стюард включены"}, {"name": "Моторная яхта Dominator", "label": "Премиальная моторная яхта", "card": 6, "photo": 0, "rate": 50000, "guests": 15, "crew": "В команде — капитан, матрос и стюард"}];
let selected = 0;
let hours = 2;
const strip = byId('boatStrip');
const photo = byId('boatPhoto');
const buttons = boats.map(({card,photo,name,label},i) => {
  const button = document.createElement('button');
  button.setAttribute('aria-label',name);
  const img = new Image();
  img.dataset.full = cards[card].querySelectorAll('.trip-thumbs img')[photo].src;
  img.src = img.dataset.full;
  img.alt = '';
  button.append(img, label);
  button.onclick = () => choose(i);
  strip.append(button);
  return button;
});
function choose(i) {
  const step = i < selected ? -1 : 1;
  while (buttons[(i + boats.length) % boats.length].hidden) i += step;
  selected = (i + boats.length) % boats.length;
  const current = buttons[selected];
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===selected)));
  photo.src = current.firstChild.dataset.full;
  photo.alt = byId('boatName').textContent = boats[selected].name;
  strip.scrollLeft = current.offsetLeft - (strip.clientWidth-current.offsetWidth)/2;
  calculate();
}
byId('prevBoat').onclick = () => choose(selected-1);
byId('nextBoat').onclick = () => choose(selected+1);
let start;
photo.onpointerdown = e => {
  start = [e.clientX,e.clientY];
  photo.setPointerCapture(e.pointerId);
};
photo.onpointercancel = () => { start = null; };
photo.onpointerup = e => {
  if (!start) return;
  const dx = e.clientX-start[0];
  if (Math.abs(dx)>40 && Math.abs(dx)>Math.abs(e.clientY-start[1])) choose(selected-Math.sign(dx));
  start = null;
};
const rubles = n => n.toLocaleString('ru-RU') + ' ₽';
function calculate() {
  const {rate,guests,name} = boats[selected];
  const duration = hours.toLocaleString('ru-RU') + ' ч';
  byId('capacity').textContent = 'До ' + guests + ' гостей';
  byId('estimateCrew').textContent = boats[selected].crew;
  byId('hours').textContent = duration;
  byId('less').disabled = hours <= 2;
  byId('equation').textContent = rate ? rubles(rate) + '/ч × ' + duration : 'Стоимость за ' + duration;
  const price = rate ? rubles(rate * hours) : 'По запросу';
  byId('sum').textContent = price;
  byId('order').setAttribute('aria-label', rate ? 'Заказать в WhatsApp' : 'Узнать цену в WhatsApp');
  const message = 'Здравствуйте! Интересует прогулка. ' + name + ', ' + duration + '. ' +
    (rate ? 'На сайте получилось ' + price + '. ' : '') + 'Подскажите свободные даты и итоговую стоимость.';
  byId('order').href = 'https://wa.me/79213968419?text=' + encodeURIComponent(message);
}
byId('less').onclick = () => { hours = Math.max(2,hours-0.5); calculate(); };
byId('more').onclick = () => { hours += 0.5; calculate(); };
choose(0);

const wide = byId('wide');
const stage = byId('video');
const pause = byId('pause');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let stopped = reduced.matches || navigator.connection?.saveData;
let visible = false;
function playWide() {
  if (!wide.src) wide.src = wide.dataset.src;
  wide.play().catch(() => { pause.hidden = true; });
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (!visible) wide.pause();
  else if (!stopped && !stage.classList.contains('watching')) playWide();
}).observe(stage);
wide.onplay = () => { pause.hidden = stage.classList.contains('watching'); pause.textContent = 'Пауза'; };
wide.onpause = () => { pause.textContent = 'Продолжить'; };
pause.onclick = () => {
  stopped = !wide.paused;
  if (stopped) wide.pause(); else playWide();
};
byId('watch').onclick = () => {
  stage.classList.add('watching');
  attachPlayer(wide);
  wide.loop = wide.muted = false;
  wide.currentTime = 0;
  playWide();
};
document.querySelectorAll('video').forEach(video => video.addEventListener('play', () => {
  document.querySelectorAll('video').forEach(other => {
    if (other !== video && !other.paused) other.pause();
  });
}));
if (!reduced.matches && matchMedia('(min-width: 900px)').matches) {
  addEventListener('scroll', () => {
    if (!visible || stage.classList.contains('watching')) return;
    const rect = stage.getBoundingClientRect();
    const y = (innerHeight - rect.height) / 2 - rect.top;
    wide.style.setProperty('--offset', y * .085 + 'px');
  }, {passive:true});
}

// Keep controls outside the image, including when a video is paused.
function attachPlayer(video) {
  const panel = video.parentElement;
  const bar = document.createElement('div');
  bar.className = 'video-bar';
  bar.innerHTML = `<button type="button" aria-label="Воспроизвести">▶</button>
    <input type="range" aria-label="Позиция видео" min="0" max="100" value="0" step="0.1">
    <button type="button" aria-label="Выключить звук">♪</button>
    <button type="button" aria-label="На весь экран">⛶</button>`;
  panel.append(bar);
  const [play,sound,full] = bar.querySelectorAll('button');
  const seek = bar.querySelector('input');
  const update = () => {
    play.textContent = video.paused ? '▶' : 'Ⅱ';
    play.setAttribute('aria-label',video.paused ? 'Воспроизвести' : 'Пауза');
    sound.classList.toggle('silent', video.muted);
    sound.setAttribute('aria-label',video.muted ? 'Включить звук' : 'Выключить звук');
    seek.disabled = !video.duration;
    seek.value = video.duration ? video.currentTime / video.duration * 100 : 0;
    full.setAttribute('aria-label',document.fullscreenElement ? 'Свернуть' : 'На весь экран');
  };
  video.controls = false;
  video.onclick = play.onclick = () => {
    if (video.paused) video.play().catch(() => {video.controls=true;bar.hidden=true;});
    else video.pause();
  };
  sound.onclick = () => {video.muted = !video.muted;};
  seek.oninput = () => {if (video.duration) video.currentTime = video.duration * seek.value / 100;};
  if (!panel.requestFullscreen && !video.webkitEnterFullscreen) full.hidden=true;
  full.onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (panel.requestFullscreen) panel.requestFullscreen();
    else video.webkitEnterFullscreen();
  };
  for (const e of ['play','pause','volumechange','loadedmetadata','timeupdate']) video.addEventListener(e,update);
  document.addEventListener('fullscreenchange',update);
  update();
}
document.querySelectorAll('.player video').forEach(attachPlayer);

const offers = document.querySelectorAll('[data-later]');
if ('IntersectionObserver' in window) {
  const nearby = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.removeAttribute('data-later');
      nearby.unobserve(entry.target);
    }
  }, {rootMargin:'800px 0px'});
  offers.forEach(section => nearby.observe(section));
} else offers.forEach(section => section.removeAttribute('data-later'));
