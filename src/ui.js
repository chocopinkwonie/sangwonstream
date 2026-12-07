// ===== UI layer: language (EN / KO), concept (Cinema / Paper), music-box tune, dust & confetti FX =====
import { KO_ADMIN } from './admin-ko.js';
const store = {
  get(k, d) { try { return localStorage.getItem(k) ?? d } catch { return d } },
  set(k, v) { try { localStorage.setItem(k, v) } catch {} }
};

/* ---------- i18n (public site) ---------- */
const DICT = {
  en: {
    site: 'stream for Sangwonn',
    tape: 'Admit one · N° 001', sub: 'Streaming Archive',
    nav_home: 'Overview', nav_sc: 'SoundCloud', nav_yt: 'YouTube',
    contact: 'Contact',
    congrats: 'Congrats!', replay: 'Celebrate again',
    ms_hit: (ti, lb) => ti ? `${ti} hit the ${lb} milestone!` : `Hit the ${lb} milestone!`,
    hot_title: 'Hottest today', hot_empty: 'No recent growth data yet.',
    hot_note: d => `Gain since the previous valid snapshot · ${d}`,
    foot: 'Updated daily at 00:05 (UTC+7)',
    loading: 'Loading…', dlg_no: 'Cancel', dlg_yes: 'Confirm',
    views: 'views', plays: 'plays',
    no_data: 'No data yet',
    chart_empty: 'Not enough data to draw a chart yet.',
    days_change: n => `${n}-day change`,
    overview: 'Overview', stale: 'Data hasn’t been updated in over 30 hours.',
    latest_yt: 'Latest day · YouTube', latest_sc: 'Latest day · SoundCloud',
    daily_table: 'Daily growth table',
    th_platform: 'Platform', th_date: 'Latest date', th_gain: 'Gain', th_hist: 'History',
    days_with_data: n => `${n} days of data`,
    daily_chart: 'Daily growth chart',
    yt_gain: 'YouTube · views gained', sc_gain: 'SoundCloud · plays gained',
    latest_ms: 'Latest milestones', no_ms: 'No milestones reached yet.',
    songs: n => `${n} songs`, no_songs: 'No songs yet.',
    videos: n => `${n} videos`, no_cat_video: 'No videos in this group yet.', no_cat: 'No content groups yet.',
    not_found: 'Not found (it may have been archived).', go_home: 'Back to home',
    open_on: p => `Open on ${p} ↗`,
    current: u => `Current (${u})`,
    gain_prev: 'Gain since previous valid snapshot', last_valid: 'Latest valid snapshot',
    suspicious: 'The counter dropped unexpectedly at the last record — waiting for an admin to check.',
    next_ms: 'Next milestone', to_go: n => `${n} to go`, no_next_ms: 'No next milestone set.',
    history: 'Cumulative history', export_csv: 'Export history CSV',
    page_nf: 'Page not found.',
    load_err: 'Couldn’t load the data right now. Please try again in a moment.',
    theme_cinema: 'Switch to Cinema (wine) theme', theme_paper: 'Switch to Paper (cream) theme',
    btn_lang: 'Switch language', btn_music_on: 'Music on', btn_music_off: 'Music off',
    tip_music: 'tap for music'
  },
  ko: {
    site: 'stream for Sangwonn',
    tape: '입장권 · N° 001', sub: '스트리밍 아카이브',
    nav_home: '개요', nav_sc: 'SoundCloud', nav_yt: 'YouTube',
    contact: '문의',
    congrats: '축하해요!', replay: '다시 축하하기',
    ms_hit: (ti, lb) => ti ? `${ti} · ${lb} 마일스톤 달성!` : `${lb} 마일스톤 달성!`,
    hot_title: '오늘의 급상승', hot_empty: '최근 증가 데이터가 아직 없어요.',
    hot_note: d => `직전 유효 스냅샷 대비 증가 · ${d}`,
    foot: '매일 00:05(UTC+7)에 업데이트돼요',
    loading: '불러오는 중…', dlg_no: '취소', dlg_yes: '확인',
    views: '조회수', plays: '재생수',
    no_data: '데이터 없음',
    chart_empty: '그래프를 그리기엔 데이터가 아직 부족해요.',
    days_change: n => `${n}일 변화`,
    overview: '개요', stale: '30시간 넘게 데이터가 업데이트되지 않았어요.',
    latest_yt: '최근 하루 · YouTube', latest_sc: '최근 하루 · SoundCloud',
    daily_table: '일별 증가 표',
    th_platform: '플랫폼', th_date: '최근 날짜', th_gain: '증가량', th_hist: '기록',
    days_with_data: n => `데이터 ${n}일`,
    daily_chart: '일별 증가 그래프',
    yt_gain: 'YouTube · 조회수 증가', sc_gain: 'SoundCloud · 재생수 증가',
    latest_ms: '최근 마일스톤', no_ms: '아직 달성한 마일스톤이 없어요.',
    songs: n => `${n}곡`, no_songs: '아직 곡이 없어요.',
    videos: n => `영상 ${n}개`, no_cat_video: '이 그룹에는 아직 영상이 없어요.', no_cat: '아직 콘텐츠 그룹이 없어요.',
    not_found: '찾을 수 없어요 (보관 처리되었을 수 있어요).', go_home: '홈으로',
    open_on: p => `${p}에서 열기 ↗`,
    current: u => `현재 (${u})`,
    gain_prev: '직전 유효 스냅샷 대비 증가', last_valid: '최근 유효 스냅샷',
    suspicious: '마지막 기록에서 카운터가 비정상적으로 줄었어요. 관리자 확인을 기다리는 중이에요.',
    next_ms: '다음 마일스톤', to_go: n => `${n} 남음`, no_next_ms: '다음 마일스톤이 아직 없어요.',
    history: '누적 기록', export_csv: '기록 CSV 내보내기',
    page_nf: '페이지를 찾을 수 없어요.',
    load_err: '지금은 데이터를 불러올 수 없어요. 잠시 후 다시 시도해 주세요.',
    theme_cinema: '시네마(와인) 테마로 전환', theme_paper: '페이퍼(크림) 테마로 전환',
    btn_lang: '언어 전환', btn_music_on: '음악 켜기', btn_music_off: '음악 끄기',
    tip_music: '눌러서 음악 재생'
  }
};

