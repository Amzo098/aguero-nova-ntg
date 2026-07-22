/* AGUERO NOVA — interactions */
(function(){
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- focus trap helper (modals) ---- */
  function makeFocusTrap(container){
    return function(e){
      if(e.key !== 'Tab') return;
      var focusables = container.querySelectorAll('a[href], button:not([disabled])');
      if(!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length-1];
      if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
    };
  }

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
  var menuFocusHandler = makeFocusTrap(menu);
  var lastFocusedBeforeMenu = null;
  function closeMenu(){
    menu.classList.remove('open');
    document.body.style.overflow='';
    document.removeEventListener('keydown', menuFocusHandler);
  }
  if(burger){
    burger.addEventListener('click', function(){
      var opening = !menu.classList.contains('open');
      if(opening){
        menu.classList.add('open');
        document.body.style.overflow='hidden';
        lastFocusedBeforeMenu = document.activeElement;
        document.addEventListener('keydown', menuFocusHandler);
        var firstLink = menu.querySelector('a');
        if(firstLink) firstLink.focus();
      } else {
        closeMenu();
        burger.focus();
      }
    });
    menu.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function(e){
      if(e.key==='Escape' && menu.classList.contains('open')){ closeMenu(); burger.focus(); }
    });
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

  /* ---- portfolio masonry (CSS grid + computed row-span) ---- */
  var grid = document.getElementById('grid');
  var cards = document.querySelectorAll('.card');
  function layoutMasonry(){
    if(!grid) return;
    var rowUnit = parseFloat(getComputedStyle(grid).getPropertyValue('grid-auto-rows')) || 4;
    cards.forEach(function(card){
      var img = card.querySelector('img');
      var w = card.getBoundingClientRect().width;
      if(!w) return;
      var ratio = (parseFloat(img.getAttribute('height')) || 1) / (parseFloat(img.getAttribute('width')) || 1);
      var span = Math.ceil((w * ratio) / rowUnit);
      card.style.gridRowEnd = 'span ' + span;
    });
  }
  layoutMasonry();
  var resizeTimer;
  window.addEventListener('resize', function(){
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layoutMasonry, 150);
  }, {passive:true});

  /* ---- portfolio filter ---- */
  var filters = document.querySelectorAll('.filter');
  filters.forEach(function(f){
    var cat = f.getAttribute('data-cat');
    var count = cat === 'all' ? cards.length : Array.prototype.filter.call(cards, function(c){ return c.getAttribute('data-cat') === cat; }).length;
    var countEl = document.createElement('span');
    countEl.className = 'filter-count';
    countEl.textContent = count;
    f.appendChild(countEl);
  });
  filters.forEach(function(f){
    f.addEventListener('click', function(){
      filters.forEach(function(x){ x.classList.remove('active'); x.setAttribute('aria-pressed','false'); });
      f.classList.add('active'); f.setAttribute('aria-pressed','true');
      var cat = f.getAttribute('data-cat');
      cards.forEach(function(c){
        var show = cat==='all' || c.getAttribute('data-cat')===cat;
        c.classList.toggle('is-hidden', !show);
      });
      layoutMasonry();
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
  var lbFocusHandler = makeFocusTrap(lb);
  var lastFocusedBeforeLb = null;
  function openAt(card){
    refreshVisible();
    idx = visible.indexOf(card);
    show();
    lb.classList.add('open');
    document.body.style.overflow='hidden';
    lastFocusedBeforeLb = document.activeElement;
    document.addEventListener('keydown', lbFocusHandler);
    lb.querySelector('.lb-close').focus();
  }
  var lbTag = lb.querySelector('.lb-caption .tag');
  var lbTtl = lb.querySelector('.lb-caption .ttl');
  function show(){
    var c = visible[idx];
    if(!c) return;
    var full = c.getAttribute('data-full');
    var alt = c.querySelector('img').getAttribute('alt');
    lbImg.src = full; lbImg.alt = alt;
    lbTag.textContent = c.querySelector('.card-ov .tag').textContent;
    lbTtl.textContent = c.querySelector('.card-ov .ttl').textContent;
  }
  function move(d){ refreshVisible(); idx = (idx + d + visible.length) % visible.length; show(); }
  function closeLb(){
    lb.classList.remove('open'); document.body.style.overflow='';
    document.removeEventListener('keydown', lbFocusHandler);
    setTimeout(function(){ lbImg.src=''; },300);
    if(lastFocusedBeforeLb) lastFocusedBeforeLb.focus();
  }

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

  /* ---- scrollspy (nav active link) ---- */
  var navLinks = document.querySelectorAll('.nav a[href^="#"]');
  var navSections = Array.prototype.map.call(navLinks, function(a){
    return document.querySelector(a.getAttribute('href'));
  }).filter(Boolean);
  if('IntersectionObserver' in window && navSections.length){
    var spy = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(!en.isIntersecting) return;
        var id = en.target.id;
        navLinks.forEach(function(a){ a.classList.toggle('active', a.getAttribute('href') === '#'+id); });
      });
    }, {rootMargin:'-45% 0px -50% 0px', threshold:0});
    navSections.forEach(function(s){ spy.observe(s); });
  }

  /* ---- contact form (Netlify Forms, AJAX submit) ---- */
  var contactForm = document.getElementById('contactForm');
  if(contactForm){
    contactForm.addEventListener('submit', function(e){
      e.preventDefault();
      var status = contactForm.querySelector('.form-status');
      var submitBtn = contactForm.querySelector('button[type="submit"]');
      var data = new URLSearchParams(new FormData(contactForm)).toString();
      submitBtn.disabled = true;
      status.textContent = 'Envoi en cours...';
      fetch('/', {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: data
      }).then(function(res){
        submitBtn.disabled = false;
        if(res.ok){
          status.textContent = 'Message envoyé — réponse sous 24h.';
          contactForm.reset();
        } else {
          status.textContent = "Une erreur s'est produite, réessayez ou passez par WhatsApp.";
        }
      }).catch(function(){
        submitBtn.disabled = false;
        status.textContent = "Une erreur s'est produite, réessayez ou passez par WhatsApp.";
      });
    });
  }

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
