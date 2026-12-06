(function () {
  var html = document.documentElement;
  var langBtn = document.getElementById('langBtn');
  var menuBtn = document.getElementById('menuBtn');
  var nav = document.getElementById('nav');

  function setLang(l) {
    html.setAttribute('lang', l);
    document.querySelectorAll('[data-es]').forEach(function (el) {
      el.setAttribute(el.tagName === 'IMG' ? 'alt' : 'aria-label', el.getAttribute('data-' + l));
    });
    langBtn.setAttribute('aria-label', l === 'es' ? 'Cambiar a inglés' : 'Switch to Spanish');
    try { localStorage.setItem('cv-lang', l); } catch (e) {}
    greet();
  }

  // Mensaje de bienvenida según la hora del visitante y el idioma (manipulación del DOM)
  function greet() {
    var box = document.getElementById('saludo');
    if (!box) return;
    var h = new Date().getHours();
    var es = h < 12 ? '¡Buenos días!' : h < 19 ? '¡Buenas tardes!' : '¡Buenas noches!';
    var en = h < 12 ? 'Good morning!' : h < 19 ? 'Good afternoon!' : 'Good evening!';
    box.textContent = html.lang === 'en' ? en + ' Welcome to Colombia Viva.' : es + ' Bienvenido a Colombia Viva.';
  }
  var saved = null;
  try { saved = localStorage.getItem('cv-lang'); } catch (e) {}
  // Adaptación cultural: si no hay preferencia guardada, se usa el idioma del navegador
  var navLang = (navigator.language || 'es').slice(0, 2) === 'en' ? 'en' : 'es';
  setLang(saved || navLang);
  langBtn.addEventListener('click', function () { setLang(html.lang === 'es' ? 'en' : 'es'); });

  menuBtn.addEventListener('click', function () {
    menuBtn.setAttribute('aria-expanded', nav.classList.toggle('open'));
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  });

  // Menú desplegable de regiones: mouseover/mouseout, más foco de teclado y Escape
  var dd = document.getElementById('dd');
  if (dd) {
    var ddLink = document.getElementById('ddLink');
    var timer;
    function openDD() { clearTimeout(timer); dd.classList.add('open'); ddLink.setAttribute('aria-expanded', 'true'); }
    function closeDD() { dd.classList.remove('open'); ddLink.setAttribute('aria-expanded', 'false'); }
    dd.addEventListener('mouseover', openDD);
    dd.addEventListener('mouseout', function () { timer = setTimeout(closeDD, 200); });
    dd.addEventListener('focusin', openDD);
    dd.addEventListener('focusout', function (e) { if (!dd.contains(e.relatedTarget)) closeDD(); });
    dd.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeDD(); ddLink.focus(); } });
  }

  // Slider de regiones: avance automático con setInterval y navegación manual
  var slider = document.getElementById('slider');
  if (slider) {
    var slides = slider.querySelectorAll('.slide');
    var dots = slider.querySelectorAll('.dot');
    var playBtn = document.getElementById('slPlay');
    var cur = 0, playing = true, iv = null;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function show(n) {
      cur = (n + slides.length) % slides.length;
      slides.forEach(function (sl, i) { sl.classList.toggle('active', i === cur); });
      dots.forEach(function (d, i) { d.classList.toggle('on', i === cur); d.setAttribute('aria-current', i === cur ? 'true' : 'false'); });
    }
    function start() { stop(); iv = setInterval(function () { show(cur + 1); }, 5000); }
    function stop() { if (iv) { clearInterval(iv); iv = null; } }
    function setPlay(on) {
      playing = on;
      document.getElementById('slides').setAttribute('aria-live', on ? 'off' : 'polite');
      playBtn.innerHTML = on ? '&#10074;&#10074;' : '&#9654;';
      playBtn.setAttribute('data-es', on ? 'Pausar' : 'Reproducir');
      playBtn.setAttribute('data-en', on ? 'Pause' : 'Play');
      playBtn.setAttribute('aria-label', playBtn.getAttribute('data-' + html.lang));
      on ? start() : stop();
    }
    document.getElementById('slPrev').addEventListener('click', function () { show(cur - 1); });
    document.getElementById('slNext').addEventListener('click', function () { show(cur + 1); });
    dots.forEach(function (d) { d.addEventListener('click', function () { show(+d.getAttribute('data-go')); }); });
    playBtn.addEventListener('click', function () { setPlay(!playing); });
    slider.addEventListener('mouseenter', function () { if (playing) stop(); });
    slider.addEventListener('mouseleave', function () { if (playing) start(); });
    slider.addEventListener('focusin', function () { if (playing) stop(); });
    slider.addEventListener('focusout', function () { if (playing) start(); });
    show(0);
    if (reduce) setPlay(false); else start();
  }
})();
