(function () {
  "use strict";
  var d = window.DEMO;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var root = document.documentElement.style;
  var DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
  var SHORT = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };

  var wa = "https://wa.me/" + d.whatsapp + "?text=" + encodeURIComponent(d.waText);
  var lumenWa = "https://wa.me/51973185236?text=" + encodeURIComponent("Hola, vi la demo de " + d.name + " y quiero conversar.");

  // color de marca y texto legible encima, sea cual sea el color
  function lum(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); })
      .reduce(function (a, v, i) { return a + v * [0.2126, 0.7152, 0.0722][i]; }, 0);
  }
  root.setProperty("--d-accent", d.accent);
  root.setProperty("--d-accent-soft", d.accentSoft);
  root.setProperty("--d-on-accent", lum(d.accent) > 0.3 ? "#0f2a30" : "#ffffff");
  if (d.font) root.setProperty("--d-font", '"' + d.font + '", system-ui, sans-serif');
  document.title = d.name + " · " + d.tagline;

  // horario: cada día es [abre, cierra] en horas de 24 h, o null si no abre
  function clock(h) {
    var hh = Math.floor(h), mm = Math.round((h - hh) * 60), suffix = hh >= 12 ? "p.\u00a0m." : "a.\u00a0m.";
    return (hh % 12 || 12) + ":" + (mm < 10 ? "0" : "") + mm + "\u00a0" + suffix;
  }
  function limaNow() {
    var p = {};
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Lima", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return { day: SHORT[p.weekday], hour: +p.hour + +p.minute / 60 };
  }
  function status() {
    var now = limaNow(), t = d.hours[now.day];
    if (t && now.hour >= t[0] && now.hour < t[1]) return { open: true, text: "Abierto ahora, hasta las " + clock(t[1]) };
    if (t && now.hour < t[0]) return { open: false, text: "Cerrado ahora. Abre hoy a las " + clock(t[0]) };
    for (var i = 1; i <= 7; i++) {
      var n = (now.day + i) % 7;
      if (d.hours[n]) return { open: false, text: "Cerrado ahora. Abre " + (i === 1 ? "mañana" : "el " + DAYS[n].toLowerCase()) + " a las " + clock(d.hours[n][0]) };
    }
    return { open: false, text: "Cerrado ahora" };
  }
  var st = status(), today = limaNow().day;

  var html = "";
  html += '<div class="d-banner"><span><b>Ejemplo de diseño</b> hecho por Lumen Webs para ' + esc(d.name) + '. Esta página todavía no está publicada.</span><a href="' + lumenWa + '" target="_blank" rel="noopener">¿Te gusta? Conversemos</a></div>';
  html += '<header class="d-nav d-wrap"><a class="d-logo" href="#"><span aria-hidden="true">' + esc(d.initial) + "</span><span>" + esc(d.name) + '</span></a><nav class="d-nav__links" aria-label="Secciones"><a href="#servicios">Servicios</a><a href="#nosotros">Por qué elegirnos</a><a href="#visitanos">Visítanos</a></nav><a class="d-btn" href="' + wa + '" target="_blank" rel="noopener">' + esc(d.cta) + "</a></header>";

  html += '<main><section class="d-hero"><div class="d-hero__text"><h1>' + esc(d.headline) + '</h1><p class="d-hero__sub">' + esc(d.sub) + '</p><div class="d-hero__ctas"><a class="d-btn" href="' + wa + '" target="_blank" rel="noopener"><i class="ph ph-whatsapp-logo" aria-hidden="true"></i> ' + esc(d.cta) + '</a><a class="d-btn d-btn--ghost" href="#servicios">Ver servicios</a></div>';
  html += '<ul class="d-facts"><li><span class="d-dot ' + (st.open ? "is-open" : "is-shut") + '" aria-hidden="true"></span>' + esc(st.text) + '</li><li><i class="ph ph-map-pin" aria-hidden="true"></i>' + esc(d.district) + "</li>";
  if (d.perk) html += '<li><i class="ph ' + d.perk.icon + '" aria-hidden="true"></i>' + esc(d.perk.text) + "</li>";
  html += '</ul></div><div class="d-hero__media"><img alt="" src="' + d.photo + '"></div></section>';

  html += '<section class="d-section d-section--paper d-wrap" id="servicios"><h2 class="d-h2">' + esc(d.servicesTitle) + '</h2><p class="d-lede">' + esc(d.servicesSub) + '</p><ul class="d-services">';
  d.services.forEach(function (s) { html += '<li class="d-service"><h3>' + esc(s.title) + "</h3><p>" + esc(s.body) + "</p></li>"; });
  html += '</ul></section><section class="d-section d-wrap" id="nosotros"><h2 class="d-h2">' + esc(d.whyTitle) + '</h2><div class="d-why">';
  d.why.forEach(function (w) { html += "<div><h3>" + esc(w.title) + "</h3><p>" + esc(w.body) + "</p></div>"; });

  html += '</div></section><section class="d-section d-section--paper d-wrap" id="visitanos"><div class="d-visit"><div><h2 class="d-h2">Visítanos</h2><div class="d-card"><p class="d-status"><span class="d-dot ' + (st.open ? "is-open" : "is-shut") + '" aria-hidden="true"></span>' + esc(st.text) + '</p><ul class="d-hours">';
  d.hours.forEach(function (h, i) { html += '<li class="' + (i === today ? "is-today" : "") + '"><span>' + DAYS[i] + "</span><span>" + (h ? clock(h[0]) + " – " + clock(h[1]) : "Cerrado") + "</span></li>"; });
  html += '</ul></div><p class="d-address"><i class="ph ph-map-pin" aria-hidden="true"></i><span>' + esc(d.address) + '</span></p></div><iframe class="d-map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=' + encodeURIComponent(d.mapQuery) + '&output=embed" title="Mapa de ' + esc(d.name) + '"></iframe></div></section>';

  html += '<section class="d-cta d-wrap"><h2>' + esc(d.ctaTitle) + '</h2><a class="d-btn" href="' + wa + '" target="_blank" rel="noopener"><i class="ph ph-whatsapp-logo" aria-hidden="true"></i> ' + esc(d.cta) + "</a></section></main>";
  html += '<footer class="d-footer d-wrap"><span>© ' + new Date().getFullYear() + " " + esc(d.name) + '</span><span>Diseño de ejemplo por <a href="https://librolapiz699-collab.github.io" target="_blank" rel="noopener">Lumen Webs</a></span></footer>';
  html += '<a aria-label="Escribir por WhatsApp" class="d-wa" href="' + wa + '" target="_blank" rel="noopener"><i class="ph ph-whatsapp-logo" aria-hidden="true"></i></a>';
  document.getElementById("app").innerHTML = html;
})();
