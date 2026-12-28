'use strict';
const byId = id => document.getElementById(id);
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
