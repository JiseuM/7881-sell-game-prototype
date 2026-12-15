/* =========================================================
   5409 优化APP「我要卖」· 选择游戏页 mock 数据
   仅用于原型演示，游戏、排序与行为记录均为假数据
   ========================================================= */

/* id, 名称, 首字母, 页签, HOT 标签, NEW 标签, 端手同步, 封面简称 */
const RAW_GAMES = [
  ['wzry', '王者荣耀', 'W', ['all', 'mobile'], 1, 0, 1, '王者'],
  ['hpjy', '和平精英', 'H', ['all', 'mobile'], 1, 0, 1, '和平'],
  ['ys', '原神', 'Y', ['all', 'mobile'], 1, 0, 1, '原神'],
  ['bhxqtd', '崩坏：星穹铁道', 'B', ['all', 'mobile'], 0, 0, 1, '崩坏'],
  ['hyrz', '火影忍者', 'H', ['all', 'mobile'], 1, 0, 1, '火影'],
  ['dwrg', '第五人格', 'D', ['all', 'mobile'], 0, 0, 0, '第五'],
  ['gy', '光遇', 'G', ['all', 'mobile'], 1, 0, 0, '光遇'],
  ['jcc', '金铲铲之战', 'J', ['all', 'mobile'], 1, 0, 0, '金铲'],
  ['aqtw', '暗区突围', 'A', ['all', 'mobile'], 1, 0, 0, '暗区'],
  ['sjx', '三角洲行动', 'S', ['all', 'mobile'], 1, 0, 0, '三角'],
  ['smzd', '使命召唤手游', 'S', ['all', 'mobile'], 1, 0, 0, '使命'],
  ['sgsh', '三国杀', 'S', ['all', 'mobile'], 1, 0, 0, '三国'],
  ['dzdp', '蛋仔派对', 'D', ['all', 'mobile'], 0, 0, 0, '蛋仔'],
  ['lkow', '洛克王国：世界', 'L', ['all', 'mobile'], 0, 1, 1, '洛克'],
  ['mrfz', '明日方舟', 'M', ['all', 'mobile'], 0, 0, 0, '明日'],
  ['mc', '鸣潮', 'M', ['all', 'mobile'], 1, 0, 1, '鸣潮'],
  ['juesq', '绝区零', 'J', ['all', 'mobile'], 0, 0, 1, '绝区'],
  ['nshsy', '逆水寒手游', 'N', ['all', 'mobile'], 0, 0, 0, '逆水'],
  ['tymddsy', '天涯明月刀手游', 'T', ['all', 'mobile'], 1, 0, 0, '天涯'],
  ['qqfc', 'QQ飞车手游', 'Q', ['all', 'mobile'], 1, 0, 0, '飞车'],
  ['cfshou', '穿越火线：枪战王者', 'C', ['all', 'mobile'], 1, 0, 1, 'CF'],
  ['blct', '部落冲突', 'B', ['all', 'mobile'], 0, 0, 0, '部落'],
  ['sgzzlb', '三国志战略版', 'S', ['all', 'mobile'], 0, 0, 0, '三战'],
  ['slzb', '率土之滨', 'S', ['all', 'mobile'], 0, 0, 0, '率土'],
  ['mhxysy', '梦幻西游手游', 'M', ['all', 'mobile'], 0, 0, 0, '梦幻'],
  ['cszxxd', '超自然行动组', 'C', ['all', 'mobile'], 1, 1, 0, '超自'],
  ['jxsj4', '剑侠世界4：无限', 'J', ['all', 'mobile'], 1, 0, 0, '剑侠'],

  ['dnf', '地下城与勇士', 'D', ['all', 'pc'], 1, 0, 0, 'DNF'],
  ['lol', '英雄联盟', 'Y', ['all', 'pc'], 0, 0, 0, '英雄'],
  ['jdq', '绝地求生', 'J', ['all', 'pc'], 1, 0, 0, '绝地'],
  ['wwyq', '无畏契约', 'W', ['all', 'pc'], 1, 0, 1, '无畏'],
  ['jx3', '剑网3', 'J', ['all', 'pc'], 0, 0, 0, '剑网3'],
  ['mhxy', '梦幻西游电脑版', 'M', ['all', 'pc'], 0, 0, 0, '梦幻'],
  ['wow', '魔兽世界', 'M', ['all', 'pc', 'wow'], 1, 0, 0, '魔兽'],
  ['tymd', '天涯明月刀', 'T', ['all', 'pc'], 0, 0, 0, '天涯'],
  ['nsh', '逆水寒', 'N', ['all', 'pc'], 0, 0, 0, '逆水'],
  ['cf', '穿越火线', 'C', ['all', 'pc'], 0, 0, 0, 'CF'],
  ['yjwj', '永劫无间', 'Y', ['all', 'pc'], 0, 0, 1, '永劫'],
  ['sldfz', '失落的方舟', 'S', ['all', 'pc'], 0, 0, 0, '方舟'],
  ['lfzl', '流放之路', 'L', ['all', 'pc'], 0, 0, 0, '流放'],
  ['sgshol', '三国杀OL', 'S', ['all', 'pc'], 0, 0, 0, '三国'],
  ['nz', '逆战', 'N', ['all', 'pc'], 0, 0, 0, '逆战'],

  ['warcraft3', '魔兽争霸III', 'M', ['all', 'wow'], 0, 0, 0, '争霸'],
  ['wowclassic', '魔兽世界怀旧服', 'M', ['all', 'wow'], 0, 0, 0, '怀旧'],
  ['hearthstone', '炉石传说', 'L', ['all', 'wow'], 0, 1, 0, '炉石']
];

