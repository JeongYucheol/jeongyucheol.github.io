const menuButton=document.querySelector('[data-menu]');
const nav=document.querySelector('[data-nav]');
const workMenu=document.querySelector('[data-work-menu]');
const workTrigger=document.querySelector('[data-work-trigger]');
const closeWorkMenu=()=>{workMenu?.classList.remove('is-open');workTrigger?.setAttribute('aria-expanded','false')};
const alignHashTarget = hash => {
  const target = document.querySelector(hash);
  if (!target) return;
  const headerHeight = document.querySelector('[data-header]')?.offsetHeight || 0;
  const inset = target.classList.contains('project-ap865') ? 0 : headerHeight;
  window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - inset, behavior: 'auto' });
};
menuButton?.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')==='true';menuButton.setAttribute('aria-expanded',String(!open));nav.classList.toggle('is-open',!open)});
workTrigger?.addEventListener('click',()=>{const open=workTrigger.getAttribute('aria-expanded')==='true';workMenu.classList.toggle('is-open',!open);workTrigger.setAttribute('aria-expanded',String(!open))});
nav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{menuButton?.setAttribute('aria-expanded','false');nav.classList.remove('is-open');closeWorkMenu()}));
document.querySelectorAll('[data-work-submenu] a,.project-divider-title a').forEach(link=>link.addEventListener('click',()=>[350,1100].forEach(delay=>window.setTimeout(()=>alignHashTarget(link.hash),delay))));
window.addEventListener('load',()=>{if(window.location.hash)[350,1100,2200].forEach(delay=>window.setTimeout(()=>alignHashTarget(window.location.hash),delay))});
document.addEventListener('click',event=>{if(!workMenu?.contains(event.target))closeWorkMenu()});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){closeWorkMenu();menuButton?.setAttribute('aria-expanded','false');nav?.classList.remove('is-open')}});
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}),{threshold:.08,rootMargin:'0px 0px -5%'});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
const motionButton = document.querySelector('[data-motion-toggle]');
const filmDialog = document.getElementById('ap865-player');
const inlineVideos = [...document.querySelectorAll('video')].filter(video => !video.closest('dialog'));
const visibleVideos = new Set();

function syncInlineVideo(video) {
  const shouldPlay = visibleVideos.has(video) && !document.hidden &&
    !filmDialog?.open && !document.body.classList.contains('motion-paused');
  video.autoplay = shouldPlay;
  if (visibleVideos.has(video) && !document.hidden && video.dataset.src && !video.hasAttribute('src')) {
    if (!shouldPlay && !video.poster) video.preload = 'metadata';
    video.src = video.dataset.src;
  }
  if (!shouldPlay) {
    video.pause();
    return;
  }
  video.muted = true;
  video.play().catch(() => {});
}

function syncVisibleVideos() {
  visibleVideos.forEach(syncInlineVideo);
}

function setMotionState(paused) {
  document.body.classList.toggle('motion-paused', paused);
  motionButton.setAttribute('aria-pressed', String(paused));
  motionButton.innerHTML = paused
    ? '<span aria-hidden="true">▶</span> Play motion'
    : '<span aria-hidden="true">Ⅱ</span> Pause motion';
  syncVisibleVideos();
}

const videoObserver = new IntersectionObserver(entries => {
  entries.forEach(({ target, isIntersecting, intersectionRatio }) => {
    if (isIntersecting && intersectionRatio >= .01) visibleVideos.add(target);
    else visibleVideos.delete(target);
    syncInlineVideo(target);
  });
}, { threshold: [0, .01] });
inlineVideos.forEach(video => videoObserver.observe(video));
motionButton.addEventListener('click', () => setMotionState(!document.body.classList.contains('motion-paused')));
setMotionState(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
document.addEventListener('visibilitychange', syncVisibleVideos);

if (filmDialog && typeof filmDialog.showModal === 'function') {
  const player = filmDialog.querySelector('video');
  const title = filmDialog.querySelector('#ap865-player-title');
  document.querySelectorAll('[data-ap865-film]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      title.textContent = link.dataset.ap865Film;
      player.muted = true;
      player.src = link.href;
      filmDialog.showModal();
      syncVisibleVideos();
      player.play().catch(() => {});
    });
  });
  filmDialog.addEventListener('close', () => {
    player.pause();
    player.removeAttribute('src');
    player.load();
    syncVisibleVideos();
  });
}
