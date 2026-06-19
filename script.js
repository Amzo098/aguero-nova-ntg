/* AGUERO NOVA — interactions */
(function(){
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- header condense + fab ---- */
  var header = document.querySelector('.header');
  var fab = document.querySelector('.fab');
  function onScroll(){
    var y = window.scrollY;
    header.classList.toggle('scrolled', y > 40);
    if(fab) fab.classList.toggle('show', y > 560);
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  /* ---- mobile menu ---- */
  var burger = document.querySelector('.burger');
  var menu = document.querySelector('.mobile-menu');
  function closeMenu(){ menu.classList.remove('open'); document.body.style.overflow=''; }
  if(burger){
    burger.addEventListener('click', function(){
      menu.classList.toggle('open');
      document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
    });
    menu.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', closeMenu); });
  }

  /* ---- reveal on scroll ---- */
  var revs = document.querySelectorAll('.reveal');
  if(reduce || !('IntersectionObserver' in window)){
    revs.forEach(function(e){ e.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, {threshold:.12, rootMargin:'0px 0px -8% 0px'});
    revs.forEach(function(e){ io.observe(e); });
  }

  /* ---- stat count up ---- */
  function countUp(el){
    var target = parseInt(el.getAttribute('data-count'),10);
    var suffix = el.getAttribute('data-suffix') || '';
    if(reduce){ el.textContent = target.toLocaleString('fr-FR') + suffix; return; }
    var dur = 1400, start = performance.now();
    function tick(now){
      var p = Math.min((now-start)/dur, 1);
      var eased = 1 - Math.pow(1-p, 3);
      el.textContent = Math.round(target*eased).toLocaleString('fr-FR') + suffix;
      if(p<1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var nums = document.querySelectorAll('[data-count]');
  if('IntersectionObserver' in window){
    var sio = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){ countUp(en.target); sio.unobserve(en.target); }
      });
    }, {threshold:.6});
    nums.forEach(function(n){ sio.observe(n); });
  } else { nums.forEach(countUp); }

  /* ---- portfolio filter ---- */
  var filters = document.querySelectorAll('.filter');
  var cards = document.querySelectorAll('.card');
  filters.forEach(function(f){
    f.addEventListener('click', function(){
      filters.forEach(function(x){ x.classList.remove('active'); x.setAttribute('aria-pressed','false'); });
      f.classList.add('active'); f.setAttribute('aria-pressed','true');
      var cat = f.getAttribute('data-cat');
      cards.forEach(function(c){
        var show = cat==='all' || c.getAttribute('data-cat')===cat;
        c.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* ---- lightbox ---- */
  var lb = document.querySelector('.lightbox');
  var lbImg = lb.querySelector('img');
  var visible = [];
  function refreshVisible(){
    visible = Array.prototype.filter.call(cards, function(c){ return !c.classList.contains('is-hidden'); });
  }
  var idx = 0;
  function openAt(card){
    refreshVisible();
    idx = visible.indexOf(card);
    show();
    lb.classList.add('open');
    document.body.style.overflow='hidden';
  }
  function show(){
    var c = visible[idx];
    if(!c) return;
    var full = c.getAttribute('data-full');
    var alt = c.querySelector('img').getAttribute('alt');
    lbImg.src = full; lbImg.alt = alt;
  }
  function move(d){ refreshVisible(); idx = (idx + d + visible.length) % visible.length; show(); }
  function closeLb(){ lb.classList.remove('open'); document.body.style.overflow=''; setTimeout(function(){ lbImg.src=''; },300); }

  cards.forEach(function(c){
    c.addEventListener('click', function(){ openAt(c); });
    c.setAttribute('tabindex','0');
    c.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openAt(c); } });
  });
  lb.querySelector('.lb-close').addEventListener('click', closeLb);
  lb.querySelector('.lb-prev').addEventListener('click', function(){ move(-1); });
  lb.querySelector('.lb-next').addEventListener('click', function(){ move(1); });
  lb.addEventListener('click', function(e){ if(e.target===lb) closeLb(); });
  document.addEventListener('keydown', function(e){
    if(!lb.classList.contains('open')) return;
    if(e.key==='Escape') closeLb();
    else if(e.key==='ArrowLeft') move(-1);
    else if(e.key==='ArrowRight') move(1);
  });

  /* ---- year ---- */
  var y = document.getElementById('year'); if(y) y.textContent = new Date().getFullYear();
})();

/* YouTube facades : charge la vidéo au clic (léger pour la data) */
(function(){
  document.querySelectorAll('.video').forEach(function(v){
    function load(){
      if(v.classList.contains('playing')) return;
      var id = v.getAttribute('data-yt');
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube.com/embed/'+id+'?autoplay=1&rel=0';
      f.title = 'Clip officiel Nova NTG';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; clipboard-write';
      f.allowFullscreen = true;
      v.appendChild(f);
      v.classList.add('playing');
    }
    v.addEventListener('click', load);
    v.setAttribute('tabindex','0');
    v.setAttribute('role','button');
    v.addEventListener('keydown', function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); load(); } });
  });
})();
