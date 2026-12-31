/* Live info slides. Plain browser JavaScript, no build step, no API keys.
   Data sources (all free, no sign-up, called straight from the TV's browser):
     weather   Open-Meteo            https://open-meteo.com
     headlines Google News search RSS, read through rss2json.com (RSS can't be read cross-site directly)
     born      Wikipedia "On this day" feed
   Every source is optional: a card whose data can't load is skipped, and the last good
   data is kept on the TV so a short outage doesn't blank anything. */
(function () {
'use strict';

var OFFICES = {
  'ann-arbor':       { name: 'Ann Arbor',       lat: 42.2808, lon: -83.7430, news: '"Ann Arbor"' },
  'west-bloomfield': { name: 'West Bloomfield', lat: 42.5689, lon: -83.3830, news: '"West Bloomfield" OR Oakland County Michigan' },
  'east-lansing':    { name: 'East Lansing',    lat: 42.7370, lon: -84.4839, news: '"East Lansing" OR Lansing Michigan' },
  'macomb':          { name: 'Macomb',          lat: 42.6670, lon: -82.9180, news: '"Macomb County" Michigan' }
};
var TZ = 'America/Detroit';
var ALL_CARDS = ['today', 'insurance', 'news', 'fun', 'research', 'history', 'born'];

// Yearly insurance reminder. Wording changes by itself on newYear; the card disappears after lastDay.
// Dates are office time, YYYY-MM-DD. To reuse it next year, change the three dates and the year in the text.
var INSURANCE = {
  firstDay: '2026-12-29', newYear: '2027-01-01', lastDay: '2027-01-31',
  before: { h: '2027 will be here soon', p: 'Please give us your updated insurance information before your first appointment in January.' },
  after: { h: 'Welcome to 2027', p: 'If you haven’t yet, please give us your updated insurance information before your first appointment in January.' }
};

// Headlines with any of these words are left out. A waiting room for mental health care
// is no place for crime, death or disaster news.
var SKIP_WORDS = ['kill', 'dead', 'death', 'dies', 'died', 'dying', 'fatal', 'shoot', 'shot', 'gun', 'stab', 'murder', 'homicide',
  'suicid', 'overdose', 'assault', 'abuse', 'rape', 'sexual', 'arrest', 'charged', 'charges', 'court', 'trial', 'lawsuit', 'sue',
  'police', 'crash', 'injur', 'victim', 'war', 'attack', 'missing', 'body', 'bodies', 'crime', 'criminal', 'prison', 'jail',
  'sentenc', 'hospitalized', 'cancer', 'obituar', 'funeral', 'tragedy', 'tragic', 'threat', 'lockdown', 'bomb', 'hostage',
  'drown', 'fire', 'blaze', 'explos', 'terror', 'violence', 'violent', 'stolen', 'robbery', 'fraud', 'scam', 'layoff', 'laid off',
  'opioid', 'fentanyl', 'drug', 'trump', 'biden', 'election', 'ice raid', 'deport', 'protest', 'storm warning', 'emergency'];

var qs = new URLSearchParams(location.search);
var OFFICE_KEY = OFFICES[qs.get('office')] ? qs.get('office') : 'ann-arbor';
var OFFICE = OFFICES[OFFICE_KEY];
var PER = Math.max(6, Math.min(120, parseInt(qs.get('per'), 10) || 15));
var EMBED = qs.get('embed') === '1';
var WANT = (qs.get('cards') || '').split(',').filter(function (c) { return ALL_CARDS.indexOf(c) >= 0; });
if (!WANT.length) WANT = ALL_CARDS.slice();

function $(s) { return document.querySelector(s); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
var store = {
  get: function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
  set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------- time (always office time, whatever the TV's clock zone) ---------- */
function parts(d) {
  var o = {};
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })
      .formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
  } catch (e) {
    var w = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], m = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var h = d.getHours();
    o = { weekday: w[d.getDay()], month: m[d.getMonth()], day: String(d.getDate()), year: String(d.getFullYear()), hour: String(h % 12 || 12), minute: ('0' + d.getMinutes()).slice(-2), dayPeriod: h < 12 ? 'AM' : 'PM' };
  }
  return o;
}
function monthNum(name) { return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].indexOf(name) + 1; }
function todayKey() { var p = parts(new Date()); return p.year + '-' + ('0' + monthNum(p.month)).slice(-2) + '-' + ('0' + p.day).slice(-2); }
// Same number for everyone on the same date, so all TVs agree on the fact of the day.
function dayNumber() { var k = todayKey().split('-'); return Math.floor(Date.UTC(+k[0], +k[1] - 1, +k[2]) / 86400000); }
function pick(list, salt) { return list.length ? list[(dayNumber() + (salt || 0)) % list.length] : null; }
function tickClock() { var p = parts(new Date()); $('#clock').textContent = p.hour + ':' + p.minute + ' ' + (p.dayPeriod || ''); }

