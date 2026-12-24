'use strict';
(() => {
  const el = id => document.getElementById(id);
  const form = el('lookup'), key = el('key'), code = el('code');
  const message = el('message'), button = el('pickup'), review = el('review');
  const products = { case: 'Cover LaLinea', key: 'Portachiavi' };
  let pending = null, inFlight = null;

  function busy(value) {
    for (const control of [key, code, button, el('inspect'), el('clear')]) control.disabled = value;
    el('inspect').textContent = value ? 'Verifica in corso…' : 'Verifica codice';
    button.textContent = value ? 'Registrazione in corso…' :
      pending?.retry ? 'Riprova la conferma' : 'Conferma consegna';
  }

  function clear() {
    inFlight?.abort();
    inFlight = pending = null;
    key.value = code.value = message.textContent = '';
    review.hidden = button.hidden = true;
    el('entry').hidden = false;
    el('name').textContent = el('state').textContent = el('description').textContent = '';
    el('photo').removeAttribute('src');
    busy(false);
  }

  function show(state, title, detail, sku) {
    el('entry').hidden = true;
    review.hidden = false;
    review.dataset.result = state;
    el('product').hidden = !sku;
    if (sku) {
      el('name').textContent = products[sku];
      el('photo').src = sku === 'key' ? 'key.webp' : 'case.webp';
    }
    el('state').textContent = title;
    el('description').textContent = detail;
    button.hidden = state !== 'ready';
    el('clear').textContent = button.hidden ? 'Nuova verifica' : 'Annulla e cancella i dati';
    if (button.hidden) pending = null;
    el('state').focus();
  }

  function stamp(iso) {
    if (typeof iso !== 'string' || !Number.isFinite(Date.parse(iso))) return '';
    return ' ' + new Date(iso).toLocaleString('it-IT', {
      dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Rome'
    }) + ' (ora italiana).';
  }

  function report(errorCode, pickup) {
    if (errorCode === 'ALREADY_USED') {
      show('used', 'Gadget già ritirato', 'Non consegnare un secondo gadget.', pending?.sku);
      return;
    }
    if (errorCode === 'INVALID_PICKUP' || errorCode === 'FORBIDDEN') {
      clear();
      message.textContent = errorCode === 'FORBIDDEN'
        ? 'Accesso negato. Controlla la chiave di consegna.'
        : 'Codice di ritiro non valido. Controlla il codice e riprova.';
      return;
    }
    let text = 'Verifica non riuscita. Controlla la connessione e riprova.';
    if (errorCode === 'RATE_LIMITED') text = 'Troppi tentativi. Riprova tra cinque minuti.';
    if (errorCode === 'REWARD_PAUSED') text = 'Ritiri sospesi. Riprova più tardi.';
    if (pickup) {
      pending.retry = true;
      text = 'Esito non confermato. Non consegnare il gadget finché non ricevi conferma. ' +
        (errorCode === 'RATE_LIMITED' || errorCode === 'REWARD_PAUSED' ? text : 'Riprova da qui.');
    }
    message.textContent = text;
  }

  async function send(action, payload) {
    if (inFlight) return;
    const pickup = action === 'pickup';
    const controller = new AbortController();
    inFlight = controller;
    busy(true);
    message.textContent = '';
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const {key, code, requestId} = payload;
      const response = await fetch('/api/vip-club', {
        method: 'POST', headers: {'Content-Type': 'application/json'},
        cache: 'no-store', credentials: 'omit', redirect: 'error', signal: controller.signal,
        body: JSON.stringify({action, key, code, requestId})
      });
      const data = await response.json();
      if (inFlight !== controller) return;
      if (!response.ok) return report(data?.code, pickup);
      if (!data || !['case', 'key'].includes(data.sku) || typeof data.used !== 'boolean'
        || (pickup && (data.sku !== pending.sku || !data.used))) return report(null, pickup);
      if (pickup) {
        const detail = data.replayed === true
          ? 'Questa consegna era già registrata. Non consegnare un secondo gadget.'
          : 'Codice utilizzato. Consegna il gadget al cliente.';
        show('done', 'Consegna registrata', detail + stamp(data.usedAt), data.sku);
      } else if (data.used) {
        show('used', 'Gadget già ritirato', 'Non consegnare un secondo gadget.' + stamp(data.usedAt), data.sku);
      } else {
        // Keep this exact request, including its UUID, until a definitive outcome or cancellation.
        pending = {key, code, requestId: crypto.randomUUID(), sku: data.sku};
        show('ready', 'Codice valido', 'Il codice termina con ' + code.slice(-6) +
          '. Conferma solo quando hai il gadget da consegnare. Il codice sarà utilizzato una sola volta.', data.sku);
      }
    } catch {
      if (inFlight === controller) report(null, pickup);
    } finally {
      clearTimeout(timeout);
      if (inFlight === controller) {
        inFlight = null;
        busy(false);
      }
    }
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (inFlight || pending || el('entry').hidden) return;
    const secret = key.value.trim(), token = code.value.replace(/\s/g, '').toUpperCase();
    if (secret.length < 32 || secret.length > 256) {
      message.textContent = 'Inserisci una chiave di consegna da 32 a 256 caratteri.';
      return key.focus();
    }
    if (!/^RIT-[A-F0-9]{32}$/.test(token)) {
      message.textContent = 'Il codice inizia con RIT- seguito da 32 caratteri, da 0 a 9 e da A a F.';
      return code.focus();
    }
    if (!window.crypto?.randomUUID) {
      message.textContent = 'Apri questa pagina in HTTPS da un browser aggiornato.';
      return;
    }
    key.value = code.value = '';
    void send('inspect', {key: secret, code: token, requestId: crypto.randomUUID()});
  });
  button.addEventListener('click', () => {
    if (pending && !inFlight && !button.hidden) void send('pickup', pending);
  });
  el('clear').addEventListener('click', () => { clear(); key.focus(); });
  window.addEventListener('pagehide', clear);
  window.addEventListener('pageshow', event => { if (event.persisted) clear(); });
  clear();
  // Il frammento viene letto solo dal browser. La scansione non conferma il ritiro.
  if (/^#RIT-[A-F0-9]{32}$/.test(location.hash)) {
    code.value=location.hash.slice(1);
    history.replaceState(null,'',location.pathname);
    message.textContent='Codice acquisito. Inserisci la chiave di consegna per verificarlo.';
  }
})();
