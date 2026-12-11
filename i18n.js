/* TuneDrop 界面语言切换 + 运行时翻译
 * ------------------------------------------------------------------
 * 设计：原文即键。字典形如 { "Add to Cart": "加入购物车" }，未命中的文本
 * 一律原样保留 —— 曲名、艺人名、BPM、价格天生不译，不需要维护白名单。
 *
 * 每个文本节点首次遇到时把英文原文记在 node.__i18nSrc，之后每次换语言都
 * 从原文重算，所以 中→俄→英 来回切都干净可逆。页面脚本重新渲染某块时
 * 写入的是新英文，MutationObserver 会把 __i18nSrc 同步成新原文再翻译。
 */
(function () {
  "use strict";

  var LANGS = [
    { code: "zh", chip: "中文", label: "简体中文", htmlLang: "zh-Hans" },
    { code: "en", chip: "EN", label: "English", htmlLang: "en" },
    { code: "ru", chip: "RU", label: "Русский", htmlLang: "ru" }
  ];
  var STORE_KEY = "tunedrop-lang";
  var DICT = (window.TUNEDROP_I18N = window.TUNEDROP_I18N || {});
  var SKIP_SEL = "script,style,noscript,svg,code,pre,textarea,[data-i18n-skip]";
  /* 属性（placeholder/title/aria-label/alt）在 textarea、input 上同样要翻，故用更窄的跳过表 */
  var SKIP_ATTR_SEL = "script,style,noscript,svg,[data-i18n-skip]";
  var ATTRS = ["placeholder", "title", "aria-label", "alt"];
  var current = "en";
  var writing = 0;

  /* ---------- 取词 ---------- */
  function table() {
    return DICT[current] || {};
  }

  function translateString(str) {
    if (!str) return null;
    var t = table();
    if (Object.prototype.hasOwnProperty.call(t, str)) return t[str];
    var pats = (DICT["@" + current + ".patterns"]) || [];
    for (var i = 0; i < pats.length; i++) {
      var hit = pats[i][0].exec(str);
      if (hit) return pats[i][1].apply(null, hit);
    }
    return null;
  }

  function translateNode(node) {
    var el = node.parentNode;
    if (!el || el.nodeType !== 1) return;
    if (el.closest && el.closest(SKIP_SEL)) return;
    if (node.__i18nSrc === undefined) node.__i18nSrc = node.nodeValue;
    var raw = node.__i18nSrc;
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(raw);
    if (!m || !m[2]) return;
    var out = translateString(m[2]);
    var next = out === null ? raw : m[1] + out + m[3];
    if (node.nodeValue !== next) {
      writing++;
      node.nodeValue = next;
      writing--;
    }
  }

  function translateAttrs(el) {
    if (!el || el.nodeType !== 1) return;
    if (el.closest && el.closest(SKIP_ATTR_SEL)) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var name = ATTRS[i];
      if (!el.hasAttribute(name)) continue;
      var store = el.__i18nAttrs || (el.__i18nAttrs = {});
      if (store[name] === undefined) store[name] = el.getAttribute(name);
      var out = translateString(store[name]);
      var next = out === null ? store[name] : out;
      if (el.getAttribute(name) !== next) {
        writing++;
        el.setAttribute(name, next);
        writing--;
      }
    }
  }

  function translateTree(root) {
    if (!root) return;
    if (root.nodeType === 1) translateAttrs(root);
    if (root.nodeType === 3) {
      translateNode(root);
      return;
    }
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var hits = [];
    while (walker.nextNode()) hits.push(walker.currentNode);
    for (var i = 0; i < hits.length; i++) translateNode(hits[i]);
    if (root.querySelectorAll) {
      var els = root.querySelectorAll("*");
      for (var j = 0; j < els.length; j++) translateAttrs(els[j]);
    }
  }

  var ORIG_DOC = null;
  function translateDocumentChrome() {
    if (!ORIG_DOC) {
      var od0 = document.querySelector('meta[name="description"]');
      var ot0 = document.querySelector('meta[property="og:title"]');
      var og0 = document.querySelector('meta[property="og:description"]');
      ORIG_DOC = {
        title: document.title,
        desc: od0 ? od0.getAttribute("content") : "",
        ogt: ot0 ? ot0.getAttribute("content") : "",
        ogd: og0 ? og0.getAttribute("content") : ""
      };
    }
    var meta = LANGS.filter(function (l) { return l.code === current; })[0] || LANGS[1];
    document.documentElement.setAttribute("data-lang", current);
    document.documentElement.setAttribute("lang", meta.htmlLang);
    var t = table();
    /* page-scoped keys win: "@title@faq.html"; fall back to the global ones, then the original English */
    var page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    if (!page || page === "") page = "index.html";
    var title = t["@title@" + page] || t["@title"] || ORIG_DOC.title;
    var description = t["@description@" + page] || t["@description"] || ORIG_DOC.desc;
    if (title) document.title = title;
    var desc = document.querySelector('meta[name="description"]');
    if (desc && description) desc.setAttribute("content", description);
    var ogt = document.querySelector('meta[property="og:title"]');
    if (ogt && title) ogt.setAttribute("content", title);
    var ogd = document.querySelector('meta[property="og:description"]');
    if (ogd && description) ogd.setAttribute("content", description);
  }

  /* ---------- 语言按钮与菜单 ---------- */
  function chipFor(code) {
    var l = LANGS.filter(function (x) { return x.code === code; })[0];
    return l ? l.chip : "EN";
  }

  function buttonHTML() {
    return '<svg class="lang-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M3 5h8M7 5v1c0 4-1.8 7-4 9"/><path d="M5 11c1.8 2.4 4 3.8 6 4.5"/>' +
      '<path d="m13 19 4-10 4 10M14.6 15.4h4.8"/></svg>' +
      '<span class="lang-chip">EN</span>' +
      '<svg class="region-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  }

  function buildButton(where, id) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "region-btn lang-btn";
    btn.id = id;
    btn.setAttribute("data-lang-open", "");
    btn.setAttribute("aria-haspopup", "listbox");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "lang-menu");
    btn.innerHTML = buttonHTML();
    where.appendChild(btn);
    return btn;
  }

  function injectButtons() {
    var dock = document.querySelector(".region-dock");
    if (dock && !document.getElementById("lang-btn-dock")) {
      buildButton(dock, "lang-btn-dock");
      dock.classList.add("has-lang");
    }
    var actions = document.querySelector(".sidebar-actions");
    var anchor = actions && actions.querySelector("[data-region-open]");
    if (actions && !document.getElementById("lang-btn-bar")) {
      var btn = buildButton(actions, "lang-btn-bar");
      if (anchor && anchor.nextSibling) actions.insertBefore(btn, anchor.nextSibling);
      else if (anchor) actions.appendChild(btn);
    }
    /* subpages (no sidebar / no region dock): sit inside the header actions,
       just before the theme toggle so the two controls read as one group */
    if (!dock && !actions) {
      var head = document.querySelector(".header-actions");
      if (head && !document.getElementById("lang-btn-head")) {
        var hbtn = buildButton(head, "lang-btn-head");
        hbtn.classList.add("lang-btn-head");
        var themeBtn = head.querySelector("[data-theme-toggle]");
        if (themeBtn && themeBtn.parentNode === head) head.insertBefore(hbtn, themeBtn);
        else head.insertBefore(hbtn, head.firstChild);
      }
    }
  }

  function buildMenu() {
    var menu = document.createElement("div");
    menu.id = "lang-menu";
    menu.className = "lang-menu";
    menu.setAttribute("role", "listbox");
    menu.setAttribute("aria-label", "Interface language");
    menu.hidden = true;
    document.body.appendChild(menu);
    return menu;
  }

  function paintMenu(menu) {
    menu.innerHTML = LANGS.map(function (l) {
      var on = l.code === current;
      return '<button type="button" class="lang-opt" role="option" data-lang="' + l.code + '"' +
        ' aria-selected="' + on + '" tabindex="-1">' +
        '<span class="lang-opt-name" lang="' + l.htmlLang + '">' + l.label + "</span>" +
        '<span class="lang-opt-code">' + l.code.toUpperCase() + "</span>" +
        '<svg class="region-opt-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" ' +
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 12.5 5 5L20 6.5"/></svg>' +
        "</button>";
    }).join("");
  }

  var openTrigger = null;

  function positionMenu(menu, trigger) {
    var r = trigger.getBoundingClientRect();
    var mw = menu.offsetWidth;
    var mh = menu.offsetHeight;
    var gap = 8, edge = 8;
    if (!r.width || !r.height) {
      menu.style.left = Math.max(edge, innerWidth - edge - mw) + "px";
      menu.style.top = edge + "px";
      return;
    }
    var left = r.right - mw;
    if (left < edge) left = edge;
    if (left + mw > innerWidth - edge) left = Math.max(edge, innerWidth - edge - mw);
    var top = r.bottom + gap;
    if (top + mh > innerHeight - edge) top = Math.max(edge, r.top - mh - gap);
    menu.style.left = Math.round(left) + "px";
    menu.style.top = Math.round(top) + "px";
  }

  function openMenu(trigger) {
    var menu = document.getElementById("lang-menu");
    openTrigger = trigger;
    paintMenu(menu);
    menu.hidden = false;
    menu.classList.add("show");
    document.querySelectorAll("[data-lang-open]").forEach(function (b) { b.setAttribute("aria-expanded", "true"); });
    positionMenu(menu, trigger);
    var active = menu.querySelector('[aria-selected="true"]') || menu.querySelector(".lang-opt");
    if (active) active.focus({ preventScroll: true });
  }

  function closeMenu(restoreFocus, keepFocus) {
    var menu = document.getElementById("lang-menu");
    var hadFocus = menu.contains(document.activeElement);
    menu.classList.remove("show");
    menu.hidden = true;
    var trigger = openTrigger;
    openTrigger = null;
    document.querySelectorAll("[data-lang-open]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
    if (!keepFocus && (restoreFocus || hadFocus) && trigger) trigger.focus({ preventScroll: true });
  }

  function moveFocus(delta) {
    var items = Array.prototype.slice.call(document.querySelectorAll("#lang-menu .lang-opt"));
    if (!items.length) return;
    var at = items.indexOf(document.activeElement);
    var next = (at + delta + items.length) % items.length;
    items[next].focus({ preventScroll: true });
  }

  /* ---------- 切换语言 ---------- */
  function setLang(code, opts) {
    if (!LANGS.some(function (l) { return l.code === code; })) code = "en";
    current = code;
    try { localStorage.setItem(STORE_KEY, code); } catch (e) {}
    document.querySelectorAll(".lang-chip").forEach(function (el) { el.textContent = chipFor(code); });
    translateDocumentChrome();
    translateTree(document.body);
    var pending = document.documentElement.hasAttribute("data-i18n-pending");
    if (pending) {
      document.documentElement.removeAttribute("data-i18n-pending");
      document.documentElement.classList.add("i18n-ready");
    }
    document.dispatchEvent(new CustomEvent("tunedi18n:change", { detail: { lang: code } }));
    /* app.js / theme.js 常在 i18n 之后才落地节点或写 aria-label：延迟再扫两轮兜底 */
    if (code !== "en") {
      setTimeout(function () { translateTree(document.body); }, 0);
      setTimeout(function () { translateTree(document.body); }, 350);
    }
    if (opts && opts.announce) {
      var msg = { zh: "界面语言：简体中文", en: "Language: English", ru: "Язык интерфейса: русский" }[code];
      if (window.showToast) window.showToast(msg, "success");
    }
  }

  function initialLang() {
    /* ?lang=zh|ru|en 优先（分享链接、回归测试都靠它）*/
    var q = null;
    try { q = new URLSearchParams(location.search).get("lang"); } catch (e) {}
    if (q) {
      var ql = String(q).toLowerCase();
      if (ql.indexOf("zh") === 0) return "zh";
      if (ql.indexOf("ru") === 0) return "ru";
      if (ql.indexOf("en") === 0) return "en";
    }
    var stored = null;
    try { stored = localStorage.getItem(STORE_KEY); } catch (e) {}
    if (stored && LANGS.some(function (l) { return l.code === stored; })) return stored;
    var pref = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"]);
    for (var i = 0; i < pref.length; i++) {
      var p = String(pref[i]).toLowerCase();
      if (p.indexOf("zh") === 0) return "zh";
      if (p.indexOf("ru") === 0) return "ru";
      if (p.indexOf("en") === 0) return "en";
    }
    return "en";
  }

  /* ---------- 样式 ---------- */
  function injectStyle() {
    var css = [
      ".region-dock.has-lang{display:flex;align-items:center;gap:8px}",
      ".lang-btn{padding:0 10px 0 9px}",
      ".lang-glyph{width:15px;height:15px;flex-shrink:0;opacity:.72}",
      ".lang-chip{font-size:12.5px;font-weight:600;letter-spacing:.02em}",
      /* 手机上侧栏图标簇比桌面更挤，语言按钮只在 dock 出现 */
      "@media (max-width:960px){#lang-btn-dock{display:none}}",
      "@media (min-width:961px){#lang-btn-bar{display:none}}",
      ".lang-menu{position:fixed;z-index:80;top:0;left:0;min-width:210px;padding:6px;" +
        "border-radius:14px;border:1px solid var(--line-strong);background:var(--bg-elev);" +
        "box-shadow:0 24px 60px rgba(0,0,0,.5);opacity:0;transform:translateY(-4px);pointer-events:none;" +
        "transition:opacity .14s ease,transform .14s ease}",
      ".lang-menu.show{opacity:1;transform:none;pointer-events:auto}",
      ".lang-opt{display:flex;align-items:center;gap:10px;width:100%;padding:9px 10px;border:0;border-radius:10px;" +
        "background:transparent;color:var(--text);font:inherit;font-size:13.5px;cursor:pointer;text-align:left;min-height:38px}",
      ".lang-opt:hover{background:var(--surface-2)}",
      ".lang-opt[aria-selected=\"true\"]{background:rgba(200,255,61,.08)}",
      ".lang-opt-name{flex:1}",
      ".lang-opt-code{font-size:10.5px;letter-spacing:.08em;color:var(--text-3);font-weight:700}",
      ".lang-opt .region-opt-check{width:14px;height:14px;flex-shrink:0;opacity:0;color:var(--accent)}",
      ".lang-opt[aria-selected=\"true\"] .region-opt-check{opacity:1}",
      /* 中文用宋体做标题，避免 Bodoni 缺字回退成系统黑体 */
      "html[data-lang=\"zh\"] h1,html[data-lang=\"zh\"] h2,html[data-lang=\"zh\"] h3," +
        "html[data-lang=\"zh\"] .brand-name,html[data-lang=\"zh\"] .feature-title," +
        "html[data-lang=\"zh\"] .hero h1{font-family:\"Songti SC\",\"Noto Serif SC\",\"Source Han Serif SC\"," +
        "\"SimSun\",serif;letter-spacing:-.005em}",
      "html[data-lang=\"ru\"] h1,html[data-lang=\"ru\"] h2,html[data-lang=\"ru\"] h3," +
        "html[data-lang=\"ru\"] .brand-name{letter-spacing:0;line-height:1.12}",
      /* 首帧遮住未翻译的英文，避免中文界面闪一下英文 */
      "html[data-i18n-pending] body{opacity:0}",
      "html.i18n-ready body{opacity:1;transition:opacity .18s ease}",
      /* 长译文（中文 / 俄语）不要把按钮压扁、把导航挤成竖排 */
      "html[data-lang=\"zh\"] .hero-actions>.btn,html[data-lang=\"ru\"] .hero-actions>.btn," +
        "html[data-lang=\"zh\"] .album-cta>.btn,html[data-lang=\"ru\"] .album-cta>.btn," +
        "html[data-lang=\"zh\"] .feature-cta .btn,html[data-lang=\"ru\"] .feature-cta .btn" +
        "{flex-shrink:0;max-width:100%}",
      "html[data-lang=\"zh\"] nav.main a,html[data-lang=\"ru\"] nav.main a," +
        "html[data-lang=\"zh\"] nav.side-nav a,html[data-lang=\"ru\"] nav.side-nav a" +
        "{white-space:nowrap}",
      "html[data-lang=\"ru\"] nav.main{gap:16px}",
      "html[data-lang=\"ru\"] nav.side-nav{gap:14px}",
    ].join("\n");
    var style = document.createElement("style");
    style.id = "i18n-style";
    style.textContent = css;
    document.head.appendChild(style);
  }

  /* ---------- 事件 ---------- */
  function wire() {
    document.addEventListener("click", function (e) {
      var trigger = e.target.closest && e.target.closest("[data-lang-open]");
      if (trigger) {
        e.preventDefault();
        var menu = document.getElementById("lang-menu");
        if (menu.classList.contains("show")) closeMenu(true);
        else openMenu(trigger);
        return;
      }
      var opt = e.target.closest && e.target.closest("#lang-menu .lang-opt");
      if (opt) {
        var code = opt.getAttribute("data-lang");
        closeMenu(true, true);
        /* 即使与当前语言相同也重译一遍：幂等，且能给用户明确反馈 */
        setLang(code, { announce: true });
        var t = document.getElementById("lang-menu") && openTrigger;
        return;
      }
      if (!e.target.closest || !e.target.closest("#lang-menu")) {
        var menu2 = document.getElementById("lang-menu");
        if (menu2 && menu2.classList.contains("show")) closeMenu(false);
      }
    });

    document.addEventListener("keydown", function (e) {
      var menu = document.getElementById("lang-menu");
      var open = menu && menu.classList.contains("show");
      if (!open) return;
      if (e.key === "Escape") { e.preventDefault(); closeMenu(true); return; }
      if (e.key === "ArrowDown") { e.preventDefault(); moveFocus(1); return; }
      if (e.key === "ArrowUp") { e.preventDefault(); moveFocus(-1); return; }
      if (e.key === "Enter" || e.key === " ") {
        var opt = document.activeElement;
        if (opt && opt.classList.contains("lang-opt")) {
          e.preventDefault();
          var code = opt.getAttribute("data-lang");
          closeMenu(true, true);
          setLang(code, { announce: true });
        }
      }
    });

    window.addEventListener("resize", function () {
      var menu = document.getElementById("lang-menu");
      if (menu && menu.classList.contains("show") && openTrigger) positionMenu(menu, openTrigger);
    });

    var mo = new MutationObserver(function (records) {
      if (writing) return;
      var touched = [];
      for (var i = 0; i < records.length; i++) {
        var rec = records[i];
        if (rec.type === "characterData") {
          var node = rec.target;
          if (node.__i18nSrc === undefined) {
            node.__i18nSrc = node.nodeValue;
            touched.push(node);
          } else if (node.nodeValue !== node.__i18nSrc) {
            /* 只有当新值本身是可翻译的原文（app.js 换了价格/曲名等）才更新源；
               若是我们自己刚写入的译文，必须保留 __i18nSrc，否则切回语言时会失效 */
            if (translateString(node.nodeValue) !== null) {
              node.__i18nSrc = node.nodeValue;
              touched.push(node);
            }
          }
        } else if (rec.type === "attributes") {
          /* theme.js / app.js 覆写 placeholder / aria-label / title 时，重新翻译 */
          var ael = rec.target, aname = rec.attributeName;
          var astore = ael.__i18nAttrs || (ael.__i18nAttrs = {});
          var aval = ael.getAttribute(aname);
          var aexp = astore[aname] === undefined ? null : translateString(astore[aname]);
          if (astore[aname] === undefined || aval !== aexp) {
            astore[aname] = aval;
            touched.push(ael);
          }
        } else if (rec.type === "childList") {
          for (var j = 0; j < rec.addedNodes.length; j++) {
            var n = rec.addedNodes[j];
            if (n.nodeType === 1 || n.nodeType === 3) touched.push(n);
          }
        }
      }
      for (var k = 0; k < touched.length; k++) translateTree(touched[k]);
    });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  function boot() {
    injectStyle();
    var lang = initialLang();
    if (lang !== "en") document.documentElement.setAttribute("data-i18n-pending", "");
    injectButtons();
    buildMenu();
    wire();
    setLang(lang);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.TuneDropI18n = { setLang: setLang, getLang: function () { return current; }, langs: LANGS };
})();
