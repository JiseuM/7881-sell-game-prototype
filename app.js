/* =========================================================
   5160 优化APP「我要卖」· 选择游戏页交互
   ========================================================= */

const $ = function (sel, root) { return (root || document).querySelector(sel); };
const $$ = function (sel, root) {
  return Array.prototype.slice.call((root || document).querySelectorAll(sel));
};

const HISTORY_KEY = 'sell5160.history.v3';
const SEED_HISTORY = HISTORY_SEED.slice();

const state = {
  tab: 'all',
  q: '',
  history: loadHistory(),
  historyMode: 'peek',
  hotOff: false,
  guessOff: false,
  scenario: 'default',
  pendingId: null,
  pendingPath: ''
};

function loadHistory() {
  try {
    const raw = JSON.parse(localStorage.getItem(HISTORY_KEY) || 'null');
    if (Array.isArray(raw)) {
      return raw.filter(function (x) {
        return x && typeof x.id === 'string' && typeof x.path === 'string';
      }).slice(0, 10);
    }
  } catch (e) {}
  return SEED_HISTORY.slice();
}

function saveHistory() {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(state.history)); } catch (e) {}
}

function gameById(id) {
  return GAMES.filter(function (g) { return g.id === id; })[0] || null;
}

/* 历史发布只记录非账号类发布路径 */
function isAccountPath(path) {
  return String(path).split('/').some(function (part) {
    return part.indexOf('账号') > -1;
  });
}

function inTab(g) {
  return g.tabs.indexOf(state.tab) > -1;
}

function esc(v) {
  return String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const ICONS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>'
};

function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + '</svg>';
}

function coverStyle(g) {
  return 'background:linear-gradient(135deg,' + g.colors[0] + ',' + g.colors[1] + ')';
}

function card(g) {
  return '<button class="game" data-act="pick" data-id="' + g.id + '" aria-label="选择 ' + esc(g.name) + '">' +
    '<span class="cover" style="' + coverStyle(g) + '">' +
      (g.hot ? '<span class="badge-hot">HOT</span>' : '') +
      (g.isNew ? '<span class="badge-new">NEW</span>' : '') +
      (g.sync ? '<span class="badge-sync">端手同步</span>' : '') +
      '<span class="abbr">' + esc(g.abbr) + '</span>' +
    '</span>' +
    '<span class="gname">' + esc(g.name) + '</span>' +
  '</button>';
}

function renderHistory(items) {
  const expanded = state.historyMode === 'expanded';
  const hidden = state.historyMode === 'hidden';
  return '<section class="section" id="sec-history">' +
    '<button class="sec-head as-btn" data-act="toggle-history" aria-expanded="' + !hidden + '">' +
      '<span class="sec-title">历史发布</span>' +
      '<span class="chev' + (expanded ? ' open' : '') + '">' + icon('down') + '</span>' +
    '</button>' +
    (hidden ? '' :
      '<ol class="hist-list' + (expanded ? ' expanded' : '') + '">' + items.map(function (x, i) {
        return '<li><button class="hist-item" data-act="pick" data-id="' + x.g.id + '" ' +
          'data-path="' + esc(x.path) + '" aria-label="第 ' + (i + 1) + ' 条历史发布 ' + esc(x.path) + '">' +
          '<span class="hist-idx">' + (i + 1) + '.</span>' +
          '<span class="hist-path">' + esc(x.path) + '</span>' +
        '</button></li>';
      }).join('') + '</ol>') +
  '</section>';
}

function renderGuess(items) {
  const scroll = items.length > 5;
  const pages = Math.ceil(items.length / 5);
  const dots = scroll && pages > 1
    ? '<div class="guess-dots">' + Array.apply(null, { length: pages }).map(function (_, i) {
        return '<button class="guess-dot' + (i === 0 ? ' active' : '') + '" data-act="guess-dot" ' +
          'data-page="' + i + '" aria-label="第 ' + (i + 1) + ' 页"></button>';
      }).join('') + '</div>'
    : '';
  return '<section class="section" id="sec-guess">' +
    '<div class="sec-head">' +
      '<span class="sec-title">猜你想卖</span>' +
    '</div>' +
    (scroll
      ? '<div class="guess-wrap"><div class="guess-row">' +
          items.map(function (x) { return card(x.g); }).join('') +
        '</div></div>'
      : '<div class="grid">' +
          items.map(function (x) { return card(x.g); }).join('') +
        '</div>') +
    dots +
  '</section>';
}

const GUESS_PRIORITY = { '预发布': 5, '发布': 4, '估价': 3, '购买': 2, '浏览': 1 };

