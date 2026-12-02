(function () {
  var BOT_API = 'https://api.sumamovil.site/api/ms/driversapp-service/user/public/whatsapp';
  var FALLBACK = '573150642727';
  var DEFAULT_TEXT = 'Hola, quiero solicitar un viaje';
  var bot = FALLBACK;

  function waUrl(phone, text) {
    return 'https://wa.me/' + phone + '?text=' + encodeURIComponent(text);
  }

  function paintWa() {
    document.querySelectorAll('[data-wa]').forEach(function (link) {
      link.href = waUrl(bot, link.getAttribute('data-wa-text') || DEFAULT_TEXT);
      link.target = '_blank';
      link.rel = 'noopener';
    });
  }

  function loadBot() {
    if (!window.fetch || !window.AbortController) return;
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 4000);
    fetch(BOT_API, { signal: controller.signal })
      .then(function (response) { return response.ok ? response.json() : null; })
      .then(function (body) {
        var digits = body && String(body.phone || '').replace(/\D/g, '');
        if (digits) {
          bot = digits;
          paintWa();
        }
      })
      .catch(function () {})
      .then(function () { clearTimeout(timer); });
  }

  window.suma = {
    waUrl: waUrl,
    bot: function () { return bot; },
    open: function (url) { window.open(url, '_blank', 'noopener'); }
  };

  function hero() {
    var text = document.querySelector('[data-t]');
    if (!text) return;
    var asks = ['Hola, necesito un carro', 'Voy para el centro', 'Confirmo el viaje', '¿Por dónde viene?'];
    var answers = ['Listo. ¿Carro o moto?', 'Esta es tu tarifa, antes de confirmar.', 'Tu conductor va en camino.', 'Síguelo en tiempo real.'];
    var st = { i: 0, prev: -1, show: false };
    var parts = document.querySelectorAll('[data-k]');

    function render() {
      var i = st.i, prev = st.prev, show = st.show;
      function cls(n) { return show && i === n ? 'sc on' : !show && prev === n ? 'sc off' : 'sc'; }
      function dot(n) { return i === n ? 'dot on' : 'dot'; }
      var v = {
        c0: cls(0), c1: cls(1), c2: cls(2), c3: cls(3),
        orb: show ? 'orb off' : 'orb on',
        tcls: show ? 'tx ans' : 'tx ask',
        d0: dot(0), d1: dot(1), d2: dot(2), d3: dot(3)
      };
      parts.forEach(function (el) { el.className = v[el.getAttribute('data-k')]; });
      text.textContent = show ? answers[i] : '“' + asks[i] + '”';
    }

    function run() {
      setTimeout(function () {
        st.show = true;
        render();
        setTimeout(function () {
          st = { prev: st.i, i: (st.i + 1) % 4, show: false };
          render();
          run();
        }, 4200);
      }, 1700);
    }

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      st.show = true;
      render();
      return;
    }
    render();
    run();
  }

  function expresoText(d) {
    var date = d.fecha.split('-');
    var lines = [
      'Hola, quiero cotizar un expreso.',
      'Origen: ' + d.origen,
      'Destino: ' + d.destino,
      'Fecha: ' + (date.length === 3 ? date[2] + '/' + date[1] + '/' + date[0] : d.fecha)
    ];
    if (d.hora) lines.push('Hora: ' + d.hora);
    lines.push('Pasajeros: ' + d.pasajeros);
    return lines.join('\n');
  }

  function fail(field, message) {
    var error = document.getElementById(field.getAttribute('aria-describedby'));
    error.textContent = message;
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    return !message;
  }

  function expreso() {
    var form = document.getElementById('expreso');
    if (!form) return;
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var f = form.elements;
      var okFecha = fail(f.fecha, f.fecha.value ? '' : 'Elige la fecha del viaje.');
      var okDestino = fail(f.destino, f.destino.value.trim() ? '' : 'Escribe a dónde vas.');
      if (!okDestino) return f.destino.focus();
      if (!okFecha) return f.fecha.focus();
      window.suma.open(waUrl(bot, expresoText({
        origen: f.origen.value.trim(),
        destino: f.destino.value.trim(),
        fecha: f.fecha.value,
        hora: f.hora.value,
        pasajeros: f.pasajeros.value
      })));
    });
  }

  paintWa();
  loadBot();
  hero();
  expreso();
})();
