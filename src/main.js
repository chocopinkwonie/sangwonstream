import { sb, API } from './supabase.js';
import './style.css';
import { t, A, numLocale, initUi, onUiChange, setSiteTitle, celebrate, ICON } from './ui.js';
import { runCounts } from './counters.js';
const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => { try { const x = new URL(String(u)); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch { return ''; } };
const fmt = n => n == null ? '—' : Number(n).toLocaleString(numLocale());
const unit = p => p === 'youtube' ? t('views') : t('plays'), metric = p => p === 'youtube' ? 'views' : 'plays';
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
const PLAT = p => p === 'youtube' ? 'YouTube' : 'SoundCloud';
async function all(mk) { let o = [], i = 0; for (;;) { const { data, error } = await mk().range(i, i + 999); if (error) throw error; o = o.concat(data); if (data.length < 1000) return o; i += 1000 } }
function ask(msg) { return new Promise(r => { $('#dmsg').textContent = msg; const d = $('#dlg'); d.onclose = () => r(d.returnValue === 'yes'); d.showModal() }) }
function dl(name, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000) }
const csvCell = v => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s };
const delta = r => r.delta == null ? '—' : (r.delta >= 0 ? '+' : '') + fmt(r.delta) + (r.is_multi_day ? ` (${t('days_change', r.days_gap)})` : '');

const cnt = (n, o = {}) => n == null ? '—' : `<span class="cnt" data-n="${Number(n)}"${o.sign ? ' data-sign=1' : ''}${o.ms?.length ? ` data-ms="${o.ms.join(',')}"` : ''}>${o.sign && n >= 0 ? '+' : ''}${fmt(n)}</span>`;
const banner = (key, text) => `<div class="ms-banner reveal" id="msb" data-key="${esc(key)}" role="status"><div class="ms-txt"><b>${t('congrats')}</b><br>${esc(text)}</div><button class="s" type="button">${t('replay')}</button></div>`;
const thumb = it => safeUrl(it.artwork_url) ? `<img src="${esc(safeUrl(it.artwork_url))}" alt="" loading=lazy referrerpolicy="no-referrer">` : '<span class=ph></span>';

function chart(series) {
  const pts = series.flatMap(s => s.pts); if (pts.length < 2) return `<p class=mut>${t('chart_empty')}</p>`;
  const W = Math.max(280, Math.min(760, (app.clientWidth || 340) - 36)), H = 210, L = 62, tm = d => Date.parse(d), ts = pts.map(p => tm(p[0])), t0 = Math.min(...ts), t1 = Math.max(...ts);
  const vs = pts.map(p => p[1]); let lo = Math.min(...vs), hi = Math.max(...vs); if (lo === hi) { lo -= 1; hi += 1 }
  const x = d => (L + (t1 === t0 ? 0 : (tm(d) - t0) / (t1 - t0)) * (W - L - 12)).toFixed(1), y = v => (H - 28 - (v - lo) / (hi - lo) * (H - 48)).toFixed(1);
  const lines = series.map((s, i) => `<polyline fill="none" style="stroke:var(--c${i % 3 + 1})" stroke-width="1.8" stroke-linejoin="round" points="${s.pts.map(p => x(p[0]) + ',' + y(p[1])).join(' ')}"/>` + (s.pts.length <= 45 ? s.pts.map(p => `<circle cx="${x(p[0])}" cy="${y(p[1])}" r="2.6" style="fill:var(--c${i % 3 + 1})"><title>${esc(p[0])}: ${fmt(p[1])}</title></circle>`).join('') : '')).join('');
  const ds = [...pts.map(p => p[0])].sort();
  return `<div class="sc chart"><svg viewBox="0 0 ${W} ${H}" role="img" style="width:100%;height:auto"><line x1="${L}" x2="${W - 8}" y1="${y(hi)}" y2="${y(hi)}"/><line x1="${L}" x2="${W - 8}" y1="${y(lo)}" y2="${y(lo)}"/>
  <text x="2" y="${+y(hi) + 4}">${fmt(hi)}</text><text x="2" y="${+y(lo) + 4}">${fmt(lo)}</text><text x="${L}" y="${H - 8}">${esc(ds[0])}</text><text x="${W - 12}" y="${H - 8}" text-anchor="end">${esc(ds[ds.length - 1])}</text>${lines}</svg></div>` +
    (series.length > 1 ? '<p class=mut>' + series.map((s, i) => `<span style="color:var(--c${i % 3 + 1})">●</span> ${esc(s.name)}`).join(' &nbsp; ') + '</p>' : '');
}
const itemRow = (it, r) => `<a class="item reveal" href="#/item/${esc(it.id)}">${thumb(it)}<div><b>${esc(it.title)}</b><span class=mut>${esc(it.artist || '')}</span></div><div class=stub><b>${cnt(r?.metric_value)}</b> <span class=mut>${unit(it.platform)}</span><br><span class=mut>${r ? delta(r) : t('no_data')}</span></div></a>`;