function buildGuess() {
  const best = {};
  GUESS.forEach(function (x) {
    const priority = GUESS_PRIORITY[x.reason] || 0;
    const cur = best[x.id];
    if (!cur || priority > cur.priority ||
        (priority === cur.priority && x.daysAgo < cur.daysAgo)) {
      best[x.id] = { id: x.id, reason: x.reason, daysAgo: x.daysAgo, priority: priority };
    }
  });
  return Object.keys(best)
    .map(function (id) { return best[id]; })
    .filter(function (x) { return x.daysAgo <= 90; })
    .sort(function (a, b) { return a.daysAgo - b.daysAgo; })
    .map(function (x) { return { g: gameById(x.id), reason: x.reason }; })
    .filter(function (x) { return x.g && inTab(x.g); })
    .slice(0, 10);
}

function renderHot(items) {
  return '<section class="section" id="sec-hot">' +
    '<div class="sec-head">' +
      '<span class="sec-title">热门推荐</span>' +
    '</div>' +
    '<div class="grid">' + items.map(card).join('') + '</div>' +
  '</section>';
}

function groupByLetter(list) {
  const map = {};
  list.forEach(function (g) {
    if (!map[g.letter]) map[g.letter] = [];
    map[g.letter].push(g);
  });
  return Object.keys(map).sort().map(function (letter) {
    return { letter: letter, games: map[letter] };
  });
}

function renderList(list) {
  const groups = groupByLetter(list);
  return '<section class="section" id="sec-list">' +
    '<div class="sec-head">' +
      '<span class="sec-title">全部游戏</span>' +
    '</div>' +
    groups.map(function (gr) {
      return '<div class="letter-group" id="group-' + gr.letter + '">' +
        '<div class="letter-head">' + gr.letter + '</div>' +
        '<div class="grid">' + gr.games.map(card).join('') + '</div>' +
      '</div>';
    }).join('') +
  '</section>';
}

/* 历史发布列表：按页签过滤 + 仅保留非账号路径，最多 10 条 */
function buildHistory() {
  return state.history
    .map(function (rec) {
      const g = gameById(rec.id);
      if (!g || !inTab(g) || isAccountPath(rec.path)) return null;
      return { g: g, path: rec.path };
    })
    .filter(Boolean)
    .slice(0, 10);
}

function renderSearch() {
  const q = state.q.trim().toLowerCase();
  const list = GAMES.filter(function (g) {
    return g.name.toLowerCase().indexOf(q) > -1 || g.letter.toLowerCase() === q;
  });
  if (!list.length) {
    return '<section class="section"><div class="empty">' +
      '<div class="empty-ico">' + icon('search') + '</div>' +
      '没有找到相关游戏<br><span>换个关键词试试</span>' +
    '</div></section>';
  }
  return '<section class="section">' +
    '<div class="sec-head"><span class="sec-title">搜索结果</span></div>' +
    '<div class="grid">' + list.map(card).join('') + '</div>' +
  '</section>';
}

function render() {
  $$('.tab').forEach(function (t) {
    t.classList.toggle('active', t.dataset.tab === state.tab);
  });

  const content = $('#content');

  if (state.q.trim()) {
    content.innerHTML = renderSearch();
    renderIndex([], false);
    return;
  }

  const history = buildHistory();

  const guess = state.guessOff ? [] : buildGuess();

  const hot = state.hotOff ? [] : HOT_IDS
    .map(function (id) { return gameById(id); })
    .filter(function (g) { return g && inTab(g); })
    .slice(0, 10);

  const list = GAMES.filter(inTab).slice().sort(function (a, b) {
    if (a.letter !== b.letter) return a.letter < b.letter ? -1 : 1;
    return a.name.localeCompare(b.name, 'zh');
  });

  let html = '';
  if (history.length) html += renderHistory(history);
  if (guess.length) html += renderGuess(guess);
  if (hot.length) html += renderHot(hot);
  html += renderList(list);
  content.innerHTML = html;

  const letters = groupByLetter(list).map(function (gr) { return gr.letter; });
  renderIndex(letters, hot.length > 0);
  updateIndexActive();

  const guessRow = $('.guess-row');
  if (guessRow) guessRow.addEventListener('scroll', syncGuessHint, { passive: true });
  syncGuessHint();
}

/* 猜你想卖横滑提示：行尾渐隐 + 圆点跟随 */
function syncGuessHint() {
  const row = $('.guess-row');
  if (!row) return;
  const max = row.scrollWidth - row.clientWidth;
  const wrap = row.parentNode;
  if (wrap && wrap.classList.contains('guess-wrap')) {
    wrap.classList.toggle('at-end', max <= 1 || row.scrollLeft >= max - 2);
  }
  const dots = $$('.guess-dot');
  if (!dots.length) return;
  const ratio = max > 1 ? row.scrollLeft / max : 0;
  const active = Math.round(ratio * (dots.length - 1));
  dots.forEach(function (d, i) { d.classList.toggle('active', i === active); });
}

