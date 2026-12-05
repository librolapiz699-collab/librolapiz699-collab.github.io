(function () {
  "use strict";
  var d = window.DEMO;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var wa = "https://wa.me/" + d.whatsapp + "?text=" + encodeURIComponent(d.waText);
  var lumenWa = "https://wa.me/51973185236?text=" + encodeURIComponent("Hola, vi la demo de " + d.name + " y quiero conversar.");
  document.documentElement.style.setProperty("--d-accent", d.accent);
  document.documentElement.style.setProperty("--d-accent-soft", d.accentSoft);
  document.title = d.name + " · " + d.tagline;

  var today = (new Date().getDay() + 6) % 7; // lunes = 0
  var html = "";
  html += '<div class="d-banner"><span><b>Ejemplo de diseño</b> hecho por Lumen Webs para ' + esc(d.name) + '. Esta página todavía no está publicada.</span><a href="' + lumenWa + '" target="_blank" rel="noopener">¿Te gusta? Conversemos →</a></div>';
  html += '<header class="d-nav d-wrap"><a class="d-logo" href="#"><span>' + esc(d.initial) + "</span><span>" + esc(d.name) + '</span></a><nav class="d-nav__links"><a href="#servicios">Servicios</a><a href="#nosotros">Por qué elegirnos</a><a href="#visitanos">Visítanos</a></nav><a class="d-btn" href="' + wa + '" target="_blank" rel="noopener">' + esc(d.cta) + "</a></header>";
  html += '<main><section class="d-hero d-wrap"><div><span class="d-chip"><i class="ph ph-map-pin"></i> ' + esc(d.district) + "</span><h1>" + d.headline + "</h1><p>" + esc(d.sub) + '</p><div class="d-hero__ctas"><a class="d-btn" href="' + wa + '" target="_blank" rel="noopener"><i class="ph ph-whatsapp-logo"></i> ' + esc(d.cta) + '</a><a class="d-btn d-btn--ghost" href="#servicios">Ver servicios</a></div></div>';
  html += '<div class="d-hero__media"><img alt="" src="' + d.photo + '"><div class="d-hero__card"><i class="ph ' + d.badge.icon + '"></i><span><b>' + esc(d.badge.title) + "</b><small>" + esc(d.badge.sub) + "</small></span></div></div></section>";
  html += '<section class="d-section d-section--white" id="servicios"><div class="d-wrap"><h2 class="d-h2 d-reveal">' + esc(d.servicesTitle) + '</h2><p class="d-lede">' + esc(d.servicesSub) + '</p><div class="d-services">';
  d.services.forEach(function (s) { html += '<article class="d-service d-reveal"><i class="ph ' + s.icon + '"></i><h3>' + esc(s.title) + "</h3><p>" + esc(s.body) + "</p></article>"; });
  html += '</div></div></section><section class="d-section" id="nosotros"><div class="d-wrap"><h2 class="d-h2 d-reveal">' + esc(d.whyTitle) + '</h2><div class="d-why">';
  d.why.forEach(function (w) { html += '<div class="d-reveal"><b>' + esc(w.title) + "</b><p>" + esc(w.body) + "</p></div>"; });
  html += '</div></div></section><section class="d-section d-section--white" id="visitanos"><div class="d-wrap d-visit"><div><h2 class="d-h2 d-reveal">Visítanos</h2><ul class="d-hours">';
  d.hours.forEach(function (h, i) { html += '<li class="' + (i === today ? "is-today" : "") + '"><span>' + esc(h[0]) + "</span><span>" + esc(h[1]) + "</span></li>"; });
  html += '</ul><p class="d-address"><i class="ph ph-map-pin"></i><span>' + esc(d.address) + '</span></p></div><iframe class="d-map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=' + encodeURIComponent(d.mapQuery) + '&output=embed" title="Mapa"></iframe></div></section>';
  html += '<section class="d-section d-wrap"><div class="d-cta d-reveal"><h2>' + esc(d.ctaTitle) + '</h2><a class="d-btn" href="' + wa + '" target="_blank" rel="noopener"><i class="ph ph-whatsapp-logo"></i> ' + esc(d.cta) + "</a></div></section></main>";
  html += '<footer class="d-footer d-wrap"><span>© ' + new Date().getFullYear() + " " + esc(d.name) + '</span><span>Diseño de ejemplo por <a href="https://librolapiz699-collab.github.io" target="_blank" rel="noopener">Lumen Webs</a></span></footer>';
  html += '<a aria-label="Escribir por WhatsApp" class="d-wa" href="' + wa + '" target="_blank" rel="noopener"><i class="ph ph-whatsapp-logo"></i></a>';
  document.getElementById("app").innerHTML = html;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { threshold: 0.2 });
  document.querySelectorAll(".d-reveal").forEach(function (el) {
    if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add("is-armed"); io.observe(el); }
  });
})();