async function overview() {
  const { data: items, error: ie } = await sb.from('tracked_items').select('id,platform,title,artist,artwork_url').eq('is_active', true).is('archived_at', null); if (ie) throw ie;
  const ids = new Set((items || []).map(i => i.id)), byId = Object.fromEntries((items || []).map(i => [i.id, i]));
  const rows = (await all(() => sb.from('item_daily_change').select('tracked_item_id,metric_type,snapshot_date,delta,is_multi_day,days_gap,collection_status').order('snapshot_date'))).filter(r => ids.has(r.tracked_item_id) && r.delta != null && r.collection_status !== 'suspicious_decrease');
  const { data: lo } = await sb.from('sync_logs').select('started_at').eq('kind', 'run').in('status', ['success', 'partial']).order('id', { ascending: false }).limit(1);
  const stale = !lo?.length || Date.now() - Date.parse(lo[0].started_at) > 30 * 36e5;
  const { data: ms } = await sb.from('milestones').select('id,label,reached_at,tracked_items(title)').not('reached_at', 'is', null).order('reached_at', { ascending: false }).limit(5);
  const daily = m => { const o = {}; rows.filter(r => r.metric_type === m).forEach(r => { o[r.snapshot_date] = (o[r.snapshot_date] || 0) + Number(r.delta || 0) }); return Object.entries(o).sort((a, b) => a[0].localeCompare(b[0])) };
  const latestDate = [...rows].map(r => r.snapshot_date).sort().at(-1);
  const todayGrowth = m => { const n = daily(m).find(x => x[0] === latestDate)?.[1]; return n == null ? '—' : cnt(n, { sign: true }) };
  const lastDate = p => rows.filter(r => byId[r.tracked_item_id]?.platform === p).map(r => r.snapshot_date).sort().at(-1);
  const hotTop = p => { const d = lastDate(p); return { d, list: rows.filter(r => r.snapshot_date === d && byId[r.tracked_item_id]?.platform === p && r.delta > 0).sort((a, b) => b.delta - a.delta).slice(0, 3) } };
  const hotHtml = p => {
    const { d, list } = hotTop(p); if (!list.length) return `<p class=mut>${t('hot_empty')}</p>`; const max = list[0].delta;
    return `<p class=note style="margin:0 0 14px">${t('hot_note', esc(d))}</p>` + list.map((r, i) => { const it = byId[r.tracked_item_id];
      return `<a class="item hot-row r${i + 1}" href="#/item/${esc(it.id)}"><span class=medal aria-hidden=true>0${i + 1}</span>${thumb(it)}<div><b>${esc(it.title)}</b><span class=mut>${esc(it.artist || '')}</span><div class=bar><i style="--w:${Math.max(6, r.delta / max * 100).toFixed(1)}%"></i></div></div><div class=stub><b>${cnt(r.delta, { sign: true })}</b> <span class=mut>${unit(it.platform)}</span></div></a>` }).join('')
  };
  const hotDef = hotTop('youtube').list.length ? 'youtube' : 'soundcloud';
  const hotBlock = `<div class="ed-sec-head reveal"><h3>${t('hot_title')}</h3><span class="ed-sec-num">01 / SPOTLIGHT</span></div>
    <div class="hot-tabs reveal">${['youtube', 'soundcloud'].map(p => `<button type=button class="hot-tab${p === hotDef ? '' : ' s'}" data-p=${p}>${PLAT(p)}</button>`).join('')}</div>
    <div id=hot class=reveal>${hotHtml(hotDef)}</div>`;
  const newest = (ms || []).find(m => m.reached_at && Date.now() - Date.parse(m.reached_at) <= 3 * 864e5);
  const msb = newest ? banner('ov-' + newest.id, t('ms_hit', newest.tracked_items?.title, newest.label)) : '';
  const series = m => ({ name: m === 'views' ? 'YouTube' : 'SoundCloud', pts: daily(m) });
  const tableRows = ['views', 'plays'].map(m => { const d = daily(m), v = d.at(-1); return `<tr><td><b>${m === 'views' ? 'YouTube' : 'SoundCloud'}</b></td><td>${esc(v?.[0] || '—')}</td><td class="${(v?.[1] || 0) >= 0 ? 'ok' : 'err'}"><b>${v ? (v[1] >= 0 ? '+' : '') + fmt(v[1]) : '—'}</b></td><td>${t('days_with_data', d.length)}</td></tr>` }).join('');

  app.innerHTML = `<h2><span>${t('overview')}</span><span class=mut>EDITION · ${esc(latestDate || 'ARCHIVE')}</span></h2>
  ${stale ? `<div class="notice err">${t('stale')}</div>` : ''}${msb}
  <section class="ed-metrics reveal" aria-label="Daily Highlights">
    <div class="ed-metric">
      <div class="ed-metric-top"><span class="ed-metric-tag">${t('latest_yt')}</span><span class="ed-metric-idx">FIG. 01</span></div>
      <div class=big>${todayGrowth('views')}</div>
      <span class="ed-metric-date">${esc(latestDate || '—')}</span>
    </div>
    <div class="ed-metric">
      <div class="ed-metric-top"><span class="ed-metric-tag">${t('latest_sc')}</span><span class="ed-metric-idx">FIG. 02</span></div>
      <div class=big>${todayGrowth('plays')}</div>
      <span class="ed-metric-date">${esc(latestDate || '—')}</span>
    </div>
  </section>
  ${hotBlock}
  <div class="ed-sec-head reveal"><h3>${t('daily_table')}</h3><span class="ed-sec-num">02 / LEDGER</span></div>
  <div class="tbl reveal"><div class=sc><table><thead><tr><th>${t('th_platform')}</th><th>${t('th_date')}</th><th>${t('th_gain')}</th><th>${t('th_hist')}</th></tr></thead><tbody>${tableRows}</tbody></table></div></div>
  <div class="ed-sec-head reveal"><h3>${t('daily_chart')}</h3><span class="ed-sec-num">03 / CURVES</span></div>
  <div class="ed-charts reveal">
    <div class=card><h4>${t('yt_gain')}</h4>${chart([series('views')])}</div>
    <div class=card><h4>${t('sc_gain')}</h4>${chart([series('plays')])}</div>
  </div>
  <div class="ed-sec-head reveal"><h3>${t('latest_ms')}</h3><span class="ed-sec-num">04 / CHAPTERS</span></div>
  <div class="reveal">${(ms || []).map(m => `<p class=msrow><span><b>${esc(m.label)}</b> ${m.tracked_items ? '— ' + esc(m.tracked_items.title) : ''}</span> <span class=mut>${new Date(m.reached_at).toLocaleDateString(numLocale())}</span></p>`).join('') || `<p class=mut>${t('no_ms')}</p>`}</div>`;

  document.querySelectorAll('.hot-tab').forEach(b => b.onclick = () => { document.querySelectorAll('.hot-tab').forEach(x => x.classList.toggle('s', x !== b)); $('#hot').innerHTML = hotHtml(b.dataset.p); runCounts($('#hot')) });
}

async function list(p) {
  const { data: its, error } = await sb.from('tracked_items').select('*').eq('platform', p).eq('is_active', true).is('archived_at', null).order('title'); if (error) throw error;
  const ids = its.map(i => i.id), rows = ids.length ? await all(() => sb.from('item_daily_change').select('*').in('tracked_item_id', ids).order('snapshot_date')) : [];
  const last = {}; rows.forEach(r => { if (!last[r.tracked_item_id] || r.snapshot_date >= last[r.tracked_item_id].snapshot_date) last[r.tracked_item_id] = r });
  const row = a => [...a].sort((x, y) => (last[y.id]?.metric_value || 0) - (last[x.id]?.metric_value || 0)).map(i => itemRow(i, last[i.id])).join('');
  if (p === 'soundcloud') { app.innerHTML = `<h2><span>SoundCloud</span><span class=mut>${t('songs', its.length)}</span></h2>` + (row(its) || `<p class=mut>${t('no_songs')}</p>`); return }
  const { data: cats, error: ce } = await sb.from('youtube_categories').select('*').eq('is_active', true).order('sort_order', { ascending: true }); if (ce) throw ce;
  const { data: eras, error: ee } = await sb.from('eras').select('*').order('sort_order', { ascending: false }); if (ee) throw ee;
  const categories = cats || []; const groups = categories.map(c => {
    const g = its.filter(i => i.category_id === c.id || (!i.category_id && ((c.slug === 'fancam' && i.category === 'fancam') || (c.slug === 'promo' && i.category !== 'fancam'))));
    const direct = g.filter(i => !c.has_eras || !i.era_id), eraGroups = (c.has_eras ? (eras || []).map(e => ({ era: e, items: g.filter(i => i.era_id === e.id) })).filter(x => x.items.length) : []);
    const body = (direct.length ? `<div class="yt-group-items">${row(direct)}</div>` : '') + eraGroups.map(x => `<details class="yt-era" open><summary>${esc(x.era.name)} <span class=mut>· ${t('videos', x.items.length)}</span></summary>${row(x.items)}</details>`).join('');
    return `<details class="yt-category reveal" open><summary><span>${esc(c.name)} <span class=mut>· ${t('videos', g.length)}</span></span></summary><div class=yt-category-body>${body || `<p class=mut>${t('no_cat_video')}</p>`}</div></details>`;
  }).join('');
  app.innerHTML = `<h2><span>YouTube</span><span class=mut>VISUAL ARCHIVE</span></h2>${groups || `<p class=mut>${t('no_cat')}</p>`}`;
}