const PALETTE = [
  ['#f5a623', '#e05a00'],
  ['#2ec4b6', '#0b7a75'],
  ['#5b8def', '#1b4fd1'],
  ['#ff6b9d', '#c9184a'],
  ['#8e7dff', '#4b2fd1'],
  ['#38bdf8', '#0369a1'],
  ['#f472b6', '#9d174d'],
  ['#facc15', '#b45309'],
  ['#34d399', '#047857'],
  ['#fb7185', '#be123c'],
  ['#60a5fa', '#1e40af'],
  ['#a78bfa', '#6d28d9']
];

const GAMES = RAW_GAMES.map(function (row, i) {
  return {
    id: row[0],
    name: row[1],
    letter: row[2],
    tabs: row[3],
    hot: !!row[4],
    isNew: !!row[5],
    sync: !!row[6],
    abbr: row[7],
    colors: PALETTE[i % PALETTE.length]
  };
});

const TAB_LABEL = { all: '全部', mobile: '手游', pc: '端游', wow: '魔兽系列' };

const CATEGORIES = {
  mobile: ['账号', '道具', '代练'],
  pc: ['账号', '装备', '金币'],
  wow: ['账号', '金币', '代练']
};

/* 热门推荐：BOSS 运营管理-游戏配置「是否热门」，按游戏列表排序（演示取前 10） */
const HOT_IDS = [
  'wzry', 'sjx', 'hpjy', 'wwyq', 'cszxxd', 'hyrz', 'jxsj4', 'aqtw',
  'cfshou', 'ys', 'sgsh', 'mc', 'smzd', 'tymddsy', 'gy'
];

/* 猜你想卖：预发布 / 发布 / 估价 / 购买 / 浏览
   优先级 预发布 ＞ 发布 ＞ 估价 ＞ 购买 ＞ 浏览；同一游戏只保留最高优先级行为，
   再按该行为发生时间倒序（最近 → 最远），最多 10 个 */
const GUESS = [
  { id: 'jxsj4', reason: '预发布', daysAgo: 0 },
  { id: 'jdq', reason: '购买', daysAgo: 3 },
  { id: 'jdq', reason: '浏览', daysAgo: 80 },
  { id: 'cszxxd', reason: '预发布', daysAgo: 4 },
  { id: 'ys', reason: '估价', daysAgo: 5 },
  { id: 'hpjy', reason: '购买', daysAgo: 6 },
  { id: 'mc', reason: '浏览', daysAgo: 8 },
  { id: 'dnf', reason: '购买', daysAgo: 10 },
  { id: 'bhxqtd', reason: '浏览', daysAgo: 12 },
  { id: 'lol', reason: '估价', daysAgo: 15 },
  { id: 'wzry', reason: '发布', daysAgo: 80 },
  { id: 'wzry', reason: '浏览', daysAgo: 1 }
];

/* 历史发布：仅记录非账号发布记录，需具体到发布路径（游戏/大类/二级类/区服/发货方式），
   按最近发布时间倒序，最多展示 10 条；默认收起展示 2 行，展开后 5 行可滑动 */
const HISTORY_SEED = [
  { id: 'wzry', path: '王者荣耀/游戏币/点券/苹果QQ/全区/平台发货' },
  { id: 'dnf', path: '地下城与勇士/装备/史诗/跨5/平台发货' },
  { id: 'wow', path: '魔兽世界/金币/国服/哈霍兰/平台发货' },
  { id: 'hpjy', path: '和平精英/道具/皮肤/安卓QQ/全区/平台发货' },
  { id: 'ys', path: '原神/代练/深渊/官服/天空岛/卖家发货' },
  { id: 'wzry', path: '王者荣耀/游戏官方/账号回收/苹果QQ/全区/全服' },
  { id: 'wzry', path: '王者荣耀/游戏官方/账号/苹果QQ/全区/全服/平台发货' },
  { id: 'wowclassic', path: '魔兽世界怀旧服/CDK时装/国服/哈霍兰/卖家发货' },
  { id: 'dnf', path: '地下城与勇士/游戏币/电信(跳跃版)/跨5/平台发货' },
  { id: 'ys', path: '原神/账号/官服/天空岛/卖家发货' },
  { id: 'hpjy', path: '和平精英/账号/苹果QQ/全区/全服/平台发货' },
  { id: 'mc', path: '鸣潮/账号/官服/全球服/平台发货' },
  { id: 'jdq', path: '绝地求生/账号/Steam/全球服/卖家发货' },
  { id: 'lol', path: '英雄联盟/账号/电信/艾欧尼亚/平台发货' },
  { id: 'bhxqtd', path: '崩坏：星穹铁道/账号/官服/星穹列车/平台发货' },
  { id: 'gy', path: '光遇/账号/网易/国服/平台发货' },
  { id: 'cfshou', path: '穿越火线：枪战王者/游戏币/安卓QQ/全区/全服/平台发货' }
];