function renderIndex(letters, hotVisible) {
  const idx = $('#alphaIndex');
  let html = '';
  if (hotVisible) {
    html += '<button class="idx-hot" data-act="jump" data-target="sec-hot" data-letter="热">热</button>';
  }
  letters.forEach(function (l) {
    html += '<button data-act="jump" data-target="group-' + l + '" data-letter="' + l + '">' + l + '</button>';
  });
  idx.innerHTML = html;
  idx.hidden = !html;
}

function updateIndexActive() {
  const screen = $('#screen');
  if (!screen) return;
  const line = screen.getBoundingClientRect().top + 88;
  let active = '';

  $$('.letter-group').forEach(function (el) {
    if (el.getBoundingClientRect().top <= line) active = el.id.replace('group-', '');
  });

  const hot = $('#sec-hot');
  if (hot) {
    const r = hot.getBoundingClientRect();
    if (r.top <= line && r.bottom > line) active = '热';
  }

  $$('#alphaIndex button').forEach(function (b) {
    b.classList.toggle('active', b.dataset.letter === active);
  });
}

function openSheet(html) {
  const sheet = $('#sheet');
  sheet.innerHTML = '<div class="sheet-grab"></div>' + html;
  $('#mask').classList.add('show');
  sheet.classList.add('show');
  sheet.scrollTop = 0;
}

function closeSheet() {
  $('#mask').classList.remove('show');
  $('#sheet').classList.remove('show');
}

function openPublish(id, path) {
  const g = gameById(id);
  if (!g) return;
  state.pendingId = id;
  state.pendingPath = path || '';
  const catKey = g.tabs.indexOf('mobile') > -1 ? 'mobile' :
    (g.tabs.indexOf('pc') > -1 ? 'pc' : 'wow');
  const cats = CATEGORIES[catKey];
  const types = g.tabs.filter(function (t) { return t !== 'all'; })
    .map(function (t) { return TAB_LABEL[t]; }).join(' · ');

  $('#pubBody').innerHTML =
    '<div class="pub-game">' +
      '<span class="pub-cover" style="' + coverStyle(g) + '">' + esc(g.abbr) + '</span>' +
      '<div class="pub-game-main">' +
        '<div class="pub-game-name">' + esc(g.name) + '</div>' +
        '<div class="pub-game-meta' + (path ? ' path' : '') + '">' +
          esc(path || (types + (g.sync ? ' · 端手同步' : ''))) +
        '</div>' +
      '</div>' +
      '<span class="pub-badge">已选择</span>' +
    '</div>' +
    '<div class="pub-label">发布类目</div>' +
    '<div class="chips">' +
      cats.map(function (c, i) {
        return '<button class="chip' + (i === 0 ? ' chip-on' : '') + '" data-act="pick-cat">' + c + '</button>';
      }).join('') +
    '</div>' +
    '<div class="pub-label">商品标题</div>' +
    '<label class="pub-input"><input placeholder="请输入商品标题（不预填）"></label>' +
    '<div class="pub-label">出售价格</div>' +
    '<label class="pub-input"><span class="unit">¥</span><input type="number" placeholder="0.00"><span class="unit">元</span></label>' +
    '<div class="pub-note">原型演示：仅选中游戏与发布路径，商品标题、价格不做预填。</div>';

  closeSheet();
  $('#publishView').hidden = false;
  $('#pubBody').scrollTop = 0;
}

function submitPublish() {
  const id = state.pendingId;
  const g = gameById(id);
  if (id) {
    const path = state.pendingPath || (g.name + '/账号/全区/全服');
    state.history = [{ id: id, path: path }].concat(state.history.filter(function (x) {
      return x.path !== path;
    })).slice(0, 10);
    saveHistory();
  }
  state.pendingId = null;
  state.pendingPath = '';
  $('#publishView').hidden = true;
  render();
  toast('发布成功，已加入历史发布（原型演示）' + (g ? ' · ' + g.name : ''));
}

const SCENARIOS = [
  { key: 'default', title: '默认数据', desc: '全部页签；历史发布 / 猜你想卖 / 热门推荐均有数据' },
  { key: 'newuser', title: '新用户空态', desc: '近 90 天无行为：隐藏历史发布与猜你想卖' },
  { key: 'wow', title: '魔兽系列页签', desc: '猜你想卖与热门推荐无数据，自动隐藏并上移' },
  { key: 'nohot', title: '无热门推荐', desc: '游戏库无热门标签：隐藏位置 3' },
  { key: 'clear', title: '清空历史发布', desc: '仅隐藏历史发布，其余模块保留' }
];