async function detail(id) {
  if (!/^[0-9a-f-]{36}$/i.test(String(id))) { app.innerHTML = `<p>${t('not_found')} <a href="#/">${t('go_home')}</a></p>`; return }
  const { data: it, error } = await sb.from('tracked_items').select('*').eq('id', id).maybeSingle(); if (error) throw error;
  if (!it) { app.innerHTML = `<p>${t('not_found')} <a href="#/">${t('go_home')}</a></p>`; return }
  const rows = await all(() => sb.from('item_daily_change').select('*').eq('tracked_item_id', id).order('snapshot_date'));
  const { data: ms } = await sb.from('milestones').select('*').or(`tracked_item_id.eq.${id},tracked_item_id.is.null`).order('threshold');
  const last = rows[rows.length - 1], valid = [...rows].reverse().find(r => r.collection_status !== 'suspicious_decrease'), cur = last?.metric_value ?? 0;
  const next = (ms || []).filter(m => m.threshold > cur)[0];
  const thr = [...new Map((ms || []).map(m => [m.threshold, m])).values()].sort((a, b) => a.threshold - b.threshold);
  const reachedThr = thr.filter(m => m.threshold <= cur).map(m => m.threshold);
  const okRows = rows.filter(x => x.collection_status !== 'suspicious_decrease');
  const fresh = thr.map(m => { const r = okRows.find(x => x.metric_value >= m.threshold); return r && okRows.some(x => x.snapshot_date < r.snapshot_date && x.metric_value < m.threshold) ? { m, d: r.snapshot_date } : null })
    .filter(c => c && Date.now() - Date.parse(c.d) <= 7 * 864e5).sort((a, b) => b.m.threshold - a.m.threshold)[0];
  const msb = fresh ? banner(`det-${id}-${fresh.m.threshold}`, t('ms_hit', it.title, fresh.m.label)) : '';
  const chips = thr.length ? `<div class=chips>${thr.map(m => `<span class="chip${m.threshold <= cur ? ' on' : ''}">${m.threshold <= cur ? '●' : '○'} ${esc(m.label)}</span>`).join('')}</div>` : '';
  const ext = safeUrl(it.external_url);
  app.innerHTML = `<p><a href="#/${it.platform === 'youtube' ? 'youtube' : 'soundcloud'}">← ${PLAT(it.platform)}</a></p>
  <div class="item head reveal">${thumb(it)}<div><h2>${esc(it.title)}</h2><span class=mut>${esc(it.artist || '')}</span>${ext ? `<br><br><a href="${esc(ext)}" target=_blank rel="noopener noreferrer">${t('open_on', PLAT(it.platform))}</a>` : ''}</div></div>
  ${msb}
  <div class="grid reveal"><div class=card><span class=mut>${t('current', unit(it.platform))}</span><div class=big>${cnt(last?.metric_value, { ms: reachedThr })}</div></div>
  <div class=card><span class=mut>${t('gain_prev')}</span><div class="big sm">${last ? delta(last) : '—'}</div></div>
  <div class=card><span class=mut>${t('last_valid')}</span><div class="big sm">${valid ? fmt(valid.metric_value) : '—'}</div><span class=mut>${esc(valid?.snapshot_date || '')}</span></div></div>
  ${last?.collection_status === 'suspicious_decrease' ? `<div class="notice err">${t('suspicious')}</div>` : ''}
  <div class="card reveal"><h4>${t('next_ms')}</h4>${next ? `<p>${esc(next.label)}: ${fmt(next.threshold)} — ${t('to_go', fmt(next.threshold - cur))}</p><div class=bar><i style="width:${Math.min(100, cur / next.threshold * 100).toFixed(1)}%"></i></div>` : `<p class=mut>${t('no_next_ms')}</p>`}${chips}</div><br>
  <div class="card reveal"><h4>${t('history')}</h4>${chart([{ name: it.title, pts: rows.map(r => [r.snapshot_date, r.metric_value]) }])}</div><br>
  <button class=s id=ex type=button>${t('export_csv')}</button>`;
  $('#ex').onclick = () => dl(`${it.platform}-${String(it.external_id).replace(/[^\w-]/g, '')}.csv`, 'snapshot_date,metric_value,delta,source,status\n' + rows.map(r => [r.snapshot_date, r.metric_value, r.delta ?? '', r.source, r.collection_status].map(csvCell).join(',')).join('\n'));
}

