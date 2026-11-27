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
const motionButton=document.querySelector('[data-motion-toggle]');
const motionMedia=[...document.querySelectorAll('[data-motion],[data-detail-motion]')];
const setMotionState=paused=>{document.body.classList.toggle('motion-paused',paused);motionMedia.forEach(media=>{const detail=media.closest('[data-project-detail]');paused||(detail&&!detail.open)?media.pause():media.play().catch(()=>{})});if(!motionButton)return;motionButton.setAttribute('aria-pressed',String(paused));motionButton.innerHTML=paused?'<span aria-hidden="true">▶</span> Play motion':'<span aria-hidden="true">Ⅱ</span> Pause motion'};
motionButton?.addEventListener('click',()=>setMotionState(motionButton.getAttribute('aria-pressed')!=='true'));
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)setMotionState(true);
document.querySelectorAll('[data-project-detail]').forEach(detail=>detail.addEventListener('toggle',()=>setMotionState(document.body.classList.contains('motion-paused'))));

const heroFilm = document.querySelector('#ap865-visual video');
if (heroFilm) {
  const portrait = window.matchMedia('(max-width: 600px)');
  const landscapeSrc = heroFilm.getAttribute('src');
  const landscapePoster = heroFilm.getAttribute('poster');
  let inView = false;
  const syncPlayback = () => {
    if (inView && !document.hidden && !document.body.classList.contains('motion-paused')) {
      heroFilm.play().catch(() => {});
    } else {
      heroFilm.pause();
    }
  };
  const selectEdition = () => {
    const src = portrait.matches ? heroFilm.dataset.portraitSrc : landscapeSrc;
    if (heroFilm.getAttribute('src') !== src) {
      heroFilm.poster = portrait.matches ? heroFilm.dataset.portraitPoster : landscapePoster;
      heroFilm.src = src;
    }
    syncPlayback();
  };
  selectEdition();
  portrait.addEventListener('change', selectEdition);
  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .3;
    syncPlayback();
  }, {threshold: [0, .3]}).observe(heroFilm);
  motionButton?.addEventListener('click', syncPlayback);
  document.addEventListener('visibilitychange', syncPlayback);
}

const filmDialog = document.getElementById('ap865-player');
if (filmDialog && typeof filmDialog.showModal === 'function') {
  const player = filmDialog.querySelector('video');
  const title = filmDialog.querySelector('#ap865-player-title');
  document.querySelectorAll('[data-ap865-film]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      heroFilm?.pause();
      title.textContent = link.dataset.ap865Film;
      filmDialog.classList.toggle('ap865-wide', link.hasAttribute('data-landscape'));
      player.src = link.href;
      filmDialog.showModal();
      player.play().catch(() => {});
    });
  });
  filmDialog.addEventListener('close', () => {
    player.pause();
    player.removeAttribute('src');
    player.load();
  });
}
