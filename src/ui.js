// ===== UI layer: language (EN / KO), concept (Dark Editorial / Warm Ivory), SoundCloud random track & subtle film dust =====
import { KO_ADMIN } from './admin-ko.js';
const store = {
  get(k, d) { try { return localStorage.getItem(k) ?? d } catch { return d } },
  set(k, v) { try { localStorage.setItem(k, v) } catch {} }
};

/* ---------- i18n (public site) ---------- */
const DICT = {
  en: {
    site: 'Stream for Sangwon',
    tape: 'ARCHIVE N° 001',
    sub: 'Cinematic Literature & Sound Anthology',
    epigraph: '“Every frame holds a quiet resonance—preserved in ink, celluloid, and midnight frequencies.”',
    nav_home: 'Anthology', nav_sc: 'SoundCloud', nav_yt: 'YouTube',
    contact: 'Correspondence',
    congrats: 'Milestone Reached', replay: 'Replay',
    ms_hit: (ti, lb) => ti ? `${ti} surpassed the ${lb} mark.` : `Surpassed the ${lb} mark.`,
    hot_title: 'Selected Frequencies', hot_empty: 'No recent growth entries recorded.',
    hot_note: d => `Net gain since previous valid archive entry · ${d}`,
    foot: 'Compiled daily at 00:05 (UTC+7)',
    loading: 'Loading archive…', dlg_no: 'Cancel', dlg_yes: 'Confirm',
    views: 'views', plays: 'plays',
    no_data: 'Unrecorded',
    chart_empty: 'Insufficient entries to render curve.',
    days_change: n => `${n}-day interval`,
    overview: 'Anthology', stale: 'Archive has not been synchronized in over 30 hours.',
    latest_yt: 'Latest Day · YouTube', latest_sc: 'Latest Day · SoundCloud',
    daily_table: 'Daily Ledger',
    th_platform: 'Medium', th_date: 'Date', th_gain: 'Net Gain', th_hist: 'Records',
    days_with_data: n => `${n} entries`,
    daily_chart: 'Growth Curves',
    yt_gain: 'YouTube · Views Gained', sc_gain: 'SoundCloud · Plays Gained',
    latest_ms: 'Recorded Chapters', no_ms: 'No milestones archived yet.',
    songs: n => `${n} tracks`, no_songs: 'No tracks archived yet.',
    videos: n => `${n} reels`, no_cat_video: 'No reels in this section yet.', no_cat: 'No sections curated yet.',
    not_found: 'Entry not found in archive.', go_home: 'Return to anthology',
    open_on: p => `Open on ${p} ↗`,
    current: u => `Cumulative (${u})`,
    gain_prev: 'Gain since previous valid entry', last_valid: 'Latest valid entry',
    suspicious: 'An unexpected counter drop was detected — awaiting archival review.',
    next_ms: 'Next Chapter', to_go: n => `${n} remaining`, no_next_ms: 'No subsequent milestone set.',
    history: 'Cumulative Curve', export_csv: 'Export Ledger (.CSV)',
    page_nf: 'Page not found.',
    load_err: 'Unable to retrieve archival records at this moment.',
    theme_cinema: 'Switch to Dark Editorial', theme_paper: 'Switch to Warm Ivory Paper',
    btn_lang: 'Switch language', btn_music_on: 'Play SoundCloud track', btn_music_off: 'Pause SoundCloud track',
    tip_music: 'random track'
  },
  ko: {
    site: 'stream for Sangwonn',
    tape: 'ARCHIVE N° 001',
    sub: '시네마틱 아카이브 · 사운드와 필름',
    epigraph: '“모든 프레임과 선율은 시간 속에 고요히 남아 한 권의 기록이 됩니다.”',
    nav_home: '앤솔로지', nav_sc: 'SoundCloud', nav_yt: 'YouTube',
    contact: '문의',
    congrats: '마일스톤 달성', replay: '다시 보기',
    ms_hit: (ti, lb) => ti ? `${ti} · ${lb} 기록을 달성했습니다.` : `${lb} 기록을 달성했습니다.`,
    hot_title: '오늘의 주요 기록', hot_empty: '최근 증가 데이터가 아직 없습니다.',
    hot_note: d => `직전 유효 기록 대비 증가량 · ${d}`,
    foot: '매일 00:05(UTC+7) 자동 기록',
    loading: '아카이브 불러오는 중…', dlg_no: '취소', dlg_yes: '확인',
    views: '조회수', plays: '재생수',
    no_data: '기록 없음',
    chart_empty: '그래프를 그리기 위한 데이터가 부족합니다.',
    days_change: n => `${n}일 간격`,
    overview: '앤솔로지', stale: '30시간 이상 데이터가 동기화되지 않았습니다.',
    latest_yt: '최근 일간 · YouTube', latest_sc: '최근 일간 · SoundCloud',
    daily_table: '일간 기록부',
    th_platform: '플랫폼', th_date: '최근 날짜', th_gain: '증가량', th_hist: '누적 일수',
    days_with_data: n => `${n}일 기록`,
    daily_chart: '추이 곡선',
    yt_gain: 'YouTube · 조회수 증가', sc_gain: 'SoundCloud · 재생수 증가',
    latest_ms: '최근 달성 챕터', no_ms: '아직 기록된 마일스톤이 없습니다.',
    songs: n => `${n}곡`, no_songs: '아직 곡이 없습니다.',
    videos: n => `영상 ${n}편`, no_cat_video: '이 섹션에는 아직 영상이 없습니다.', no_cat: '아직 큐레이션된 그룹이 없습니다.',
    not_found: '아카이브에서 찾을 수 없습니다.', go_home: '앤솔로지로 돌아가기',
    open_on: p => `${p}에서 열기 ↗`,
    current: u => `현재 누적 (${u})`,
    gain_prev: '직전 유효 기록 대비 증가', last_valid: '최근 유효 기록',
    suspicious: '마지막 기록에서 수치가 비정상적으로 감소하여 확인 중입니다.',
    next_ms: '다음 챕터', to_go: n => `${n} 남음`, no_next_ms: '다음 마일스톤이 설정되지 않았습니다.',
    history: '누적 기록 곡선', export_csv: '기록부 내보내기 (.CSV)',
    page_nf: '페이지를 찾을 수 없습니다.',
    load_err: '현재 아카이브 데이터를 불러올 수 없습니다.',
    theme_cinema: '다크 에디토리얼 테마로 전환', theme_paper: '웜 아이보리 페이퍼 테마로 전환',
    btn_lang: '언어 전환', btn_music_on: 'SoundCloud 재생', btn_music_off: 'SoundCloud 일시정지',
    tip_music: '랜덤 트랙'
  }
};