/* ---------- fetching with a timeout and a saved copy ---------- */
function getJSON(url, ms) {
  var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  var t = setTimeout(function () { if (ctl) ctl.abort(); }, ms || 9000);
  return fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
    clearTimeout(t);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }, function (e) { clearTimeout(t); throw e; });
}
// Returns saved data at once if fresh; otherwise fetches, saves, and falls back to the old copy.
function cached(key, maxAgeMin, load) {
  var saved = store.get(key);
  if (saved && Date.now() - saved.t < maxAgeMin * 60000) return Promise.resolve(saved.v);
  return load().then(function (v) {
    if (v != null) store.set(key, { t: Date.now(), v: v });
    return v;
  }).catch(function () { return saved && Date.now() - saved.t < 24 * 3600000 ? saved.v : null; });
}

var DATA = { wx: null, news: null, born: null };

function loadWeather() {
  var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + OFFICE.lat + '&longitude=' + OFFICE.lon +
    '&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max' +
    '&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=' + encodeURIComponent(TZ) + '&forecast_days=3';
  return cached('live.wx.' + OFFICE_KEY, 20, function () { return getJSON(url); }).then(function (v) { DATA.wx = v; });
}

function cleanHeadline(t) { return String(t || '').replace(/\s+/g, ' ').trim(); }
function gentle(t) {
  var s = ' ' + t.toLowerCase() + ' ';
  return !SKIP_WORDS.some(function (w) { return s.indexOf(w) >= 0; });
}
function loadNews() {
  if (WANT.indexOf('news') < 0) return Promise.resolve();
  var rss = 'https://news.google.com/rss/search?q=' + encodeURIComponent(OFFICE.news + ' when:3d') + '&hl=en-US&gl=US&ceid=US:en';
  var url = 'https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(rss);
  return cached('live.news.' + OFFICE_KEY, 45, function () {
    return getJSON(url).then(function (j) {
      if (!j || j.status !== 'ok' || !j.items) throw new Error('no feed');
      var seen = {}, out = [];
      j.items.forEach(function (it) {
        var title = cleanHeadline(it.title), src = '';
        var m = title.match(/^(.*)\s+-\s+([^-]{2,60})$/);   // Google News titles end in " - Source"
        if (m) { title = m[1]; src = m[2]; }
        var k = title.toLowerCase().slice(0, 40);
        if (!title || seen[k] || !gentle(title) || title.length > 120) return;
        seen[k] = true;
        out.push({ t: title, s: src });
      });
      return out.slice(0, 3);
    });
  }).then(function (v) { DATA.news = v; });
}