const QP = new URLSearchParams(location.search);
const pickLang = x => (x === 'ko' || x === 'en') ? x : null;
let lang = pickLang(store.get('sw-lang', '')) || ((navigator.language || 'en').toLowerCase().startsWith('ko') ? 'ko' : 'en');
if (pickLang(QP.get('lang'))) lang = QP.get('lang');          // ?lang=ko  (not saved)
export const isEmbed = QP.get('embed') === '1';
if (isEmbed) document.documentElement.classList.add('embed');
export const getLang = () => lang;
export const numLocale = () => (lang === 'ko' ? 'ko-KR' : 'en-US');
export function t(k, ...a) {
  const v = DICT[lang][k] ?? DICT.en[k] ?? k;
  return typeof v === 'function' ? v(...a) : v;
}
/* Admin text: the English sentence is the key; Korean comes from admin-ko.js. {0} {1} are placeholders. */
export function A(en, ...args) {
  let s = lang === 'ko' ? (KO_ADMIN[en] ?? en) : en;
  return args.length ? s.replace(/\{(\d+)\}/g, (_, i) => String(args[+i] ?? '')) : s;
}
export const trText = x => x;

/* ---------- Theme ---------- */
const THEMES = ['cinema', 'paper'];
const normTheme = x => (x === 'xmas' || x === 'normal') ? 'cinema' : (THEMES.includes(x) ? x : null); // old saved values
let theme = normTheme(store.get('sw-theme', '')) || 'cinema';
if (normTheme(QP.get('theme'))) theme = normTheme(QP.get('theme'));
export const getTheme = () => theme;

