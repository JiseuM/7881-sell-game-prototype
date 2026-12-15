/* =========================================================
   5160 优化APP「我要卖」· 选择游戏页交互
   ========================================================= */

const $ = function (sel, root) { return (root || document).querySelector(sel); };
const $$ = function (sel, root) {
  return Array.prototype.slice.call((root || document).querySelectorAll(sel));
};

const HISTORY_KEY = 'sell5160.history.v3';
const ORDER_KEY = 'sell5160.moduleOrder.v2';
const DEFAULT_ORDER = ['hot', 'guess', 'history'];
const MODULE_LABEL = { hot: '热门推荐', guess: '猜你想卖', history: '历史发布' };
const SEED_HISTORY = HISTORY_SEED.slice();

const state = {
  tab: 'all',
  q: '',
  history: loadHistory(),
  order: loadOrder(),
  visible: [],
  moduleTab: 'hot',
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

/* Tab 顺序：缺失/重复/未知模块一律回落默认顺序 */
function loadOrder() {
  try {
    const raw = JSON.parse(localStorage.getItem(ORDER_KEY) || 'null');
    if (Array.isArray(raw)) {
      const valid = [];
      raw.forEach(function (k) {
        if (MODULE_LABEL[k] && valid.indexOf(k) < 0) valid.push(k);
      });
      DEFAULT_ORDER.forEach(function (k) {
        if (valid.indexOf(k) < 0) valid.push(k);
      });
      if (valid.length === DEFAULT_ORDER.length) return valid;
    }
  } catch (e) {}
  return DEFAULT_ORDER.slice();
}

function saveOrder() {
  try { localStorage.setItem(ORDER_KEY, JSON.stringify(state.order)); } catch (e) {}
}

function gameById(id) {
  return GAMES.filter(function (g) { return g.id === id; })[0] || null;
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

function card(g, reason) {
  return '<button class="game" data-act="pick" data-id="' + g.id + '" aria-label="选择 ' + esc(g.name) + '">' +
    '<span class="cover" style="' + coverStyle(g) + '">' +
      (g.hot ? '<span class="badge-hot">HOT</span>' : '') +
      (g.isNew ? '<span class="badge-new">NEW</span>' : '') +
      (g.sync ? '<span class="badge-sync">端手同步</span>' : '') +
      '<span class="abbr">' + esc(g.abbr) + '</span>' +
    '</span>' +
    '<span class="gname">' + esc(g.name) + '</span>' +
    (reason ? '<span class="greason' + (reason === '预发布' ? ' accent' : '') + '">' + esc(reason) + '</span>' : '') +
  '</button>';
}

function renderHistoryPanel(items) {
  if (!items.length) return '';
  return '<ol class="hist-list">' + items.map(function (x, i) {
      return '<li><button class="hist-item" data-act="pick" data-id="' + x.g.id + '" ' +
        'data-path="' + esc(x.path) + '" aria-label="按历史路径发布 ' + esc(x.path) + '">' +
        '<span class="hist-idx">' + (i + 1) + '.</span>' +
        '<span class="hist-path">' + esc(x.path) + '</span>' +
      '</button></li>';
    }).join('') + '</ol>';
}

function renderGuessPanel(items) {
  if (!items.length) return '';
  return '<div class="grid">' +
    items.map(function (x) { return card(x.g, x.reason); }).join('') +
  '</div>';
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

function renderHotPanel(items) {
  if (!items.length) return '';
  return '<div class="grid">' + items.map(card).join('') + '</div>';
}

function renderModuleTabs(visible) {
  return visible.map(function (k) {
    return '<button class="mtab' + (k === state.moduleTab ? ' active' : '') + '" role="tab" ' +
      'aria-selected="' + (k === state.moduleTab) + '" data-act="module-tab" data-key="' + k + '">' +
      MODULE_LABEL[k] + '</button>';
  }).join('') + '<span class="module-tip">长按拖动排序</span>';
}

function renderModules(data) {
  const visible = state.order.filter(function (k) { return data[k].length; });
  state.visible = visible;
  if (!visible.length) return '';
  if (visible.indexOf(state.moduleTab) < 0) state.moduleTab = visible[0];

  const key = state.moduleTab;
  let body = '';
  if (key === 'hot') body = renderHotPanel(data.hot);
  else if (key === 'guess') body = renderGuessPanel(data.guess);
  else body = renderHistoryPanel(data.history);

  return '<section class="section module" id="sec-modules">' +
    '<div class="module-tabs" id="moduleTabs" role="tablist" aria-label="推荐模块">' +
      renderModuleTabs(visible) +
    '</div>' +
    '<div class="module-panel">' + body + '</div>' +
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

  const history = state.history
    .map(function (rec) {
      const g = gameById(rec.id);
      if (!g || !inTab(g)) return null;
      return { g: g, path: rec.path };
    })
    .filter(Boolean)
    .slice(0, 10);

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
  html += renderModules({ hot: hot, guess: guess, history: history });
  html += renderList(list);
  content.innerHTML = html;

  const letters = groupByLetter(list).map(function (gr) { return gr.letter; });
  renderIndex(letters, hot.length > 0);
  updateIndexActive();
}

function renderIndex(letters, hotVisible) {
  const idx = $('#alphaIndex');
  let html = '';
  if (hotVisible) {
    html += '<button class="idx-hot" data-act="jump" data-target="sec-modules" data-module="hot" data-letter="热">热</button>';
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

  const mods = $('#sec-modules');
  if (mods && state.moduleTab === 'hot') {
    const r = mods.getBoundingClientRect();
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
  { key: 'default', title: '默认数据', desc: '三个推荐模块合并为一行 Tab，默认选中热门推荐' },
  { key: 'newuser', title: '新用户空态', desc: '隐藏猜你想卖与历史发布，只剩热门推荐 Tab' },
  { key: 'wow', title: '魔兽系列页签', desc: '前两个模块无数据，合并区只剩历史发布 Tab' },
  { key: 'nohot', title: '无热门推荐', desc: '热门推荐 Tab 隐藏，自动切到猜你想卖' },
  { key: 'clear', title: '清空历史发布', desc: '历史发布 Tab 隐藏，其余 Tab 保留' },
  { key: 'order', title: '恢复默认顺序', desc: '热门推荐 → 猜你想卖 → 历史发布' }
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
  } else if (key === 'order') {
    state.order = DEFAULT_ORDER.slice();
    saveOrder();
  }

  state.scenario = key;
  state.moduleTab = 'hot';
  state.q = '';
  $('#searchInput').value = '';
  saveHistory();
  closeSheet();
  $('#screen').scrollTop = 0;
  render();

  const hit = SCENARIOS.filter(function (s) { return s.key === key; })[0];
  toast(key === 'order' ? '已恢复默认顺序' : '已切换：' + (hit ? hit.title : '演示场景'));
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
    $('#searchInput').value = '';
    $('#screen').scrollTop = 0;
    render();
  } else if (act === 'module-tab') {
    if (suppressTabClick) { suppressTabClick = false; return; }
    if (state.moduleTab === el.dataset.key) return;
    state.moduleTab = el.dataset.key;
    render();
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
    if (el.dataset.module && state.moduleTab !== el.dataset.module) {
      state.moduleTab = el.dataset.module;
      render();
    }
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

/* ---------- 模块 Tab：长按拖动调整顺序 ---------- */
let dragState = null;
let holdTimer = null;
let suppressTabClick = false;

function startTabDrag() {
  if (!dragState) return;
  dragState.active = true;
  suppressTabClick = true;
  document.body.classList.add('tab-drag-mode');
  markDraggingTab();
}

function markDraggingTab() {
  $$('#moduleTabs .mtab').forEach(function (b) {
    b.classList.toggle('dragging', !!dragState && b.dataset.key === dragState.key);
  });
}

function dragToTab(clientX) {
  const tabs = $$('#moduleTabs .mtab');
  if (!tabs.length) return;
  let target = tabs.length - 1;
  tabs.forEach(function (b, i) {
    const r = b.getBoundingClientRect();
    if (clientX < r.left + r.width / 2) target = Math.min(target, i);
  });
  const from = state.order.indexOf(dragState.key);
  if (from < 0) return;
  const next = state.order.slice();
  next.splice(from, 1);
  next.splice(target, 0, dragState.key);
  if (next.join() === state.order.join()) return;
  state.order = next;
  saveOrder();
  state.visible = state.visible.slice().sort(function (a, b) {
    return state.order.indexOf(a) - state.order.indexOf(b);
  });
  const box = $('#moduleTabs');
  if (box) box.innerHTML = renderModuleTabs(state.visible);
  markDraggingTab();
}

function endTabDrag() {
  clearTimeout(holdTimer);
  holdTimer = null;
  const dragged = !!dragState && dragState.active;
  dragState = null;
  document.body.classList.remove('tab-drag-mode');
  $$('#moduleTabs .mtab').forEach(function (b) { b.classList.remove('dragging'); });
  if (dragged) {
    setTimeout(function () { suppressTabClick = false; }, 300);
  }
}

document.addEventListener('pointerdown', function (e) {
  const btn = e.target.closest && e.target.closest('#moduleTabs .mtab');
  if (!btn || (e.pointerType === 'mouse' && e.button !== 0)) return;
  dragState = { key: btn.dataset.key, x0: e.clientX, y0: e.clientY, active: false };
  clearTimeout(holdTimer);
  holdTimer = setTimeout(startTabDrag, 180);
});

document.addEventListener('pointermove', function (e) {
  if (!dragState) return;
  const dx = e.clientX - dragState.x0;
  const dy = e.clientY - dragState.y0;
  if (!dragState.active) {
    /* 竖向位移大于横向：视为页面滚动，放弃排序 */
    if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) { endTabDrag(); return; }
    /* 横向拖动直接进入排序，兼容鼠标快速拖拽 */
    if (Math.abs(dx) > 10) startTabDrag();
    else return;
  }
  e.preventDefault();
  dragToTab(e.clientX);
});

document.addEventListener('pointerup', endTabDrag);
document.addEventListener('pointercancel', endTabDrag);

render();