const QP = new URLSearchParams(location.search);
const pickLang = x => (x === 'ko' || x === 'en') ? x : null;
let lang = pickLang(store.get('sw-lang', '')) || ((navigator.language || 'en').toLowerCase().startsWith('ko') ? 'ko' : 'en');
if (pickLang(QP.get('lang'))) lang = QP.get('lang');
export const isEmbed = QP.get('embed') === '1';
if (isEmbed) document.documentElement.classList.add('embed');
export const getLang = () => lang;
export const numLocale = () => (lang === 'ko' ? 'ko-KR' : 'en-US');
export function t(k, ...a) {
  const v = DICT[lang][k] ?? DICT.en[k] ?? k;
  return typeof v === 'function' ? v(...a) : v;
}
export function A(en, ...args) {
  let s = lang === 'ko' ? (KO_ADMIN[en] ?? en) : en;
  return args.length ? s.replace(/\{(\d+)\}/g, (_, i) => String(args[+i] ?? '')) : s;
}
export const trText = x => x;

/* ---------- Theme ---------- */
const THEMES = ['cinema', 'paper'];
const normTheme = x => (x === 'xmas' || x === 'normal') ? 'cinema' : (THEMES.includes(x) ? x : null);
let theme = normTheme(store.get('sw-theme', '')) || 'cinema';
if (normTheme(QP.get('theme'))) theme = normTheme(QP.get('theme'));
export const getTheme = () => theme;

let customTitle = null;
export function setSiteTitle(txt) { customTitle = txt; applyStatic(); }

/* ---------- Minimal Editorial Icons ---------- */
const svg = (d, extra = '') => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
export const ICON = {
  theme: svg('<circle cx="12" cy="12" r="8"/><path d="M12 4v16a8 8 0 0 0 0-16z" fill="currentColor"/>'),
  play: svg('<path d="M8.5 6v12l10-6z" fill="currentColor"/>'),
  pause: svg('<path d="M8.5 6v12M15.5 6v12" stroke-width="2"/>'),
  home: svg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'),
  cloud: svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/>'),
  video: svg('<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>')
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
  if (m) m.content = theme === 'paper' ? '#E9E1D5' : '#1C1B1B';
}

/* ---------- SoundCloud Random Track Player ---------- */
const SC_PLAYLIST_URL = 'https://soundcloud.com/bbimeomeo/sets/streams/s-ZiWQI009Lbl?si=517bc4072a6c4e0b814e2002ec915ef7&utm_source=clipboard&utm_medium=text&utm_campaign=social_sharing'; 

