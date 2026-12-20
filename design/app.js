const menuButton=document.querySelector('[data-menu]');
const nav=document.querySelector('[data-nav]');
const workMenu=document.querySelector('[data-work-menu]');
const workTrigger=document.querySelector('[data-work-trigger]');
const closeWorkMenu=()=>{workMenu?.classList.remove('is-open');workTrigger?.setAttribute('aria-expanded','false')};
const alignHashTarget = hash => {
  const target = document.querySelector(hash);
  if (!target) return;
  const headerHeight = document.querySelector('[data-header]')?.offsetHeight || 0;
  const inset = target.matches('#skills, .project-ap865') ? 0 : headerHeight;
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
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const filmDialog = document.getElementById('film-player');
const track = document.getElementById('film-track');
const previousFilm = document.querySelector('#films [data-prev]');
const nextFilm = document.querySelector('#films [data-next]');
const filters = document.querySelectorAll('#films [data-filter]');
const films = [...track.querySelectorAll('[data-film]')];

function filmRatio(link) {
  const video = link.querySelector('video');
  return video.width / video.height;
}

films.forEach(link => link.style.setProperty('--ratio', filmRatio(link)));

const motionButton = document.querySelector('#films [data-motion]');
const speed = 18; // CSS pixels per second
const resumeDelay = 2500;
let cards = [];
let cycle = 0;
let origin = 0;
let position = 0;
let nativeLeft = 0;
let onScreen = false;
let paused = reducedMotion.matches;
let frame = 0;
let lastTime = 0;
let resumeTimer = 0;
let pointer = null;
let dragged = false;

// Keep the closest lap of each film on either side of the viewport.
// This leaves a buffer for fast swipes without cloning video players.
function placeFilms(left) {
  position = left;
  nativeLeft = track.scrollLeft;
  const fraction = nativeLeft - left;
  for (const { link, centeredAt } of cards) {
    const lap = Math.round((left - origin - centeredAt) / cycle);
    link.style.transform = 'translate3d(' + (origin + lap * cycle + fraction) + 'px,0,0)';
  }
}

function setPosition(left) {
  // Leave ample native scrolling space in both directions for touch inertia.
  if (left < cycle * 2 || left > cycle * 10) {
    left = origin + (left - origin) % cycle;
  }
  track.scrollLeft = left;
  placeFilms(left);
}

function animateFilms(time) {
  const elapsed = Math.min(time - lastTime, 64);
  lastTime = time;
  setPosition(position + speed * elapsed / 1000);
  frame = requestAnimationFrame(animateFilms);
}

function syncDrift() {
  cancelAnimationFrame(frame);
  if (!cycle || !onScreen || paused || pointer || resumeTimer || document.hidden ||
      filmDialog.open || track.querySelector(':focus-visible')) return;
  lastTime = performance.now();
  frame = requestAnimationFrame(animateFilms);
}

function holdDrift() {
  cancelAnimationFrame(frame);
  clearTimeout(resumeTimer);
  resumeTimer = window.setTimeout(() => {
    resumeTimer = 0;
    syncDrift();
  }, resumeDelay);
}

function setPaused(value) {
  paused = value;
  motionButton.classList.toggle('paused', paused);
  const label = paused ? '자동 이동 재생' : '자동 이동 일시정지';
  motionButton.setAttribute('aria-label', label);
  motionButton.title = label;
  clearTimeout(resumeTimer);
  resumeTimer = 0;
  syncDrift();
}

function layoutFilms(reset = false) {
  const shown = films.filter(link => !link.hidden);
  const progress = cycle && !reset ? (position - origin) / cycle : 0;
  const width = track.clientWidth;
  const gap = parseFloat(getComputedStyle(track).columnGap);
  track.style.removeProperty('--row-height');
  track.style.removeProperty('--scroll-range');
  films.forEach(link => link.style.removeProperty('transform'));
  const span = () => shown.reduce((sum, link) => sum + link.getBoundingClientRect().width + gap, 0);
  cycle = span();
  // Short selections stay still if they already fit. When they overflow,
  // leave enough room for the widest card to pass fully out of view.
  if (cycle - gap <= width + 1) {
    cycle = 0;
  } else {
    const ratios = shown.map(filmRatio);
    const others = ratios.reduce((sum, ratio) => sum + ratio, 0) - Math.max(...ratios);
    const minHeight = Math.ceil((width + 1 - gap * shown.length) / others);
    track.style.setProperty('--row-height', 'max(var(--film-height), ' + minHeight + 'px)');
    cycle = span();
  }
  track.classList.toggle('is-looping', !!cycle);
  previousFilm.disabled = nextFilm.disabled = motionButton.disabled = !cycle;
  origin = Math.round(cycle * 6);
  let start = 0;
  cards = shown.map(link => {
    const filmWidth = link.getBoundingClientRect().width;
    const card = { link, start, centeredAt: start + (filmWidth - width) / 2 };
    start += filmWidth + gap;
    return card;
  });
  if (cycle) {
    track.style.setProperty('--scroll-range', cycle * 13 + 'px');
    setPosition(origin + progress * cycle);
  } else {
    track.scrollLeft = position = nativeLeft = 0;
  }
  syncDrift();
}

function moveFilm(direction) {
  if (!cycle) return;
  holdDrift();
  const x = ((position - origin) % cycle + cycle) % cycle;
  const target = direction > 0
    ? cards.find(card => card.start > x + 4)?.start ?? cycle
    : [...cards].reverse().find(card => card.start < x - 4)?.start ?? cards.at(-1).start - cycle;
  track.scrollBy({ left: target - x, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
}

filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(filter => filter.setAttribute('aria-pressed', String(button === filter)));
  const brand = button.dataset.filter;
  films.forEach(link => { link.hidden = brand !== 'all' && link.dataset.brand !== brand; });
  layoutFilms(true);
}));
previousFilm.addEventListener('click', () => moveFilm(-1));
nextFilm.addEventListener('click', () => moveFilm(1));
motionButton.addEventListener('click', () => setPaused(!paused));
track.addEventListener('scroll', () => {
  const left = track.scrollLeft;
  if (!cycle || left === nativeLeft) return;
  holdDrift();
  if (left < cycle || left > cycle * 11) setPosition(left);
  else placeFilms(left);
}, { passive: true });
track.addEventListener('wheel', event => {
  if (event.deltaX || event.shiftKey) holdDrift();
}, { passive: true });

