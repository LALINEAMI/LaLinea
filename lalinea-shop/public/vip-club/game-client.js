(() => {
  'use strict';
  // All icons are local, drawn on the same 32px grid.
  const shapes = [
    ['Diamante', '<path d="M3 12l6-8h14l6 8-13 16z"/><path d="M3 12h26M16 28l-6-16 6-8 6 8-6 16"/>'],
    ['Fulmine', '<path d="M18 3L5 18h10l-1 11 13-16H17z" fill="currentColor"/>'],
    ['Cuore', '<path d="M16 28C12 24 3 19 3 12a7 7 0 0 1 13-4 7 7 0 0 1 13 4c0 7-9 12-13 16Z" fill="currentColor"/>'],
    ['Nota', '<path d="M11 23V8l15-4v16M11 13l15-4"/><g fill="currentColor"><ellipse cx="7.5" cy="24" rx="3.8" ry="3.4"/><ellipse cx="22.5" cy="21" rx="3.8" ry="3.4"/></g>'],
    ['Stella', '<path d="M15 4q1-2 2 0l3.6 7.1 7.6 1.1q1.9.4.4 1.9l-5.3 5.2 1.3 7.3q.4 2-1.6 1l-7-3.7-7 3.7q-2 1-1.6-1l1.3-7.3-5.3-5.2q-1.5-1.5.4-1.9l7.6-1.1Z" fill="currentColor" stroke-width="1.3"/>'],
    ['Coppa', '<path d="M8 4h16v6Q24 20 16 21 8 20 8 10ZM8 7H3q0 9 7 9M24 7h5q0 9-7 9M16 21v6m-6 1h12"/><path d="m16 8 1.1 2.2 2.5.4-1.8 1.8.4 2.5L16 13.7l-2.2 1.2.4-2.5-1.8-1.8 2.5-.4Z" stroke="none" fill="currentColor"/>'],
    ['Carta coperta', '<path d="M16 5c1.2 7.7 3.3 9.8 11 11-7.7 1.2-9.8 3.3-11 11-1.2-7.7-3.3-9.8-11-11 7.7-1.2 9.8-3.3 11-11Z" fill="currentColor" stroke="none"/><path d="M25 4v5m-2.5-2.5h5"/>']
  ];
  const svg = (i) => '<svg aria-hidden="true" viewBox="0 0 32 32" width="32" height="32" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none">' + shapes[i][1] + '</svg>';
  const make = (el, cls, container, str = '') => {
    const node = document.createElement(el);
    node.className = 'gm-' + cls;
    node.textContent = str;
    if (el === 'button') node.type = 'button';
    container.appendChild(node);
    return node;
  };
  // Only render cards, star positions and scores reported by the authenticated service.
  window.realClubGame = function realClubGame(root, type, api, finish) {
    const memory = type === 'memory';
    const wrap = make('div', memory ? 'memory' : 'stars', root);
    make('p', 'rules', wrap, memory
      ? 'Trova le 6 coppie in 3 minuti. Parti da 50 punti e ne perdi 2 per errore, fino a un minimo di 10.'
      : 'Tocca la stella quando compare. Hai 15 secondi e ottieni 2 punti per stella, fino a 50.');
    const stats = make('div', 'stats', wrap);
    const count = make('span', 'count', stats, memory ? '0 / 6 coppie' : '15 s');
    const time = memory ? make('span', 'timer', stats, '3:00') : count;
    const score = make('strong', 'score', stats, '—');
    const fill = make('div', 'fill', make('div', 'bar', wrap));
    const board = make('div', 'board', wrap);
    board.setAttribute('role','group');
    board.setAttribute('aria-label', memory ? 'Carte da abbinare' : 'Caccia alle stelle');
    const status = make('div', 'feedback', wrap);
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    Object.assign(status.style, {textAlign:'center',fontSize:'14px',lineHeight:'1.28',margin:'10px 0 0',minHeight:'0'});
    const play = make('button', 'start', wrap, 'Inizia la partita');
    Object.assign(play.style, {width:'100%',minHeight:'46px',padding:'8px 12px',margin:'10px 0 0',
      background:'#ffdc35',color:'#0b2556',fontWeight:'900',textAlign:'center',borderRadius:'24px',touchAction:'manipulation'});
    let stopped = false, busy = false, paused = true, game = null, synced = 0;
    let requestId = '', timer, slow, retry, settling = null, restoredFocus = false;
    const cells = Array.from({length: memory ? 12 : 9}, (_, i) => {
      const tile = make('button', 'tile', board);
      tile.addEventListener('click', () => {
        if (stopped || paused || busy || !game || !selectable(i)) return;
        const now = serverNow();
        if (now < game.moveAfter) return;
        if (now >= game.endsAt || (!memory && now >= game.jumpAt)) return tick();
        restoredFocus = tile.matches(':focus-visible');
        void send('move', i);
      });
      return tile;
    });
    function stop() {
      if (stopped) return;
      stopped = true;
      clearTimeout(slow);
      clearInterval(timer);
      document.removeEventListener('visibilitychange', visible);
      wrap.remove();
    }
    function serverNow() {
      return game.now + Math.max(0, performance.now() - synced);
    }
    function mismatch() {
      return memory && game && game.cards.filter((card,i) => card !== null && !game.matched[i]).length === 2;
    }
    function selectable(i) {
      return memory ? game.cards[i] === null && !game.matched[i] : game.target === i;
    }
    function gate(enabled) {
      cells.forEach((tile, i) => {
        const disabled = !enabled || !game || !selectable(i);
        if (tile.disabled !== disabled) tile.disabled = disabled;
      });
    }
    function notice(text) {
      if (status.textContent !== text) status.textContent = text;
      status.style.display = text ? 'block' : 'none';
    }
    function action(text, fn) {
      retry = fn;
      play.textContent = text;
      play.style.display = fn ? 'block' : 'none';
      play.disabled = !fn;
    }
    play.addEventListener('click', () => {
      if (!busy && !stopped && retry) {
        restoredFocus = play.matches(':focus-visible');
        retry();
      }
    });
    function draw(previous) {
      cells.forEach((tile, i) => {
        const card = game && memory ? game.cards[i] : null;
        const matched = !!(memory && game?.matched[i]);
        const lit = !memory && game?.target === i;
        const kind = memory ? (card ?? 6) : (lit ? 4 : -1);
        const cls = 'gm-tile' + (card !== null ? ' gm-up' : '') + (matched ? ' gm-matched' : '') + (lit ? ' gm-lit' : '');
        if (tile.className !== cls || tile.dataset.face !== String(kind)) {
          tile.dataset.face = String(kind);
          tile.className = cls;
          tile.innerHTML = kind < 0 ? '' : svg(kind);
          const desc = memory ? shapes[kind][0] + (matched ? ', coppia trovata' : '') : lit ? 'Stella' : 'Casella vuota';
          tile.setAttribute('aria-label', (i+1) + '. ' + desc);
        }
      });
      if (!game) return;
      score.textContent = game.score + ' pt';
      if (memory) {
        count.textContent = game.pairs + ' / 6 coppie';
        fill.style.transform = 'scaleX(' + game.pairs / 6 + ')';
        notice(mismatch() ? 'Coppia diversa. Riprova!' : game.pairs > (previous?.pairs ?? 0) ? 'Coppia trovata!' : 'Tocca due carte uguali.');
      } else {
        notice(game.score === 2 ? '1 stella raccolta' : game.score / 2 + ' stelle raccolte');
        if (previous && game.score > previous.score && previous.target >= 0 &&
            !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
          const flash = make('span', 'burst', cells[previous.target], '+' + (game.score - previous.score));
          flash.addEventListener('animationend', () => flash.remove(), {once:true});
        }
      }
    }
    function tick() {
      if (stopped || !game || paused || document.hidden) return;
      const now = serverNow(), remaining = Math.max(0, game.endsAt - now);
      const seconds = Math.ceil(remaining / 1000);
      const label = memory ? Math.floor(seconds/60) + ':' + String(seconds % 60).padStart(2,'0') : seconds + ' s';
      if (time.textContent !== label) time.textContent = label;
      if (!memory) fill.style.transform = 'scaleX(' + remaining / (game.endsAt - game.startedAt) + ')';
      if (busy) return;
      if (remaining <= 0) {
        if (memory || now >= game.expiresAt) {
          // A timeout cannot settle a memory score on the client.
          void send('state');
        } else if (settling !== game.version) {
          void send('move', -1);
        } else {
          // Do not repeat an ambiguous final write. State has confirmed it is still open.
          paused = true;
          gate(false);
          notice('Il risultato non è ancora confermato.');
          action('Verifica il risultato', () => {
            // An explicit retry first verifies that this exact version is still open.
            // A closed round is read as-is. The write below remains version-guarded.
            settling = null;
            return send('state');
          });
        }
        return;
      }
      if ((!memory && now >= game.jumpAt) || (mismatch() && now >= game.moveAfter)) {
        void send('state');
        return;
      }
      const ready = now >= game.moveAfter && !mismatch();
      gate(ready);
      if (ready && restoredFocus) {
        restoredFocus = false;
        cells.find(t => !t.disabled)?.focus({preventScroll:true});
      }
    }
    function visible() {
      if (document.hidden || stopped || busy || paused || !game) return;
      // Server time continues to elapse while the app is in the background.
      void send('state');
    }
    function begin() {
      requestId ||= crypto.randomUUID();
      void send('start');
    }
    function errorView(error) {
      paused = true;
      gate(false);
      if (['GAME_EXPIRED','GAME_NOT_FOUND'].includes(error?.code)) {
        requestId = '';
        game = null;
        settling = null;
        draw(null);
        notice('Partita scaduta. Puoi cominciarne una nuova.');
        action('Nuova partita', begin);
      } else {
        notice(error?.code && error.message ? error.message : 'Connessione interrotta. Verifica la partita.');
        action('Riprova', game ? () => send('state') : begin);
      }
    }
    function validate(next) {
      if (!next || next.type !== type || !next.id || !Number.isSafeInteger(next.version) ||
          (game && (next.id !== game.id || next.version < game.version))) return false;
      if (next.done === true) return true;
      if (next.done !== false || ![next.now, next.startedAt, next.endsAt, next.expiresAt, next.moveAfter, next.score].every(Number.isFinite)
          || next.endsAt <= next.startedAt || next.now >= next.expiresAt) return false;
      return memory
        ? Array.isArray(next.cards) && next.cards.length === 12 &&
          next.cards.every(x => x === null || (Number.isInteger(x) && x >= 0 && x < 6)) &&
          Array.isArray(next.matched) && next.matched.length === 12 &&
          Number.isInteger(next.pairs) && next.pairs >= 0 && next.pairs <= 6
        : Number.isInteger(next.target) && next.target >= -1 && next.target <= 8 && Number.isFinite(next.jumpAt);
    }
    async function send(op, index) {
      if (busy || stopped) return;
      busy = true;
      paused = false;
      action('',null);
      gate(false);
      const previous = game;
      if (op === 'start') notice('Apertura partita…');
      if (index === -1) {
        settling = game.version;
        notice('Verifica del risultato…');
      }
      slow = setTimeout(() => { if (!stopped && busy) notice('Sincronizzazione in corso…'); }, 900);
      const body = op === 'start' ? {type,requestId} : op === 'state' ? {id:game.id} : {id:game.id,version:game.version,index};
      let result;
      try {
        result = await api(op,body);
        if (stopped) return;
        if (!validate(result?.game)) throw new Error('Dati di gioco non validi.');
      } catch (error) {
        if (stopped) return;
        clearTimeout(slow);
        busy = false;
        if (op === 'move' && !['GAME_EXPIRED','GAME_NOT_FOUND','UNAUTHORIZED','RATE_LIMITED'].includes(error?.code)) {
          // CAS conflict or lost response: read the authoritative view, never replay the tap.
          if (index === -1 && error?.code === 'TOO_EARLY') settling = null;
          notice('Aggiornamento partita…');
          return send('state');
        }
        errorView(error);
        return;
      }
      clearTimeout(slow);
      busy = false;
      game = result.game;
      synced = performance.now();
      if (game.done === true) {
        stop();
        finish(result);
        return;
      }
      draw(previous);
      tick();
    }
    draw(null);
    gate(false);
    notice('');
    action('Inizia la partita', begin);
    document.addEventListener('visibilitychange', visible);
    timer = setInterval(tick, 50);
    return stop;
  };
})();