const music = {
  on: store.get('sw-music', '0') === '1',
  widget: null,
  ready: false,
  pendingPlay: false,
  pickedIndex: null,
  ensure() {
    if (this.widget) return true;
    if (!window.SC || !window.SC.Widget) return false;
    const iframe = document.createElement('iframe');
    iframe.id = 'sc-bg-player';
    iframe.allow = 'autoplay';
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;bottom:0;left:0;border:0';
    const params = new URLSearchParams({
      url: SC_PLAYLIST_URL,
      auto_play: 'false',
      loop: 'false',
      buying: 'false',
      sharing: 'false',
      download: 'false',
      show_artwork: 'false',
      show_playcount: 'false',
      show_user: 'false',
      hide_related: 'true',
      visual: 'false'
    });
    iframe.src = 'https://w.soundcloud.com/player/?' + params.toString();
    document.body.appendChild(iframe);

    const w = window.SC.Widget(iframe);
    this.widget = w;
    w.bind(window.SC.Widget.Events.READY, () => {
      this.ready = true;
      w.setVolume(70);
      w.getSounds(sounds => {
        if (Array.isArray(sounds) && sounds.length > 0) {
          this.pickedIndex = Math.floor(Math.random() * sounds.length);
          w.skip(this.pickedIndex);
          if (this.pendingPlay || this.on) {
            this.pendingPlay = false;
            setTimeout(() => w.play(), 120);
          }
        } else if (this.pendingPlay || this.on) {
          this.pendingPlay = false;
          w.play();
        }
      });
    });
    w.bind(window.SC.Widget.Events.PLAY, () => {
      this.on = true; store.set('sw-music', '1'); applyStatic();
    });
    w.bind(window.SC.Widget.Events.PAUSE, () => {
      if (!this.pendingPlay) { this.on = false; store.set('sw-music', '0'); applyStatic(); }
    });
    return true;
  },
  start() {
    this.on = true; store.set('sw-music', '1'); applyStatic();
    if (!this.ensure()) {
      // In case SC Widget script is still loading
      this.pendingPlay = true;
      setTimeout(() => { if (this.on && !this.widget) this.start(); }, 300);
      return;
    }
    if (this.ready && this.widget) {
      this.widget.play();
    } else {
      this.pendingPlay = true;
    }
  },
  stop() {
    this.on = false; this.pendingPlay = false; store.set('sw-music', '0'); applyStatic();
    if (this.widget && this.ready) {
      try { this.widget.pause(); } catch {}
    }
  },
  toggle() { this.on ? this.stop() : this.start(); },
  restartTune() {}
};

document.addEventListener('visibilitychange', () => {
  if (!music.widget || !music.ready) return;
  try {
    if (document.hidden) music.widget.pause();
    else if (music.on) music.widget.play();
  } catch {}
});

/* ---------- FX canvas: drifting white feathers & cursor trail ---------- */
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let cv, cx, W = 0, H = 0, feathers = [], raf = 0, last = 0, lastSpawn = 0;

function resize() {
  if (!cv) return;
  const d = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  cv.width = W * d; cv.height = H * d;
  cv.style.width = W + 'px'; cv.style.height = H + 'px';
  cx.setTransform(d, 0, 0, d, 0, 0);
  if (!feathers.length) seed();
}

const rnd = (a, b) => a + Math.random() * (b - a);

function mkFeather(x, y, fromCursor = false) {
  return {
    x: x ?? rnd(0, W),
    y: y ?? rnd(-40, -10),
    len: fromCursor ? rnd(10, 18) : rnd(12, 22),
    wid: fromCursor ? rnd(3.5, 6) : rnd(4, 7),
    vy: fromCursor ? rnd(14, 28) : rnd(10, 22),
    vx: fromCursor ? rnd(-14, 14) : rnd(-6, 6),
    ang: rnd(0, Math.PI * 2),
    spin: rnd(-1.1, 1.1),
    swayPh: rnd(0, Math.PI * 2),
    swaySpd: rnd(1.1, 2.2),
    swayAmp: rnd(12, 26),
    alpha: fromCursor ? rnd(0.55, 0.85) : rnd(0.28, 0.55),
    life: fromCursor ? 0 : null,
    maxLife: fromCursor ? rnd(3.2, 5.2) : null
  };
}

function seed() {
  const n = Math.round(Math.min(18, Math.max(8, W / 85)));
  feathers = Array.from({ length: n }, () => mkFeather(rnd(0, W), rnd(-H, H), false));
}

