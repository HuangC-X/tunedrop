/* 把 _i18n-src/out-*.js 的 zh/ru 字典合并成站点的 i18n/dicts.js
 * 用法: node _i18n-src/build.js
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const srcDir = __dirname;

const sandbox = { window: { TUNEDROP_I18N: {} } };
vm.createContext(sandbox);

for (const f of ["out-index.js", "out-faq-checklist.js", "out-blog-guides.js"]) {
  const code = fs.readFileSync(path.join(srcDir, f), "utf8");
  vm.runInContext(code, sandbox, { filename: f });
}

const merged = sandbox.window.TUNEDROP_I18N;
const zh = Object.assign({}, merged.zh);
const ru = Object.assign({}, merged.ru);

/* 导航必须短：中文 2 字、俄语 1 词，否则顶栏会被挤成竖排或截断 */
const NAV = {
  zh: {
    "Catalog": "曲库", "Formats Guide": "格式", "Mixing Guide": "混音",
    "FAQ": "问答", "Checklist": "清单", "Blog": "博客",
    "01 Catalog": "01 曲库", "02 Spotlight": "02 焦点", "03 Formats": "03 格式",
    "04 Library": "04 库", "05 Guides": "05 指南", "06 FAQ": "06 问答", "07 Blog": "07 博客"
  },
  ru: {
    "Catalog": "Каталог", "Formats Guide": "Форматы", "Mixing Guide": "Сведение",
    "FAQ": "Вопросы", "Checklist": "Чек-лист", "Blog": "Блог",
    "01 Catalog": "01 Каталог", "02 Spotlight": "02 Фокус", "03 Formats": "03 Форматы",
    "04 Library": "04 Фонотека", "05 Guides": "05 Гайды", "06 FAQ": "06 Вопросы", "07 Blog": "07 Блог"
  }
};
for (const [lang, map] of Object.entries(NAV)) {
  const t = lang === "zh" ? zh : ru;
  for (const [k, v] of Object.entries(map)) t[k] = v;
}

/* 漏译审计（_audit.mjs）抓出来的零散文案：折叠区、弹层、按钮态 */
const EXTRA = {
  zh: {
    "Switch to light theme": "切换到浅色主题",
    "Switch to dark theme": "切换到深色主题",
    "Interface language": "界面语言",
    "Download": "下载",
    "Total": "合计",
    "All": "全部",
    "Add": "添加",
    "In Cart ✓": "已在购物车 ✓",
    "Region bundles": "区域套餐",
    "DRM-Free Bundle:": "无 DRM 套餐：",
    "Includes FLAC 24-bit, WAV 24-bit, and MP3 320 downloads in your Library.":
      "包含 FLAC 24-bit、WAV 24-bit 与 MP3 320，可在音乐库中下载。",
    "Fits on any phone or backup drive": "任何手机或备份盘都放得下",
    "Best balance for DJ USB & archiving": "DJ U 盘与归档的最佳平衡",
    "Zero-decode load on older CDJs": "老款 CDJ 上零解码负担",
    "Play": "播放",
    "Pause": "暂停",
    "Close": "关闭",
    "Cart": "购物车",
    "Crate": "曲箱",
    "Library": "音乐库",
    "Email": "邮箱",
    "Name": "名字",
    "Submit": "提交",
    "Send": "发送"
  },
  ru: {
    "Switch to light theme": "Включить светлую тему",
    "Switch to dark theme": "Включить тёмную тему",
    "Interface language": "Язык интерфейса",
    "Download": "Скачать",
    "Total": "Итого",
    "All": "Все",
    "Add": "Добавить",
    "In Cart ✓": "В корзине ✓",
    "Region bundles": "Региональные наборы",
    "DRM-Free Bundle:": "Набор без DRM:",
    "Includes FLAC 24-bit, WAV 24-bit, and MP3 320 downloads in your Library.":
      "Включает FLAC 24-bit, WAV 24-bit и MP3 320 — скачивание в вашей библиотеке.",
    "Fits on any phone or backup drive": "Поместится на любой телефон или диск для бэкапа",
    "Best balance for DJ USB & archiving": "Оптимум для DJ-флешки и архива",
    "Zero-decode load on older CDJs": "Без декодирования на старых CDJ",
    "Play": "Слушать",
    "Pause": "Пауза",
    "Close": "Закрыть",
    "Cart": "Корзина",
    "Crate": "Крейт",
    "Library": "Библиотека",
    "Email": "Email",
    "Name": "Имя",
    "Submit": "Отправить",
    "Send": "Отправить"
  }
};