function openDemo() {
  openSheet(
    '<div class="demo-head">' +
      '<div>' +
        '<div class="demo-title">演示场景</div>' +
        '<p class="demo-sub">用于验证 Wiki 中的空态与降级规则，切换后立即生效。</p>' +
      '</div>' +
      '<button class="sheet-x" data-act="close-sheet" aria-label="关闭">' + icon('close') + '</button>' +
    '</div>' +
    '<div class="demo-list">' +
      SCENARIOS.map(function (s) {
        return '<button class="demo-opt' + (state.scenario === s.key ? ' active' : '') + '" ' +
          'data-act="scenario" data-scenario="' + s.key + '">' +
          '<span class="dot">' + icon('check') + '</span>' +
          '<span><strong>' + s.title + '</strong><small>' + s.desc + '</small></span>' +
        '</button>';
      }).join('') +
    '</div>'
  );
}

function applyScenario(key) {
  if (key === 'default') {
    state.hotOff = false;
    state.guessOff = false;
    state.history = SEED_HISTORY.slice();
    state.tab = 'all';
  } else if (key === 'newuser') {
    state.hotOff = false;
    state.guessOff = true;
    state.history = [];
    state.tab = 'all';
  } else if (key === 'wow') {
    state.hotOff = false;
    state.guessOff = false;
    state.history = SEED_HISTORY.slice();
    state.tab = 'wow';
  } else if (key === 'nohot') {
    state.hotOff = true;
    state.guessOff = false;
    state.history = SEED_HISTORY.slice();
    state.tab = 'all';
  } else if (key === 'clear') {
    state.hotOff = false;
    state.guessOff = false;
    state.history = [];
  }

  state.scenario = key;
  state.historyMode = 'peek';
  state.q = '';
  $('#searchInput').value = '';
  saveHistory();
  closeSheet();
  $('#screen').scrollTop = 0;
  render();

  const hit = SCENARIOS.filter(function (s) { return s.key === key; })[0];
  toast('已切换：' + (hit ? hit.title : '演示场景'));
}

let toastTimer = null;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
}

/* ---------------- 事件 ---------------- */

document.addEventListener('click', function (e) {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;

  if (act === 'tab') {
    if (state.tab === el.dataset.tab) return;
    state.tab = el.dataset.tab;
    state.q = '';
    state.historyMode = 'peek';
    $('#searchInput').value = '';
    $('#screen').scrollTop = 0;
    render();
  } else if (act === 'guess-dot') {
    const row = $('.guess-row');
    if (!row) return;
    const pages = $$('.guess-dot').length;
    const index = Number(el.dataset.page);
    const max = row.scrollWidth - row.clientWidth;
    row.scrollTo({ left: pages > 1 ? max * index / (pages - 1) : 0, behavior: 'smooth' });
  } else if (act === 'toggle-history') {
    if (buildHistory().length > 2) {
      state.historyMode = state.historyMode === 'expanded' ? 'hidden' : 'expanded';
    } else {
      state.historyMode = state.historyMode === 'hidden' ? 'peek' : 'hidden';
    }
    const top = $('#screen').scrollTop;
    render();
    $('#screen').scrollTop = top;
  } else if (act === 'pick') {
    openPublish(el.dataset.id, el.dataset.path);
  } else if (act === 'close-publish') {
    state.pendingId = null;
    state.pendingPath = '';
    $('#publishView').hidden = true;
  } else if (act === 'submit-publish') {
    submitPublish();
  } else if (act === 'pick-cat') {
    $$('.chip', el.parentNode).forEach(function (c) { c.classList.remove('chip-on'); });
    el.classList.add('chip-on');
  } else if (act === 'close-sheet') {
    closeSheet();
  } else if (act === 'open-demo') {
    openDemo();
  } else if (act === 'scenario') {
    applyScenario(el.dataset.scenario);
  } else if (act === 'jump') {
    const target = document.getElementById(el.dataset.target);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else if (act === 'back') {
    toast('返回首页（原型演示）');
  }
});

$('#searchInput').addEventListener('input', function (e) {
  state.q = e.target.value;
  render();
});

let ticking = false;
$('#screen').addEventListener('scroll', function () {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(function () {
    ticking = false;
    updateIndexActive();
  });
}, { passive: true });

$('#searchInput').addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    state.q = '';
    e.target.value = '';
    e.target.blur();
    render();
  }
});

render();