var BORN_ROLE = /(psycholog|psychiatr|neuroscien|scientist|physicist|chemist|biologist|astronomer|mathematician|inventor|engineer|astronaut|physician|nurse|author|writer|novelist|poet|playwright|composer|musician|singer|songwriter|pianist|painter|artist|sculptor|photographer|architect|explorer|naturalist|aviator|philosopher|educator|illustrator|cartoonist|animator|actor|actress|comedian|director|filmmaker|athlete|olympi)/i;
function loadBorn() {
  if (WANT.indexOf('born') < 0) return Promise.resolve();
  var k = todayKey().split('-');
  var url = 'https://en.wikipedia.org/api/rest_v1/feed/onthisday/births/' + k[1] + '/' + k[2];
  return cached('live.born.' + k[1] + k[2], 7 * 24 * 60, function () {
    return getJSON(url).then(function (j) {
      var list = (j && j.births || []).map(function (b) {
        var p = (b.pages || [])[0] || {};
        return {
          y: b.year, name: (p.titles && p.titles.normalized) || '', desc: p.description || '',
          extract: p.extract || '', img: (p.thumbnail && p.thumbnail.source) || '', url: (p.content_urls && p.content_urls.desktop && p.content_urls.desktop.page) || ''
        };
      }).filter(function (b) {
        return b.name && b.img && b.desc && b.y > 1500 && b.y < new Date().getFullYear() - 18 &&
          BORN_ROLE.test(b.desc) && gentle(b.desc + ' ' + b.name) && !/politician|military|general|soldier|king|queen|prince|princess|emperor|criminal|bishop|cardinal|pope/i.test(b.desc);
      });
      return list.slice(0, 12);
    });
  }).then(function (v) { DATA.born = v; });
}

/* ---------- weather words and pictures ---------- */
function wxInfo(code, day) {
  if (code === 0) return [day ? 'Sunny' : 'Clear', day ? 'sun' : 'moon'];
  if (code === 1) return [day ? 'Mostly sunny' : 'Mostly clear', day ? 'sun' : 'moon'];
  if (code === 2) return ['Partly cloudy', day ? 'partly' : 'cloud'];
  if (code === 3) return ['Cloudy', 'cloud'];
  if (code === 45 || code === 48) return ['Foggy', 'fog'];
  if (code >= 51 && code <= 57) return ['Drizzle', 'rain'];
  if (code >= 61 && code <= 67) return [code >= 66 ? 'Freezing rain' : code === 65 ? 'Heavy rain' : 'Rain', 'rain'];
  if (code >= 71 && code <= 77) return [code === 75 ? 'Heavy snow' : code === 71 ? 'Light snow' : 'Snow', 'snow'];
  if (code >= 80 && code <= 82) return ['Showers', 'rain'];
  if (code === 85 || code === 86) return ['Snow showers', 'snow'];
  if (code >= 95) return ['Thunderstorms', 'storm'];
  return ['', 'cloud'];
}
function icon(kind) {
  var sun = '<circle cx="50" cy="50" r="20" fill="#F2C48D"/><g stroke="#F2C48D" stroke-width="6" stroke-linecap="round"><path d="M50 10v10M50 80v10M10 50h10M80 50h10M22 22l7 7M71 71l7 7M22 78l7-7M71 29l7-7"/></g>';
  var cloud = '<path d="M30 78h42a17 17 0 0 0 0-34 24 24 0 0 0-45 6A14 14 0 0 0 30 78z" fill="#E9E4DE"/>';
  var drops = '<g stroke="#9CC3E0" stroke-width="6" stroke-linecap="round"><path d="M36 86l-4 8M52 86l-4 8M68 86l-4 8"/></g>';
  var flakes = '<g fill="#FFFFFF"><circle cx="34" cy="90" r="4.5"/><circle cx="52" cy="94" r="4.5"/><circle cx="70" cy="90" r="4.5"/></g>';
  var bolt = '<path d="M54 80l-12 16h10l-4 12 14-18H52l4-10z" fill="#F2C48D"/>';
  var g = {
    sun: sun,
    moon: '<path d="M62 18a32 32 0 1 0 22 50A26 26 0 0 1 62 18z" fill="#E9E4DE"/>',
    partly: '<g transform="translate(14 -10) scale(.8)">' + sun + '</g>' + cloud,
    cloud: cloud,
    fog: '<g stroke="#E9E4DE" stroke-width="7" stroke-linecap="round"><path d="M18 40h64M26 56h56M18 72h56"/></g>',
    rain: '<g transform="translate(0 -8)">' + cloud + '</g>' + drops,
    snow: '<g transform="translate(0 -8)">' + cloud + '</g>' + flakes,
    storm: '<g transform="translate(0 -12)">' + cloud + '</g>' + bolt
  }[kind] || cloud;
  return '<svg viewBox="0 0 100 110" aria-hidden="true">' + g + '</svg>';
}
function shortDay(iso) {
  var d = new Date(iso + 'T12:00:00Z');
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getUTCDay()];
}

