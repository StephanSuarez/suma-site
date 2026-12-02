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

  paintWa();
  loadBot();
})();