/* 地区名（数据文案，界面语言里也应本地化） */
const LOC = {
  zh: { China: "中国", Belarus: "白俄罗斯", Russia: "俄罗斯", France: "法国", Italia: "意大利",
        Italy: "意大利", Germany: "德国", Australia: "澳大利亚", Asia: "亚洲",
        Deutschland: "德国", Europa: "欧洲", Japan: "日本", UK: "英国", USA: "美国" },
  ru: { China: "Китай", Belarus: "Беларусь", Russia: "Россия", France: "Франция", Italia: "Италия",
        Italy: "Италия", Germany: "Германия", Australia: "Австралия", Asia: "Азия",
        Deutschland: "Германия", Europa: "Европа", Japan: "Япония", UK: "Великобритания", USA: "США" }
};
for (const [lang, map] of Object.entries(EXTRA)) Object.assign(lang === "zh" ? zh : ru, map);
for (const [lang, map] of Object.entries(LOC)) Object.assign(lang === "zh" ? zh : ru, map);

/* 页面级 <title> / meta description —— 原文取自各 html，译文人工核定 */
const PAGES = {
  "index.html": {
    title: "无 DRM 音乐下载 — FLAC、WAV 与 MP3 | TuneDrop",
    desc: "购买无 DRM 的 FLAC、WAV 与 MP3 320 音乐下载，无订阅，永久拥有。每首曲目均可免费试听，即刻下载。",
    ruTitle: "Музыка без DRM — FLAC, WAV и MP3 | TuneDrop",
    ruDesc: "Покупайте музыку без DRM в FLAC, WAV и MP3 320 — без подписки, навсегда ваша. Слушайте каждый трек бесплатно. Скачивайте сейчас."
  },
  "faq.html": {
    title: "常见问题与反馈 | TuneDrop",
    desc: "TuneDrop 常见问题与反馈：无 DRM 的 FLAC、WAV 与 MP3 下载、音乐库、授权说明，以及告诉我们哪里还能改进的表单。",
    ruTitle: "Вопросы и ответы · Обратная связь | TuneDrop",
    ruDesc: "FAQ и обратная связь TuneDrop: о загрузках FLAC, WAV и MP3 без DRM, вашей библиотеке, лицензиях и форма, где можно рассказать, что улучшить."
  },
  "blog.html": {
    title: "博客 | TuneDrop",
    desc: "TuneDrop 博客，分为音乐格式与 DJ 混音两大主题，每个主题从一篇基石指南起步，逐篇深入。",
    ruTitle: "Блог | TuneDrop",
    ruDesc: "Блог TuneDrop: две темы — музыкальные форматы и диджейский микс. Каждая начинается с основного руководства и углубляется статьями."
  },
  "checklist.html": {
    title: "下载清单 | TuneDrop",
    desc: "TuneDrop 下载清单：试听、购买、备份，一步步让你的无 DRM 音乐（FLAC、WAV、MP3）随时上得了台。",
    ruTitle: "Чек-лист загрузки | TuneDrop",
    ruDesc: "Чек-лист загрузки TuneDrop: прослушать, купить, сохранить резервную копию и подготовить музыку без DRM (FLAC, WAV, MP3) к выступлению — шаг за шагом."
  },
  "formats-guide.html": {
    title: "无 DRM 音乐格式完全指南 | TuneDrop",
    desc: "讲清无 DRM 音乐格式：FLAC、WAV 与 MP3 对比、DJ 曲库的存储账、标签、备份，以及如何挑对文件。",
    ruTitle: "Музыкальные форматы без DRM: полное руководство | TuneDrop",
    ruDesc: "Разбираем форматы без DRM: сравнение FLAC, WAV и MP3, объём хранилища для диджейского крейта, теги, резервные копии и как выбрать файл."
  },
  "mixing-guide.html": {
    title: "和声混音完全指南 | TuneDrop",
    desc: "讲清和声混音：Camelot 调号、兼容过渡、BPM 区间，以及搭出一套顺滑 DJ set 的实操流程。",
    ruTitle: "Гармоническое сведение: полное руководство | TuneDrop",
    ruDesc: "Гармоническое сведение: тональности Camelot, совместимые переходы, диапазоны BPM и рабочий процесс для плавного DJ-сета."
  }
};