let customTitle = null;
export function setSiteTitle(txt) { customTitle = txt; applyStatic(); }

/* ---------- Inline icons (no emoji → identical on every phone) ---------- */
const svg = (d, extra = '') => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
export const ICON = {
  theme: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/>'),
  play: svg('<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>'),
  pause: svg('<path d="M8 5.5v13M16 5.5v13" stroke-width="2.4"/>'),
  home: svg('<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.8V20h12V9.8"/>'),
  cloud: svg('<path d="M7 18a4 4 0 0 1-.6-7.96A5.5 5.5 0 0 1 17 8.6 4.7 4.7 0 0 1 17 18z"/>'),
  video: svg('<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>')
};

/* ---------- Apply static texts ---------- */
const listeners = new Set();
export const onUiChange = fn => listeners.add(fn);

function applyStatic() {
  document.documentElement.lang = lang;
  document.documentElement.dataset.theme = theme;
  const title = customTitle || t('site');
  const h = document.getElementById('ttl'); if (h) h.textContent = title;
  document.title = title;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n) });
  const dn = document.getElementById('dno'), dy = document.getElementById('dyes');
  if (dn) dn.textContent = t('dlg_no'); if (dy) dy.textContent = t('dlg_yes');
  const foot = document.getElementById('footTxt'); if (foot) foot.textContent = t('foot');
  const bt = document.getElementById('btnTheme'), bl = document.getElementById('btnLang'), bm = document.getElementById('btnMusic');
  if (bt) { bt.innerHTML = ICON.theme; const l = theme === 'cinema' ? t('theme_paper') : t('theme_cinema'); bt.title = l; bt.setAttribute('aria-label', l); }
  if (bl) { bl.textContent = lang === 'ko' ? 'EN' : '한'; bl.title = t('btn_lang'); bl.setAttribute('aria-label', t('btn_lang')); }
  if (bm) {
    bm.classList.toggle('on', music.on);
    const l = music.on ? t('btn_music_off') : t('btn_music_on');
    bm.title = l; bm.setAttribute('aria-label', l); bm.setAttribute('aria-pressed', String(music.on));
    bm.innerHTML = music.on ? ICON.pause : ICON.play;
  }
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = theme === 'paper' ? '#e9dcc0' : '#1c060b';
}

/* ---------- Music: a little music box synthesised with WebAudio (no mp3, no copyright) ---------- */
const N = n => 440 * Math.pow(2, (n - 69) / 12); // MIDI → Hz
// Cinema: slow minor waltz (original, 3 beats per bar)
const TUNE_CINEMA = {
  bpm: 92, bassEvery: 3,
  mel: [
    [76,1],[72,.5],[74,.5],[76,1],   [77,1],[76,.5],[74,.5],[72,1],
    [71,1],[74,1],[77,1],            [76,2],[0,1],
    [81,1],[79,.5],[77,.5],[76,1],   [74,1],[72,.5],[71,.5],[69,1],
    [68,1],[71,1],[74,1],            [69,2],[0,1]
  ],
  bass: [57,53,55,57,50,55,52,57]
};
// Paper: light, bouncy pentatonic (original)
const TUNE_PAPER = {
  bpm: 112, bassEvery: 2,
  mel: [
    [76,.5],[79,.5],[84,1],[83,.5],[79,.5],[81,1],
    [76,.5],[79,.5],[81,.5],[79,.5],[76,1],[0,1],
    [74,.5],[77,.5],[81,1],[79,.5],[77,.5],[76,1],
    [72,.5],[76,.5],[79,.5],[76,.5],[72,2]
  ],
  bass: [48,48,53,53,43,43,48,48]
};

