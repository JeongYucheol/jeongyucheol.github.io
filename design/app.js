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

function updateFilmControls() {
  previousFilm.disabled = track.scrollLeft <= 1;
  nextFilm.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 1;
}

function moveFilm(direction) {
  const positions = films.filter(link => !link.hidden).map(link => link.offsetLeft);
  const left = direction > 0
    ? positions.find(x => x > track.scrollLeft + 1) ?? track.scrollWidth
    : positions.reverse().find(x => x < track.scrollLeft - 1) ?? 0;
  track.scrollTo({ left, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
}

filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(filter => filter.setAttribute('aria-pressed', String(button === filter)));
  const brand = button.dataset.filter;
  films.forEach(link => { link.hidden = brand !== 'all' && link.dataset.brand !== brand; });
  track.scrollLeft = 0;
  updateFilmControls();
}));
previousFilm.addEventListener('click', () => moveFilm(-1));
nextFilm.addEventListener('click', () => moveFilm(1));
track.addEventListener('scroll', updateFilmControls, { passive: true });
track.addEventListener('keydown', event => {
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
  event.preventDefault();
  const shown = films.filter(link => !link.hidden);
  const index = shown.indexOf(event.target);
  shown[index + (event.key === 'ArrowRight' ? 1 : -1)]?.focus();
});
new ResizeObserver(updateFilmControls).observe(track);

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
    updateFilmControls();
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
