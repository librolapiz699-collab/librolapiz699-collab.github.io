(function () {
  "use strict";
  var cfg = window.LUMEN || {};
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  $("#year").textContent = new Date().getFullYear();

  /* ---------- barra superior: clara cuando sale del recorrido de noche ---------- */
  (function () {
    var nav = $("#nav"), hero = $(".lw-scrub");
    if (!nav || !hero) return;
    var raf = 0;
    function check() { raf = 0; nav.classList.toggle("is-light", hero.getBoundingClientRect().bottom < 104); }
    window.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(check); }, { passive: true });
    check();
  })();

  /* ---------- recorrido: el scroll mueve el video ---------- */
  (function () {
    var sec = $(".lw-scrub");
    var video = $(".lw-scrub__video");
    var poster = $(".lw-scrub__poster");
    var bar = $(".lw-scrub__progress span");
    var routes = $$(".lw-scrub__route button");
    var chapters = $$(".lw-ch");
    if (!sec || !video) return;
    var mobile = window.matchMedia("(max-width: 860px)").matches;
    var src = mobile ? video.getAttribute("data-src-mobile") : video.getAttribute("data-src");
    var ready = false;
    var target = 0;
    var raf = 0;
    function progress() {
      var r = sec.getBoundingClientRect();
      var total = sec.offsetHeight - window.innerHeight;
      return Math.min(1, Math.max(0, -r.top / Math.max(total, 1)));
    }
    function tick() {
      raf = 0;
      var p = progress();
      bar.style.transform = "scaleX(" + p + ")";
      var active = Math.min(chapters.length - 1, Math.floor(p * chapters.length));
      routes.forEach(function (b, i) { b.setAttribute("aria-current", i === active ? "step" : "false"); });
      if (ready && video.duration) {
        target = p * (video.duration - 0.05);
        if (Math.abs(video.currentTime - target) > 0.01 && !video.seeking) video.currentTime = target;
      }
    }
    function onScroll() { if (!raf) raf = requestAnimationFrame(tick); }
    video.addEventListener("seeked", function () { if (Math.abs(video.currentTime - target) > 0.04) onScroll(); });
    if (!reduce && src) {
      // Descargamos el video completo como blob: asi cada cuadro se busca al instante
      fetch(src).then(function (r) { if (!r.ok) throw new Error(); return r.blob(); })
        .then(function (b) { video.src = URL.createObjectURL(b); })
        .catch(function () { video.src = src; });
      video.addEventListener("loadeddata", function () {
        ready = true;
        video.classList.add("is-ready");
        poster.classList.add("is-hidden");
        tick();
      });
      // iOS necesita un gesto para decodificar cuadros
      var prime = function () { video.play().then(function () { video.pause(); tick(); }).catch(function () {}); window.removeEventListener("touchstart", prime); };
      window.addEventListener("touchstart", prime, { passive: true });
    }
    routes.forEach(function (b, i) {
      b.addEventListener("click", function () {
        var total = sec.offsetHeight - window.innerHeight;
        window.scrollTo({ top: sec.offsetTop + total * ((i + 0.15) / chapters.length), behavior: reduce ? "auto" : "smooth" });
      });
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    tick();
  })();

  /* ---------- simulador ---------- */
  (function () {
    var rubros = [
      { id: "dental", label: "Clínica dental", headline: "Sonrisas sanas, sin miedo.", sub: "Limpieza, ortodoncia y estética dental en un solo lugar.", cta: "Reservar cita", services: ["Limpieza", "Ortodoncia", "Blanqueamiento"], img: cfg.img.dental },
      { id: "taller", label: "Taller", headline: "Tu auto, en buenas manos.", sub: "Diagnóstico y reparación con fotos de cada avance.", cta: "Agendar revisión", services: ["Diagnóstico", "Frenos", "Mantenimiento"], img: cfg.img.taller },
      { id: "gym", label: "Gimnasio", headline: "Entrena con un plan real.", sub: "Máquinas nuevas, clases grupales y coaches que te corrigen.", cta: "Probar una clase", services: ["Musculación", "Funcional", "Clases"], img: cfg.img.gym },
      { id: "resto", label: "Restaurante", headline: "Sabor que se recomienda.", sub: "Carta, reservas y delivery desde una sola página.", cta: "Ver la carta", services: ["Carta", "Reservas", "Delivery"], icon: "ph-fork-knife" },
      { id: "academia", label: "Academia", headline: "Ingresa a la primera.", sub: "Grupos pequeños, simulacros semanales y tutoría.", cta: "Separar vacante", services: ["Ciclos", "Simulacros", "Asesorías"], icon: "ph-graduation-cap" },
      { id: "vet", label: "Veterinaria", headline: "Cuidamos a tu mascota.", sub: "Consultas, vacunas y baños con cita por WhatsApp.", cta: "Pedir cita", services: ["Consultas", "Vacunas", "Baño y corte"], icon: "ph-paw-print" }
    ];
    var colores = [["#F5A623", "Ámbar"], ["#FF8A70", "Coral"], ["#8EC5FF", "Cielo"], ["#7FD1AE", "Menta"], ["#F4A6C8", "Rosa"]];
    var state = { rubro: rubros[0], color: colores[0][0] };
    var pv = $("#pv"), name = $("#pv-name"), hero = $("#pv-hero");
    var chipsBox = $("#pv-rubros"), swBox = $("#pv-colors");

    rubros.forEach(function (r) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "lw-chip"; b.textContent = r.label;
      b.setAttribute("aria-pressed", r === state.rubro ? "true" : "false");
      b.addEventListener("click", function () { state.rubro = r; render(true); });
      chipsBox.appendChild(b);
    });
    colores.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "lw-swatch"; b.style.setProperty("--sw", c[0]);
      b.setAttribute("aria-label", c[1]);
      b.setAttribute("aria-pressed", c[0] === state.color ? "true" : "false");
      b.addEventListener("click", function () { state.color = c[0]; render(true); });
      swBox.appendChild(b);
    });
    $("#pv-device").addEventListener("click", function () {
      var on = this.getAttribute("aria-pressed") !== "true";
      this.setAttribute("aria-pressed", on ? "true" : "false");
      this.children[0].classList.toggle("is-on", !on);
      this.children[1].classList.toggle("is-on", on);
      pv.classList.toggle("is-mobile", on);
    });
    name.addEventListener("input", function () { render(false); });

    function slug(v) {
      var t = String(v || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 22);
      return t || "tunegocio";
    }
    function render(replay) {
      var r = state.rubro;
      var shown = name.value.trim() || "Tu negocio";
      pv.style.setProperty("--pv-accent", state.color);
      $("#pv-logo").textContent = shown.charAt(0).toUpperCase();
      $("#pv-brand").textContent = shown;
      $("#pv-navcta").textContent = r.cta;
      $("#pv-headline").textContent = r.headline;
      $("#pv-sub").textContent = r.sub;
      $("#pv-cta").textContent = r.cta;
      $("#pv-url").textContent = slug(name.value) + ".com";
      $("#pv-media").innerHTML = r.img ? '<img alt="" src="' + r.img + '">' : '<i class="ph ' + r.icon + ' lw-pv__icon" aria-hidden="true"></i>';
      $("#pv-services").innerHTML = r.services.map(function (s, i) { return '<span><i class="lw-pv__dot"></i>' + s + "</span>"; }).join("");
      $$(".lw-chip", chipsBox).forEach(function (b, i) { b.setAttribute("aria-pressed", rubros[i] === r ? "true" : "false"); });
      $$(".lw-swatch", swBox).forEach(function (b, i) { b.setAttribute("aria-pressed", colores[i][0] === state.color ? "true" : "false"); });
      if (replay) { hero.classList.remove("is-anim"); void hero.offsetWidth; hero.classList.add("is-anim"); }
    }
    render(false);
  })();

  /* ---------- antes / despues ---------- */
  (function () {
    var frame = $("#ba"), range = $("#ba-range");
    if (!frame) return;
    range.addEventListener("input", function () { frame.style.setProperty("--pos", range.value + "%"); });
  })();

  /* ---------- tarjeta con inclinacion 3D ---------- */
  (function () {
    var el = $("#tilt");
    if (!el || reduce) return;
    el.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--ry", (x - 0.5) * 14 + "deg");
      el.style.setProperty("--rx", (0.5 - y) * 10 + "deg");
      el.style.setProperty("--mx", x * 100 + "%");
      el.style.setProperty("--my", y * 100 + "%");
    });
    el.addEventListener("pointerleave", function () { el.style.setProperty("--ry", "0deg"); el.style.setProperty("--rx", "0deg"); });
  })();

  /* ---------- chat del proceso ---------- */
  (function () {
    var sec = $("#proceso");
    if (!sec || reduce) return;
    var msgs = $$(".lw-msg", sec), steps = $$("#steps li"), last = -1, raf = 0;
    sec.classList.add("is-armed");
    function update() {
      raf = 0;
      var r = sec.getBoundingClientRect();
      var total = sec.offsetHeight - window.innerHeight;
      var p = Math.min(1, Math.max(0, -r.top / Math.max(total, 1)));
      var count = Math.min(msgs.length, Math.floor(p * (msgs.length + 0.6)) + 1);
      if (count === last) return;
      last = count;
      msgs.forEach(function (m, i) { m.classList.toggle("is-on", i < count); });
      var step = Number(msgs[count - 1].getAttribute("data-step"));
      steps.forEach(function (li, i) {
        li.classList.toggle("is-done", i <= step);
        if (i === step) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
      });
    }
    window.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    update();
  })();

  /* ---------- hoja de lo que necesita una web ---------- */
  (function () {
    var items = [
      ["Nombre y logo", "Si no tienes, armamos uno simple."],
      ["Una frase clara", "Qué haces y para quién."],
      ["Servicios", "Lo que ofreces, con precios si puedes."],
      ["Fotos reales", "Las del celular sirven."],
      ["Ubicación", "Dirección, referencia y horario."],
      ["WhatsApp", "Donde quieres recibir clientes."],
      ["Opiniones", "Tus mejores reseñas de Google."],
      ["Dominio", "Tu .com o .pe propio."],
      ["Preguntas", "Las dudas que más te repiten."],
      ["Redes sociales", "Si las usas."]
    ];
    var box = $("#check"), done = items.map(function () { return false; });
    items.forEach(function (it, i) {
      var li = document.createElement("li");
      li.innerHTML = '<button aria-pressed="false" class="lw-tick" type="button"><span aria-hidden="true" class="lw-tick__box"><svg class="lw-tick__mark" viewBox="0 0 24 24"><path d="M3.5 12.5l5.2 5.6L21 4.5" pathLength="1"/></svg></span><span class="lw-tick__text"><b>' + it[0] + "</b><small>" + it[1] + "</small></span></button>";
      li.firstChild.addEventListener("click", function () {
        done[i] = !done[i];
        this.setAttribute("aria-pressed", done[i] ? "true" : "false");
        tally();
      });
      box.appendChild(li);
    });
    function tally() {
      var c = done.filter(Boolean).length;
      $("#meter-num").textContent = c + " de " + items.length;
      $("#meter-msg").textContent = c === 0 ? "Todavía no marcaste nada." : c < 5 ? "Buen inicio. Lo que falta lo armamos contigo." : c < 10 ? "Ya tienes casi todo. Tu web puede salir en días." : "Tienes todo. Escríbenos y empezamos.";
    }
  })();

  /* ---------- cartel de horario: se mece una vez al aparecer ---------- */
  (function () {
    var sign = $("#sign");
    if (!sign || reduce || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) { sign.classList.add("is-swing"); io.disconnect(); }
    }, { threshold: 0.6 });
    io.observe(sign);
  })();

  /* ---------- WhatsApp + formulario ---------- */
  (function () {
    var digits = String(cfg.whatsapp || "").replace(/\D/g, "");
    var msg = "Hola, vi la web de Lumen Webs y quiero una página para mi negocio.";
    if (digits.length >= 8) {
      var a = $("#wa-cta");
      a.href = "https://wa.me/" + digits + "?text=" + encodeURIComponent(msg);
      a.hidden = false;
    }
    var form = $("#form"), err = $("#form-error"), label = $("#send-label");
    if (!cfg.email && digits.length >= 8) label.textContent = "Enviar por WhatsApp";
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = Object.fromEntries(new FormData(form));
      if (d._honey) return;
      if (!d.nombre || !d.negocio || !d.whatsapp) { err.textContent = "Completa tu nombre, tu negocio y tu WhatsApp."; err.hidden = false; return; }
      if (!/^[+\d\s()-]{7,20}$/.test(d.whatsapp)) { err.textContent = "Revisa tu WhatsApp: solo números."; err.hidden = false; return; }
      err.hidden = true;
      var texto = "Hola, soy " + d.nombre + " de " + d.negocio + (d.rubro ? " (" + d.rubro + ")" : "") + ". Mi WhatsApp: " + d.whatsapp + "." + (d.mensaje ? " " + d.mensaje : "");
      if (cfg.email) {
        label.textContent = "Enviando";
        fetch("https://formsubmit.co/ajax/" + encodeURIComponent(cfg.email), {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ _subject: "Nuevo contacto en Lumen Webs: " + d.negocio, _captcha: "false", nombre: d.nombre, negocio: d.negocio, rubro: d.rubro, whatsapp: d.whatsapp, mensaje: d.mensaje })
        }).then(function (r) {
          if (!r.ok) throw new Error();
          form.hidden = true; $("#form-done").hidden = false;
        }).catch(function () {
          label.textContent = "Enviar";
          err.textContent = "No se pudo enviar. Inténtalo otra vez en un momento.";
          err.hidden = false;
        });
      } else if (digits.length >= 8) {
        window.open("https://wa.me/" + digits + "?text=" + encodeURIComponent(texto), "_blank", "noopener");
        form.hidden = true; $("#form-done").hidden = false;
        $("#form-done p:last-child").textContent = "Se abrió WhatsApp con tu mensaje listo. Solo dale enviar. Respondemos viernes por la noche, sábados y domingos.";
      } else {
        err.textContent = "El formulario estará activo muy pronto.";
        err.hidden = false;
      }
    });
  })();
})();