const music = {
  on: store.get('sw-music', '0') === '1',
  ctx: null, master: null, timer: null, nextT: 0, idx: 0, bassIdx: 0, bassAcc: 0,
  tune() { return theme === 'paper' ? TUNE_PAPER : TUNE_CINEMA; },
  ensure() {
    if (this.ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4800;
    this.master.connect(lp); lp.connect(this.ctx.destination);
    return true;
  },
  note(freq, t0, dur, vol = .18, type = 'sine') {
    const c = this.ctx, o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = freq;
    o2.type = 'sine'; o2.frequency.value = freq * 2.01; // a touch of metal, like a music box comb
    const g2 = c.createGain(); g2.gain.value = .35;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + .012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(.4, dur * 1.7));
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(this.master);
    o.start(t0); o2.start(t0); o.stop(t0 + dur * 1.8 + .15); o2.stop(t0 + dur * 1.8 + .15);
  },
  sched() {
    const c = this.ctx, T = this.tune(), beat = 60 / T.bpm;
    while (this.nextT < c.currentTime + .6) {
      const [m, b] = T.mel[this.idx];
      if (this.bassAcc < 1e-6) { // bass note at the start of every bar
        this.note(N(T.bass[this.bassIdx % T.bass.length]), this.nextT, 1.4 * beat, .09, 'sine');
        this.bassIdx++;
      }
      if (m) this.note(N(m), this.nextT, b * beat, .17, 'triangle');
      this.bassAcc += b;
      if (this.bassAcc >= T.bassEvery - 1e-6) this.bassAcc = 0;
      this.nextT += b * beat;
      this.idx = (this.idx + 1) % T.mel.length;
      if (this.idx === 0) { this.bassIdx = 0; this.bassAcc = 0; }
    }
  },
  async start() {
    if (!this.ensure()) return;
    try { await this.ctx.resume() } catch {}
    this.on = true; store.set('sw-music', '1');
    this.idx = 0; this.bassIdx = 0; this.bassAcc = 0;
    this.nextT = this.ctx.currentTime + .08;
    const g = this.master.gain; g.cancelScheduledValues(this.ctx.currentTime);
    g.setTargetAtTime(.8, this.ctx.currentTime, .25);
    clearInterval(this.timer);
    this.timer = setInterval(() => this.sched(), 120);
    this.sched(); applyStatic();
  },
  stop() {
    this.on = false; store.set('sw-music', '0');
    if (this.ctx) this.master.gain.setTargetAtTime(0, this.ctx.currentTime, .15);
    clearInterval(this.timer); this.timer = null; applyStatic();
  },
  toggle() { this.on ? this.stop() : this.start() },
  restartTune() { if (this.on) { this.idx = 0; this.bassIdx = 0; this.bassAcc = 0; if (this.ctx) this.nextT = this.ctx.currentTime + .1; } }
};
document.addEventListener('visibilitychange', () => {
  if (!music.ctx) return;
  if (document.hidden) music.ctx.suspend(); else if (music.on) music.ctx.resume();
});

/* ---------- FX canvas: drifting dust in a projector beam + confetti ---------- */
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let cv, cx, W = 0, H = 0, parts = [], bursts = [], conf = [], raf = 0, last = 0;
const palette = () => theme === 'paper'
  ? { dust: '#6b1020', glow: 'rgba(107,16,32,.35)', burst: ['#6b1020', '#b88a3e', '#8a1c30', '#2b0d12'], conf: ['#6b1020', '#8a1c30', '#b88a3e', '#2b0d12', '#d9a79a'] }
  : { dust: '#f3e9d2', glow: 'rgba(217,167,154,.55)', burst: ['#f3e9d2', '#d9a79a', '#b88a3e', '#c2364d'], conf: ['#f3e9d2', '#d9a79a', '#b88a3e', '#c2364d', '#8a1c30', '#e7d8b8'] };