// Keep touch and trackpad scrolling native. Add grab-and-drag for mice.
track.addEventListener('dragstart', event => event.preventDefault());
track.addEventListener('pointerdown', event => {
  dragged = false;
  if (!cycle || !event.isPrimary || event.button !== 0) return;
  pointer = { id: event.pointerId, x: event.clientX, left: position };
  syncDrift();
});
track.addEventListener('pointermove', event => {
  if (pointer?.id !== event.pointerId || event.pointerType !== 'mouse') return;
  const dx = event.clientX - pointer.x;
  if (!dragged && Math.abs(dx) < 5) return;
  if (!dragged) {
    dragged = true;
    track.setPointerCapture(event.pointerId);
    track.classList.add('is-dragging');
  }
  setPosition(pointer.left - dx);
});
function finishDrag(event) {
  if (pointer?.id !== event.pointerId) return;
  pointer = null;
  track.classList.remove('is-dragging');
  holdDrift();
}
window.addEventListener('pointerup', finishDrag);
window.addEventListener('pointercancel', finishDrag);
track.addEventListener('click', event => {
  if (!dragged || !event.detail) return;
  event.preventDefault();
  event.stopPropagation();
}, true);
track.addEventListener('focusin', syncDrift);
track.addEventListener('focusout', holdDrift);
track.addEventListener('keydown', event => {
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
  event.preventDefault();
  const index = cards.findIndex(card => card.link === event.target);
  const direction = event.key === 'ArrowRight' ? 1 : -1;
  cards[(index + direction + cards.length) % cards.length].link.focus();
});
new ResizeObserver(() => layoutFilms()).observe(track);
new IntersectionObserver(([entry]) => {
  onScreen = entry.isIntersecting;
  syncDrift();
}).observe(track);
document.addEventListener('visibilitychange', syncDrift);
reducedMotion.addEventListener('change', () => setPaused(reducedMotion.matches));
setPaused(reducedMotion.matches);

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

function syncMotionPreference() {
  document.body.classList.toggle('motion-paused', reducedMotion.matches);
  syncVisibleVideos();
}

// A campaign with a portrait cut keeps one place in the gallery and one active source.
const portraitScreen = window.matchMedia('(max-width: 759px)');
track.querySelectorAll('video[data-mobile-src]').forEach(video => {
  const link = video.closest('[data-film]');
  const { width, height, poster } = video;
  const src = video.dataset.src;
  function selectCut() {
    const mobile = portraitScreen.matches;
    video.width = mobile ? height : width;
    video.height = mobile ? width : height;
    video.poster = mobile ? video.dataset.mobilePoster : poster;
    video.dataset.src = mobile ? video.dataset.mobileSrc : src;
    link.href = video.dataset.src;
    link.style.setProperty('--ratio', filmRatio(link));
    if (video.hasAttribute('src')) {
      video.removeAttribute('src');
      video.load();
      syncInlineVideo(video);
    }
    layoutFilms();
  }
  selectCut();
  portraitScreen.addEventListener('change', selectCut);
});

const videoObserver = new IntersectionObserver(entries => {
  entries.forEach(({ target, isIntersecting, intersectionRatio }) => {
    if (isIntersecting && intersectionRatio >= .01) visibleVideos.add(target);
    else visibleVideos.delete(target);
    syncInlineVideo(target);
  });
}, { threshold: [0, .01] });
inlineVideos.forEach(video => videoObserver.observe(video));
syncMotionPreference();
reducedMotion.addEventListener('change', syncMotionPreference);
document.addEventListener('visibilitychange', syncVisibleVideos);

if (filmDialog && typeof filmDialog.showModal === 'function') {
  const player = filmDialog.querySelector('video');
  const title = filmDialog.querySelector('#film-player-title');
  document.querySelectorAll('[data-film]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      title.textContent = link.dataset.film;
      player.style.setProperty('--ratio', filmRatio(link));
      player.muted = true;
      player.src = link.href;
      filmDialog.showModal();
      syncDrift();
      syncVisibleVideos();
      player.play().catch(() => {});
    });
  });
  filmDialog.addEventListener('close', () => {
    player.pause();
    player.removeAttribute('src');
    player.load();
    holdDrift();
    syncVisibleVideos();
  });
}