function drawFeather(f, alpha) {
  cx.save();
  cx.translate(f.x, f.y);
  cx.rotate(f.ang);
  cx.globalAlpha = alpha;

  // Tán lông trắng mềm mại
  const grad = cx.createLinearGradient(-f.len * 0.6, 0, f.len * 0.6, 0);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.15)');
  grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.92)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0.25)');

  cx.fillStyle = grad;
  cx.beginPath();
  cx.moveTo(-f.len * 0.6, 0);
  cx.bezierCurveTo(-f.len * 0.2, -f.wid, f.len * 0.3, -f.wid * 0.85, f.len * 0.6, 0);
  cx.bezierCurveTo(f.len * 0.3, f.wid * 0.85, -f.len * 0.2, f.wid, -f.len * 0.6, 0);
  cx.fill();

  // Sống lông mảnh ở giữa
  cx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  cx.lineWidth = 0.7;
  cx.beginPath();
  cx.moveTo(-f.len * 0.68, 0);
  cx.lineTo(f.len * 0.55, 0);
  cx.stroke();

  cx.restore();
}

function frame(ts) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(0.05, (ts - last) / 1000 || 0.016);
  last = ts;
  cx.clearRect(0, 0, W, H);

  for (let i = feathers.length - 1; i >= 0; i--) {
    const f = feathers[i];
    f.swayPh += dt * f.swaySpd;
    f.ang += f.spin * dt + Math.cos(f.swayPh) * 0.012;
    f.y += f.vy * dt;
    f.x += (f.vx + Math.sin(f.swayPh) * f.swayAmp) * dt;

    let a = f.alpha;
    if (f.maxLife !== null) {
      f.life += dt;
      const t = f.life / f.maxLife;
      a = f.alpha * Math.max(0, 1 - t * t);
      if (f.life >= f.maxLife || f.y > H + 30) {
        feathers.splice(i, 1);
        continue;
      }
    } else {
      if (f.y > H + 30) Object.assign(f, mkFeather(rnd(0, W), rnd(-35, -10), false));
      if (f.x < -30) f.x = W + 20;
      else if (f.x > W + 30) f.x = -20;
    }

    drawFeather(f, a);
  }
  cx.globalAlpha = 1;
}

export function celebrate() {}
export function burstAt() {}

function initFx() {
  cv = document.getElementById('fx');
  if (!cv) return;
  cx = cv.getContext('2d');
  resize();
  addEventListener('resize', resize);

  addEventListener('pointermove', e => {
    if (reduce.matches) return;
    const now = performance.now();
    if (now - lastSpawn < 65) return; // Giữ mật độ thưa, nhẹ nhàng
    lastSpawn = now;
    if (feathers.length < 48) {
      feathers.push(mkFeather(e.clientX + rnd(-8, 8), e.clientY + rnd(-6, 6), true));
    }
  }, { passive: true });

  const run = () => {
    cancelAnimationFrame(raf);
    if (!reduce.matches) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    } else {
      cx.clearRect(0, 0, W, H);
    }
  };
  run();
  reduce.addEventListener?.('change', run);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else run();
  });
}

function showMusicHint() {
  if (music.on) return;
  const h = document.getElementById('musicHint');
  if (!h) return;
  h.textContent = t('tip_music'); h.classList.add('show');
  setTimeout(() => h.classList.remove('show'), 5000);
}

export function initUi() {
  applyStatic(); initFx();
  // Pre-initialize player so a random track is picked on every page load
  setTimeout(() => { try { music.ensure(); } catch {} }, 250);

  const setTheme = x => {
    if (!THEMES.includes(x) || x === theme) return;
    theme = x; if (!isEmbed) store.set('sw-theme', theme);
    applyStatic(); seed();
    listeners.forEach(f => f());
  };
  const setLang = x => {
    if (!pickLang(x) || x === lang) return;
    lang = x; if (!isEmbed) store.set('sw-lang', lang);
    applyStatic(); listeners.forEach(f => f());
  };
  document.getElementById('btnTheme')?.addEventListener('click', () => setTheme(theme === 'cinema' ? 'paper' : 'cinema'));
  document.getElementById('btnLang')?.addEventListener('click', () => setLang(lang === 'en' ? 'ko' : 'en'));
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
  if (music.on) {
    music.on = false; applyStatic();
    const resume = () => { music.start(); removeEventListener('pointerdown', resume); removeEventListener('keydown', resume); };
    addEventListener('pointerdown', resume); addEventListener('keydown', resume);
  } else setTimeout(showMusicHint, 1800);
  let bgRaf = 0;
const syncBgScroll = () => {
  bgRaf = 0;
  if (reduce.matches) {
    document.body.style.setProperty('--bg-y', '0%');
    return;
  }
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
  // Dịch chuyển vị trí ảnh nhẹ trong khoảng 0% -> 35% để không hở mép ảnh
  document.body.style.setProperty('--bg-y', `${(ratio * 35).toFixed(2)}%`);
};
addEventListener('scroll', () => {
  if (!bgRaf) bgRaf = requestAnimationFrame(syncBgScroll);
}, { passive: true });
syncBgScroll();
}