function resize() {
  if (!cv) return;
  const d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  cv.width = W * d; cv.height = H * d; cv.style.width = W + 'px'; cv.style.height = H + 'px';
  cx.setTransform(d, 0, 0, d, 0, 0);
  seed();
}
const rnd = (a, b) => a + Math.random() * (b - a);
function seed() {
  const n = Math.round(Math.min(60, Math.max(18, W / 18)));   // fewer on phones: smoother + lighter on battery
  parts = Array.from({ length: n }, () => mk(true));
}
function mk(init) {
  return {
    x: rnd(0, W), y: init ? rnd(-H, H) : rnd(-40, -10),
    r: rnd(.7, 2.2), vy: rnd(5, 16), vx: rnd(-6, 6),
    ph: rnd(0, 6.28), sw: rnd(.5, 1.4), rot: rnd(0, 6.28), vr: rnd(-1.2, 1.2),
    a: rnd(.14, .42)
  };
}
function frame(ts) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(.05, (ts - last) / 1000 || .016); last = ts;
  cx.clearRect(0, 0, W, H);
  const P = palette();
  for (const p of parts) {
    p.ph += dt * p.sw;
    p.y += p.vy * dt; p.x += (p.vx + Math.sin(p.ph) * 14) * dt;
    if (p.y > H + 20) Object.assign(p, mk(false));
    if (p.x < -20) p.x = W + 10; else if (p.x > W + 20) p.x = -10;
    cx.globalAlpha = p.a * (.6 + .4 * Math.sin(p.ph * 2));
    cx.fillStyle = P.dust; cx.shadowColor = P.glow; cx.shadowBlur = 5;
    cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill();
    cx.shadowBlur = 0;
  }
  for (let i = bursts.length - 1; i >= 0; i--) {   // tap sparkle
    const b = bursts[i]; b.t += dt;
    if (b.t > .8) { bursts.splice(i, 1); continue; }
    cx.globalAlpha = 1 - b.t / .8; cx.fillStyle = b.c;
    cx.beginPath(); cx.arc(b.x + b.vx * b.t, b.y + b.vy * b.t + 120 * b.t * b.t, b.r, 0, 6.283); cx.fill();
  }
  for (let i = conf.length - 1; i >= 0; i--) {     // milestone confetti
    const c = conf[i]; c.t += dt;
    if (c.t < 0) continue;
    c.vy += c.g * dt; c.vx *= (1 - c.drag * dt); c.vy *= (1 - c.drag * .4 * dt);
    c.x += (c.vx + Math.sin(c.t * 3 + c.ph) * c.sway) * dt; c.y += c.vy * dt; c.rot += c.vr * dt;
    if (c.y > H + 40 || c.t > c.life) { conf.splice(i, 1); continue; }
    cx.globalAlpha = Math.min(1, (c.life - c.t) / .7);
    cx.fillStyle = c.col; cx.save(); cx.translate(c.x, c.y); cx.rotate(c.rot);
    if (c.shape === 0) { cx.scale(1, Math.abs(Math.cos(c.t * 6 + c.ph)) * .8 + .2); cx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); }
    else { cx.beginPath(); cx.arc(0, 0, c.w * .5, 0, 6.283); cx.fill(); }
    cx.restore();
  }
  cx.globalAlpha = 1;
}
export function celebrate() {
  if (!cv || reduce.matches) return;
  const cols = palette().conf, shapes = [0, 0, 1];
  const add = o => { if (conf.length < 320) conf.push({ ph: rnd(0, 6.28), rot: rnd(0, 6.28), vr: rnd(-8, 8), col: cols[(Math.random() * cols.length) | 0], shape: shapes[(Math.random() * shapes.length) | 0], w: rnd(5, 9), h: rnd(4, 8), t: 0, ...o }); };
  for (const dir of [1, -1]) for (let i = 0; i < 38; i++) { // two "cannons" at the bottom corners
    const ang = -Math.PI / 2 + dir * rnd(.12, .85), sp = rnd(380, 820);
    add({ x: dir === 1 ? 10 : W - 10, y: H - 70, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, g: 520, drag: 1.1, sway: 20, life: rnd(3.2, 4.8) });
  }
  for (let i = 0; i < 60; i++) add({ x: rnd(0, W), y: -20, vx: rnd(-30, 30), vy: rnd(40, 160), g: 90, drag: .3, sway: 50, life: rnd(4, 6), t: -rnd(0, 1.4) });
}
export function burstAt(x, y) { burst(x, y); }
function burst(x, y) {
  if (reduce.matches) return;
  const cols = palette().burst;
  for (let i = 0; i < 10; i++) {
    const a = rnd(0, 6.283), v = rnd(40, 120);
    bursts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, t: 0, r: rnd(2, 4.5), c: cols[i % cols.length] });
  }
}
function initFx() {
  cv = document.getElementById('fx');
  if (!cv) return;
  cx = cv.getContext('2d');
  resize(); addEventListener('resize', resize);
  const run = () => { cancelAnimationFrame(raf); if (!reduce.matches) { last = performance.now(); raf = requestAnimationFrame(frame); } else cx.clearRect(0, 0, W, H); };
  run(); reduce.addEventListener?.('change', run);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else run(); });
  addEventListener('pointerdown', e => { if (!e.target.closest('input,select,textarea,dialog')) burst(e.clientX, e.clientY); });
}