for (const [page, v] of Object.entries(PAGES)) {
  zh["@title@" + page] = v.title;
  zh["@description@" + page] = v.desc;
  ru["@title@" + page] = v.ruTitle;
  ru["@description@" + page] = v.ruDesc;
}

/* 运行时动态拼接的文案模式（正则 → 函数） */
const patterns = {
  zh: [
    /* 更具体的规则必须排在泛化规则之前 */
    [/^Add Full EP to Cart · (\$.+)$/, (m, p) => "全套 EP 加入购物车 · " + p],
    [/^Add (.+) to Cart · (\$.+)$/, (m, a, b) => "把 " + a + " 加入购物车 · " + b],
    [/^Buy Album · (\$.+)$/, (m, p) => "购买专辑 · " + p],
    [/^Buy (.+) · (\$.+)$/, (m, a, b) => "购买 " + a + " · " + b],
    [/^Complete Purchase · (\$.+)$/, (m, p) => "完成购买 · " + p],
    [/^(\d+) tracks? · (\d+:\d+) total · Released (.+) · (.+)$/,
      (m, n, t, d, fmt) => n + " 首 · 共 " + t + " · " + d + " 发行 · " + fmt],
    [/^(\d+) tracks? · (.+)$/, (m, n, rest) => n + " 首 · " + rest],
    [/^(\d+) tracks? not carried here$/, (m, n) => "该地区未上架 " + n + " 首"],
    [/^Crate ♥ \((\d+)\)$/, (m, n) => "曲箱 ♥（" + n + "）"],
    [/^(\d+)% complete$/, (m, n) => "完成 " + n + "%"],
    [/^(\d+) of (\d+) done$/, (m, a, b) => "已完成 " + a + " / " + b],
    [/^(\d+) of (\d+) answered$/, (m, a, b) => "已回答 " + a + " / " + b],
    [/^Save (.+) to crate$/, (m, a) => "把「" + a + "」存入曲箱"],
    [/^Choose format for (.+)$/, (m, a) => "选择「" + a + "」的格式"],
    [/^Remove (.+)$/, (m, a) => "移除「" + a + "」"],
    [/^Hidden for this region: (.+)$/, (m, a) => "该区域已隐藏：" + a],
    [/^Preview (.+)$/, (m, a) => "试听 " + a],
    [/^Choose region — currently (.+)$/,
      (m, a) => { var L = (window.TUNEDROP_I18N["@zh.loc"] || {}); return "选择区域 — 当前 " + (L[a] || a); }],
    [/^Region detected: (.+) — catalog adapted$/,
      (m, a) => { var L = (window.TUNEDROP_I18N["@zh.loc"] || {}); return "识别到区域：" + (L[a] || a) + " — 曲库已适配"; }],
    [/^Region set to (.+) — catalog adapted$/,
      (m, a) => { var L = (window.TUNEDROP_I18N["@zh.loc"] || {}); return "区域已切换为 " + (L[a] || a) + " — 曲库已适配"; }],
    [/^Added "(.+)" to cart\.$/, (m, a) => "已将「" + a + "」加入购物车。"],
    [/^Added (\d+) Crate track\(s\) to cart(.*)\.$/, (m, n, note) => "已把 " + n + " 首曲箱曲目加入购物车" + note + "。"],
    [/^(.+) added to cart\.$/, (m, a) => a + " 已加入购物车。"],
    [/^(.+) — in your cart$/, (m, a) => a + " — 已在购物车"],
    [/^Signed in as (.+)$/, (m, a) => "已登录：" + a],
    [/^Signed out\.$/, () => "已退出登录。"],
    [/^Saved to your Crate ♥$/, () => "已存入曲箱 ♥"],
    [/^Removed from your Crate\.$/, () => "已从曲箱移除。"],
    [/^Email\s*\*?$/, () => "邮箱"],
    [/^Name\s*\*?$/, () => "名字"]
  ],
  ru: [
    [/^Add Full EP to Cart · (\$.+)$/, (m, p) => "Весь EP в корзину · " + p],
    [/^Add (.+) to Cart · (\$.+)$/, (m, a, b) => a + " в корзину · " + b],
    [/^Buy Album · (\$.+)$/, (m, p) => "Купить альбом · " + p],
    [/^Buy (.+) · (\$.+)$/, (m, a, b) => "Купить " + a + " · " + b],
    [/^Complete Purchase · (\$.+)$/, (m, p) => "Оформить покупку · " + p],
    [/^(\d+) tracks? · (\d+:\d+) total · Released (.+) · (.+)$/,
      (m, n, t, d, fmt) => n + " трека · всего " + t + " · " + d + " · " + fmt],
    [/^(\d+) tracks? · (.+)$/, (m, n, rest) => n + " трека · " + rest],
    [/^(\d+) tracks? not carried here$/, (m, n) => "Недоступно в регионе: " + n],
    [/^Crate ♥ \((\d+)\)$/, (m, n) => "Крейт ♥ (" + n + ")"],
    [/^(\d+)% complete$/, (m, n) => "Выполнено " + n + "%"],
    [/^(\d+) of (\d+) done$/, (m, a, b) => "Готово " + a + " из " + b],
    [/^(\d+) of (\d+) answered$/, (m, a, b) => "Отвечено " + a + " из " + b],
    [/^Save (.+) to crate$/, (m, a) => "Сохранить «" + a + "» в крейт"],
    [/^Choose format for (.+)$/, (m, a) => "Выбрать формат для «" + a + "»"],
    [/^Remove (.+)$/, (m, a) => "Убрать «" + a + "»"],
    [/^Hidden for this region: (.+)$/, (m, a) => "Скрыто в этом регионе: " + a],
    [/^Preview (.+)$/, (m, a) => "Слушать " + a],
    [/^Choose region — currently (.+)$/,
      (m, a) => { var L = (window.TUNEDROP_I18N["@ru.loc"] || {}); return "Выбор региона — сейчас " + (L[a] || a); }],
    [/^Region detected: (.+) — catalog adapted$/,
      (m, a) => { var L = (window.TUNEDROP_I18N["@ru.loc"] || {}); return "Определён регион: " + (L[a] || a) + " — каталог адаптирован"; }],
    [/^Region set to (.+) — catalog adapted$/,
      (m, a) => { var L = (window.TUNEDROP_I18N["@ru.loc"] || {}); return "Регион: " + (L[a] || a) + " — каталог адаптирован"; }],
    [/^Added "(.+)" to cart\.$/, (m, a) => "«" + a + "» добавлен в корзину."],
    [/^Added (\d+) Crate track\(s\) to cart(.*)\.$/, (m, n, note) => "В корзину добавлено треков из крейта: " + n + note + "."],
    [/^(.+) added to cart\.$/, (m, a) => a + " добавлен в корзину."],
    [/^(.+) — in your cart$/, (m, a) => a + " — уже в корзине"],
    [/^Signed in as (.+)$/, (m, a) => "Вы вошли как " + a],
    [/^Signed out\.$/, () => "Вы вышли."],
    [/^Saved to your Crate ♥$/, () => "Сохранено в крейт ♥"],
    [/^Removed from your Crate\.$/, () => "Удалено из крейта."],
    [/^Email\s*\*?$/, () => "Email"],
    [/^Name\s*\*?$/, () => "Имя"]
  ]
};

function jsPatterns(list) {
  return "[" + list.map(([re, fn]) => "[" + re.toString() + ", " + fn.toString() + "]").join(", ") + "]";
}

const out = `/* 自动生成：node _i18n-src/build.js —— 不要手改本文件
 * 源：_i18n-src/out-*.js（由翻译清单 _i18n-src/*.txt 产出）
 */
window.TUNEDROP_I18N = window.TUNEDROP_I18N || {};
window.TUNEDROP_I18N.zh = ${JSON.stringify(zh, null, 2)};
window.TUNEDROP_I18N.ru = ${JSON.stringify(ru, null, 2)};
window.TUNEDROP_I18N["@zh.loc"] = ${JSON.stringify(LOC.zh)};
window.TUNEDROP_I18N["@ru.loc"] = ${JSON.stringify(LOC.ru)};
window.TUNEDROP_I18N["@zh.patterns"] = ${jsPatterns(patterns.zh)};
window.TUNEDROP_I18N["@ru.patterns"] = ${jsPatterns(patterns.ru)};
`;

const target = path.join(root, "i18n", "dicts.js");
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, out, "utf8");
console.log("zh", Object.keys(zh).length, "ru", Object.keys(ru).length, "->", target);