// ================= ADMIN =================
let session = null, isAdm = false;
async function auth() { const { data } = await sb.auth.getSession(); session = data.session; isAdm = false; if (session) { const { data: a } = await sb.from('admin_users').select('user_id').eq('user_id', session.user.id).maybeSingle(); isAdm = !!a } }
async function adminPage(section = 'dashboard', sub = '') {
  if (section === 'items') section = 'dashboard';
  if (section === 'snap') { section = 'system'; sub = 'snapshots' }
  if (section === 'csv') { section = 'system'; sub = 'csv' }
  if (section === 'ms') { section = 'system'; sub = 'milestones' }
  if (section === 'logs') { section = 'system'; sub = 'sync' }
  if (section === 'set') { section = 'system'; sub = 'settings' }
  await auth();
  if (!isAdm) {
    app.innerHTML = `<h2>${A('Admin sign-in')}</h2><div class="card loginbox">${session ? `<p class=err>${A('This account has not been granted admin access.')}</p><button class=s id=lo type=button>${A('Sign out')}</button><br><br>` : ''}<form id=lg class=f autocomplete="on"><input name=e type=email placeholder="${A('Email')}" aria-label="${A('Email')}" autocomplete=username autocapitalize=off spellcheck=false maxlength=254 required><input name=p type=password placeholder="${A('Password')}" aria-label="${A('Password')}" autocomplete=current-password autocapitalize=off spellcheck=false maxlength=200 required><button>${A('Sign in')}</button><p id=lgmsg class=err role=alert></p></form></div>`;
    $('#lg').onsubmit = async e => {
      e.preventDefault();
      const msg = $('#lgmsg'), btn = e.target.querySelector('button'), L = loginLock();
      if (L > 0) { msg.textContent = A('Too many failed attempts. Try again in {0} min.', Math.ceil(L / 60)); return }
      const f = new FormData(e.target); btn.disabled = true; msg.textContent = '';
      const { error } = await sb.auth.signInWithPassword({ email: String(f.get('e')).trim(), password: String(f.get('p')) });
      e.target.p.value = ''; btn.disabled = false;
      if (error) { loginFail(); msg.textContent = error.status === 429 ? A('Too many attempts. Please wait and try again.') : A('Incorrect email or password.'); return }
      loginOk(); route()
    };
    if ($('#lo')) $('#lo').onclick = async () => { await sb.auth.signOut(); route() }; return
  }
  const { data: allItems, error: itemsError } = await sb.from('tracked_items').select('*').order('created_at', { ascending: false });
  if (itemsError) throw itemsError;
  const { data: eras, error: erasError } = await sb.from('eras').select('*').order('sort_order', { ascending: false });
  if (erasError) throw erasError;
  const er = eras || [], allIts = allItems || [];
  const { data: ytCats, error: ytCatError } = await sb.from('youtube_categories').select('*').order('sort_order', { ascending: true }); if (ytCatError) throw ytCatError; window.__ytCats = ytCats || [];
  const err = e => { if (e) { alert(e.message); return true } };
  const navLink = (href, label, active) => `<a class="admin-link ${active ? 'active' : ''}" href="#/admin/${href}">${label}</a>`;
  const menu = `<div class="admin-shell"><aside class="admin-sidebar">
    <div class="admin-side-title">${A('ADMIN')}</div>
    ${navLink('dashboard', A('Dashboard'), section === 'dashboard')}
    <div class="admin-group">${A('PLATFORMS')}</div>
    ${navLink('soundcloud', 'SoundCloud', section === 'soundcloud')}
    ${navLink('youtube', A('YouTube · Content groups'), section === 'youtube')}
    ${navLink('youtube-categories', A('Manage groups / Eras'), section === 'youtube-categories')}
    <div class="admin-group">${A('SYSTEM')}</div>
    ${navLink('system/sync', A('Sync & logs'), section === 'system' && sub === 'sync')}
    ${navLink('system/snapshots', A('Manual snapshots'), section === 'system' && sub === 'snapshots')}
    ${navLink('system/csv', A('Import / export CSV'), section === 'system' && sub === 'csv')}
    ${navLink('system/milestones', A('Milestones'), section === 'system' && sub === 'milestones')}
    ${navLink('system/settings', A('Settings'), section === 'system' && sub === 'settings')}
    <button class="s admin-logout" id="lo" type="button">${A('Sign out')}</button>
  </aside><section class="admin-content"><div id="pane"></div></section></div>`;
  app.innerHTML = `<h2>${A('System administration')}</h2>${menu}`;
  const logout = async () => { await sb.auth.signOut(); route() };
  $('#lo').onclick = logout;
  const P = $('#pane');
  const opts = (sel, filter = 'all') => allIts.filter(i => filter === 'all' || i.platform === filter).map(i => `<option value="${esc(i.id)}" ${i.id === sel ? 'selected' : ''}>${i.platform === 'youtube' ? '▶' : '☁'} ${esc(i.title)}${i.archived_at ? ' ' + A('(archived)') : ''}</option>`).join('');
  const eraOpts = sel => er.map(e => `<option value="${esc(e.id)}" ${e.id === sel ? 'selected' : ''}>${esc(e.name)}</option>`).join('');
  const activeItems = allIts.filter(i => i.is_active !== false && !i.archived_at);
  const platformItems = p => activeItems.filter(i => i.platform === p);
  const itemTable = items => `<div class="sc"><table><thead><tr><th>${A('Content')}</th><th>${A('Category')}</th><th>${A('Status')}</th><th>${A('Actions')}</th></tr></thead><tbody>${items.map(i => `<tr><td><b>${esc(i.title)}</b><div class=mut>${esc(i.artist || '')}</div></td><td>${i.platform === 'soundcloud' ? 'SoundCloud' : esc((window.__ytCats || []).find(c => c.id === i.category_id)?.name || (i.category === 'fancam' ? 'Fancam' : A('Promo video')))}</td><td>${i.archived_at ? `<span class=mut>${A('Archived')}</span>` : A('Tracking')}</td><td class=acts><button class=s type=button data-edit="${esc(i.id)}">${A('Edit')}</button> ${i.archived_at ? `<button type=button data-restore="${esc(i.id)}">${A('Restore')}</button>` : `<button class=d type=button data-archive="${esc(i.id)}">${A('Archive')}</button>`}</td></tr>`).join('') || `<tr><td colspan=4 class=mut>${A('No content in this group yet.')}</td></tr>`}</tbody></table></div>`;
  const bindItemTable = (items) => {
    P.onclick = async e => {
      const b = e.target.closest('button'); if (!b) return; const it = items.find(x => x.id === (b.dataset.edit || b.dataset.archive || b.dataset.restore)); if (!it) return;
      if (b.dataset.edit) {
        const box = $('#edit-box'), cats = window.__ytCats || [], selected = cats.find(c => c.id === it.category_id) || cats.find(c => c.slug === (it.category === 'fancam' ? 'fancam' : 'promo'));
        box.innerHTML = `<form id=edit-form class="card f"><label>${A('Name')}<input name=title value="${esc(it.title)}" required></label><label>${A('Artist / channel')}<input name=artist value="${esc(it.artist || '')}"></label>${it.platform === 'youtube' ? `<label>${A('Group')}<select name=category_id>${cats.map(c => `<option value="${esc(c.id)}" ${c.id === selected?.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label><label>${A('Era (if the group uses Eras)')}<select name=era><option value="">${A('No Era')}</option>${eraOpts(it.era_id)}</select></label>` : ''}<button>${A('Save changes')}</button></form>`;
        box.scrollIntoView({ behavior: 'smooth' });
        $('#edit-form').onsubmit = async ev => { ev.preventDefault(); const f = ev.target, u = { title: f.title.value.trim(), artist: f.artist.value.trim() || null };
          if (it.platform === 'youtube') { const c = cats.find(x => x.id === f.category_id.value); if (!c) return alert(A('Choose a content group.')); u.category_id = c.id; u.category = c.slug === 'fancam' ? 'fancam' : 'promo'; u.era_id = c.has_eras ? (f.era.value || null) : null; }
          if (!err((await sb.from('tracked_items').update(u).eq('id', it.id)).error)) adminPage(section, sub) };
        return
      }
      if (b.dataset.archive && await ask(A('Archive "{0}"? Snapshot history will be kept.', it.title))) { if (!err((await sb.from('tracked_items').update({ archived_at: new Date().toISOString() }).eq('id', it.id)).error)) adminPage(section, sub) }
      if (b.dataset.restore && !err((await sb.from('tracked_items').update({ archived_at: null }).eq('id', it.id)).error)) adminPage(section, sub);
    };
  };
  const callFn = async (name, body) => {
    const r = await fetch(API + '/functions/v1/' + name, { method: 'POST', headers: { Authorization: 'Bearer ' + session.access_token, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.message || j.error || `HTTP ${r.status}`); return j;
  };

  if (section === 'dashboard') {
    const [totals, runs, latest, counts] = await Promise.all([
      sb.from('platform_totals').select('*'),
      sb.from('sync_logs').select('*').eq('kind', 'run').order('id', { ascending: false }).limit(8),
      sb.from('sync_logs').select('started_at,status,message').eq('kind', 'run').in('status', ['success', 'partial']).order('id', { ascending: false }).limit(1),
      sb.from('streaming_snapshots').select('id', { count: 'exact', head: true })
    ]);
    if (totals.error) throw totals.error; if (runs.error) throw runs.error;
    const T = Object.fromEntries((totals.data || []).map(r => [r.platform, r]));
    const last = latest.data?.[0], stale = !last || Date.now() - Date.parse(last.started_at) > 30 * 36e5;
    P.innerHTML = `<div class="admin-page-heading"><div><h3>${A('Dashboard')}</h3><p class=mut>${A('Data collection status and content management.')}</p></div><button id=sync-now type=button>${A('Sync now')}</button></div>
      <div id=sync-result class="notice">${A('The automatic job runs daily at 00:05 (UTC+7). You don’t need to enter snapshots every day.')}</div>
      <div class=grid>
      <div class=card><span class=mut>${A('SoundCloud · tracked songs')}</span><div class=big>${platformItems('soundcloud').length}</div><b>${fmt(T.soundcloud?.total ?? 0)} ${t('plays')}</b></div>
      <div class=card><span class=mut>${A('YouTube · tracked videos')}</span><div class=big>${platformItems('youtube').length}</div><b>${fmt(T.youtube?.total ?? 0)} ${t('views')}</b></div>
      <div class=card><span class=mut>${A('Total snapshots saved')}</span><div class=big>${fmt(counts.count ?? 0)}</div></div>
      <div class=card><span class=mut>${A('Last sync')}</span><div class="big sm">${last ? new Date(last.started_at).toLocaleString(numLocale()) : A('None yet')}</div><span class="${stale ? 'err' : 'ok'}">${last ? esc(last.status) : A('Not recorded yet')}</span></div></div>
      ${stale ? `<p class=err>${A('⚠ No successful sync in the last 30 hours. Check Cron, secrets and the logs.')}</p>` : `<p class=ok>${A('✓ A sync succeeded within the last 30 hours.')}</p>`}
      <h3>${A('Sync history')}</h3><div class=sc><table><tr><th>${A('Time')}</th><th>${A('Status')}</th><th>${A('Details')}</th></tr>${(runs.data || []).map(r => `<tr><td>${new Date(r.started_at).toLocaleString(numLocale())}</td><td class="${r.status === 'success' ? 'ok' : r.status === 'running' ? '' : 'err'}">${esc(r.status)}</td><td>${esc(r.message || '')}</td></tr>`).join('') || `<tr><td colspan=3 class=mut>${A('No sync history yet.')}</td></tr>`}</table></div>
      <p class=mut>${A('Sync now fetches current numbers from the API for all active items. Past views/plays cannot be reconstructed for days that never had a snapshot.')}</p>`;
    $('#sync-now').onclick = async () => { const b = $('#sync-now'), out = $('#sync-result'); b.disabled = true; b.textContent = A('Syncing…'); out.textContent = A('Calling the daily-sync function…');
      try { const j = await callFn('daily-sync', { only_missing: false }); out.innerHTML = `<b>${A('Done:')}</b> ${A('{0} succeeded · {1} failed · {2} deferred to the next run.', fmt(j.ok || 0), fmt(j.failed || 0), fmt(j.deferred || 0))}`; setTimeout(() => adminPage('dashboard'), 1000) }
      catch (e) { out.innerHTML = `<span class=err>${esc(A('Sync failed: {0}. Check admin permission, the Edge Function and secrets.', e.message))}</span>` } finally { b.disabled = false; b.textContent = A('Sync now') } };
  }

  if (section === 'youtube-categories') {
    const { data: cats, error: ce } = await sb.from('youtube_categories').select('*').order('sort_order', { ascending: true }); if (ce) throw ce;
    const categories = cats || [];
    P.innerHTML = `<h3>${A('Manage YouTube groups')}</h3><p class=mut>${A('Create any big group. Each group can hold videos directly or be split by Era.')}</p>
      <form id=cat-form class="card f"><input name=name placeholder="${A('New group name, e.g. Fancam, Performance…')}" required maxlength=80><label class=chk><input type=checkbox name=has_eras> ${A('Split videos in this group by Era')}</label><button>${A('Create group')}</button></form>
      <div class=card>${categories.map(c => `<div class="admin-cat-row"><div><b>${esc(c.name)}</b><div class=mut>${c.has_eras ? A('Uses Eras') : A('Direct videos')} · ${A('{0} videos', allIts.filter(i => i.category_id === c.id).length)}</div></div><div class=acts><button class=s type=button data-cat-edit="${esc(c.id)}">${A('Edit')}</button> <button class=d type=button data-cat-delete="${esc(c.id)}">${A('Delete group')}</button></div></div>`).join('') || `<p class=mut>${A('No groups yet.')}</p>`}</div>
      <div id=cat-edit></div><h3>${A('Manage Eras')}</h3><form id=era-form class=f><input name=name placeholder="${A('New Era name')}" required maxlength=80><button>${A('Create Era')}</button></form><div class=card>${er.map(e => `<p class=erarow><b>${esc(e.name)}</b> <button class=s type=button data-rename="${esc(e.id)}">${A('Rename')}</button></p>`).join('') || `<p class=mut>${A('No Eras yet.')}</p>`}</div>`;
    $('#cat-form').onsubmit = async e => { e.preventDefault(); const f = e.target; const { error } = await sb.from('youtube_categories').insert({ name: f.name.value.trim(), slug: 'custom-' + Date.now(), has_eras: f.has_eras.checked, sort_order: Math.max(0, ...categories.map(c => c.sort_order || 0)) + 1, is_active: true }); if (!err(error)) adminPage('youtube-categories') };
    $('#era-form').onsubmit = async e => { e.preventDefault(); const name = e.target.name.value.trim(); if (!err((await sb.from('eras').insert({ name, sort_order: Math.max(0, ...er.map(x => x.sort_order)) + 1 })).error)) adminPage('youtube-categories') };
    P.onclick = async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.catEdit) { const c = categories.find(x => x.id === b.dataset.catEdit); $('#cat-edit').innerHTML = `<form id=cat-edit-form class="card f"><input name=name value="${esc(c.name)}" required maxlength=80><label class=chk><input type=checkbox name=has_eras ${c.has_eras ? 'checked' : ''}> ${A('Split by Era')}</label><button>${A('Save group')}</button></form>`; $('#cat-edit-form').onsubmit = async ev => { ev.preventDefault(); const f = ev.target; if (!err((await sb.from('youtube_categories').update({ name: f.name.value.trim(), has_eras: f.has_eras.checked }).eq('id', c.id)).error)) adminPage('youtube-categories') }; }
      if (b.dataset.catDelete) { const c = categories.find(x => x.id === b.dataset.catDelete); if (!await ask(A('Delete group "{0}"? Its videos will be moved back to the old Fancam/Promo group if present.', c.name))) return; const { error } = await sb.from('tracked_items').update({ category_id: null }).eq('category_id', c.id); if (err(error)) return; if (!err((await sb.from('youtube_categories').delete().eq('id', c.id)).error)) adminPage('youtube-categories') }
      if (b.dataset.rename) { const old = er.find(x => x.id === b.dataset.rename), name = prompt(A('New Era name:'), old.name); if (name?.trim() && !err((await sb.from('eras').update({ name: name.trim() }).eq('id', old.id)).error)) adminPage('youtube-categories') }
    };
  }

  if (section === 'youtube' || section === 'soundcloud') {
    const p = section === 'soundcloud' ? 'soundcloud' : 'youtube';
    const { data: cats, error: ce } = p === 'youtube' ? await sb.from('youtube_categories').select('*').eq('is_active', true).order('sort_order', { ascending: true }) : { data: [], error: null }; if (ce) throw ce;
    const items = allIts.filter(i => i.platform === p), active = items.filter(i => !i.archived_at);
    const selectedCat = p === 'youtube' ? (cats || []).find(c => c.id === sub) || null : null;
    const targetCat = selectedCat || (p === 'youtube' ? (cats || [])[0] : null);
    const sumLabel = p === 'youtube' ? t('views') : t('plays');
    P.innerHTML = `<div class=admin-page-heading><div><h3>${p === 'youtube' ? A('YouTube · Content') : 'SoundCloud'}</h3><p class=mut>${A('{0} items tracked · {1} archived', active.length, items.filter(i => i.archived_at).length)}</p></div></div>
      ${p === 'youtube' ? `<div class=card><label>${A('Content group')}<select id=target-category>${(cats || []).map(c => `<option value="${esc(c.id)}" ${c.id === targetCat?.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label><p class=mut>${A('Want a new group or to edit Eras? Use “Manage groups / Eras” in the menu.')}</p></div>` : ''}
      <div class=card><b>${A('Add new links')}</b><p class=mut>${A('Paste one or more links, one per line. The add-item function fetches metadata and the current number, then the video is attached to the chosen group.')}</p>
      <form id=add-form class=f style="flex-direction:column"><textarea name=urls rows=3 required placeholder="${p === 'youtube' ? 'https://www.youtube.com/watch?v=…' : 'https://soundcloud.com/artist/track'}"></textarea>
      ${p === 'youtube' ? `<label>${A('Era (optional)')}<select name=era><option value="">${A('No Era')}</option>${eraOpts('')}<option value="__new">${A('＋ Create new Era…')}</option></select></label><label id=new-era-wrap style="display:none">${A('New Era name')}<input name=newera maxlength=80></label>` : ''}<button>${A('Add and start tracking')}</button></form><div id=add-result></div></div>
      <div id=edit-box></div><h3>${A('Content list')}</h3>${itemTable(items)}`;
    if (p === 'youtube') $('#target-category').onchange = () => adminPage('youtube', $('#target-category').value);
    const form = $('#add-form'); if (form.era) form.era.onchange = () => { $('#new-era-wrap').style.display = form.era.value === '__new' ? 'flex' : 'none' };
    form.onsubmit = async e => {
      e.preventDefault(); const urls = form.urls.value.split('\n').map(x => x.trim()).filter(Boolean); let eraId = form.era?.value || null;
      if (p === 'youtube' && !targetCat) return alert(A('Please create a YouTube group first.'));
      if (p === 'youtube' && targetCat.has_eras && eraId === '__new') { const name = form.newera.value.trim(); if (!name) return alert(A('Enter a new Era name.')); const { data, error } = await sb.from('eras').insert({ name, sort_order: Math.max(0, ...er.map(x => x.sort_order)) + 1 }).select().single(); if (err(error)) return; eraId = data.id }
      if (p === 'youtube' && targetCat.has_eras && eraId === '__new') return;
      if (p === 'youtube' && targetCat.has_eras && eraId && !er.some(x => x.id === eraId) && eraId !== '__new') return alert(A('Invalid Era.'));
      const legacyCategory = targetCat?.slug === 'fancam' ? 'fancam' : 'promo'; const out = $('#add-result'); out.textContent = A('Processing each link…'); const results = [];
      for (const url of urls) {
        try {
          const j = await callFn('add-item', { url, category: p === 'youtube' ? legacyCategory : 'all', era_id: p === 'youtube' && targetCat.has_eras ? eraId : null });
          if (p === 'youtube' && j.item?.id) { const { error } = await sb.from('tracked_items').update({ category_id: targetCat.id, era_id: targetCat.has_eras ? (eraId || null) : null }).eq('id', j.item.id); if (error) throw error; }
          results.push(`✓ ${esc(j.item.title)} — ${fmt(j.count)} ${sumLabel}${j.warning ? ' ' + A('(will be filled in on sync)') : ''}`)
        } catch (x) { results.push(`<span class=err>✕ ${esc(url)}: ${esc(x.message)}</span>`) }
      }
      out.innerHTML = results.join('<br>') + `<p><button class=s type=button id=reload-items>${A('Reload list')}</button></p>`; $('#reload-items').onclick = () => adminPage(section, sub);
    };
    bindItemTable(items);
  }

  if (section === 'system' && sub === 'snapshots') {
    P.innerHTML = `<h3>${A('Manual snapshots · Advanced tool')}</h3><p class=notice>${A('No need to enter snapshots daily; data is fetched automatically by daily-sync. Use this page only to fix or add data when the API has problems.')}</p>
      <form id=fs class=f><select name=item>${opts()}</select><input type=date name=date value="${today()}" required><input type=number min=0 step=1 name=val placeholder="${A('Counter value')}" required><input name=note placeholder="${A('Reason / note')}" maxlength=200><button>${A('Save snapshot')}</button></form><div id=sl></div>`;
    const load = async () => { const id = $('#fs').item.value; if (!id) return; const { data, error } = await sb.from('streaming_snapshots').select('*').eq('tracked_item_id', id).order('snapshot_date', { ascending: false }).limit(50); if (error) return alert(error.message); const rows = data || [];
      $('#sl').innerHTML = `<div class=sc><table><tr><th>${A('Date')}</th><th>${A('Value')}</th><th>${A('Source')}</th><th>${A('Status')}</th><th></th></tr>${rows.map(r => `<tr><td>${esc(r.snapshot_date)}</td><td>${fmt(r.metric_value)}</td><td>${esc(r.source)}</td><td>${esc(r.collection_status)}</td><td><button class=s type=button data-load="${r.id}">${A('Load to edit')}</button></td></tr>`).join('') || `<tr><td colspan=5 class=mut>${A('No snapshots yet.')}</td></tr>`}</table></div>`;
      $('#sl').onclick = e => { const b = e.target.closest('[data-load]'); if (!b) return; const r = rows.find(x => String(x.id) === b.dataset.load); $('#fs').date.value = r.snapshot_date; $('#fs').val.value = r.metric_value; $('#fs').note.value = r.notes || '' } };
    $('#fs').item.onchange = load; await load();
    $('#fs').onsubmit = async e => { e.preventDefault(); const f = e.target, it = allIts.find(i => i.id === f.item.value); if (!it) return; if (!confirm(A('Overwrite or create a snapshot for the selected date?'))) return;
      const { error } = await sb.from('streaming_snapshots').upsert({ tracked_item_id: it.id, metric_type: metric(it.platform), metric_value: parseInt(f.val.value, 10), snapshot_date: f.date.value, source: 'MANUAL', collection_status: 'corrected', notes: f.note.value || null, recorded_at: new Date().toISOString(), created_by: session.user.id }, { onConflict: 'tracked_item_id,metric_type,snapshot_date' });
      if (!err(error)) { alert(A('Manual snapshot saved.')); load() } };
  }

  if (section === 'system' && sub === 'csv') {
    P.innerHTML = `<h3>${A('Import / export CSV')}</h3><div class=card><b>${A('Export full history')}</b><p class=mut>${A('Columns: platform, external_id, title, snapshot_date, metric_value, source, status.')}</p><button id=xp type=button>${A('Export CSV')}</button></div><br><div class=card><b>${A('Import history data')}</b><p class=mut>${A('Only import data from reliable sources. The item must be added first.')}</p><input type=file id=fl accept=".csv"> <button id=ip type=button>${A('Import CSV')}</button><p id=rp></p></div>`;
    $('#xp').onclick = async () => { const m = Object.fromEntries(allIts.map(i => [i.id, i])), { data, error } = await sb.from('streaming_snapshots').select('*').order('snapshot_date'); if (error) return alert(error.message);
      dl('sangwon-snapshots.csv', 'platform,external_id,title,snapshot_date,metric_value,source,status\n' + (data || []).map(s => { const i = m[s.tracked_item_id]; return i ? [i.platform, i.external_id, i.title, s.snapshot_date, s.metric_value, s.source, s.collection_status].map(csvCell).join(',') : '' }).filter(Boolean).join('\n')) };
    $('#ip').onclick = async () => { const f = $('#fl').files[0]; if (!f) return alert(A('Choose a CSV file.')); if (f.size > 1.5 * 1024 * 1024) return alert(A('File is too large (max 1.5 MB).'));
      const L = (await f.text()).replace(/\r/g, '').split('\n').filter(Boolean), H = L.shift().split(',').map(s => s.trim()); if (['platform', 'external_id', 'snapshot_date', 'metric_value'].some(c => !H.includes(c))) return alert(A('Missing required columns.'));
      const ok = [], bad = []; L.forEach((l, n) => { const c = l.split(','), o = Object.fromEntries(H.map((h, i) => [h, (c[i] || '').trim()])), it = allIts.find(i => i.platform === o.platform && i.external_id === o.external_id); if (it && /^\d{4}-\d{2}-\d{2}$/.test(o.snapshot_date) && /^\d+$/.test(o.metric_value)) ok.push({ tracked_item_id: it.id, metric_type: metric(it.platform), metric_value: +o.metric_value, snapshot_date: o.snapshot_date, source: 'MANUAL', collection_status: 'corrected', notes: 'CSV import', created_by: session.user.id }); else bad.push(n + 2) });
      for (let i = 0; i < ok.length; i += 500) { const { error } = await sb.from('streaming_snapshots').upsert(ok.slice(i, i + 500), { onConflict: 'tracked_item_id,metric_type,snapshot_date' }); if (err(error)) return }
      $('#rp').innerHTML = `${A('Imported {0} rows.', ok.length)}${bad.length ? ` <span class=err>${A('Skipped rows:')} ${bad.slice(0, 30).join(', ')}</span>` : ''}` };
  }

  if (section === 'system' && sub === 'milestones') {
    const { data: ms, error } = await sb.from('milestones').select('*,tracked_items(title)').order('threshold'); if (error) throw error;
    P.innerHTML = `<h3>${A('Milestones')}</h3><form id=fm class=f><select name=item><option value="">${A('All (global)')}</option>${opts()}</select><input name=label placeholder="${A('Milestone name, e.g. 1 million')}" required maxlength=60><input type=number min=1 name=th placeholder="${A('Threshold')}" required><button>${A('Add milestone')}</button></form><div class=sc><table>${(ms || []).map(m => `<tr><td>${esc(m.label)}</td><td>${fmt(m.threshold)}</td><td>${esc(m.tracked_items?.title || A('Global'))}</td><td>${m.reached_at ? '✓ ' + new Date(m.reached_at).toLocaleDateString(numLocale()) : A('Not reached')}</td><td><button class=d type=button data-delete-ms="${esc(m.id)}">${A('Delete')}</button></td></tr>`).join('')}</table></div>`;
    $('#fm').onsubmit = async e => { e.preventDefault(); const f = e.target; if (!err((await sb.from('milestones').insert({ tracked_item_id: f.item.value || null, label: f.label.value.trim(), threshold: +f.th.value })).error)) adminPage('system', 'milestones') };
    P.onclick = async e => { const b = e.target.closest('[data-delete-ms]'); if (b && await ask(A('Delete this milestone?')) && !err((await sb.from('milestones').delete().eq('id', b.dataset.deleteMs)).error)) adminPage('system', 'milestones') };
  }

  if (section === 'system' && sub === 'sync') {
    const { data: lg, error } = await sb.from('sync_logs').select('*,tracked_items(title,platform)').order('id', { ascending: false }).limit(100); if (error) throw error;
    P.innerHTML = `<div class=admin-page-heading><div><h3>${A('Sync & logs')}</h3><p class=mut>${A('Track each run and each item.')}</p></div><button id=sy type=button>${A('Sync now')}</button></div><p id=sr class=notice>${A('Automatic sync runs at 00:05; a catch-up job runs periodically. Check the logs below for the real status.')}</p><div class=sc><table><tr><th>${A('Time')}</th><th>${A('Type')}</th><th>${A('Platform / item')}</th><th>${A('Status')}</th><th>${A('Details')}</th></tr>${(lg || []).map(l => `<tr><td>${l.started_at ? new Date(l.started_at).toLocaleString(numLocale()) : '—'}</td><td>${l.kind === 'run' ? A('Summary') : A('Per item')}</td><td>${esc(l.tracked_items?.platform || '')} ${esc(l.tracked_items?.title || '')}</td><td class="${l.status === 'success' ? 'ok' : l.status === 'failed' ? 'err' : ''}">${esc(l.status)}</td><td class=mut>${esc(l.message || '')}</td></tr>`).join('') || `<tr><td colspan=5 class=mut>${A('No logs yet.')}</td></tr>`}</table></div>`;
    $('#sy').onclick = async () => { const b = $('#sy'), out = $('#sr'); b.disabled = true; b.textContent = A('Syncing…'); out.textContent = A('Calling the daily-sync function…');
      try { const j = await callFn('daily-sync', { only_missing: false }); out.textContent = A('Done: {0} succeeded, {1} failed, {2} deferred to the next run.', j.ok || 0, j.failed || 0, j.deferred || 0); setTimeout(() => adminPage('system', 'sync'), 1200) }
      catch (e) { out.innerHTML = `<span class=err>${esc(A('Error: {0}', e.message))}</span>` } finally { b.disabled = false; b.textContent = A('Sync now') } };
  }

  if (section === 'system' && sub === 'settings') {
    const { data: st, error } = await sb.from('site_settings').select('*'); if (error) throw error; const g = k => st?.find(s => s.key === k)?.value || '';
    P.innerHTML = `<h3>${A('Website settings')}</h3><form id=ff class=f style="flex-direction:column;max-width:480px"><label>${A('Website name')}<input name=site_title maxlength=80 value="${esc(g('site_title'))}"></label><label>${A('Short description')}<input name=site_description maxlength=200 value="${esc(g('site_description'))}"></label><button>${A('Save settings')}</button></form>`;
    $('#ff').onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target); if (!err((await sb.from('site_settings').upsert(['site_title', 'site_description'].map(k => ({ key: k, value: String(f.get(k) || '').trim(), is_public: true })))).error)) { alert(A('Saved.')); applySettings() } };
  }
}
async function applySettings() { const { data } = await sb.from('site_settings').select('*').eq('key', 'site_title').maybeSingle(); const old = /^SANGWON Streaming Archive$/i; if (data?.value && !old.test(data.value.trim())) setSiteTitle(data.value) }
let partyDone = false;

function initReveal() {
  const els = [...app.querySelectorAll('.reveal')];
  if (!els.length) return;
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach(el => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
  els.forEach(el => io.observe(el));
}

function afterRender() {
  initReveal();
  runCounts(app);
  const b = $('#msb');
  if (b) { const go = () => celebrate(), k = 'sw-ms-' + b.dataset.key; b.onclick = go;
    let seen = null; try { seen = localStorage.getItem(k) } catch {}
    if (!seen) { setTimeout(go, 700); try { localStorage.setItem(k, '1') } catch {} } }
  if (!partyDone && /[?&]party=1/.test(location.search)) { partyDone = true; setTimeout(celebrate, 800) }
}
const NAV = [['', 'nav_home', 'home'], ['soundcloud', 'nav_sc', 'cloud'], ['youtube', 'nav_yt', 'video']];
async function route() {
  const parts = location.hash.slice(2).split('/');
  const [a, b, c] = parts;
  $('#nav').innerHTML = NAV.map(([h, k, ic]) => `<a href="#/${h}" class="${(a || '') === h ? 'on' : ''}"${(a || '') === h ? ' aria-current="page"' : ''}>${ICON[ic]}<span>${t(k)}</span></a>`).join('');
  document.body.classList.toggle('is-admin', a === 'admin');
  try { if (!a) await overview(); else if (a === 'soundcloud' || a === 'youtube') await list(a); else if (a === 'item') await detail(b); else if (a === 'admin') await adminPage(b || 'dashboard', c || ''); else app.innerHTML = `<p>${t('page_nf')}</p>`; if (a !== 'admin') afterRender() }
  catch (e) { console.error(e); app.innerHTML = `<div class="notice err">${a === 'admin' ? esc(e.message) : t('load_err')}</div>` }
  if (a !== prevA) { window.scrollTo(0, 0); prevA = a }
}
let prevA = null;

const LK = 'sw-lg';
const loginState = () => { try { return JSON.parse(localStorage.getItem(LK)) || { n: 0, until: 0, lv: 0 } } catch { return { n: 0, until: 0, lv: 0 } } };
const loginLock = () => Math.max(0, Math.ceil((loginState().until - Date.now()) / 1000));
const loginFail = () => { const s = loginState(); s.n++; if (s.n >= 5) { s.lv = Math.min(s.lv + 1, 5); s.until = Date.now() + Math.min(30 * 60, 60 * Math.pow(2, s.lv)) * 1000; s.n = 0 } try { localStorage.setItem(LK, JSON.stringify(s)) } catch {} };
const loginOk = () => { try { localStorage.removeItem(LK) } catch {} };
(() => {
  const IDLE = 20 * 60 * 1000, KEY = 'sw-last'; let lastWrite = 0;
  const ss = (() => { try { return sessionStorage } catch { return null } })();
  const touch = () => { const n = Date.now(); if (n - lastWrite < 5000) return; lastWrite = n; try { ss?.setItem(KEY, String(n)) } catch {} };
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(ev => addEventListener(ev, touch, { passive: true })); touch();
  setInterval(async () => {
    try {
      const { data } = await sb.auth.getSession(); if (!data?.session) return;
      const last = Number(ss?.getItem(KEY) || Date.now());
      if (Date.now() - last > IDLE) { await sb.auth.signOut(); location.hash = '#/admin'; location.reload() }
    } catch {}
  }, 30000);
})();
initUi(); onUiChange(() => route());
$('#dno').textContent = t('dlg_no'); $('#dyes').textContent = t('dlg_yes');
addEventListener('hashchange', route); applySettings(); route();