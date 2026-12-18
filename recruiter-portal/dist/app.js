"use strict";
(() => {
  // src/core.ts
  var $ = (s, r = document) => r.querySelector(s);
  var $$ = (s, r = document) => [...r.querySelectorAll(s)];
  var TOKEN_KEYS = /* @__PURE__ */ new Set(["studenttok", "admintok", "recruitertok"]);
  var S = { get(k, d) {
    try {
      const v = (TOKEN_KEYS.has(k) ? sessionStorage : localStorage).getItem("ct_" + k);
      return v ? JSON.parse(v) : d;
    } catch {
      return d;
    }
  }, set(k, v) {
    try {
      const key = "ct_" + k;
      if (TOKEN_KEYS.has(k)) {
        sessionStorage.setItem(key, JSON.stringify(v));
        localStorage.removeItem(key);
      } else localStorage.setItem(key, JSON.stringify(v));
    } catch {
    }
  }, del(k) {
    try {
      localStorage.removeItem("ct_" + k);
      if (TOKEN_KEYS.has(k)) sessionStorage.removeItem("ct_" + k);
    } catch {
    }
  } };
  var esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  var m = (a, f) => a.map(f).join("");
  var navIcon = (id) => {
    const paths = { dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>', students: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0m1-13a4 4 0 0 1 0 7m2 2a6 6 0 0 1 3 5"/>', companies: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 21V9h6v12M7 7h1m8 0h1m-10 4h1m8 0h1"/>', jobs: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18m-11 0v2h4v-2"/>', applications: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6m-12 5 3 2 3-2"/>', reports: '<path d="M3 3v18h18"/><path d="m7 14 4-4 4 3 6-7"/><path d="M17 6h4v4"/>', notifications: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4"/>', resources: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5v14A2.5 2.5 0 0 1 6.5 17H20M8 7h8m-8 4h8"/>', settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.7Z"/>', website: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>', logout: '<path d="m10 17 5-5-5-5m5 5H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/>', bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4"/>', interviews: '<rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M8 2v4m8-4v4M3 10h18"/><path d="m9 15 2 2 4-4"/>', drives: '<path d="M5 21V4m0 0h12l-2 4 2 4H5"/>', placed: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14 -1.5 8 5-3 5 3-1.5-8"/>', activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>', applicants: '<path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="8" r="3.5"/><path d="M21 21v-2a4 4 0 0 0-3-3.9M16 4.2a3.5 3.5 0 0 1 0 6.6"/>', company: '<path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16"/><path d="M15 9h3a2 2 0 0 1 2 2v10M2 21h20M8 7h3M8 11h3M8 15h3"/>' };
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[id] || paths.dashboard}</svg>`;
  };
  var DEPTS = ["Computer Engineering", "IT", "Electronics", "Mechanical", "Civil"];
  var CATS = ["IT & Software", "Data Science", "Web Development", "Cloud & DevOps", "Embedded Systems", "Core Engineering"];
  var PAL = ["#6d4aff", "#18b26b", "#f5a524", "#e5484d", "#3b82f6"];
  var LOGO = '<svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#8b6bff"/><stop offset="1" stop-color="#4b2fd0"/></linearGradient></defs><path d="M20 3 1 12.5 20 22l15-7.5V26h3V13z" fill="#a995ff"/><circle cx="20" cy="29" r="5.5" fill="url(#lg)"/><path d="M7 39c3-9 23-9 26 0z" fill="url(#lg)"/></svg>';
  var ROLE = document.body.dataset.r || "student";
  var API = window.CT_API || (location.port == "8000" || location.hostname != "localhost" && location.hostname != "127.0.0.1" && location.hostname ? "/api" : "http://127.0.0.1:8000/api");
  var ORIGIN = API.replace(/\/api$/, "");
  var media = (u) => u ? /^https?:/.test(u) ? u : ORIGIN + u : "";
  var db = { st: [], jobs: [], cos: [], apps: [], iv: [], nt: [], na: [], pol: { one: 1, dream: 1.5 }, resources: [], dr: [], dg: [], dreg: [], admin: { n: "Admin" } };
  async function api(method, path, body) {
    const h = {}, t = S.get(ROLE + "tok");
    if (t) h.Authorization = "Bearer " + t;
    let b;
    if (body instanceof FormData) b = body;
    else if (body !== void 0) {
      h["Content-Type"] = "application/json";
      b = JSON.stringify(body);
    }
    let r;
    try {
      r = await fetch(API + path, { method, headers: h, body: b });
    } catch {
      throw { error: "Cannot reach the server. Start the backend with: python manage.py runserver", net: 1 };
    }
    const j = await r.json().catch(() => ({}));
    if (r.status == 401 && t && !path.startsWith("/auth/")) {
      S.del(ROLE + "tok");
      location.replace("/portal.html?role=recruiter");
      throw { error: "Session expired" };
    }
    if (!r.ok) throw { ...j, error: j.error || "Something went wrong", status: r.status };
    return j;
  }
  async function boot() {
    const d = await api("GET", "/" + ROLE + "/bootstrap");
    db = ROLE == "admin" || ROLE == "recruiter" ? { ...d, nt: [], dr: d.dr || [], dg: [], dreg: d.dreg || [] } : { st: [d.me], dr: [], dg: [], dreg: [], jobs: d.jobs, cos: d.cos, apps: d.apps, nt: d.nt, pol: d.pol, na: [] };
  }
  async function call(method, path, body, msg, re = true) {
    try {
      const r = await api(method, path, body);
      await boot();
      if (re) rr();
      if (msg) toast(msg);
      return r || {};
    } catch (e) {
      toast(e.error || "Something went wrong");
      return null;
    }
  }
  var ok = (r) => r ? void 0 : false;
  var DAY = 864e5;
  var stu = (id) => db.st.find((s) => s.id == id);
  var ini = (n) => String(n || "?").split(" ").map((x) => x[0]).join("").slice(0, 2).toUpperCase();
  var fd = (d) => new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  var avatar = (u, c = "") => u.photo ? `<img class="av ${c}" src="${esc(media(u.photo))}" alt="">` : `<span class="av ${c}">${ini(u.n)}</span>`;
  var ago = (t) => {
    const x = Math.round((Date.now() - t) / 6e4);
    return x < 1 ? "just now" : x < 60 ? x + " min ago" : x < 1440 ? Math.round(x / 60) + " hr ago" : Math.round(x / 1440) + " days ago";
  };
  var left = (dl) => Math.ceil((+/* @__PURE__ */ new Date(dl + "T23:59:59") - Date.now()) / DAY);
  var fld = (l, n, v = "", t = "text", x = "") => `<label>${l}<input name="${n}" type="${t}" value="${esc(v)}" ${x}></label>`;
  var sel = (l, n, o, v) => `<label>${l}<select name="${n}">${m(o, (x) => `<option ${x == v ? "selected" : ""}>${esc(x)}</option>`)}</select></label>`;
  var head = (t, s, b = "") => `<div class="ph2"><div><h1 class="ttl">${t}</h1><p class="sub">${s}</p></div>${b}</div>`;
  function toast(t) {
    const e = document.createElement("div");
    e.className = "toast";
    e.setAttribute("role", "status");
    e.textContent = t;
    document.body.append(e);
    setTimeout(() => e.remove(), 3200);
  }
  var selectId = 0;
  var closeSelects = (except) => {
    $$('.ad-select-trigger[aria-expanded="true"]').forEach((trigger) => {
      if (trigger === except) return;
      trigger.setAttribute("aria-expanded", "false");
      const menu = $("#" + CSS.escape(trigger.getAttribute("aria-controls") || ""));
      if (menu) {
        menu.classList.remove("open", "above");
        menu.setAttribute("aria-hidden", "true");
      }
    });
  };
  function enhanceSelect(select) {
    if (select.dataset.customReady) return;
    select.dataset.customReady = "1";
    const id = select.id || "admin-select-" + ++selectId, label = select.getAttribute("aria-label") || Array.from(select.closest("label")?.childNodes || []).filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent).join(" ").trim() || select.name || "Choose an option";
    select.id = select.id || id;
    const wrap = document.createElement("span");
    wrap.className = "ad-select";
    select.parentNode?.insertBefore(wrap, select);
    wrap.append(select);
    select.classList.add("ad-select-native");
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "ad-select-trigger";
    trigger.setAttribute("aria-label", label);
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", id + "-menu");
    trigger.dataset.sid = select.id;
    const value = document.createElement("span");
    value.className = "ad-select-value";
    const arrow = document.createElement("i");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "";
    trigger.append(value, arrow);
    wrap.append(trigger);
    const menu = document.createElement("div");
    menu.id = id + "-menu";
    menu.className = "ad-select-menu";
    menu.setAttribute("role", "listbox");
    menu.setAttribute("aria-label", label);
    menu.setAttribute("aria-hidden", "true");
    menu.dataset.owner = select.id;
    document.body.append(menu);
    const sync = () => {
      const selected = select.options[select.selectedIndex];
      value.textContent = selected?.textContent?.trim() || "Choose an option";
      trigger.classList.toggle("placeholder", !selected || selected.value === "");
      menu.querySelectorAll("[role=option]").forEach((option) => {
        const active = option.dataset.value === select.value;
        option.setAttribute("aria-selected", String(active));
        option.classList.toggle("selected", active);
      });
    };
    const buildOptions = () => {
      menu.replaceChildren();
      Array.from(select.options).forEach((option, index) => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "ad-select-option";
        item.id = id + "-option-" + index;
        item.setAttribute("role", "option");
        item.setAttribute("aria-selected", String(option.selected));
        item.disabled = option.disabled;
        item.textContent = option.textContent?.trim() || "";
        item.dataset.value = option.value;
        item.dataset.index = String(index);
        menu.append(item);
      });
      sync();
    };
    const open = (focus = true) => {
      closeSelects(trigger);
      buildOptions();
      const rect = trigger.getBoundingClientRect();
      menu.style.left = Math.max(12, Math.min(rect.left, innerWidth - Math.max(rect.width, 180) - 12)) + "px";
      menu.style.width = Math.min(Math.max(rect.width, 180), innerWidth - 24) + "px";
      menu.style.maxHeight = Math.min(260, innerHeight - 24) + "px";
      menu.classList.add("open");
      menu.setAttribute("aria-hidden", "false");
      trigger.setAttribute("aria-expanded", "true");
      const height = Math.min(menu.scrollHeight, Math.min(260, innerHeight - 24));
      const above = rect.bottom + 8 + height > innerHeight - 8;
      menu.classList.toggle("above", above);
      menu.style.top = (above ? Math.max(8, rect.top - height - 8) : Math.min(innerHeight - height - 8, rect.bottom + 7)) + "px";
      if (focus) {
        const options = $$("[role=option]:not(:disabled)", menu);
        (options.find((o) => o.getAttribute("aria-selected") === "true") || options[0])?.focus();
      }
    };
    trigger.addEventListener("click", () => trigger.getAttribute("aria-expanded") === "true" ? closeSelects() : open());
    trigger.addEventListener("keydown", (event) => {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        open();
      }
      if (event.key === "Escape") closeSelects();
    });
    menu.addEventListener("click", (event) => {
      const item = event.target.closest("[role=option]");
      if (!item || item.getAttribute("aria-disabled") === "true") return;
      select.value = item.dataset.value || "";
      sync();
      closeSelects();
      trigger.focus();
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });
    menu.addEventListener("keydown", (event) => {
      const current = event.target.closest("[role=option]");
      if (event.key === "Escape") {
        event.preventDefault();
        closeSelects();
        trigger.focus();
        return;
      }
      if (event.key === "Tab") {
        closeSelects();
        return;
      }
      const options = $$("[role=option]:not(:disabled)", menu);
      let index = options.indexOf(current);
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        index = (index + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
        options[index]?.focus();
      } else if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        options[event.key === "Home" ? 0 : options.length - 1]?.focus();
      }
    });
    select.addEventListener("change", sync);
    sync();
  }
  function enhanceSelects() {
    $$("select:not([data-custom-ready])").forEach((select) => enhanceSelect(select));
    $$(".ad-select-menu").forEach((menu) => {
      if (!document.getElementById(menu.dataset.owner || "")) menu.remove();
    });
  }
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".ad-select-trigger,.ad-select-menu")) closeSelects();
  });
  window.addEventListener("scroll", () => closeSelects(), true);
  window.addEventListener("resize", () => closeSelects());
  document.addEventListener("change", (event) => {
    const select = event.target;
    if (select.matches("select.fl") && $("#lst")) {
      FV[select.name] = select.value;
      FV.p = 1;
      $("#lst").innerHTML = ui.LF();
      charts();
    }
  });
  new MutationObserver(enhanceSelects).observe(document.documentElement, { childList: true, subtree: true });
  enhanceSelects();
  function modal(title, body, on, okb = "Save", kind = "") {
    const w = document.createElement("div");
    w.className = "md" + (kind ? " " + kind : "");
    w.innerHTML = `<form class="mc" novalidate role="dialog" aria-label="${esc(title)}"><div class="mt"><h3>${title}</h3><button type="button" class="ib x" aria-label="Close">\u2715</button></div>${body}<div class="mf"><button type="button" class="btn x">Cancel</button><button class="btn fill">${okb}</button></div></form>`;
    const f = $("form", w), k = (e) => e.key == "Escape" && close(), close = () => {
      w.remove();
      document.removeEventListener("keydown", k);
    };
    document.addEventListener("keydown", k);
    w.onclick = (e) => {
      if (e.target == w || e.target.closest(".x")) close();
    };
    f.onsubmit = async (e) => {
      e.preventDefault();
      let bad = 0;
      $$("[required]", f).forEach((i2) => {
        const b = !i2.value.trim();
        i2.classList.toggle("err", b);
        bad += +b;
      });
      if (bad) return;
      const r = await on(Object.fromEntries(new FormData(f)), f);
      if (r !== false) close();
    };
    document.body.append(w);
    const i = $("input,select,textarea", f);
    i && i.focus();
  }
  var ask = (t, fn) => modal("Are you sure?", `<p class="mu">${t}</p>`, async () => {
    await fn();
  }, "Confirm");
  var V404 = () => `<div class="e404"><b>404</b><h2>Page not found</h2><p class="mu">The page you are looking for does not exist.</p><a class="btn fill" href="#/${HOME}">Go back home</a></div>`;
  var HOME = "";
  var FV = {};
  var Q = new URLSearchParams();
  var ui = { LF: () => "" };
  var A = {};
  var F = {};
  var rr = () => dispatchEvent(new Event("hashchange"));
  A.pg = (d) => {
    FV.p = +d.p;
    $("#lst").innerHTML = ui.LF();
  };
  A.out = async (d) => {
    try {
      await api("POST", "/auth/logout");
    } catch {
    }
    S.del(ROLE + "tok");
    location.href = d.to;
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-a]");
    if (a && A[a.dataset.a]) {
      e.preventDefault();
      A[a.dataset.a](a.dataset, a);
    }
    const t = e.target.closest("button.fl");
    if (t) {
      const n = t.dataset.n, v = t.dataset.v;
      FV[n] = FV[n] == v && v !== "" ? "" : v;
      FV.p = 1;
      $$('button.fl[data-n="' + n + '"]').forEach((b) => b.classList.toggle("on", (FV[n] || "") == b.dataset.v));
      $("#lst").innerHTML = ui.LF();
      charts();
    }
  });
  document.addEventListener("submit", (e) => {
    const f = e.target.closest("form[data-f]");
    if (f && F[f.dataset.f]) {
      e.preventDefault();
      F[f.dataset.f](Object.fromEntries(new FormData(f)), f);
    }
  });
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.classList.contains("fl") && $("#lst")) {
      FV[t.name] = t.value;
      FV.p = 1;
      $("#lst").innerHTML = ui.LF();
      charts();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key == "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && $("#gs")) {
      e.preventDefault();
      $("#gs").focus();
    }
  });
  function charts() {
    if (!window.Chart) return;
    $$("canvas[data-ch]").forEach((c) => {
      const o = JSON.parse(c.dataset.ch), dn = o.t == "doughnut";
      new Chart(c, { type: o.t, data: { labels: o.l, datasets: o.d.map((d, i) => {
        const color = d.c || PAL[i];
        return { label: d.n, data: d.v, borderColor: o.t == "line" ? color : void 0, backgroundColor: dn ? PAL : o.t == "line" ? color + "22" : color, fill: o.t == "line", tension: 0.4, borderRadius: 8, borderWidth: dn ? 0 : 2 };
      }) }, options: { responsive: true, maintainAspectRatio: false, cutout: dn ? "68%" : void 0, plugins: { legend: { display: o.leg === void 0 ? dn || o.d.length > 1 : o.leg, position: "bottom" } }, scales: dn ? {} : { y: { beginAtZero: true, ticks: { precision: 0 } }, x: { grid: { display: false } } } } });
    });
  }
  var offline = (e) => $("#root").innerHTML = `<div class="ld err"><h2>Server not reachable</h2><p>${esc(e.error)}</p><button class="btn fill" onclick="location.reload()">Try again</button></div>`;
  async function start(c) {
    if (!S.get(ROLE + "tok")) {
      location.replace("/portal.html?role=recruiter");
      return;
    }
    $("#root").innerHTML = '<div class="ld"><i></i>Loading\u2026</div>';
    try {
      await boot();
    } catch (e) {
      if (e.net) offline(e);
      return;
    }
    if (c.guard && c.guard() === false) return;
    app(c);
  }
  function app(c) {
    HOME = c.nav[0][0];
    $("#root").innerHTML = `<div class="app"><aside class="sb" id="sb"><a class="logo" href="#/${HOME}">${LOGO}<span>Career<b>Track</b></span></a><p class="role">${c.role}</p><nav id="nv" aria-label="Main"><span class="ind" id="ind"></span>${m(c.nav, (n, i) => (n[3] && n[3] !== (c.nav[i - 1] || [])[3] ? `<span class="nv-grp">${n[3]}</span>` : "") + `<a href="#/${n[0]}" data-id="${n[0]}"><i>${navIcon(n[0])}</i>${n[2]}</a>`)}</nav>${c.home ? `<a class="out" href="${c.home}"><i>${navIcon("website")}</i>Website</a>` : ""}<a class="out" href="#" data-a="out" data-to="${c.to}"><i>${navIcon("logout")}</i>Logout</a></aside><div class="mn"><header class="tb"><button class="ib mb" id="mb" aria-label="Open menu">\u2630</button>${ROLE === "admin" || ROLE === "recruiter" ? "" : `<input class="gs" id="gs" type="search" placeholder="${c.sp}  ( / )" aria-label="Search">`}<span class="sp"></span><a class="ib bell" href="#/notifications" aria-label="Notifications">${navIcon("bell")}<em id="bc"></em></a><a class="av" id="av" href="#/${c.pf}" aria-label="Profile"></a></header><main id="pg" class="pg"></main></div><div class="ov" id="ov"></div></div>`;
    const sb = $("#sb"), ov = $("#ov"), tg = (o) => {
      sb.classList.toggle("open", o);
      ov.classList.toggle("on", o);
    };
    $("#mb").onclick = () => tg(1);
    ov.onclick = () => tg(0);
    const gs = $("#gs");
    if (gs) gs.onkeydown = (e) => e.key == "Enter" && (location.hash = `#/${c.sv}?q=${encodeURIComponent(e.target.value)}`);
    const go = () => {
      const [p, q] = (location.hash.slice(2) || HOME).split("?"), [id, arg] = p.split("/");
      Q = new URLSearchParams(q || "");
      FV = { q: Q.get("q") || "", st: Q.get("st") || "" };
      ui.LF = () => "";
      const pg = $("#pg");
      pg.innerHTML = (Object.hasOwn(c.views, id) ? c.views[id] : V404)(arg);
      pg.style.animation = "none";
      pg.offsetWidth;
      pg.style.animation = "";
      $$("#nv a").forEach((a) => a.classList.toggle("on", a.dataset.id == id || (c.al || {})[id] == a.dataset.id));
      const on = $("#nv a.on"), ind = $("#ind");
      if (on && ind) {
        if (!ind.dataset.r) ind.style.transition = "none";
        ind.style.height = on.offsetHeight + "px";
        ind.style.transform = `translateY(${on.offsetTop}px)`;
        ind.style.opacity = "1";
        requestAnimationFrame(() => {
          ind.style.transition = "";
          ind.dataset.r = "1";
        });
      }
      const u = c.user();
      $("#av").innerHTML = u.photo ? `<img src="${esc(media(u.photo))}" alt="">` : ini(u.n);
      const n = c.unread();
      $("#bc").textContent = n;
      $("#bc").hidden = !n;
      tg(0);
      scrollTo(0, 0);
      charts();
    };
    addEventListener("hashchange", go);
    go();
  }

  // src/shell.ts
  var SHELL = {
    student: {
      bottom: ["dashboard", "jobs", "applications", "interviews"],
      short: { dashboard: "Home", jobs: "Jobs", applications: "Applied", interviews: "Calendar" },
      detail: { "job/": "Job Details", "track/": "Application Tracking", "companies/": "Company", "test/": "Aptitude Test", "result/": "Test Result" }
    },
    recruiter: {
      bottom: ["dashboard", "applicants", "jobs", "interviews"],
      short: { dashboard: "Home", applicants: "Applicants", jobs: "Jobs", interviews: "Interviews" },
      detail: {}
    },
    admin: {
      bottom: ["dashboard", "students", "jobs", "applications"],
      short: { dashboard: "Home", students: "Students", jobs: "Jobs", applications: "Applications" },
      detail: { "jobd/": "Job Details", "student/": "Student Details", "testd/": "Test Details" }
    }
  };
  var ICON = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 13.2A8.5 8.5 0 1 1 10.8 3a6.8 6.8 0 0 0 10.2 10.2Z"/>',
    auto: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8m-4-4v4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
    back: '<path d="m15 5-7 7 7 7"/>',
    more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
    out: '<path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>'
  };
  var svg = (paths) => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
  var dark = matchMedia("(prefers-color-scheme: dark)");
  var themeTransitionId = 0;
  function transitionTheme(update, origin) {
    const doc = document;
    if (!origin || matchMedia("(prefers-reduced-motion: reduce)").matches || !doc.startViewTransition) {
      update();
      return;
    }
    const root = document.documentElement;
    const id = ++themeTransitionId;
    root.style.setProperty("--theme-origin-x", `${origin.x}px`);
    root.style.setProperty("--theme-origin-y", `${origin.y}px`);
    const transition = doc.startViewTransition(update);
    const clearOrigin = () => {
      if (id !== themeTransitionId) return;
      root.style.removeProperty("--theme-origin-x");
      root.style.removeProperty("--theme-origin-y");
    };
    void transition.finished.then(clearOrigin, clearOrigin);
  }
  var getTheme = () => {
    const t = S.get(`theme_${ROLE}`, "light");
    return t === "light" || t === "dark" ? t : "auto";
  };
  function applyTheme(t = getTheme()) {
    const effective = t === "auto" ? dark.matches ? "dark" : "light" : t;
    document.documentElement.dataset.theme = effective;
    document.documentElement.dataset.pref = t;
    document.querySelector("meta[name=theme-color]")?.setAttribute("content", effective === "dark" ? "#0f0d1f" : "#f5f3ff");
    $$("[data-set-theme]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.setTheme === t)));
  }
  function setTheme(t, origin) {
    S.set(`theme_${ROLE}`, t);
    transitionTheme(() => applyTheme(t), origin);
  }
  dark.addEventListener?.("change", () => {
    if (getTheme() === "auto") applyTheme("auto");
  });
  var closeCurrent = null;
  function openSheet(html, kind = "") {
    closeCurrent?.();
    const root = document.createElement("div");
    root.className = `sheet ${kind}`.trim();
    root.innerHTML = `<div class="sheet-bg"></div><section class="sheet-panel" role="dialog" aria-modal="true"><div class="sheet-handle" aria-hidden="true"></div>${html}</section>`;
    document.body.append(root);
    document.body.classList.add("sheet-open");
    requestAnimationFrame(() => root.classList.add("in"));
    const panel = $(".sheet-panel", root);
    const close = () => {
      if (closeCurrent !== close) return;
      closeCurrent = null;
      root.classList.remove("in");
      document.body.classList.remove("sheet-open");
      document.removeEventListener("keydown", onKey);
      setTimeout(() => root.remove(), 260);
    };
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    $(".sheet-bg", root).onclick = close;
    root.addEventListener("click", (e) => {
      const t = e.target;
      if (t.closest('a[href^="#"], [data-sheet-close]')) setTimeout(close, 0);
    });
    let y0 = 0, dy = 0, drag = false;
    panel.addEventListener("touchstart", (e) => {
      if (panel.scrollTop > 0) return;
      y0 = e.touches[0].clientY;
      dy = 0;
      drag = true;
      panel.style.transition = "none";
    }, { passive: true });
    panel.addEventListener("touchmove", (e) => {
      if (!drag) return;
      dy = Math.max(0, e.touches[0].clientY - y0);
      panel.style.transform = `translateY(${dy}px)`;
    }, { passive: true });
    panel.addEventListener("touchend", () => {
      if (!drag) return;
      drag = false;
      panel.style.transition = "";
      if (dy > 90) close();
      else panel.style.transform = "";
    });
    closeCurrent = close;
    return root;
  }
  function initShell(c) {
    if (!$(".app") || $("#mobile-nav")) return;
    applyTheme();
    const cfg = SHELL[ROLE] || SHELL.student;
    const byId = (id) => c.nav.find((n) => n[0] === id);
    const label = (n) => cfg.short[n[0]] || n[2];
    const alias = c.al || {};
    const mb = $("#mb");
    mb.insertAdjacentHTML(
      "afterend",
      `<button class="ib m-back" id="m-back" type="button" aria-label="Go back">${svg(ICON.back)}</button><div class="m-title" id="m-title" aria-live="polite"></div>`
    );
    const bell = $(".bell");
    bell.insertAdjacentHTML(
      "beforebegin",
      (ROLE === "student" ? `<button class="ib m-search" id="m-search" type="button" aria-label="Search">${svg(ICON.search)}</button>` : "") + `<button class="ib theme-btn" id="theme-btn" type="button" aria-label="Switch light and dark theme" title="Switch theme"><span class="i-sun">${svg(ICON.sun)}</span><span class="i-moon">${svg(ICON.moon)}</span></button>`
    );
    const bn = document.createElement("nav");
    bn.id = "mobile-nav";
    bn.className = "bn";
    bn.setAttribute("aria-label", "Quick navigation");
    bn.innerHTML = cfg.bottom.map((id) => {
      const n = byId(id);
      return n ? `<a href="#/${id}" data-id="${id}"><i>${navIcon(id)}</i><span>${esc(label(n))}</span></a>` : "";
    }).join("") + `<button type="button" data-more aria-haspopup="dialog"><i>${svg(ICON.more)}</i><span>More</span></button>`;
    $("#root").append(bn);
    const route = () => {
      const [path] = (location.hash.slice(2) || c.nav[0][0]).split("?");
      const [id, arg] = path.split("/");
      return { id, arg, group: alias[id] || id };
    };
    const sync = () => {
      const { id, arg, group } = route();
      const tab = $$("#mobile-nav a").find((a) => a.dataset.id === group);
      $$("#mobile-nav a").forEach((a) => a.classList.toggle("on", a === tab));
      $("#mobile-nav [data-more]").classList.toggle("on", !tab);
      const n = byId(group);
      const dk = arg ? id + "/" : "";
      const isDetail = !!dk && !!cfg.detail[dk];
      $("#m-title").textContent = isDetail && cfg.detail[dk] || (id === "dashboard" ? "Home" : n ? n[2] : "CareerTrack");
      document.body.classList.toggle("has-back", isDetail);
      document.body.dataset.route = id;
    };
    addEventListener("hashchange", sync);
    sync();
    $("#m-back").onclick = () => {
      const { group } = route();
      if (history.length > 1) history.back();
      else location.hash = `#/${group}`;
    };
    bn.addEventListener("click", (e) => {
      const t = e.target;
      navigator.vibrate?.(6);
      if (t.closest("[data-more]")) openMore();
    });
    $("#theme-btn").onclick = (event) => {
      const button = event.currentTarget;
      const rect = button.getBoundingClientRect();
      setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark", {
        x: event.clientX || rect.left + rect.width / 2,
        y: event.clientY || rect.top + rect.height / 2
      });
    };
    const mSearch = $("#m-search");
    if (mSearch) mSearch.onclick = () => {
      const root = openSheet(`<form class="sh-search" role="search"><label class="sr-only" for="sh-q">${esc(c.sp)}</label>
      <div class="sh-sfield">${svg(ICON.search)}<input id="sh-q" type="search" placeholder="${esc(c.sp)}" autocomplete="off" enterkeyhint="search"></div>
      <button class="btn fill full" type="submit">Search</button></form>`, "sheet-search");
      const input = $("#sh-q", root);
      setTimeout(() => input.focus(), 220);
      $("form", root).onsubmit = (ev) => {
        ev.preventDefault();
        const q = input.value.trim();
        location.hash = q ? `#/${c.sv}?q=${encodeURIComponent(q)}` : `#/${c.sv}`;
      };
    };
    function openMore() {
      const rest = c.nav.filter((n) => !cfg.bottom.includes(n[0]));
      const groups = [];
      rest.forEach((n) => {
        const g = n[3] || "More";
        const last = groups[groups.length - 1];
        if (last && last[0] === g) last[1].push(n);
        else groups.push([g, [n]]);
      });
      const u = c.user();
      const email = ROLE !== "student" ? db.admin?.e || "" : db.st[0]?.e || "";
      const av = u.photo ? `<img class="av" src="${esc(media(u.photo))}" alt="">` : `<span class="av">${ini(u.n)}</span>`;
      const pref = getTheme();
      const seg = (k, name, icon) => `<button type="button" data-set-theme="${k}" aria-pressed="${pref === k}">${svg(icon)}<span>${name}</span></button>`;
      openSheet(`
      <a class="sh-user" href="#/${c.pf}">${av}<span><b>${esc(u.n)}</b><small>${esc(email || c.role)}</small></span><em aria-hidden="true">\u203A</em></a>
      ${groups.map(([g, items]) => `<p class="sh-grp">${esc(g)}</p><div class="sh-tiles">${items.map((n) => `<a class="sh-tile ${location.hash.startsWith("#/" + n[0]) ? "on" : ""}" href="#/${n[0]}"><i>${navIcon(n[0])}</i><span>${esc(n[2])}</span></a>`).join("")}</div>`).join("")}
      <p class="sh-grp">Appearance</p>
      <div class="sh-seg" role="group" aria-label="Theme">${seg("light", "Light", ICON.sun)}${seg("dark", "Dark", ICON.moon)}${seg("auto", "Auto", ICON.auto)}</div>
      <div class="sh-foot">
        ${c.home ? `<a class="sh-link" href="${c.home}">${svg(ICON.globe)}Website</a>` : ""}
        <a class="sh-link out" href="#" data-a="out" data-to="${c.to}" data-sheet-close>${svg(ICON.out)}Log out</a>
      </div>`, "sheet-more");
      $$("[data-set-theme]").forEach((b) => b.onclick = () => setTheme(b.dataset.setTheme));
    }
  }

  // src/files.ts
  async function downloadAuth(path, fallbackName) {
    try {
      const res = await fetch(API + path, { headers: { Authorization: "Bearer " + S.get(ROLE + "tok", "") } });
      if (!res.ok) {
        let msg = "Could not download the file.";
        try {
          msg = (await res.json()).error || msg;
        } catch {
        }
        return toast(msg);
      }
      const blob = await res.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = fallbackName || "offer-letter.pdf";
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4e3);
    } catch {
      toast("Could not download the file. Check your internet connection.");
    }
  }

  // src/offers.ts
  var base = () => ROLE === "admin" ? "/admin" : "/recruiter";
  A.ofOpen = (d) => {
    const a = db.apps.find((x) => x.id == d.id);
    if (!a) return;
    const cur = a.of;
    const locked = !!cur?.rs;
    const info = cur ? `<div class="of-cur"><b>${esc(cur.name)}</b><small>Added by ${esc(cur.by)} on ${fd(new Date(cur.at).toISOString().slice(0, 10))}${cur.jn ? ` \xB7 joining ${fd(cur.jn)}` : ""}</small>
    ${cur.rs ? `<span class="b ${cur.rs === "Accepted" ? "selected" : "rejected"}">Student ${cur.rs.toLowerCase()} the offer</span>` : '<span class="b applied">Waiting for the student</span>'}
    <div class="of-acts"><button type="button" class="btn sm" data-a="ofView" data-id="${a.id}">View letter</button>${locked ? "" : `<button type="button" class="btn sm dn" data-a="ofDel" data-id="${a.id}">Remove</button>`}</div></div>` : '<p class="mu">No offer letter yet. Upload a PDF (up to 5 MB). The student is notified and can accept or decline.</p>';
    modal(
      "Offer letter",
      info + (locked ? '<p class="mu">The student has answered, so the letter can no longer be changed.</p>' : `<div class="fg2">${fld(cur ? "Replace with a new PDF" : "Offer letter (PDF)", "file", "", "file", 'accept="application/pdf,.pdf"')}${fld("Joining date (optional)", "joining", cur?.jn || "", "date")}</div>${fld("Note for the student (optional)", "note", cur?.nt || "", "text", 'maxlength="500" placeholder="Report to the Pune office on the joining date"')}`),
      async (v) => {
        if (locked) return;
        if (!(v.file instanceof File) || !v.file.name) {
          toast("Choose the PDF offer letter first.");
          return false;
        }
        const f = new FormData();
        f.append("file", v.file);
        f.append("joining", v.joining || "");
        f.append("note", v.note || "");
        return ok(await call("POST", `${base()}/applications/${d.id}/offer`, f, "Offer letter uploaded. The student has been notified."));
      },
      locked ? "Close" : cur ? "Replace letter" : "Upload letter"
    );
  };
  A.ofView = (d) => {
    const a = db.apps.find((x) => x.id == d.id);
    downloadAuth(`${base()}/offers/${d.id}/file`, a?.of?.name || "offer-letter.pdf");
  };
  A.ofDel = (d) => ask("Remove this offer letter? The student will no longer see it.", () => call("DELETE", `${base()}/applications/${d.id}/offer`, void 0, "Offer letter removed"));

  // src/app.ts
  var svg2 = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  var I = {
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="8" r="3.5"/><path d="M21 21v-2a4 4 0 0 0-3-3.9M16 4.2a3.5 3.5 0 0 1 0 6.6"/>',
    job: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>',
    cal: '<rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M8 2v4m8-4v4M3 10h18"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    flag: '<path d="M5 21V4m0 0h12l-2 4 2 4H5"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/>',
    trash: '<path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'
  };
  var pad = (n) => String(n).padStart(2, "0");
  var dayKey = (t) => {
    const d = new Date(t);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };
  var isUrl = (s) => /^https?:\/\//i.test((s || "").trim());
  var stat = (icon, n, l, c) => `<div class="xa-stat ${c}"><span>${svg2(icon)}</span><div><b>${n}</b><small>${l}</small></div></div>`;
  var empty = (t, s, icon = I.users) => `<div class="xa-empty">${svg2(icon)}<b>${t}</b><p>${s}</p></div>`;
  var tone = (n) => n >= 75 ? "hi" : n >= 55 ? "mid" : "lo";
  var me = () => db.admin;
  var jobOf = (id) => db.jobs.find((j) => j.id == id);
  var hhmm = (t) => new Date(t).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  var dayLabel = (key) => {
    const t = /* @__PURE__ */ new Date(key + "T00:00:00"), diff = Math.round((+t - +/* @__PURE__ */ new Date(dayKey(Date.now()) + "T00:00:00")) / 864e5);
    const base2 = t.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" });
    return diff === 0 ? `Today, ${base2}` : diff === 1 ? `Tomorrow, ${base2}` : base2;
  };
  var STAGES = ["Applied", "In Review", "Shortlisted", "Interview", "Selected"];
  function renderDashboard() {
    const apps = db.apps, jobs = db.jobs, now = Date.now();
    const pending = jobs.filter((j) => !j.ap), live = jobs.filter((j) => j.ap && left(j.dl) >= 0);
    const upcoming = db.iv.filter((i) => i.at >= now).sort((a, b) => a.at - b.at);
    const count = (s) => apps.filter((a) => a.st === s).length;
    const top = apps.filter((a) => !["Rejected", "Closed", "Selected"].includes(a.st) && a.ai && a.ai.score).sort((a, b) => b.ai.score - a.ai.score).slice(0, 5);
    const max = Math.max(1, ...STAGES.map(count));
    return `<div class="xa-page">${head(
      `Welcome, ${esc(me().n.split(" ")[0])}`,
      `Hiring at ${esc(me().org)}. Here is where your applicants stand.`,
      `<button class="btn fill" data-a="jobNew">${svg2(I.plus)}Post a job</button>`
    )}
  <div class="xa-stats five">${stat(I.job, live.length, "Live jobs", "p")}${stat(I.users, apps.length, "Applicants", "b")}${stat(I.star, count("Shortlisted"), "Shortlisted", "o")}${stat(I.cal, upcoming.length, "Upcoming interviews", "g")}${stat(I.check, count("Selected"), "Selected", "g")}</div>
  ${pending.length ? `<div class="xr-note">${svg2(I.clock)}<span><b>${pending.length} job${pending.length > 1 ? "s" : ""} waiting for approval.</b> The placement cell will publish ${pending.length > 1 ? "them" : "it"} to students after review.</span></div>` : ""}
  <div class="xr-two"><section class="xa-panel"><h3>Hiring pipeline</h3><div class="xr-pipe">${m(STAGES, (s) => `<div><span>${s}</span><u><s style="width:${Math.round(count(s) / max * 100)}%"></s></u><b>${count(s)}</b></div>`)}</div>
      <p class="mu xr-sub">Rejected: ${count("Rejected")}</p></section>
    <section class="xa-panel"><h3>Top candidates right now</h3>${top.length ? `<div class="xr-top">${m(top, (a) => {
      const s = stu(a.s);
      return `<button type="button" data-a="cand" data-id="${a.id}">${avatar(s)}<span><b>${esc(s.n)}</b><small>${esc(jobOf(a.j)?.t || "")}</small></span><i class="xr-score ${tone(a.ai.score)}">${a.ai.score}</i></button>`;
    })}</div>` : '<p class="mu">Candidates appear here after students apply.</p>'}</section></div>
  <section class="xa-panel"><h3>Upcoming interviews</h3>${upcoming.length ? m(upcoming.slice(0, 4), (i) => {
      const a = db.apps.find((x) => x.id == i.a), s = a && stu(a.s);
      return a && s ? `<div class="xr-iv"><time>${esc(new Date(i.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" }))}<b>${hhmm(i.at)}</b></time><span><b>${esc(s.n)}</b><small>${esc(jobOf(a.j)?.t || "")} \xB7 ${esc(i.r)} \xB7 ${esc(i.md)}</small></span></div>` : "";
    }) + '<a class="btn sm" href="#/interviews">All interviews</a>' : '<p class="mu">No interviews scheduled. Shortlist candidates and schedule them from Applicants.</p>'}</section></div>`;
  }
  function candidateRow(a) {
    const s = stu(a.s), j = jobOf(a.j), ai = a.ai || {};
    const closed = ["Rejected", "Closed"].includes(a.st);
    const mini = (label, st, cls = "") => `<button class="btn sm ${cls}" data-a="setSt" data-id="${a.id}" data-st="${st}">${label}</button>`;
    return `<article class="xr-cand ${closed ? "past" : ""}"><div class="xr-cand-main">${avatar(s)}<div class="xr-cand-id"><button type="button" class="xr-link" data-a="cand" data-id="${a.id}"><b>${esc(s.n)}</b></button><span>${esc(s.d)} \xB7 ${s.pct}% \xB7 ${esc(s.col || "")}</span><small>Applied for ${esc(j?.t || "")} \xB7 ${ago(+new Date(a.dt))}</small></div></div>
    <div class="xr-fit" title="AI fit score for this job"><i class="xr-score big ${tone(ai.score || 0)}">${ai.score ?? "-"}</i><span><b>AI fit</b><small>${ai.skills ?? 0}% skills match</small></span></div>
    <div class="xr-why">${m((ai.why || []).slice(0, 3), (w) => `<span>${esc(w)}</span>`)}${(ai.missing || []).length ? `<span class="miss">Missing: ${esc(ai.missing.slice(0, 3).join(", "))}</span>` : ""}</div>
    <div class="xr-st"><span class="b ${a.st.toLowerCase().replace(" ", "")}">${esc(a.st)}</span></div>
    <div class="xa-acts xr-acts">${closed ? "" : `${a.st === "Applied" || a.st === "In Review" ? mini("Shortlist", "Shortlisted", "fill") : ""}${["Shortlisted", "Interview"].includes(a.st) ? `<button class="btn sm fill" data-a="ivSet" data-id="${a.id}">Schedule interview</button>` : ""}${a.st === "Interview" ? mini("Select", "Selected") : ""}${a.st === "Selected" ? "" : mini("Reject", "Rejected", "dn")}`}${a.st === "Selected" ? `<button class="btn sm ${a.of ? "" : "fill"}" data-a="ofOpen" data-id="${a.id}">${a.of ? "Offer letter" : "Add offer letter"}</button>` : ""}<button class="btn sm" data-a="cand" data-id="${a.id}">Profile</button></div></article>`;
  }
  function applicantList() {
    const q = (FV.q || "").toLowerCase().trim(), jid = FV.job || "", st = FV.st || "";
    let list = db.apps.filter((a) => (!jid || a.j == jid) && (!st || a.st === st) && (!q || `${stu(a.s)?.n} ${stu(a.s)?.d} ${(stu(a.s)?.sk || []).join(" ")}`.toLowerCase().includes(q)));
    list = list.sort((a, b) => (b.ai?.score || 0) - (a.ai?.score || 0));
    return list.length ? m(list, candidateRow) : empty("No applicants match", "Try another job or status, or wait for students to apply.");
  }
  function renderApplicants() {
    const p = new URLSearchParams(location.hash.split("?")[1] || "");
    FV.job = p.get("job") || "";
    ui.LF = applicantList;
    const jobs = db.jobs;
    return `<div class="xa-page">${head("Applicants", "Ranked by an AI fit score that compares each profile with the job")}
  <div class="xr-note soft">${svg2(I.star)}<span>The fit score blends skills match (50%), profile similarity (20%), marks (15%), projects and certificates (10%) and school marks (5%). Use it to decide whom to review first, not to decide for you.</span></div>
  <div class="xa-bar xr-applicant-filters"><div class="xa-search">${svg2(I.search)}<input class="fl" name="q" type="search" placeholder="Search name, department or skill" aria-label="Search applicants"></div>
    <select class="fl" name="job" aria-label="Job"><option value="">All jobs</option>${m(jobs, (j) => `<option value="${j.id}" ${FV.job == j.id ? "selected" : ""}>${esc(j.t)}</option>`)}</select>
    <select class="fl" name="st" aria-label="Status"><option value="">All statuses</option>${m([...STAGES, "Rejected"], (s) => `<option>${s}</option>`)}</select></div>
  <div id="lst" class="xr-list">${applicantList()}</div></div>`;
  }
  A.setSt = (d) => {
    const a = db.apps.find((x) => x.id == d.id);
    if (!a) return;
    const s = stu(a.s);
    const run = () => call("PUT", `/recruiter/applications/${d.id}/status`, { status: d.st }, `${s.n} marked ${d.st}`);
    if (d.st === "Rejected" || d.st === "Selected") ask(`Mark ${s.n} as ${d.st}? The student is notified.`, run);
    else run();
  };
  A.cand = (d) => {
    const a = db.apps.find((x) => x.id == d.id);
    if (!a) return;
    const s = stu(a.s), j = jobOf(a.j), ai = a.ai || {};
    const have = new Set((s.sk || []).map((x) => x.toLowerCase()));
    const need = j?.sk || [];
    modal(`${esc(s.n)}`, `<div class="xr-prof"><div id="brief"><div class="xa-skel"></div></div>
    <div class="xr-prof-h">${avatar(s)}<div><b>${esc(s.d)}</b><span>${esc(s.col || "")}</span><small>${esc(s.e)} \xB7 ${esc(s.ph || "")}</small></div><i class="xr-score big ${tone(ai.score || 0)}">${ai.score ?? "-"}</i></div>
    <div class="xr-grid"><div><small>Graduation</small><b>${s.pct}%</b></div><div><small>12th / Diploma</small><b>${s.p12}%</b></div><div><small>10th</small><b>${s.p10}%</b></div><div><small>Backlogs</small><b>${s.bk}</b></div></div>
    <h4>Skills for ${esc(j?.t || "this job")}</h4><div class="xr-chips">${need.length ? m(need, (k) => `<span class="${have.has(k.toLowerCase()) ? "ok" : "no"}">${esc(k)}</span>`) : "<span>No skills listed</span>"}</div>
    ${s.sk?.length ? `<h4>All skills</h4><div class="xr-chips">${m(s.sk, (k) => `<span>${esc(k)}</span>`)}</div>` : ""}
    ${(ai.why || []).length ? `<h4>Why this score</h4><ul class="xr-ul">${m(ai.why, (w) => `<li>${esc(w)}</li>`)}</ul>` : ""}
    ${s.pr?.length ? `<h4>Projects</h4>${m(s.pr, (p) => `<div class="xr-item"><b>${esc(p.n)}</b><small>${esc(p.tk || "")}</small><p>${esc(p.ds || "")}</p>${p.lk ? `<a href="${esc(p.lk)}" target="_blank" rel="noopener">${esc(p.lk)}</a>` : ""}</div>`)}` : ""}
    ${s.ce?.length ? `<h4>Certifications</h4>${m(s.ce, (c) => `<div class="xr-item"><b>${esc(c.n)}</b><small>${esc(c.o || "")} ${esc(c.y || "")}</small></div>`)}` : ""}
    ${s.rsu ? `<p><a class="btn fill" href="${esc(media(s.rsu))}" target="_blank" rel="noopener">Open resume (${esc(s.rs || "PDF")})</a></p>` : '<p class="mu">No resume uploaded.</p>'}</div>`, async () => void 0, "Close");
    loadBrief(a.id);
  };
  var ivForm = (r) => {
    const d = r ? new Date(r.at) : new Date(Date.now() + 864e5);
    return `<div class="fg2">${fld("Round name", "r", r?.r || "Interview", "text", 'maxlength="60" required')}${fld("Date", "date", dayKey(+d), "date", "required")}${fld("Time", "time", r ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : "10:00", "time", "required")}${sel("Mode", "md", ["On-campus", "Online", "Phone"], r?.md || "On-campus")}${fld("Location / meeting link", "lc", r?.lc || "", "text", 'maxlength="120" placeholder="Room or meeting link"')}</div>`;
  };
  var ivBody = (v) => ({ at: (/* @__PURE__ */ new Date(`${v.date}T${v.time}`)).toISOString(), r: v.r, md: v.md, lc: v.lc });
  A.ivSet = (d) => {
    const a = db.apps.find((x) => x.id == d.id);
    if (!a) return;
    modal(
      "Schedule interview",
      `<p class="mu">${esc(stu(a.s).n)} for ${esc(jobOf(a.j)?.t || "")}. The student is notified.</p>${ivForm()}`,
      async (v) => ok(await call("POST", `/recruiter/applications/${d.id}/interviews`, ivBody(v), "Interview scheduled")),
      "Schedule"
    );
  };
  var stateOf = (j) => !j.ap ? "pending" : left(j.dl) < 0 ? "closed" : "live";
  function renderJobs() {
    const jobs = db.jobs;
    return `<div class="xa-page">${head("My Jobs", "Jobs go live for students after the placement cell approves them", `<button class="btn fill" data-a="jobNew">${svg2(I.plus)}Post a job</button>`)}
  ${jobs.length ? `<div class="xr-jobs">${m(jobs, (j) => {
      const st = stateOf(j);
      return `<article class="xr-job"><div><h4>${esc(j.t)}</h4><p>${esc(j.l)} \xB7 ${esc(j.ty)} \xB7 ${esc(j.pk)}</p><div class="xa-depts">${m(j.sk.slice(0, 6), (k) => `<i>${esc(k)}</i>`)}</div></div>
      <div class="xr-job-m"><span class="b ${st === "live" ? "selected" : st === "pending" ? "applied" : "closed"}">${st === "live" ? "Live" : st === "pending" ? "Waiting for approval" : "Closed"}</span><small>${j.na} applicant${j.na == 1 ? "" : "s"} \xB7 ${st === "closed" ? "Closed " : "Last date "}${fd(j.dl)}</small>
      <div class="xa-acts"><a class="btn sm" href="#/applicants?job=${j.id}">Applicants</a><button class="ib" data-a="jobEdit" data-id="${j.id}" aria-label="Edit job">${svg2(I.edit)}</button>${j.na ? "" : `<button class="ib dn" data-a="jobDel" data-id="${j.id}" aria-label="Delete job">${svg2(I.trash)}</button>`}</div></div></article>`;
    })}</div>` : empty("No jobs yet", "Post your first job. It goes live after approval by the placement cell.", I.job)}</div>`;
  }
  var jobForm = (j) => `<div class="fg2">${fld("Job title", "t", j?.t || "", "text", 'maxlength="120" required placeholder="Graduate Engineer Trainee"')}${fld("Location", "l", j?.l || "", "text", 'maxlength="80" required placeholder="Pune"')}
  ${sel("Job type", "ty", ["Full Time", "Internship", "Part Time"], j?.ty || "Full Time")}${fld("Package", "pk", j?.pk || "", "text", 'maxlength="40" placeholder="5 - 7 LPA"')}
  ${sel("Area", "cat", CATS, j?.cat || CATS[0])}${fld("Last date to apply", "dl", j?.dl || dayKey(Date.now() + 21 * 864e5), "date", "required")}
  ${fld("Minimum percentage", "min", j?.min ?? 60, "number", 'min="0" max="100"')}${fld("Maximum backlogs", "mb", j?.mb ?? 0, "number", 'min="0" max="20"')}
  ${fld("Required skills (comma separated)", "sk", (j?.sk || []).join(", "), "text", 'required placeholder="Python, SQL, Git"')}${fld("Experience", "ex", j?.ex || "Freshers", "text", 'maxlength="40"')}</div>
  <fieldset class="xa-deps"><legend>Open to departments</legend>${m(DEPTS, (x) => `<label class="xa-ck"><input type="checkbox" name="dep" value="${esc(x)}" ${!j || j.d.includes(x) ? "checked" : ""}><span>${esc(x)}</span></label>`)}</fieldset>
  <div class="xr-jd"><span class="xr-jd-icon">${svg2(I.star)}</span><span class="xr-jd-copy"><b>AI description writer</b><small>Fill in the title and skills to generate an editable draft.</small></span><button type="button" class="btn sm fill" data-a="jdGen">${svg2(I.star)}Write with AI</button></div>
  <label>Description<textarea name="ds" rows="8" maxlength="1500" placeholder="Responsibilities, selection process, what you expect from candidates">${esc(j?.ds || "")}</textarea></label><div id="jd-tips"></div>`;
  var jobBody = (v, f) => ({
    t: v.t,
    l: v.l,
    ty: v.ty,
    pk: v.pk,
    cat: v.cat,
    dl: v.dl,
    min: v.min,
    mb: v.mb,
    ex: v.ex,
    ds: v.ds,
    sk: String(v.sk || "").split(",").map((x) => x.trim()).filter(Boolean),
    d: [...f.querySelectorAll("input[name=dep]:checked")].map((x) => x.value)
  });
  A.jobNew = () => modal(
    "Post a job",
    `<p class="mu">New jobs are reviewed by the placement cell before students can see them.</p>${jobForm()}`,
    async (v, f) => {
      const r = await call("POST", "/recruiter/jobs", jobBody(v, f));
      if (r) toast("Job submitted for approval");
      return ok(r);
    },
    "Submit for approval"
  );
  A.jobEdit = (d) => {
    const j = jobOf(d.id);
    if (j) modal("Edit job", jobForm(j), async (v, f) => ok(await call("PUT", `/recruiter/jobs/${d.id}`, jobBody(v, f), "Job updated")), "Save changes");
  };
  A.jobDel = (d) => ask("Delete this job?", () => call("DELETE", `/recruiter/jobs/${d.id}`, void 0, "Job deleted"));
  function renderInterviews() {
    const rows = db.iv.map((i) => {
      const a = db.apps.find((x) => x.id == i.a);
      return a && stu(a.s) ? { i, a, s: stu(a.s), j: jobOf(a.j) } : null;
    }).filter(Boolean);
    const now = Date.now(), up = rows.filter((r) => r.i.at >= now - 36e5).sort((x, y) => x.i.at - y.i.at), past = rows.filter((r) => r.i.at < now - 36e5).sort((x, y) => y.i.at - x.i.at).slice(0, 8);
    const groups = /* @__PURE__ */ new Map();
    up.forEach((r) => groups.set(dayKey(r.i.at), [...groups.get(dayKey(r.i.at)) || [], r]));
    const row = (r, past2 = false) => `<article class="xa-row ${past2 ? "past" : ""}"><time><b>${hhmm(r.i.at)}</b><small>${esc(r.i.md)}</small></time>
    <div class="xa-who">${avatar(r.s)}<div><b>${esc(r.s.n)}</b><span>${esc(r.s.d)}</span></div></div><div class="xa-what"><b>${esc(r.j?.t || "")}</b><span><em class="xa-rd">${esc(r.i.r)}</em></span></div>
    <div class="xa-where">${r.i.lc ? `<span>${svg2(/online|phone/i.test(r.i.md) ? I.video : I.pin)}${isUrl(r.i.lc) ? `<a href="${esc(r.i.lc)}" target="_blank" rel="noopener">Meeting link</a>` : esc(r.i.lc)}</span>` : ""}</div>
    <div class="xa-acts">${past2 ? "" : `<button class="btn sm" data-a="ivEdit" data-id="${r.i.id}">Reschedule</button><button class="ib dn" data-a="ivDel" data-id="${r.i.id}" aria-label="Cancel interview">${svg2(I.trash)}</button>`}</div></article>`;
    return `<div class="xa-page">${head("Interviews", "Your scheduled interviews with campus candidates")}
  ${up.length ? [...groups].map(([k, items]) => `<section class="xa-day"><h3>${esc(dayLabel(k))}<small>${items.length}</small></h3>${m(items, (r) => row(r))}</section>`).join("") : empty("No upcoming interviews", "Shortlist candidates in Applicants, then schedule an interview.", I.cal)}
  ${past.length ? `<section class="xa-day"><h3>Recently completed</h3>${m(past, (r) => row(r, true))}</section>` : ""}</div>`;
  }
  A.ivEdit = (d) => {
    const i = db.iv.find((x) => x.id == d.id);
    if (!i) return;
    modal("Reschedule interview", ivForm(i), async (v) => ok(await call("PUT", `/recruiter/interviews/${d.id}`, ivBody(v), "Interview updated")), "Save changes");
  };
  A.ivDel = (d) => ask("Cancel this interview? The student is notified.", () => call("DELETE", `/recruiter/interviews/${d.id}`, void 0, "Interview cancelled"));
  function renderDrives() {
    const list = db.dr.slice().sort((a, b) => a.dt.localeCompare(b.dt));
    return `<div class="xa-page">${head("Campus Drives", "Drives the placement cell has scheduled for your company")}
  ${list.length ? `<div class="xa-drives">${m(list, (d) => {
      const t = /* @__PURE__ */ new Date(d.dt + "T00:00:00"), past = d.dt < dayKey(Date.now());
      return `<article class="xa-drive ${past ? "past" : ""}"><div class="xa-date"><b>${t.getDate()}</b><span>${t.toLocaleString("en", { month: "short" })}</span></div><div class="xa-drive-b"><div class="xa-drive-h"><h4>${esc(d.t)}</h4><span class="b ${d.st === "Cancelled" ? "rejected" : past ? "closed" : "selected"}">${d.st === "Cancelled" ? "Cancelled" : past ? "Completed" : "Scheduled"}</span></div>
      <div class="xa-meta"><span>${svg2(I.clock)}${esc(d.tm || "Time not set")}</span><span>${svg2(I.pin)}${esc(d.vn || "Venue not set")}</span><span class="xa-chip">${esc(d.md)}</span></div>
      <div class="xa-reg"><div><b>${d.rg || 0}</b> students registered</div></div></div></article>`;
    })}</div>` : empty("No drives scheduled", "Ask the placement cell to schedule a campus drive for your company.", I.flag)}</div>`;
  }
  function renderCompany() {
    const c = db.cos[0];
    return `<div class="xa-page">${head("Company Profile", "This is what students see in the company directory")}
  <section class="xa-panel"><form data-f="company" class="xr-form"><div class="fg2">${fld("Tagline", "tg", c.tg || "", "text", 'maxlength="120"')}${fld("Website", "w", c.w || "", "url", 'placeholder="https://"')}${fld("Employees", "em", c.em || "", "text", 'maxlength="30" placeholder="5000+"')}${fld("Countries", "ct", c.ct || "", "text", 'maxlength="30"')}${fld("Contact phone", "p", c.p || "", "text", 'maxlength="30"')}</div>
    <label>About the company<textarea name="ab" rows="6" maxlength="2000">${esc(c.ab || "")}</textarea></label><button class="btn fill" type="submit">Save profile</button></form></section></div>`;
  }
  F.company = async (v) => {
    await call("PUT", "/recruiter/company", { tg: v.tg, w: v.w, em: v.em, ct: v.ct, p: v.p, ab: v.ab }, "Company profile saved");
  };
  function renderNotifications() {
    const notes = db.na.slice().sort((a, b) => b.tm - a.tm);
    return head(
      "Notifications",
      "Stay updated with latest activities",
      '<button class="btn nt-read-all" data-a="readAll">Mark all as read</button>'
    ) + (notes.length ? notes.map((x) => `<button type="button" class="pn row nt ${x.rd ? "" : "un"}" data-a="readNote" data-id="${x.id}">
      <span class="ic" aria-hidden="true">\u{1F514}</span><span class="grow">${esc(x.t)}</span>
      <small class="mu nt-state ${x.rd ? "" : "new"}">${x.rd ? "Seen" : "New"} \xB7 ${ago(x.tm)}</small></button>`).join("") : '<div class="emp">You are all caught up.</div>');
  }
  A.readNote = (d) => {
    const note = db.na.find((x) => x.id === Number(d.id));
    if (note && !note.rd) return call("POST", "/recruiter/notifications/read", { id: note.id });
  };
  A.readAll = () => call("POST", "/recruiter/notifications/read", {}, "All marked as read");
  var V = { dashboard: renderDashboard, applicants: renderApplicants, jobs: renderJobs, interviews: renderInterviews, drives: renderDrives, company: renderCompany, notifications: renderNotifications };
  var CFG = {
    role: "Recruiter Portal",
    nav: [
      ["dashboard", "\u25A6", "Dashboard", "Overview"],
      ["applicants", "\u{1F465}", "Applicants", "Hiring"],
      ["jobs", "\u{1F4BC}", "My Jobs", "Hiring"],
      ["interviews", "\u{1F4C5}", "Interviews", "Hiring"],
      ["drives", "\u{1F6A9}", "Campus Drives", "Campus"],
      ["company", "\u{1F3E2}", "Company Profile", "Account"],
      ["notifications", "\u{1F514}", "Notifications", "Account"]
    ],
    al: {},
    views: V,
    to: "logout.html",
    sp: "Search applicants",
    sv: "applicants",
    pf: "company",
    user: () => db.admin,
    unread: () => db.na.filter((x) => !x.rd).length
  };
  start(CFG).then(() => initShell(CFG));
  A.jdGen = async () => {
    const f = document.querySelector(".md form");
    if (!f) return;
    const val = (n) => f.querySelector(`[name=${n}]`)?.value || "";
    const deps = [...f.querySelectorAll("input[name=dep]:checked")].map((x) => x.value);
    try {
      const r = await api("POST", "/recruiter/ai/job-description", { t: val("t"), sk: val("sk"), ty: val("ty"), l: val("l"), min: val("min"), mb: val("mb"), d: deps });
      f.querySelector("[name=ds]").value = String(r.description).replace(/\*\*/g, "").slice(0, 1500);
      const sk = f.querySelector("[name=sk]");
      if (!sk.value.trim() && r.skills.length) sk.value = r.skills.join(", ");
      const tips = [...r.suggested_skills?.length ? [`Suggested skills: ${r.suggested_skills.join(", ")}`] : [], ...r.tips];
      $("#jd-tips").innerHTML = tips.length ? `<div class="xr-note soft">${svg2(I.star)}<span>${tips.map(esc).join("<br>")}</span></div>` : "";
      toast("Description written. Please review and edit it.");
    } catch (e) {
      toast(e?.error || "Could not write the description");
    }
  };
  async function loadBrief(id) {
    const box = $("#brief");
    if (!box) return;
    try {
      const b = await api("GET", `/recruiter/applications/${id}/brief`);
      if (!$("#brief")) return;
      box.innerHTML = `<div class="xr-brief"><h4>${svg2(I.star)} AI brief</h4><p>${esc(b.summary)}</p>
      <div class="xr-bcols"><div><b>Strengths</b>${b.strengths.length ? `<ul>${m(b.strengths, (x) => `<li>${esc(x)}</li>`)}</ul>` : '<p class="mu">None found</p>'}</div><div><b>Gaps and flags</b>${b.gaps.length + b.flags.length ? `<ul>${m([...b.gaps, ...b.flags], (x) => `<li>${esc(x)}</li>`)}</ul>` : '<p class="mu">None found</p>'}</div></div>
      <b>Suggested interview questions</b><ol class="xr-qs">${m(b.questions, (q) => `<li>${esc(q.q)}<small>${esc(q.why)}</small></li>`)}</ol></div>`;
    } catch {
      if ($("#brief")) $("#brief").innerHTML = "";
    }
  }
})();