/* ---------- cards ---------- */
function greeting() {
  var p = parts(new Date()), h = parseInt(p.hour, 10) % 12 + (p.dayPeriod === 'PM' ? 12 : 0);
  var part = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  return part + '. Thanks for being here.';
}
var BUILD = {
  today: function () {
    var p = parts(new Date()), wx = DATA.wx, side = '';
    if (wx && wx.current && wx.daily) {
      var c = wx.current, d = wx.daily, info = wxInfo(c.weather_code, c.is_day), days = '';
      for (var i = 1; i < Math.min(3, d.time.length); i++) {
        days += '<div class="day"><b>' + shortDay(d.time[i]) + '</b>' + Math.round(d.temperature_2m_max[i]) + '° / ' + Math.round(d.temperature_2m_min[i]) + '° · ' + esc(wxInfo(d.weather_code[i], 1)[0]) + '</div>';
      }
      var rain = d.precipitation_probability_max && d.precipitation_probability_max[0];
      side = '<div class="wx"><div class="now">' + icon(info[1]) + '<span class="temp">' + Math.round(c.temperature_2m) + '°</span></div>' +
        '<div class="cond">' + esc(info[0]) + '</div>' +
        '<div class="hl">High ' + Math.round(d.temperature_2m_max[0]) + '° · Low ' + Math.round(d.temperature_2m_min[0]) + '°' +
        (rain != null && rain >= 30 ? ' · ' + rain + '% chance of ' + (c.temperature_2m <= 34 ? 'snow' : 'rain') : '') + '</div>' +
        (days ? '<div class="days">' + days + '</div>' : '') +
        '<div class="where">' + esc(OFFICE.name) + ' weather</div></div>';
    }
    return { cls: 'dark', html: '<div class="today"><div><div class="eyebrow">Today</div><div class="date"><span>' + esc(p.weekday) + ',</span><br><span>' + esc(p.month) + ' ' + esc(p.day) + '</span></div>' +
      '<div class="year">' + esc(p.year) + '</div><div class="greet">' + esc(greeting()) + '</div></div>' + side + '</div>' };
  },
  insurance: function () {
    var k = todayKey();
    if (k < INSURANCE.firstDay || k > INSURANCE.lastDay) return null;
    var m = k < INSURANCE.newYear ? INSURANCE.before : INSURANCE.after;
    return { cls: 'navy', html: '<div class="eyebrow">Insurance reminder</div><div class="grow remind"><div><div class="big">' + esc(m.h) + '</div><p class="ask">' + esc(m.p) + '</p></div><img src="insurance-card.svg" alt=""></div>' };
  },
  news: function () {
    var n = DATA.news;
    if (!n || n.length < 2) return null;
    return { cls: 'light', html: '<div class="eyebrow">Around ' + esc(OFFICE.name) + '</div><div class="grow"><ul class="heads">' +
      n.map(function (h) { return '<li><div><b>' + esc(h.t) + '</b>' + (h.s ? '<span>' + esc(h.s) + '</span>' : '') + '</div></li>'; }).join('') +
      '</ul></div><div class="credit">Local headlines from Google News</div>' };
  },
  fun: function () {
    var f = pick(window.LIVE_FACTS.fun, 0);
    return f && { cls: 'navy', html: '<div class="eyebrow">Fun fact of the day</div><div class="grow"><p class="fact' + (f.length > 150 ? ' long' : '') + '">' + esc(f) + '</p></div>' };
  },
  research: function () {
    var f = pick(window.LIVE_FACTS.research, 3);
    return f && { cls: 'light', html: '<div class="eyebrow">Mental health research</div><div class="grow"><p class="fact' + (f.t.length > 150 ? ' long' : '') + '">' + esc(f.t) + '</p><p class="src">' + esc(f.s) + '</p></div>' };
  },
  history: function () {
    var f = pick(window.LIVE_FACTS.history, 7);
    return f && { cls: 'dark', html: '<div class="eyebrow">From the history of psychology</div><div class="grow"><div class="yr">' + esc(f.y) + '</div><p class="fact' + (f.t.length > 150 ? ' long' : '') + '">' + esc(f.t) + '</p></div>' };
  },
  born: function () {
    var b = pick(DATA.born || [], 0);
    if (!b) return null;
    var p = parts(new Date());
    var desc = b.desc.charAt(0).toUpperCase() + b.desc.slice(1);
    return { cls: 'light', html: '<div class="eyebrow">Born on this day</div><div class="born"><div class="pic" style="background-image:url(\'' + esc(b.img) + '\')"></div><div>' +
      '<div class="name">' + esc(b.name) + '</div><div class="yrs">' + esc(p.month) + ' ' + esc(p.day) + ', ' + esc(b.y) + '</div>' +
      '<p class="desc">' + esc(desc) + '</p><p class="src">From Wikipedia</p></div></div>' };
  }
};

