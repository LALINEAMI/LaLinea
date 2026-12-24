/**
 * Server-only game rules. Store the private state in the database, never in
 * the response body. Callers must bind it to a logged-in member, use their
 * own clock and atomically compare the version before persisting a move.
 * Only the first successful transition to done may settle a score.
 */
const MEMORY_MS = 180_000;
const STARS_MS = 15_000;
const FINISH_GRACE_MS = 60_000;
const MISMATCH_MS = 700;
const MIN_MOVE_MS = 120;
const STAR_PERIOD_MS = 1_000;
const STAR_NETWORK_MS = 170;

function fail(code, status, message) {
  throw Object.assign(new Error(message), { code, status });
}

function checkTime(now) {
  if (!Number.isSafeInteger(now) || now < 0 || !Number.isSafeInteger(now + MEMORY_MS)) {
    fail('INVALID_TIME', 500, 'Orologio di gioco non disponibile.');
  }
}

// Rejection sampling for uniform integer draws with Web Crypto in Node or Workers.
function draw(size) {
  const byte = new Uint8Array(1);
  const ceiling = 256 - (256 % size);
  do { globalThis.crypto.getRandomValues(byte); } while (byte[0] >= ceiling);
  return byte[0] % size;
}

function shuffledDeck() {
  const cards = Array.from({ length: 12 }, (_, i) => i % 6);
  for (let i = cards.length - 1; i > 0; i--) {
    const j = draw(i + 1);
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

// Only the server knows the next target. Generate once so that two reads
// of the same version and timestamp always show the same cell.
function route(first, timeLeft) {
  const cells = [first];
  while (cells.length * STAR_PERIOD_MS < timeLeft) {
    cells.push((cells[cells.length - 1] + 1 + draw(8)) % 9);
  }
  return cells;
}

export function createGame(type, now) {
  checkTime(now);
  if (type !== 'memory' && type !== 'stars') {
    fail('INVALID_TYPE', 400, 'Gioco non disponibile.');
  }
  const memory = type === 'memory';
  const endsAt = now + (memory ? MEMORY_MS : STARS_MS);
  const common = {
    type, startedAt: now, endsAt, expiresAt: endsAt + (memory ? 0 : FINISH_GRACE_MS),
    done: false, lastAt: now, moveAfter: now + MIN_MOVE_MS
  };
  if (memory) {
    return {
      ...common, score: 50, deck: shuffledDeck(), matched: Array(12).fill(false),
      pairs: 0, open: []
    };
  }
  return { ...common, score: 0, route: route(4, STARS_MS) };
}

function checkSession(state, now) {
  checkTime(now);
  if (!state || (state.type !== 'memory' && state.type !== 'stars')) {
    fail('INVALID_GAME', 400, 'Partita non valida.');
  }
  if (now < state.lastAt) {
    fail('STALE_MOVE', 409, 'Partita aggiornata. Ricarica la griglia.');
  }
  if (!state.done && now >= state.expiresAt) {
    fail('GAME_EXPIRED', 410, 'Partita scaduta. Avviane una nuova.');
  }
}

function starSlot(state, now) {
  return Math.floor((now - state.lastAt) / STAR_PERIOD_MS);
}

function exposed(state, now) {
  return state.open.length === 2 && now >= state.moveAfter ? [] : state.open;
}

function memoryMove(state, index, now) {
  const open = exposed(state, now);
  if (state.matched[index] || open.includes(index)) {
    fail('ALREADY_OPEN', 409, 'Questa carta è già scoperta.');
  }
  const next = { ...state, lastAt: now, moveAfter: now + MIN_MOVE_MS, open: [index] };
  if (!open.length) return next;
  const first = open[0];
  if (state.deck[first] !== state.deck[index]) {
    next.open = [first, index];
    next.score = Math.max(10, state.score - 2);
    next.moveAfter = now + MISMATCH_MS;
    return next;
  }
  next.open = [];
  next.matched = [...state.matched];
  next.matched[index] = next.matched[first] = true;
  next.pairs++;
  next.done = next.pairs === 6;
  return next;
}

function starMove(state, index, now) {
  if (index === -1) {
    if (now < state.endsAt) fail('TOO_EARLY', 409, 'La partita è ancora in corso.');
    return { ...state, done: true, lastAt: now, moveAfter: now, route: [] };
  }
  if (now >= state.endsAt) {
    fail('TIME_UP', 409, 'Tempo terminato. Conferma il punteggio.');
  }
  const slot = starSlot(state, now);
  const target = state.route[slot];
  // Allow the previous cell very briefly after an automatic jump. Hits
  // always start a new route, so the same tap cannot be counted twice.
  const previous = slot > 0 && now - state.lastAt - slot * STAR_PERIOD_MS < STAR_NETWORK_MS
    ? state.route[slot - 1] : null;
  if (index !== target && index !== previous) {
    fail('MISSED_STAR', 409, 'La stella si è spostata.');
  }
  const score = state.score + 2;
  const done = score === 50;
  const options = [0,1,2,3,4,5,6,7,8].filter(cell => cell !== index && cell !== target);
  const nextTarget = options[draw(options.length)];
  return {
    ...state, lastAt: now, moveAfter: now + MIN_MOVE_MS, score, done,
    route: done ? [] : route(nextTarget, state.endsAt - now)
  };
}

export function applyMove(state, index, now) {
  checkSession(state, now);
  if (state.done) fail('GAME_OVER', 409, 'Partita già conclusa.');
  const memory = state.type === 'memory';
  if (!Number.isInteger(index) || index < (memory ? 0 : -1) || index >= (memory ? 12 : 9)) {
    fail('INVALID_MOVE', 400, 'Casella non valida.');
  }
  if (index !== -1 && now < state.moveAfter) {
    fail('TOO_EARLY', 409, 'Attendi la mossa successiva.');
  }
  return memory ? memoryMove(state, index, now) : starMove(state, index, now);
}

export function visibleGame(state, now) {
  checkSession(state, now);
  const { type, done, score, startedAt, endsAt, expiresAt, moveAfter } = state;
  const view = { type, done, score, startedAt, endsAt, expiresAt, now, moveAfter };
  if (type === 'memory') {
    const open = exposed(state, now);
    return {
      ...view, pairs: state.pairs, matched: [...state.matched],
      cards: state.deck.map((value, i) => state.matched[i] || open.includes(i) ? value : null)
    };
  }
  const slot = starSlot(state, now);
  const inactive = done || now >= endsAt;
  return {
    ...view, target: inactive ? -1 : state.route[slot],
    jumpAt: inactive ? endsAt : Math.min(endsAt, state.lastAt + (slot + 1) * STAR_PERIOD_MS)
  };
}