/* ---------- Music hint bubble ---------- */
function showMusicHint() {
  if (music.on) return;
  const h = document.getElementById('musicHint');
  if (!h) return;
  h.textContent = t('tip_music'); h.classList.add('show');
  setTimeout(() => h.classList.remove('show'), 6000);
}

/* ---------- Public init ---------- */
export function initUi() {
  applyStatic(); initFx();
  const setTheme = x => {
    if (!THEMES.includes(x) || x === theme) return;
    theme = x; if (!isEmbed) store.set('sw-theme', theme);
    document.documentElement.classList.add('swap'); setTimeout(() => document.documentElement.classList.remove('swap'), 700);
    applyStatic(); seed(); music.restartTune();
    listeners.forEach(f => f());
  };
  const setLang = x => {
    if (!pickLang(x) || x === lang) return;
    lang = x; if (!isEmbed) store.set('sw-lang', lang);
    applyStatic(); listeners.forEach(f => f());
  };
  document.getElementById('btnTheme')?.addEventListener('click', () => setTheme(theme === 'cinema' ? 'paper' : 'cinema'));
  document.getElementById('btnLang')?.addEventListener('click', () => setLang(lang === 'en' ? 'ko' : 'en'));
  // When embedded in a bigger site (iframe) the host can drive the page and receive its height.
  // Only messages that come from the parent window are accepted.
  addEventListener('message', e => {
    if (e.source !== window.parent || window.parent === window) return;
    const d = e.data; if (!d || d.type !== 'sangwon:set') return;
    if (d.theme) setTheme(normTheme(d.theme));
    if (d.lang) setLang(d.lang);
    if ('music' in d) d.music ? music.start() : music.stop();
  });
  if (isEmbed && window.parent !== window) {
    const post = () => parent.postMessage({ type: 'sangwon:height', height: document.documentElement.scrollHeight }, '*');
    new ResizeObserver(post).observe(document.body); post();
  }
  document.getElementById('btnMusic')?.addEventListener('click', () => { music.toggle(); document.getElementById('musicHint')?.classList.remove('show'); });
  // Browsers block autoplay: if music was on last time, resume at the first tap.
  if (music.on) {
    music.on = false; applyStatic();
    const resume = () => { music.start(); removeEventListener('pointerdown', resume); removeEventListener('keydown', resume); };
    addEventListener('pointerdown', resume); addEventListener('keydown', resume);
  } else setTimeout(showMusicHint, 1800);
}