/* ---------- rotation ---------- */
var FIRST = ['today', 'insurance'];   // shown in every break on the TV
var order = [], idx = -1, timer = null;
function build() {
  order = WANT.filter(function (k) { return !!BUILD[k](); });
  if (!order.length) order = ['today'];
}
function startIndex() {
  if (!EMBED) return 0;
  // On the TV: always open on Today (and the insurance reminder while it runs), then continue
  // the rest from where the last break stopped.
  var rest = order.filter(function (k) { return FIRST.indexOf(k) < 0; });
  var last = store.get('live.last'), at = rest.indexOf(last);
  var sequence = order.filter(function (k) { return FIRST.indexOf(k) >= 0; }).concat(rest.slice(at + 1), rest.slice(0, at + 1));
  order = sequence;
  return 0;
}
function show(i) {
  var key = order[i], card = BUILD[key]();
  if (!card) { card = BUILD.today(); key = 'today'; }
  var box = $('#cards'), old = box.querySelector('.card.on');
  var el = document.createElement('section');
  el.className = 'card ' + card.cls; el.setAttribute('data-card', key);
  el.innerHTML = card.html;
  box.appendChild(el);
  // force layout so the fade runs
  void el.offsetWidth; el.classList.add('on');
  if (old) { old.classList.remove('on'); setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, 1000); }
  var dark = card.cls !== 'light';
  $('#top').className = 'top ' + (dark ? 'on-dark' : 'on-light');
  $('#dots').className = 'dots ' + (dark ? 'on-dark' : 'on-light');
  $('#dots').innerHTML = order.map(function (_, j) { return '<i' + (j === i ? ' class="on"' : '') + '></i>'; }).join('');
  if (FIRST.indexOf(key) < 0) store.set('live.last', key);
}
function next() {
  clearTimeout(timer);
  idx = (idx + 1) % order.length;
  if (idx === 0 && !EMBED) build();
  show(idx);
  timer = setTimeout(next, PER * 1000);
}

function fit() {
  var s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
  // #canvas sits at the screen's center; scale it, then pull it back by half its scaled size.
  $('#canvas').style.transform = 'translate(-' + (960 * s) + 'px,-' + (540 * s) + 'px) scale(' + s + ')';
}

function refreshData() { return Promise.all([loadWeather(), loadNews(), loadBorn()].map(function (p) { return p.catch(function () {}); })); }

function start() {
  $('#brand').textContent = 'Joy Mental Health Group · ' + OFFICE.name;
  fit(); window.addEventListener('resize', fit);
  tickClock(); setInterval(tickClock, 5000);
  build(); idx = startIndex() - 1;
  // Show Today right away (with saved weather if any), then fill in fresh data as it arrives.
  next();
  refreshData().then(function () {
    var cur = order[idx];
    build();
    if (EMBED) { startIndex(); }
    idx = Math.max(0, order.indexOf(cur));
    if (cur === 'today') show(idx);   // repaint Today with fresh weather
  });
  if (!EMBED) setInterval(refreshData, 15 * 60000);
}
start();
})();
