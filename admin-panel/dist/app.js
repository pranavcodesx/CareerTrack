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
    const paths = { dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>', students: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0m1-13a4 4 0 0 1 0 7m2 2a6 6 0 0 1 3 5"/>', companies: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 21V9h6v12M7 7h1m8 0h1m-10 4h1m8 0h1"/>', jobs: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18m-11 0v2h4v-2"/>', applications: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6m-12 5 3 2 3-2"/>', reports: '<path d="M3 3v18h18"/><path d="m7 14 4-4 4 3 6-7"/><path d="M17 6h4v4"/>', notifications: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4"/>', resources: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5v14A2.5 2.5 0 0 1 6.5 17H20M8 7h8m-8 4h8"/>', settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.7Z"/>', website: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>', logout: '<path d="m10 17 5-5-5-5m5 5H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/>', bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4"/>', interviews: '<rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M8 2v4m8-4v4M3 10h18"/><path d="m9 15 2 2 4-4"/>', drives: '<path d="M5 21V4m0 0h12l-2 4 2 4H5"/>', placed: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14 -1.5 8 5-3 5 3-1.5-8"/>', activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>', tests: '<path d="M9 11l2 2 4-4"/><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 17h8"/>', analytics: '<path d="M4 20V10m6 10V4m6 16v-8m5 8H3"/><path d="m4 7 5-4 5 3 6-3"/>', recruiters: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/><path d="m17 13 1.5 1.5L21 12"/>', messages: '<path d="M3 6h18v12H3z"/><path d="m3 7 9 7 9-7"/>' };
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
      location.replace("/portal.html?role=admin");
      throw { error: "Session expired" };
    }
    if (!r.ok) throw { ...j, error: j.error || "Something went wrong", status: r.status };
    return j;
  }
  async function boot() {
    const d = await api("GET", "/" + ROLE + "/bootstrap");
    db = ROLE == "admin" ? { ...d, nt: [], dr: d.dr || [], dg: [], dreg: d.dreg || [] } : { st: [d.me], dr: [], dg: [], dreg: [], jobs: d.jobs, cos: d.cos, apps: d.apps, nt: d.nt, pol: d.pol, na: [] };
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
  var co = (id) => db.cos.find((c) => c.id == id);
  var job = (id) => db.jobs.find((j) => j.id == id);
  var stu = (id) => db.st.find((s) => s.id == id);
  var ini = (n) => String(n || "?").split(" ").map((x) => x[0]).join("").slice(0, 2).toUpperCase();
  var fd = (d) => new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  var avatar = (u, c = "") => u.photo ? `<img class="av ${c}" src="${esc(media(u.photo))}" alt="">` : `<span class="av ${c}">${ini(u.n)}</span>`;
  var ago = (t) => {
    const x = Math.round((Date.now() - t) / 6e4);
    return x < 1 ? "just now" : x < 60 ? x + " min ago" : x < 1440 ? Math.round(x / 60) + " hr ago" : Math.round(x / 1440) + " days ago";
  };
  var badge = (s) => `<span class="b ${s.toLowerCase()}">${s}</span>`;
  var empty = (t) => `<div class="emp">${t}</div>`;
  var pkn = (p) => (String(p).match(/[\d.]+/g) || [0]).map(Number);
  var pkmax = (p) => Math.max(...pkn(p));
  var left = (dl) => Math.ceil((+/* @__PURE__ */ new Date(dl + "T23:59:59") - Date.now()) / DAY);
  var offer = (sid) => Math.max(0, ...db.apps.filter((a) => a.s == sid && a.st == "Selected").map((a) => pkmax(job(a.j).pk)));
  function elig(s, j) {
    const has = (k) => s.sk.some((x) => x.toLowerCase() == k.toLowerCase()), miss = j.sk.filter((k) => !has(k)), sm = j.sk.length ? Math.round((j.sk.length - miss.length) / j.sk.length * 100) : 100, c = { cr: j.d.includes(s.d), pc: s.pct >= j.min, p10: (s.p10 || 0) >= (j.m10 || 0), p12: (s.p12 || 0) >= (j.m12 || 0), bk: (s.bk || 0) <= (j.mb || 0), sk: sm >= 60 }, why = [];
    !c.cr && why.push("Your department is not eligible");
    !c.pc && why.push(`Needs ${j.min}% (you have ${s.pct}%)`);
    !c.p10 && why.push(`Needs ${j.m10}% in 10th`);
    !c.p12 && why.push(`Needs ${j.m12}% in 12th / diploma`);
    !c.bk && why.push(`Max ${j.mb || 0} backlog(s) allowed`);
    !c.sk && why.push("Skills match is below 60%");
    return { ok: !why.length, c, m: sm, miss, why };
  }
  var fld = (l, n, v = "", t = "text", x = "") => `<label>${l}<input name="${n}" type="${t}" value="${esc(v)}" ${x}></label>`;
  var sel = (l, n, o, v) => `<label>${l}<select name="${n}">${m(o, (x) => `<option ${x == v ? "selected" : ""}>${esc(x)}</option>`)}</select></label>`;
  var head = (t, s, b = "") => `<div class="ph2"><div><h1 class="ttl">${t}</h1><p class="sub">${s}</p></div>${b}</div>`;
  var tbl = (h, r) => `<div class="tw"><table><thead><tr>${m(h, (x) => `<th>${x}</th>`)}</tr></thead><tbody>${r}</tbody></table></div>`;
  var pgr = (arr, per = 8) => {
    const n = Math.max(1, Math.ceil(arr.length / per)), p = Math.min(Math.max(+FV.p || 1, 1), n);
    return { o: (p - 1) * per, rows: arr.slice((p - 1) * per, p * per), bar: `<nav class="pgr" aria-label="Pages"><span>${arr.length} result${arr.length == 1 ? "" : "s"}</span>${n > 1 ? m([...Array(n).keys()], (i) => `<button class="chip ${i + 1 == p ? "on" : ""}" data-a="pg" data-p="${i + 1}">${i + 1}</button>`) : ""}</nav>` };
  };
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
  window.addEventListener("scroll", (event) => {
    if (event.target instanceof Element && event.target.closest(".ad-select-menu")) return;
    closeSelects();
  }, true);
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
    const dark2 = ROLE === "admin" && document.documentElement.dataset.theme === "dark", textColor = dark2 ? "#a1acc6" : "#6a6790", gridColor = dark2 ? "#28324f" : "rgba(0,0,0,0.1)";
    $$("canvas[data-ch]").forEach((c) => {
      const o = JSON.parse(c.dataset.ch), dn = o.t == "doughnut", existing = Chart.getChart(c);
      if (existing) existing.destroy();
      new Chart(c, { type: o.t, data: { labels: o.l, datasets: o.d.map((d, i) => {
        const color = d.c || PAL[i];
        return { label: d.n, data: d.v, borderColor: o.t == "line" ? color : void 0, backgroundColor: dn ? PAL : o.t == "line" ? color + "22" : color, fill: o.t == "line", tension: 0.4, borderRadius: 8, borderWidth: dn ? 0 : 2 };
      }) }, options: { responsive: true, maintainAspectRatio: false, color: textColor, cutout: dn ? "68%" : void 0, plugins: { legend: { display: o.leg === void 0 ? dn || o.d.length > 1 : o.leg, position: "bottom", labels: { color: textColor } } }, scales: dn ? {} : { y: { beginAtZero: true, ticks: { precision: 0, color: textColor }, grid: { color: gridColor } }, x: { ticks: { color: textColor }, grid: { display: false } } } } });
    });
  }
  var offline = (e) => $("#root").innerHTML = `<div class="ld err"><h2>Server not reachable</h2><p>${esc(e.error)}</p><button class="btn fill" onclick="location.reload()">Try again</button></div>`;
  async function start(c) {
    if (!S.get(ROLE + "tok")) {
      location.replace("/portal.html?role=admin");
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
    $("#root").innerHTML = `<div class="app"><aside class="sb" id="sb"><a class="logo" href="#/${HOME}">${LOGO}<span>Career<b>Track</b></span></a><p class="role">${c.role}</p><nav id="nv" aria-label="Main"><span class="ind" id="ind"></span>${m(c.nav, (n, i) => (n[3] && n[3] !== (c.nav[i - 1] || [])[3] ? `<span class="nv-grp">${n[3]}</span>` : "") + `<a href="#/${n[0]}" data-id="${n[0]}"><i>${navIcon(n[0])}</i>${n[2]}</a>`)}</nav>${c.home ? `<a class="out" href="${c.home}"><i>${navIcon("website")}</i>Website</a>` : ""}<a class="out" href="#" data-a="out" data-to="${c.to}"><i>${navIcon("logout")}</i>Logout</a></aside><div class="mn"><header class="tb"><button class="ib mb" id="mb" aria-label="Open menu">\u2630</button>${ROLE === "admin" ? "" : `<input class="gs" id="gs" type="search" placeholder="${c.sp}  ( / )" aria-label="Search">`}<span class="sp"></span><a class="ib bell" href="#/notifications" aria-label="Notifications">${navIcon("bell")}<em id="bc"></em></a><a class="av" id="av" href="#/${c.pf}" aria-label="Profile"></a></header><main id="pg" class="pg"></main></div><div class="ov" id="ov"></div></div>`;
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

  // src/extras.ts
  var svg = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  var I = {
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="8" r="3.5"/><path d="M21 21v-2a4 4 0 0 0-3-3.9M16 4.2a3.5 3.5 0 0 1 0 6.6"/>',
    cal: '<rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M8 2v4m8-4v4M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    flag: '<path d="M5 21V4m0 0h12l-2 4 2 4H5"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>',
    trend: '<path d="m3 17 6-6 4 4 8-9M14 6h7v7"/>',
    build: '<path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16"/><path d="M15 9h3a2 2 0 0 1 2 2v10M2 21h20M8 7h3M8 11h3M8 15h3"/>',
    dl: '<path d="M12 3v12m-5-5 5 5 5-5M5 21h14"/>',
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
  var todayKey = () => dayKey(Date.now());
  var isUrl = (s) => /^https?:\/\//i.test((s || "").trim());
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var hhmm = (t) => new Date(t).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  function dayLabel(key) {
    const t = /* @__PURE__ */ new Date(key + "T00:00:00"), diff = Math.round((+t - +/* @__PURE__ */ new Date(todayKey() + "T00:00:00")) / 864e5);
    const base2 = t.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" });
    return diff === 0 ? `Today, ${base2}` : diff === 1 ? `Tomorrow, ${base2}` : diff === -1 ? `Yesterday, ${base2}` : base2;
  }
  function download(name, rows2) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([rows2.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" }));
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
  }
  var stat = (icon, n, l, c) => `<div class="xa-stat ${c}"><span>${svg(icon)}</span><div><b>${n}</b><small>${l}</small></div></div>`;
  var empty2 = (t, s, icon = I.cal) => `<div class="xa-empty">${svg(icon)}<b>${t}</b><p>${s}</p></div>`;
  var logo = (c) => c && c.lg ? `<span class="xa-logo"><img src="${esc(media(c.lg))}" alt=""></span>` : `<span class="xa-logo ph">${esc((c?.n || "?")[0].toUpperCase())}</span>`;
  var rows = () => db.iv.map((i) => {
    const a = db.apps.find((x) => x.id == i.a), s = a && stu(a.s), j = a && job(a.j);
    return a && s && j ? { id: i.id, at: i.at, round: i.r, mode: i.md, loc: i.lc, app: a.id, student: s, jobTitle: j.t, company: co(j.c)?.n || "", past: i.at < Date.now() } : null;
  }).filter(Boolean);
  function interviewList() {
    const q = (FV.q || "").toLowerCase().trim(), when2 = FV.when === void 0 ? "upcoming" : FV.when, mode = FV.md || "";
    const list2 = rows().filter((r) => (when2 === "all" || (when2 === "past" ? r.past : !r.past)) && (!mode || r.mode === mode) && (!q || `${r.student.n} ${r.jobTitle} ${r.company} ${r.round}`.toLowerCase().includes(q))).sort((a, b) => when2 === "past" ? b.at - a.at : a.at - b.at);
    if (!list2.length) return empty2("No interviews here", when2 === "upcoming" ? "Schedule one from here or from the Applications page." : "Nothing matches these filters.");
    const groups = /* @__PURE__ */ new Map();
    list2.forEach((r) => {
      const k = dayKey(r.at);
      groups.set(k, [...groups.get(k) || [], r]);
    });
    return [...groups].map(([k, items]) => `<section class="xa-day"><h3>${esc(dayLabel(k))}<small>${items.length} interview${items.length > 1 ? "s" : ""}</small></h3>
    ${m(items, (r) => `<article class="xa-row ${r.past ? "past" : ""}"><time><b>${hhmm(r.at)}</b><small>${esc(r.mode)}</small></time>
      <div class="xa-who">${avatar(r.student)}<div><a href="#/student/${r.student.id}"><b>${esc(r.student.n)}</b></a><span>${esc(r.student.d)}</span></div></div>
      <div class="xa-what"><b>${esc(r.jobTitle)}</b><span>${esc(r.company)} \xB7 <em class="xa-rd">${esc(r.round)}</em></span></div>
      <div class="xa-where">${r.loc ? `<span>${svg(/online|phone/i.test(r.mode) ? I.video : I.pin)}${isUrl(r.loc) ? `<a href="${esc(r.loc)}" target="_blank" rel="noopener">Meeting link</a>` : esc(r.loc)}</span>` : '<span class="mu">No location added</span>'}</div>
      <div class="xa-acts"><button class="btn sm" data-a="ivEdit" data-id="${r.id}">Reschedule</button><button class="ib dn" data-a="ivDel" data-id="${r.id}" aria-label="Cancel interview" title="Cancel interview">${svg(I.trash)}</button></div></article>`)}</section>`).join("");
  }
  function renderInterviews() {
    FV.when = "upcoming";
    ui.LF = interviewList;
    const all = rows(), now = Date.now(), tk = todayKey();
    const today = all.filter((r) => dayKey(r.at) === tk).length, week = all.filter((r) => !r.past && r.at < now + 7 * 864e5).length;
    return `<div class="xa-page">${head(
      "Interview Schedule",
      "Every interview across all applications, grouped by day",
      `<button class="btn fill" data-a="ivNew">${svg(I.plus)}Schedule interview</button>`
    )}
  <div class="xa-stats">${stat(I.clock, today, "Today", "p")}${stat(I.cal, week, "Next 7 days", "b")}${stat(I.users, all.filter((r) => !r.past).length, "Upcoming", "g")}${stat(I.trend, all.filter((r) => r.past).length, "Completed", "o")}</div>
  <div class="xa-bar"><div class="xa-search">${svg(I.search)}<input class="fl" name="q" type="search" placeholder="Search interviews" aria-label="Search interviews"></div>
    <div class="xa-seg" role="group" aria-label="When"><button class="fl on" data-n="when" data-v="upcoming" type="button">Upcoming</button><button class="fl" data-n="when" data-v="past" type="button">Past</button><button class="fl" data-n="when" data-v="all" type="button">All</button></div>
    <select class="fl" name="md" aria-label="Mode"><option value="">All modes</option><option>On-campus</option><option>Online</option><option>Phone</option></select></div>
  <div id="lst">${interviewList()}</div></div>`;
  }
  var ivForm = (r) => {
    const d = r ? new Date(r.at) : new Date(Date.now() + 864e5);
    return `<div class="fg2">${fld("Round name", "r", r?.round || "Interview", "text", 'maxlength="60" required')}${fld("Date", "date", dayKey(d), "date", "required")}${fld("Time", "time", r ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : "10:00", "time", "required")}${sel("Mode", "md", ["On-campus", "Online", "Phone"], r?.mode || "On-campus")}${fld("Location / meeting link", "lc", r?.loc || "", "text", 'maxlength="120" placeholder="Room or meeting link"')}</div>`;
  };
  A.ivNew = () => {
    const open = db.apps.filter((a) => !["Rejected", "Closed"].includes(a.st) && stu(a.s) && job(a.j));
    if (!open.length) return toast("There are no open applications to schedule an interview for.");
    const label = (a) => `${stu(a.s).n} - ${job(a.j).t} (${co(job(a.j).c)?.n || ""}) - ${a.st}`;
    modal(
      "Schedule interview",
      `<p class="mu">The student is notified and the application moves to the Interview stage.</p><label>Application<select name="app" required>${m(open, (a) => `<option value="${a.id}">${esc(label(a))}</option>`)}</select></label>${ivForm()}`,
      async (v) => ok(await call("POST", `/admin/applications/${v.app}/interviews`, { at: (/* @__PURE__ */ new Date(`${v.date}T${v.time}`)).toISOString(), r: v.r, md: v.md, lc: v.lc }, "Interview scheduled")),
      "Schedule"
    );
  };
  A.ivEdit = (d) => {
    const r = rows().find((x) => x.id == d.id);
    if (!r) return;
    modal(
      "Reschedule interview",
      `<p class="mu">${esc(r.student.n)} for ${esc(r.jobTitle)} at ${esc(r.company)}. They will get a notification.</p>${ivForm(r)}`,
      async (v) => ok(await call("PUT", `/admin/interviews/${d.id}`, { at: (/* @__PURE__ */ new Date(`${v.date}T${v.time}`)).toISOString(), r: v.r, md: v.md, lc: v.lc }, "Interview updated")),
      "Save changes"
    );
  };
  A.ivDel = (d) => ask("Cancel this interview? The student will be notified.", () => call("DELETE", `/admin/interviews/${d.id}`, void 0, "Interview cancelled"));
  var to24 = (tm) => {
    const x = /^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i.exec((tm || "").trim());
    if (!x) return "";
    let h = +x[1];
    const ap = (x[3] || "").toUpperCase();
    if (ap === "PM" && h < 12) h += 12;
    if (ap === "AM" && h === 12) h = 0;
    return `${pad(h)}:${x[2]}`;
  };
  var to12 = (v) => {
    if (!v) return "";
    const [h, mi] = v.split(":").map(Number);
    return `${h % 12 || 12}:${pad(mi)} ${h < 12 ? "AM" : "PM"}`;
  };
  var driveState = (d) => d.st === "Cancelled" ? "cancelled" : d.dt < todayKey() ? "past" : "upcoming";
  function driveList() {
    const q = (FV.q || "").toLowerCase().trim(), when2 = FV.when === void 0 ? "upcoming" : FV.when;
    const list2 = db.dr.filter((d) => (when2 === "all" || driveState(d) === when2) && (!q || `${d.t} ${co(d.c)?.n || ""} ${d.vn}`.toLowerCase().includes(q))).sort((a, b) => when2 === "past" ? b.dt.localeCompare(a.dt) : a.dt.localeCompare(b.dt));
    if (!list2.length) return empty2("No drives here", when2 === "upcoming" ? "Schedule a campus drive and eligible students are notified instantly." : "Nothing matches these filters.", I.flag);
    return `<div class="xa-drives">${m(list2, (d) => {
      const c = co(d.c), t = /* @__PURE__ */ new Date(d.dt + "T00:00:00"), st = driveState(d), n = d.rg || 0;
      const target = db.st.filter((s) => s.ob && (!d.d.length || d.d.includes(s.d))).length;
      return `<article class="xa-drive ${st}"><div class="xa-date"><b>${t.getDate()}</b><span>${MONTHS[t.getMonth()]}</span></div>
      <div class="xa-drive-b"><div class="xa-drive-h"><h4>${esc(d.t)}</h4>${st === "cancelled" ? '<span class="b rejected">Cancelled</span>' : st === "past" ? '<span class="b closed">Completed</span>' : '<span class="b selected">Scheduled</span>'}</div>
        <p class="xa-co">${logo(c)}${esc(c?.n || "Unknown company")}</p>
        <div class="xa-meta"><span>${svg(I.clock)}${esc(d.tm || "Time not set")}</span><span>${svg(I.pin)}${esc(d.vn || "Venue not set")}</span><span class="xa-chip">${esc(d.md)}</span></div>
        <div class="xa-depts">${d.d.length ? m(d.d, (x) => `<i>${esc(x)}</i>`) : '<i class="all">All departments</i>'}</div>
        <div class="xa-reg"><div><b>${n}</b> registered <small>of ${target} eligible</small></div><u><s style="width:${target ? Math.min(100, Math.round(n / target * 100)) : 0}%"></s></u></div></div>
      <div class="xa-drive-a"><button class="btn sm" data-a="drRegs" data-id="${d.id}">Registrations</button><button class="ib" data-a="drEdit" data-id="${d.id}" aria-label="Edit drive" title="Edit">${svg(I.edit)}</button><button class="ib dn" data-a="drDel" data-id="${d.id}" aria-label="Delete drive" title="Delete">${svg(I.trash)}</button></div></article>`;
    })}</div>`;
  }
  function renderDrives() {
    FV.when = "upcoming";
    ui.LF = driveList;
    const up = db.dr.filter((d) => driveState(d) === "upcoming");
    return `<div class="xa-page">${head("Placement Drives", "Announce campus drives and track student registrations", `<button class="btn fill" data-a="drNew">${svg(I.plus)}Schedule drive</button>`)}
  <div class="xa-stats">${stat(I.flag, up.length, "Upcoming drives", "p")}${stat(I.users, db.dreg.length, "Total registrations", "g")}${stat(I.build, new Set(db.dr.map((d) => d.c)).size, "Companies", "b")}${stat(I.clock, db.dr.filter((d) => driveState(d) === "past").length, "Completed", "o")}</div>
  <div class="xa-bar"><div class="xa-search">${svg(I.search)}<input class="fl" name="q" type="search" placeholder="Search drive, company or venue" aria-label="Search drives"></div>
    <div class="xa-seg" role="group" aria-label="Status"><button class="fl on" data-n="when" data-v="upcoming" type="button">Upcoming</button><button class="fl" data-n="when" data-v="past" type="button">Past</button><button class="fl" data-n="when" data-v="cancelled" type="button">Cancelled</button><button class="fl" data-n="when" data-v="all" type="button">All</button></div></div>
  <div id="lst">${driveList()}</div></div>`;
  }
  var driveForm = (d) => `<div class="fg2">
  <label>Company<select name="c" required>${m(db.cos, (c) => `<option value="${c.id}" ${d && d.c == c.id ? "selected" : ""}>${esc(c.n)}</option>`)}</select></label>
  ${fld("Drive title", "t", d?.t || "", "text", 'maxlength="140" required placeholder="Pre-placement talk"')}
  ${fld("Date", "dt", d?.dt || dayKey(Date.now() + 7 * 864e5), "date", "required")}${fld("Start time", "tm", to24(d?.tm || "10:00 AM"), "time")}
  ${fld("Venue or meeting link", "vn", d?.vn || "", "text", 'maxlength="160" placeholder="Seminar Hall A"')}${sel("Mode", "md", ["On-campus", "Online", "Hybrid"], d?.md || "On-campus")}
  ${fld("Register by (optional)", "rb", d?.rb || "", "date")}${d ? sel("Status", "st", ["Scheduled", "Cancelled"], d.st) : ""}</div>
  <fieldset class="xa-deps"><legend>Open to departments <small>(none selected = everyone)</small></legend>${m(DEPTS, (x) => `<label class="xa-ck"><input type="checkbox" name="dep" value="${esc(x)}" ${d?.d.includes(x) ? "checked" : ""}><span>${esc(x)}</span></label>`)}</fieldset>
  <label>Description<textarea name="ds" rows="3" maxlength="1200" placeholder="What students should expect, documents to carry, rounds...">${esc(d?.ds || "")}</textarea></label>`;
  var drivePayload = (v, f) => ({
    c: +v.c,
    t: v.t,
    dt: v.dt,
    tm: to12(v.tm),
    vn: v.vn,
    md: v.md,
    rb: v.rb || "",
    ds: v.ds,
    st: v.st || "Scheduled",
    d: [...f.querySelectorAll("input[name=dep]:checked")].map((x) => x.value)
  });
  A.drNew = () => {
    if (!db.cos.length) return toast("Add a company first.");
    modal("Schedule placement drive", driveForm(), async (v, f) => {
      const r = await call("POST", "/admin/drives", drivePayload(v, f));
      if (r) toast(`Drive scheduled. ${r.notified} student${r.notified == 1 ? "" : "s"} notified.`);
      return ok(r);
    }, "Schedule drive");
  };
  A.drEdit = (d) => {
    const x = db.dr.find((y) => y.id == d.id);
    if (!x) return;
    modal("Edit drive", driveForm(x), async (v, f) => ok(await call("PUT", `/admin/drives/${d.id}`, drivePayload(v, f), "Drive updated")), "Save changes");
  };
  A.drDel = (d) => ask("Delete this drive and all its registrations?", () => call("DELETE", `/admin/drives/${d.id}`, void 0, "Drive deleted"));
  A.drRegs = (d) => {
    const x = db.dr.find((y) => y.id == d.id);
    if (!x) return;
    const regs = db.dreg.filter((r) => r.d == x.id).map((r) => ({ r, s: stu(r.s) })).filter((z) => z.s);
    const w = document.createElement("div");
    modal(`Registrations: ${esc(x.t)}`, regs.length ? `<div class="xa-regs">${m(regs, ({ r, s }) => `<div>${avatar(s)}<span><b>${esc(s.n)}</b><small>${esc(s.d)} \xB7 ${esc(s.e)}</small></span><em>${ago(r.at)}</em></div>`)}</div>` : empty2("No registrations yet", "Students can register from their calendar page.", I.users), async () => {
      if (!regs.length) return;
      download(`drive-${x.id}-registrations.csv`, [["Name", "Email", "Phone", "Department", "Percentage"], ...regs.map(({ s }) => [s.n, s.e, s.ph, s.d, s.pct])]);
      return false;
    }, regs.length ? "Download CSV" : "Close");
  };
  var offers = () => db.apps.filter((a) => a.st === "Selected").map((a) => {
    const s = stu(a.s), j = job(a.j);
    if (!s || !j) return null;
    const ev = a.h.slice().reverse().find((h) => h.st === "Selected");
    return { aid: a.id, of: a.of, s, company: co(j.c)?.n || "", role: j.t, pkg: pkmax(j.pk), pk: j.pk, at: ev?.dt || a.dt };
  }).filter(Boolean).sort((a, b) => +new Date(b.at) - +new Date(a.at));
  function placedList() {
    const q = (FV.q || "").toLowerCase().trim(), dep = FV.d || "", cp = FV.co || "", tab2 = FV.tab || "placed";
    if (tab2 === "pending") {
      const done = new Set(offers().map((o) => o.s.id));
      const list3 = db.st.filter((s) => s.ob && !done.has(s.id) && (!dep || s.d === dep) && (!q || `${s.n} ${s.e}`.toLowerCase().includes(q)));
      if (!list3.length) return empty2("Everyone here is placed", "No pending students match these filters.", I.award);
      return `<div class="xa-tw"><table class="xa-t"><thead><tr><th>Student</th><th>Department</th><th>Score</th><th>Applications</th><th>Skills</th><th></th></tr></thead><tbody>${m(list3, (s) => {
        const apps = db.apps.filter((a) => a.s == s.id);
        return `<tr><td data-l="Student"><div class="xa-who">${avatar(s)}<div><a href="#/student/${s.id}"><b>${esc(s.n)}</b></a><span>${esc(s.e)}</span></div></div></td><td data-l="Department">${esc(s.d)}</td><td data-l="Score">${s.pct}%</td><td data-l="Applications">${apps.length}${apps.some((a) => ["Interview", "Shortlisted"].includes(a.st)) ? ' <span class="b interview">In progress</span>' : ""}</td><td data-l="Skills">${s.sk.length}</td><td><a class="btn sm" href="#/student/${s.id}">View</a></td></tr>`;
      })}</tbody></table></div>`;
    }
    const list2 = offers().filter((o) => (!dep || o.s.d === dep) && (!cp || o.company === cp) && (!q || `${o.s.n} ${o.company} ${o.role}`.toLowerCase().includes(q)));
    if (!list2.length) return empty2("No placements match", "Offers appear here when an application is marked Selected.", I.award);
    return `<div class="xa-tw"><table class="xa-t"><thead><tr><th>Student</th><th>Department</th><th>Company</th><th>Role</th><th>Package</th><th>Selected on</th><th>Offer letter</th><th></th></tr></thead><tbody>${m(list2, (o) => `<tr><td data-l="Student"><div class="xa-who">${avatar(o.s)}<div><a href="#/student/${o.s.id}"><b>${esc(o.s.n)}</b></a><span>${esc(o.s.e)}</span></div></div></td><td data-l="Department">${esc(o.s.d)}</td><td data-l="Company"><b>${esc(o.company)}</b></td><td data-l="Role">${esc(o.role)}</td><td data-l="Package"><span class="xa-pk ${o.pkg >= 10 ? "hi" : ""}">${esc(o.pk || "-")}</span></td><td data-l="Selected on">${fd(o.at)}</td><td data-l="Offer letter"><button class="btn sm ${o.of ? "" : "fill"}" data-a="ofOpen" data-id="${o.aid}">${o.of ? o.of.rs ? "Student " + o.of.rs.toLowerCase() : "View / change" : "Add letter"}</button></td><td><a class="btn sm" href="#/student/${o.s.id}">View</a></td></tr>`)}</tbody></table></div>`;
  }
  function renderPlaced() {
    FV.tab = "placed";
    ui.LF = placedList;
    const all = offers(), ob = db.st.filter((s) => s.ob), pl = new Set(all.map((o) => o.s.id)), pk = [...new Map(all.map((o) => [o.s.id, 0])).keys()].map((id) => offer(id)).filter(Boolean);
    const rate = ob.length ? Math.round(pl.size / ob.length * 100) : 0, avg = pk.length ? (pk.reduce((a, b) => a + b, 0) / pk.length).toFixed(1) : "-";
    const depts = DEPTS.map((d) => {
      const t = ob.filter((s) => s.d === d), p = t.filter((s) => pl.has(s.id)).length;
      return { d, t: t.length, p, r: t.length ? Math.round(p / t.length * 100) : 0 };
    });
    const cos = [...new Set(all.map((o) => o.company))].sort();
    return `<div class="xa-page">${head("Placed Students", "Offers, packages and who is still waiting", `<button class="btn" data-a="plCsv">${svg(I.dl)}Export CSV</button>`)}
  <div class="xa-stats five">${stat(I.award, pl.size, "Students placed", "g")}${stat(I.trend, rate + "%", "Placement rate", "p")}${stat(I.flag, all.length, "Offers made", "b")}${stat(I.award, pk.length ? Math.max(...pk) + " LPA" : "-", "Highest package", "o")}${stat(I.trend, avg === "-" ? "-" : avg + " LPA", "Average package", "p")}</div>
  <section class="xa-panel"><h3>Department-wise placement</h3><div class="xa-deps2">${m(depts, (x) => `<div><div><span>${esc(x.d)}</span><b>${x.r}%</b></div><u><s style="width:${x.r}%"></s></u><small>${x.p} of ${x.t} placed</small></div>`)}</div></section>
  <div class="xa-bar"><div class="xa-search">${svg(I.search)}<input class="fl" name="q" type="search" placeholder="Search student, company or role" aria-label="Search"></div>
    <div class="xa-seg" role="group" aria-label="View"><button class="fl on" data-n="tab" data-v="placed" type="button">Placed (${pl.size})</button><button class="fl" data-n="tab" data-v="pending" type="button">Yet to be placed (${ob.length - pl.size})</button></div>
    <select class="fl" name="d" aria-label="Department"><option value="">All departments</option>${m(DEPTS, (d) => `<option>${esc(d)}</option>`)}</select>
    <select class="fl" name="co" aria-label="Company"><option value="">All companies</option>${m(cos, (c) => `<option>${esc(c)}</option>`)}</select></div>
  <div id="lst">${placedList()}</div></div>`;
  }
  A.plCsv = () => {
    const pl = new Set(offers().map((o) => o.s.id));
    if (FV.tab === "pending") download("students-yet-to-be-placed.csv", [["Name", "Email", "Phone", "Department", "Percentage", "Applications"], ...db.st.filter((s) => s.ob && !pl.has(s.id)).map((s) => [s.n, s.e, s.ph, s.d, s.pct, db.apps.filter((a) => a.s == s.id).length])]);
    else download("placed-students.csv", [["Name", "Email", "Department", "Company", "Role", "Package", "Selected on"], ...offers().map((o) => [o.s.n, o.s.e, o.s.d, o.company, o.role, o.pk, fd(o.at)])]);
  };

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
  var svg2 = (paths) => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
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
    transitionTheme(() => {
      applyTheme(t);
      if (ROLE === "admin") charts();
    }, origin);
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
      `<button class="ib m-back" id="m-back" type="button" aria-label="Go back">${svg2(ICON.back)}</button><div class="m-title" id="m-title" aria-live="polite"></div>`
    );
    const bell = $(".bell");
    bell.insertAdjacentHTML(
      "beforebegin",
      (ROLE === "student" ? `<button class="ib m-search" id="m-search" type="button" aria-label="Search">${svg2(ICON.search)}</button>` : "") + `<button class="ib theme-btn" id="theme-btn" type="button" aria-label="Switch light and dark theme" title="Switch theme"><span class="i-sun">${svg2(ICON.sun)}</span><span class="i-moon">${svg2(ICON.moon)}</span></button>`
    );
    const bn = document.createElement("nav");
    bn.id = "mobile-nav";
    bn.className = "bn";
    bn.setAttribute("aria-label", "Quick navigation");
    bn.innerHTML = cfg.bottom.map((id) => {
      const n = byId(id);
      return n ? `<a href="#/${id}" data-id="${id}"><i>${navIcon(id)}</i><span>${esc(label(n))}</span></a>` : "";
    }).join("") + `<button type="button" data-more aria-haspopup="dialog"><i>${svg2(ICON.more)}</i><span>More</span></button>`;
    $("#root").append(bn);
    const route = () => {
      const [path] = (location.hash.slice(2) || c.nav[0][0]).split("?");
      const [id, arg] = path.split("/");
      return { id, arg, group: alias[id] || id };
    };
    const sync = () => {
      const { id, arg, group } = route();
      const tab2 = $$("#mobile-nav a").find((a) => a.dataset.id === group);
      $$("#mobile-nav a").forEach((a) => a.classList.toggle("on", a === tab2));
      $("#mobile-nav [data-more]").classList.toggle("on", !tab2);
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
      <div class="sh-sfield">${svg2(ICON.search)}<input id="sh-q" type="search" placeholder="${esc(c.sp)}" autocomplete="off" enterkeyhint="search"></div>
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
      const seg = (k, name, icon) => `<button type="button" data-set-theme="${k}" aria-pressed="${pref === k}">${svg2(icon)}<span>${name}</span></button>`;
      openSheet(`
      <a class="sh-user" href="#/${c.pf}">${av}<span><b>${esc(u.n)}</b><small>${esc(email || c.role)}</small></span><em aria-hidden="true">\u203A</em></a>
      ${groups.map(([g, items]) => `<p class="sh-grp">${esc(g)}</p><div class="sh-tiles">${items.map((n) => `<a class="sh-tile ${location.hash.startsWith("#/" + n[0]) ? "on" : ""}" href="#/${n[0]}"><i>${navIcon(n[0])}</i><span>${esc(n[2])}</span></a>`).join("")}</div>`).join("")}
      <p class="sh-grp">Appearance</p>
      <div class="sh-seg" role="group" aria-label="Theme">${seg("light", "Light", ICON.sun)}${seg("dark", "Dark", ICON.moon)}${seg("auto", "Auto", ICON.auto)}</div>
      <div class="sh-foot">
        ${c.home ? `<a class="sh-link" href="${c.home}">${svg2(ICON.globe)}Website</a>` : ""}
        <a class="sh-link out" href="#" data-a="out" data-to="${c.to}" data-sheet-close>${svg2(ICON.out)}Log out</a>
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

  // src/ai.ts
  var I2 = {
    doc: '<path d="M9 11l2 2 4-4"/><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 17h8"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="8" r="3.5"/><path d="M21 21v-2a4 4 0 0 0-3-3.9M16 4.2a3.5 3.5 0 0 1 0 6.6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/>',
    trash: '<path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    dl: '<path d="M12 3v12m-5-5 5 5 5-5M5 21h14"/>',
    trend: '<path d="m3 17 6-6 4 4 8-9M14 6h7v7"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    mail: '<path d="M3 6h18v12H3z"/><path d="m3 7 9 7 9-7"/>',
    phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4m0 3h.01"/>',
    send: '<path d="m22 2-11 11M22 2l-7 20-4-9-9-4z"/>',
    build: '<path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16"/><path d="M15 9h3a2 2 0 0 1 2 2v10M2 21h20M8 7h3M8 11h3M8 15h3"/>'
  };
  var search = (ph) => `<div class="xa-search">${svg('<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>')}<input class="fl" name="q" type="search" placeholder="${ph}" aria-label="${ph}"></div>`;
  var when = (t) => new Date(t).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  var loading = (n = 3) => Array.from({ length: n }, () => '<div class="xa-skel"></div>').join("");
  var fail = (e) => `<div class="xa-empty"><b>${esc(e?.error || "Something went wrong")}</b><p>Please try again in a moment.</p></div>`;
  var toLocal = (t) => {
    if (!t) return "";
    const d = new Date(t);
    return `${dayKey(+d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  var iso = (v) => v ? new Date(v).toISOString() : "";
  var tests = [];
  function testCards() {
    const q = (FV.q || "").toLowerCase().trim(), s = FV.ts || "";
    const list2 = tests.filter((t) => (!s || t.st === s) && (!q || `${t.title} ${t.cat}`.toLowerCase().includes(q)));
    if (!list2.length) return empty2("No tests here", "Create a test, add questions, then publish it for students.", I2.doc);
    return `<div class="xa-drives">${m(list2, (t) => `<article class="xa-drive ${t.st === "Draft" ? "past" : ""}"><div class="xa-date ai-date"><b>${t.nq}</b><span>Qs</span></div>
    <div class="xa-drive-b"><div class="xa-drive-h"><h4>${esc(t.title)}</h4><span class="b ${t.st === "Published" ? "selected" : "applied"}">${t.st}</span><span class="xa-chip">${esc(t.cat)}</span></div>
      <div class="xa-meta"><span>${svg(I2.clock)}${t.dur} min</span><span>${svg(I2.check)}Pass ${t.pass}%</span>${t.neg ? `<span>-${t.neg} per wrong</span>` : "<span>No negative marking</span>"}<span>${t.max} attempt${t.max > 1 ? "s" : ""}</span></div>
      <div class="xa-depts">${t.d.length ? m(t.d, (x) => `<i>${esc(x)}</i>`) : '<i class="all">All departments</i>'}</div>
      <div class="xa-reg"><div><b>${t.att}</b> finished${t.avg !== null ? ` \xB7 average <b>${t.avg}%</b> \xB7 ${t.rate}% passed` : ""}</div></div></div>
    <div class="xa-drive-a"><a class="btn sm" href="#/testd/${t.id}">Open</a><button class="btn sm" data-a="tsPub" data-id="${t.id}">${t.st === "Published" ? "Unpublish" : "Publish"}</button><button class="ib" data-a="tsEdit" data-id="${t.id}" aria-label="Edit test">${svg(I2.edit)}</button><button class="ib dn" data-a="tsDel" data-id="${t.id}" aria-label="Delete test">${svg(I2.trash)}</button></div></article>`)}</div>`;
  }
  function renderTests() {
    FV.ts = "";
    ui.LF = testCards;
    queueMicrotask(async () => {
      try {
        const d = await api("GET", "/admin/tests");
        tests = d.items;
        if (!$("#ts-stats")) return;
        const att = tests.reduce((n, t) => n + t.att, 0), avgs = tests.filter((t) => t.avg !== null);
        $("#ts-stats").innerHTML = `${stat(I2.doc, tests.length, "Tests", "p")}${stat(I2.check, tests.filter((t) => t.st === "Published").length, "Published", "g")}${stat(I2.users, att, "Attempts finished", "b")}${stat(I2.star, avgs.length ? Math.round(avgs.reduce((n, t) => n + (t.avg || 0), 0) / avgs.length) + "%" : "-", "Average score", "o")}`;
        $("#lst").innerHTML = testCards();
      } catch (e) {
        if ($("#lst")) $("#lst").innerHTML = fail(e);
      }
    });
    return `<div class="xa-page">${head("Aptitude Tests", "Create timed MCQ tests, publish them, and see how students perform", `<button class="btn fill" data-a="tsNew">${svg(I2.plus)}Create test</button>`)}
  <div class="xa-stats" id="ts-stats">${loading(4)}</div>
  <div class="xa-bar">${search("Search tests")}<div class="xa-seg" role="group" aria-label="Status"><button class="fl on" data-n="ts" data-v="" type="button">All</button><button class="fl" data-n="ts" data-v="Published" type="button">Published</button><button class="fl" data-n="ts" data-v="Draft" type="button">Drafts</button></div></div>
  <div id="lst">${loading(2)}</div></div>`;
  }
  var testForm = (t) => `<div class="fg2">${fld("Test title", "t", t?.title || "", "text", 'maxlength="140" required placeholder="General Aptitude Test"')}${sel("Category", "cat", ["Aptitude", "Technical", "Verbal", "Mixed"], t?.cat || "Aptitude")}
  ${fld("Duration (minutes)", "dur", t?.dur ?? 30, "number", 'min="1" max="240" required')}${fld("Pass mark (%)", "pass", t?.pass ?? 40, "number", 'min="0" max="100" required')}
  ${fld("Negative marking (0 to 1)", "neg", t?.neg ?? 0, "number", 'min="0" max="1" step="0.05"')}${fld("Attempts allowed", "max", t?.max ?? 5, "number", 'min="1" max="10"')}
  ${fld("Opens at (optional)", "opens", toLocal(t?.opens || 0), "datetime-local")}${fld("Closes at (optional)", "closes", toLocal(t?.closes || 0), "datetime-local")}</div>
  <fieldset class="xa-deps"><legend>Open to departments <small>(none selected = everyone)</small></legend>${m(DEPTS, (x) => `<label class="xa-ck"><input type="checkbox" name="dep" value="${esc(x)}" ${t?.d.includes(x) ? "checked" : ""}><span>${esc(x)}</span></label>`)}</fieldset>
  <label>Description<textarea name="ds" rows="3" maxlength="800" placeholder="What the test covers and any instructions">${esc(t?.ds || "")}</textarea></label>`;
  var testBody = (v, f, st) => ({
    t: v.t,
    cat: v.cat,
    dur: +v.dur,
    pass: +v.pass,
    neg: +v.neg || 0,
    max: +v.max || 1,
    ds: v.ds,
    st,
    opens: iso(v.opens),
    closes: iso(v.closes),
    d: [...f.querySelectorAll("input[name=dep]:checked")].map((x) => x.value)
  });
  A.tsNew = () => modal("Create aptitude test", `<p class="mu">Create the test first, then add questions. Students see it only after you publish it.</p>${testForm()}`, async (v, f) => {
    const r = await call("POST", "/admin/tests", testBody(v, f, "Draft"));
    if (r && r.id) {
      location.hash = `#/testd/${r.id}`;
      toast("Test created. Now add questions.");
    }
    return ok(r);
  }, "Create test");
  A.tsEdit = (d) => {
    const t = tests.find((x) => x.id == d.id);
    if (t) modal("Edit test", testForm(t), async (v, f) => ok(await call("PUT", `/admin/tests/${d.id}`, testBody(v, f, t.st), "Test updated")), "Save changes");
  };
  A.tsPub = (d) => {
    const t = tests.find((x) => x.id == d.id);
    if (!t) return;
    const pub = t.st !== "Published";
    call("PUT", `/admin/tests/${d.id}`, { t: t.title, cat: t.cat, dur: t.dur, pass: t.pass, neg: t.neg, max: t.max, ds: t.ds, d: t.d, st: pub ? "Published" : "Draft", opens: iso(toLocal(t.opens)), closes: iso(toLocal(t.closes)) }, pub ? "Test published" : "Test unpublished");
  };
  A.tsDel = (d) => ask("Delete this test with all its questions and results?", () => call("DELETE", `/admin/tests/${d.id}`, void 0, "Test deleted"));
  var detail = null;
  var tab = "questions";
  function detailBody() {
    const d = detail;
    if (!d) return "";
    if (tab === "results") {
      const done = d.attempts.filter((a) => a.done);
      return done.length ? `<div class="xa-tw"><table class="xa-t"><thead><tr><th>Student</th><th>Department</th><th>Score</th><th>Correct</th><th>Wrong</th><th>Skipped</th><th>Time</th><th>Tab switches</th><th>Result</th></tr></thead><tbody>${m(done.sort((a, b) => b.pc - a.pc), (a) => `<tr><td data-l="Student"><div class="xa-who">${avatar({ id: a.s, n: a.n, photo: "" })}<div><a href="#/student/${a.s}"><b>${esc(a.n)}</b></a><span>${esc(a.e)}</span></div></div></td><td data-l="Department">${esc(a.d)}</td><td data-l="Score"><b>${a.pc}%</b> <small class="mu">${a.sc}/${a.tt}</small></td><td data-l="Correct">${a.ok}</td><td data-l="Wrong">${a.no}</td><td data-l="Skipped">${a.sk}</td><td data-l="Time">${a.time !== null ? Math.floor(a.time / 60) + "m " + a.time % 60 + "s" : "-"}</td><td data-l="Tab switches">${a.tabs ? `<span class="b rejected">${a.tabs}</span>` : "0"}</td><td data-l="Result"><span class="b ${a.passed ? "selected" : "rejected"}">${a.passed ? "Passed" : "Not passed"}</span></td></tr>`)}</tbody></table></div>` : empty2("No finished attempts yet", "Results appear here as students complete the test.", I2.users);
    }
    if (!d.questions.length) return empty2("No questions yet", "Add questions one by one, or paste many at once with Bulk import.", I2.doc);
    return `<div class="ai-qs">${m(d.questions, (q, i) => `<article class="ai-q"><div class="ai-q-h"><b>Q${i + 1}</b><span class="xa-chip">${esc(q.sec)}</span><span class="mu">${q.m} mark${q.m > 1 ? "s" : ""}</span>${q.acc !== null ? `<span class="ai-acc ${q.acc >= 70 ? "easy" : q.acc >= 40 ? "mid" : "hard"}" title="${q.seen} students answered">${q.acc}% got it right</span>` : ""}
    <span class="ai-q-a"><button class="ib" data-a="qEdit" data-id="${q.id}" aria-label="Edit question">${svg(I2.edit)}</button><button class="ib dn" data-a="qDel" data-id="${q.id}" aria-label="Delete question">${svg(I2.trash)}</button></span></div>
    <p>${esc(q.q)}</p><ul>${m(q.o, (o, k) => `<li class="${k === q.ans ? "right" : ""}"><i>${String.fromCharCode(65 + k)}</i>${esc(o)}</li>`)}</ul>${q.ex ? `<small class="mu">Explanation: ${esc(q.ex)}</small>` : ""}</article>`)}</div>`;
  }
  function drawDetail() {
    const d = detail, box = $("#td-body");
    if (!d || !box) return;
    const t = d.test;
    $("#td-head").innerHTML = `<div class="xa-drive-h"><h2>${esc(t.title)}</h2><span class="b ${t.st === "Published" ? "selected" : "applied"}">${t.st}</span><span class="xa-chip">${esc(t.cat)}</span></div>
    <p class="mu">${t.nq} questions \xB7 ${t.marks} marks \xB7 ${t.dur} min \xB7 pass ${t.pass}%${t.neg ? ` \xB7 -${t.neg} per wrong` : ""} \xB7 ${t.att} finished${t.avg !== null ? ` \xB7 average ${t.avg}%` : ""}</p>`;
    $$tabs();
    box.innerHTML = detailBody();
  }
  function $$tabs() {
    document.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
  }
  function renderTestDetail(id) {
    tab = "questions";
    detail = null;
    queueMicrotask(async () => {
      try {
        detail = await api("GET", `/admin/tests/${id}`);
        if (!$("#td-body")) return;
        tests = tests.some((x) => x.id == detail.test.id) ? tests.map((x) => x.id == detail.test.id ? detail.test : x) : [...tests, detail.test];
        drawDetail();
      } catch (e) {
        if ($("#td-body")) $("#td-body").innerHTML = fail(e);
      }
    });
    return `<div class="xa-page"><a class="mu xa-back" href="#/tests">\u2190 All tests</a><div id="td-head" class="xa-panel ai-th">${loading(1)}</div>
  <div class="xa-bar"><div class="xa-seg" role="group" aria-label="View"><button class="on" data-a="tdTab" data-tab="questions" type="button">Questions</button><button data-a="tdTab" data-tab="results" type="button">Results</button></div>
    <span class="ai-grow"></span><button class="btn" data-a="qBulk">Bulk import</button><button class="btn fill" data-a="qNew">${svg(I2.plus)}Add question</button><button class="btn" data-a="tdCsv">${svg(I2.dl)}Export results</button></div>
  <div id="td-body">${loading(3)}</div></div>`;
  }
  A.tdTab = (d) => {
    tab = d.tab;
    drawDetail();
  };
  A.tdCsv = () => {
    if (!detail) return;
    download(`test-${detail.test.id}-results.csv`, [["Name", "Email", "Department", "Score %", "Marks", "Total", "Correct", "Wrong", "Skipped", "Tab switches", "Result"], ...detail.attempts.filter((a) => a.done).map((a) => [a.n, a.e, a.d, a.pc, a.sc, a.tt, a.ok, a.no, a.sk, a.tabs, a.passed ? "Passed" : "Not passed"])]);
  };
  var qForm = (q) => {
    const opts = q ? q.o : ["", "", "", ""];
    return `<div class="fg2">${fld("Section", "sec", q?.sec || "Quantitative", "text", 'maxlength="30" required list="sec-list"')}<datalist id="sec-list"><option>Quantitative</option><option>Logical</option><option>Verbal</option><option>Technical</option></datalist>${fld("Marks", "m", q?.m ?? 1, "number", 'min="0.5" max="10" step="0.5"')}</div>
  <label>Question<textarea name="q" rows="3" maxlength="1200" required>${esc(q?.q || "")}</textarea></label>
  <div class="fg2">${[0, 1, 2, 3, 4, 5].map((i) => fld(`Option ${String.fromCharCode(65 + i)}${i < 2 ? "" : " (optional)"}`, "o" + i, opts[i] || "", "text", `maxlength="300" ${i < 2 ? "required" : ""}`)).join("")}</div>
  ${sel("Correct answer", "ans", ["A", "B", "C", "D", "E", "F"], String.fromCharCode(65 + (q?.ans || 0)))}
  <label>Explanation (shown after the test)<textarea name="ex" rows="2" maxlength="600">${esc(q?.ex || "")}</textarea></label>`;
  };
  var qBody = (v) => ({ sec: v.sec, q: v.q, m: +v.m || 1, o: [0, 1, 2, 3, 4, 5].map((i) => v["o" + i]).filter((x) => x && x.trim()), ans: String(v.ans).charCodeAt(0) - 65, ex: v.ex });
  A.qNew = () => detail && modal("Add question", qForm(), async (v) => ok(await call("POST", `/admin/tests/${detail.test.id}/questions`, qBody(v), "Question added")), "Add question");
  A.qEdit = (d) => {
    const q = detail?.questions.find((x) => x.id == d.id);
    if (q) modal("Edit question", qForm(q), async (v) => ok(await call("PUT", `/admin/questions/${d.id}`, qBody(v), "Question updated")), "Save changes");
  };
  A.qDel = (d) => ask("Delete this question?", () => call("DELETE", `/admin/questions/${d.id}`, void 0, "Question deleted"));
  A.qBulk = () => detail && modal(
    "Bulk import questions",
    `<p class="mu">One question per line, separated by the | character:<br><code>Section | Question | Option A | Option B | Option C | Option D | Correct letter | Explanation (optional)</code></p>
  <textarea name="bulk" rows="9" required placeholder="Quantitative | What is 20% of 150? | 20 | 30 | 40 | 50 | B | 0.2 x 150 = 30&#10;Verbal | Opposite of hot? | Cold | Warm | A"></textarea>`,
    async (v) => {
      const r = await call("POST", `/admin/tests/${detail.test.id}/questions`, { bulk: v.bulk });
      if (r) toast(`${r.added} question${r.added == 1 ? "" : "s"} added${r.errors?.length ? `, ${r.errors.length} line(s) skipped: ${r.errors[0]}` : ""}`);
      return ok(r);
    },
    "Import"
  );
  var an = null;
  function analyticsHtml(d) {
    const k = d.kpis, maxT = Math.max(1, ...d.trend.map((x) => Math.max(x.apps, x.offers))), COL = ["#6d4aff", "#18b26b", "#f59e0b", "#2563eb"];
    let acc = 0;
    const stops = d.dist.map((x, i) => {
      const from = acc;
      acc += k.placed ? x.n / k.placed * 100 : 0;
      return `${COL[i]} ${from.toFixed(1)}% ${acc.toFixed(1)}%`;
    }).join(",");
    const eng = d.engagement;
    const attention = `<section class="xa-panel"><h3>Students who need attention <small class="mu">(${d.risk_total} with a low placement outlook)</small></h3>${d.at_risk.length ? `<div class="xa-tw"><table class="xa-t"><thead><tr><th>Student</th><th>Department</th><th>Outlook</th><th>Applications</th><th>Weakest areas</th><th>Suggested help</th><th></th></tr></thead><tbody>${m(d.at_risk, (r) => `<tr><td data-l="Student"><a href="#/student/${r.id}"><b>${esc(r.n)}</b></a></td><td data-l="Department">${esc(r.d)}</td><td data-l="Outlook"><span class="an-p ${r.p < 20 ? "r" : "o"}">${r.p}%</span></td><td data-l="Applications">${r.apps}</td><td data-l="Weakest areas">${esc(r.why.join(", ") || "-")}</td><td data-l="Suggested help">${esc(r.advice || "-")}</td><td><a class="btn sm" href="#/student/${r.id}">View</a></td></tr>`)}</tbody></table></div>` : '<p class="mu">Every unplaced student currently has a reasonable outlook.</p>'}
    <p class="mu an-sub">Outlook comes from a model that ${d.model === "trained" ? "learns from your own placement results" : "uses a standard formula until enough students are placed"}. Treat it as a guide for who to help first.</p></section>`;
    return `<div class="xa-stats five">${stat(I2.users, `${k.placed}/${k.students}`, "Students placed", "g")}${stat(I2.trend, k.rate + "%", "Placement rate", "p")}${stat(I2.star, k.avg_pkg ? k.avg_pkg + " LPA" : "-", "Average package", "b")}${stat(I2.build, k.recruiters, "Recruiters hired", "o")}${stat(I2.clock, k.time_to_offer !== null ? k.time_to_offer + " days" : "-", "Median time to offer", "p")}</div>
  <section class="xa-panel"><h3>${svg(I2.bolt)} Insights</h3><div class="an-ins">${m(d.insights, (i) => `<div class="${i.t}">${svg(i.t === "good" ? I2.check : i.t === "warn" ? I2.alert : I2.bolt)}<span>${esc(i.x)}</span></div>`)}</div></section>
  <div class="an-two"><section class="xa-panel"><h3>Hiring funnel</h3><div class="an-funnel">${m(d.funnel, (f) => `<div><span>${f.stage}</span><u><s style="width:${f.of_first}%"></s></u><b>${f.n}</b><em>${f.stage === "Applied" ? "" : f.of_prev + "% of previous"}</em></div>`)}</div><p class="mu an-sub">Rejected: ${d.rejected} \xB7 Closed: ${d.closed}</p></section>
    <section class="xa-panel"><h3>Applications and offers (12 months)</h3><div class="an-trend">${m(d.trend, (t) => `<div><div class="bars"><u class="a" style="height:${Math.max(2, Math.round(t.apps / maxT * 100))}%" title="${t.apps} applications"></u><u class="o" style="height:${Math.max(2, Math.round(t.offers / maxT * 100))}%" title="${t.offers} offers"></u></div><span>${t.m}</span></div>`)}</div><div class="an-key"><span><i class="a"></i>Applications</span><span><i class="o"></i>Offers</span></div></section></div>
  <section class="xa-panel"><h3>Department performance</h3><div class="xa-tw"><table class="xa-t"><thead><tr><th>Department</th><th>Students</th><th>Applied</th><th>Placed</th><th>Placement rate</th><th>Avg marks</th><th>Avg package</th></tr></thead><tbody>${m(d.depts, (x) => `<tr><td data-l="Department"><b>${esc(x.d)}</b></td><td data-l="Students">${x.students}</td><td data-l="Applied">${x.applied}</td><td data-l="Placed">${x.placed}</td><td data-l="Placement rate"><div class="an-rate"><u><s style="width:${x.rate}%"></s></u><b>${x.rate}%</b></div></td><td data-l="Avg marks">${x.avg_pct}%</td><td data-l="Avg package">${x.avg_pkg ? x.avg_pkg + " LPA" : "-"}</td></tr>`)}</tbody></table></div></section>
  ${attention}
  <div class="an-two"><section class="xa-panel"><h3>Top recruiters</h3>${d.companies.length ? `<div class="xa-tw"><table class="xa-t"><thead><tr><th>Company</th><th>Applications</th><th>Interviewed</th><th>Offers</th><th>Offer rate</th></tr></thead><tbody>${m(d.companies.slice(0, 6), (c) => `<tr><td data-l="Company"><b>${esc(c.n)}</b></td><td data-l="Applications">${c.apps}</td><td data-l="Interviewed">${c.interviewed}</td><td data-l="Offers">${c.offers}</td><td data-l="Offer rate">${c.rate}%</td></tr>`)}</tbody></table></div>` : '<p class="mu">No applications yet.</p>'}</section>
    <section class="xa-panel"><h3>Package distribution</h3>${k.placed ? `<div class="st-donut an-donut"><div class="ring" style="background:conic-gradient(${stops})"><div><b>${k.placed}</b><small>placed</small></div></div><ul>${m(d.dist, (x, i) => `<li><i style="background:${COL[i]}"></i><span>${esc(x.l)}</span><b>${x.n}</b></li>`)}</ul></div>` : '<p class="mu">No placements yet.</p>'}</section></div>
  <div class="an-two"><section class="xa-panel"><h3>Skills: demand vs supply</h3><p class="mu">Jobs that ask for a skill, against students who have it.</p><div class="an-skills">${m(d.skills, (s) => `<div><span>${esc(s.skill)}</span><i><u class="d" style="width:${Math.min(100, s.demand / Math.max(1, d.skills[0].demand) * 100)}%"></u></i><i><u class="s ${s.supply < 40 ? "low" : ""}" style="width:${s.supply}%"></u></i><em>${s.demand} jobs \xB7 ${s.supply}% students</em></div>`)}</div></section>
    <section class="xa-panel"><h3>Engagement</h3><div class="an-eng"><div><b>${eng.students ? Math.round(eng.resume / eng.students * 100) : 0}%</b><small>have a resume</small></div><div><b>${eng.students ? Math.round((eng.students - eng.never_applied) / eng.students * 100) : 0}%</b><small>have applied to a job</small></div><div><b>${eng.students ? Math.round(eng.tested / eng.students * 100) : 0}%</b><small>took an aptitude test</small></div><div><b>${eng.avg_test === null ? "-" : eng.avg_test + "%"}</b><small>average test score</small></div></div></section></div>
  `;
  }
  function renderAnalytics() {
    queueMicrotask(async () => {
      try {
        an = await api("GET", "/admin/analytics");
        if ($("#an-body")) $("#an-body").innerHTML = analyticsHtml(an);
      } catch (e) {
        if ($("#an-body")) $("#an-body").innerHTML = fail(e);
      }
    });
    return `<div class="xa-page">${head("Analytics", "Explore placement trends, funnel drop-offs, skill gaps and student support needs to decide where to act", `<button class="btn" data-a="anCsv">${svg(I2.dl)}Export insights</button>`)}<div id="an-body" class="xa-page">${loading(4)}</div></div>`;
  }
  A.anCsv = () => {
    if (!an) return;
    download("placement-analytics.csv", [
      ["Department", "Students", "Applied", "Placed", "Placement rate %", "Avg marks %", "Avg package LPA"],
      ...an.depts.map((d) => [d.d, d.students, d.applied, d.placed, d.rate, d.avg_pct, d.avg_pkg]),
      [],
      ["Funnel stage", "Applications", "% of previous"],
      ...an.funnel.map((f) => [f.stage, f.n, f.of_prev]),
      [],
      ["Student at risk", "Department", "Outlook %", "Applications"],
      ...an.at_risk.map((r) => [r.n, r.d, r.p, r.apps])
    ]);
  };
  var recs = () => db.rec || [];
  function recCard(r) {
    const company = db.cos.find((c) => c.id == r.c);
    return `<article class="ai-rec"><div class="xa-who">${avatar({ id: r.id, n: r.n, photo: "" })}<div><b>${esc(r.n)}</b><span>${esc(r.ds || "Recruiter")} \xB7 ${esc(r.e)}</span></div></div>
    <div class="ai-rec-c">${svg(I2.build)}<span>${company ? `<b>${esc(company.n)}</b>` : `<b>${esc(r.cn)}</b> <em>(new company)</em>`}<small>${esc(r.p || "")}${r.jobs ? ` \xB7 ${r.jobs} job${r.jobs > 1 ? "s" : ""} posted` : ""} \xB7 requested ${ago(r.at)}</small></span></div>
    <div class="xa-acts">${r.st === "Pending" ? `<button class="btn sm fill" data-a="rcSet" data-id="${r.id}" data-st="Approved">Approve</button><button class="btn sm dn" data-a="rcSet" data-id="${r.id}" data-st="Rejected">Reject</button>` : r.st === "Approved" ? `<span class="b selected">Approved</span><button class="btn sm" data-a="rcSet" data-id="${r.id}" data-st="Disabled">Disable</button>` : `<span class="b ${r.st === "Rejected" ? "rejected" : "closed"}">${r.st}</span><button class="btn sm" data-a="rcSet" data-id="${r.id}" data-st="Approved">Approve</button>`}<button class="btn sm" data-a="rcCo" data-id="${r.id}">Change company</button><button class="ib dn" data-a="rcDel" data-id="${r.id}" aria-label="Remove recruiter">${svg(I2.trash)}</button></div></article>`;
  }
  function renderRecruiters() {
    const all = recs(), pending = all.filter((r) => r.st === "Pending"), jobs = db.jobs.filter((j) => !j.ap);
    return `<div class="xa-page">${head("Recruiters", "Approve company accounts and the jobs they post. Recruiters log in at /recruiter-portal/")}
  <div class="xa-stats">${stat(I2.users, all.length, "Recruiters", "p")}${stat(I2.clock, pending.length, "Waiting for approval", "o")}${stat(I2.check, all.filter((r) => r.st === "Approved").length, "Active", "g")}${stat(I2.doc, jobs.length, "Jobs to review", "b")}</div>
  ${jobs.length ? `<section class="xa-panel"><h3>Jobs waiting for approval</h3><div class="ai-pj">${m(jobs, (j) => `<div><div><b>${esc(j.t)}</b><span>${esc(co(j.c)?.n || "")} \xB7 ${esc(j.l)} \xB7 ${esc(j.pk)} \xB7 last date ${fd(j.dl)}</span><small>Posted by ${esc(j.pb || "a recruiter")} \xB7 skills: ${esc(j.sk.join(", "))}</small></div><div class="xa-acts"><button class="btn sm fill" data-a="jbOk" data-id="${j.id}">Approve and notify students</button><button class="btn sm dn" data-a="jbNo" data-id="${j.id}">Reject</button></div></div>`)}</div></section>` : ""}
  <section class="xa-panel"><h3>Recruiter accounts</h3>${all.length ? `<div class="ai-recs">${m([...pending, ...all.filter((r) => r.st !== "Pending")], recCard)}</div>` : empty2("No recruiters yet", "Companies can request access from the recruiter portal registration page.", I2.users)}</section></div>`;
  }
  A.rcSet = (d) => {
    const r = recs().find((x) => x.id == d.id);
    if (!r) return;
    const go = () => call("PUT", `/admin/recruiters/${d.id}`, { st: d.st }, `${r.n} ${d.st.toLowerCase()}`);
    if (d.st === "Rejected" || d.st === "Disabled") ask(`${d.st === "Rejected" ? "Reject" : "Disable"} ${r.n}?`, go);
    else go();
  };
  A.rcCo = (d) => {
    const r = recs().find((x) => x.id == d.id);
    if (!r) return;
    modal(
      "Link to a company",
      `<p class="mu">${esc(r.n)} typed "${esc(r.cn)}". Choose the company they should manage.</p><label>Company<select name="c" required>${m(db.cos, (c) => `<option value="${c.id}" ${r.c == c.id ? "selected" : ""}>${esc(c.n)}</option>`)}</select></label>`,
      async (v) => ok(await call("PUT", `/admin/recruiters/${d.id}`, { st: r.st, c: +v.c }, "Company linked")),
      "Save"
    );
  };
  A.rcDel = (d) => ask("Remove this recruiter account permanently?", () => call("DELETE", `/admin/recruiters/${d.id}`, void 0, "Recruiter removed"));
  A.jbOk = async (d) => {
    const r = await call("POST", `/admin/jobs/${d.id}/approve`, {});
    if (r) toast(`Job approved. ${r.notified} eligible student${r.notified == 1 ? "" : "s"} notified.`);
  };
  A.jbNo = (d) => ask("Reject and remove this job? The recruiter is emailed.", () => call("POST", `/admin/jobs/${d.id}/approve`, { reject: true }, "Job rejected"));
  var pendingJobsBanner = () => {
    const n = db.jobs.filter((j) => !j.ap).length, p = recs().filter((r) => r.st === "Pending").length;
    return n || p ? `<a class="ai-banner" href="#/recruiters">${svg(I2.alert)}<span><b>${n ? `${n} job${n > 1 ? "s" : ""} waiting for approval` : ""}${n && p ? " and " : ""}${p ? `${p} recruiter request${p > 1 ? "s" : ""}` : ""}.</b> Review them in Recruiters.</span></a>` : "";
  };
  var msgs = null;
  function logRows() {
    const q = (FV.q || "").toLowerCase().trim(), ch = FV.ch || "", st = FV.ms || "";
    const list2 = (msgs?.items || []).filter((x) => (!ch || x.ch === ch) && (!st || x.st === st) && (!q || `${x.to} ${x.sn} ${x.b} ${x.sj}`.toLowerCase().includes(q)));
    const page = pgr(list2, 10);
    return list2.length ? `<div class="xa-tw mc-log-table"><table class="xa-t"><thead><tr><th>When</th><th>Channel</th><th>To</th><th>Message</th><th>Status</th></tr></thead><tbody>${m(page.rows, (x) => `<tr><td data-l="When">${when(x.at)}</td><td data-l="Channel"><span class="xa-chip">${x.ch === "email" ? "Email" : "SMS"}</span><small class="mu mc-provider">${esc(x.pv || "log")}</small></td><td data-l="To"><div class="mc-recipient" title="${x.broadcast ? "Announcement" : esc(x.sn || x.to)}">${x.broadcast ? "<b>Announcement</b><small>Bulk message</small>" : x.sn ? `<b>${esc(x.sn)}</b><small>${esc(x.to)}</small>` : `<b>${esc(x.to)}</b>`}</div></td><td data-l="Message"><div class="mc-message">${x.sj ? `<b>${esc(x.sj)}</b>` : ""}<span>${esc(x.b.slice(0, 140))}</span></div></td><td data-l="Status"><span class="b ${x.st === "sent" ? "selected" : "rejected"}" title="${esc(x.er)}">${x.st === "sent" ? "Sent" : "Failed"}</span>${x.er ? `<small class="mu mc-error">${esc(x.er.slice(0, 80))}</small>` : ""}</td></tr>`)}</tbody></table></div>${page.bar}` : empty2("No messages yet", "Emails and SMS sent by the system will be listed here.", I2.mail);
  }
  function inquiryRows() {
    const q = String(FV.mcq || "").toLowerCase().trim(), onlyUnread = !!FV.mcUnread;
    const list2 = (msgs?.inquiries || []).filter((x) => (!onlyUnread || !x.read) && (!q || `${x.name} ${x.email} ${x.message}`.toLowerCase().includes(q)));
    if (!list2.length) return `<div class="xa-empty"><b>${q || onlyUnread ? "No matching student messages" : "No student messages yet"}</b><p>${q || onlyUnread ? "Try another search or show all messages." : "Messages sent from Help &amp; FAQ will appear here."}</p></div>`;
    const size = 10, pages = Math.max(1, Math.ceil(list2.length / size));
    const page = Math.min(Math.max(1, Number(FV.mcp) || 1), pages);
    FV.mcp = page;
    const rows2 = list2.slice((page - 1) * size, page * size);
    const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
    return `<div class="mc-inquiries">${m(rows2, (x) => `<article class="mc-message-row ${x.read ? "" : "unread"}">
    <span class="mc-message-avatar" aria-hidden="true">${esc(initials(x.name))}</span>
    <div class="mc-message-identity"><b>${esc(x.name)}</b><small>${esc(x.email)}</small></div>
    <p class="mc-message-preview" title="${esc(x.message)}">${esc(x.message)}</p>
    <div class="mc-message-meta"><time>${new Date(x.at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</time><span class="b ${x.read ? "applied" : "rejected"}">${x.read ? "Read" : "New"}</span></div>
    <div class="mc-message-actions"><button class="btn sm" data-a="mcView" data-id="${x.id}">View</button>${x.student ? `<a class="ib" href="#/student/${x.student}" aria-label="View student profile">${svg(I2.users)}</a>` : ""}</div>
  </article>`)}</div><footer class="mc-inbox-footer"><span>Showing ${(page - 1) * size + 1}\u2013${Math.min(page * size, list2.length)} of ${list2.length} messages</span><nav aria-label="Student message pages"><button class="ib" data-a="mcPage" data-page="${Math.max(1, page - 1)}" aria-label="Previous page" ${page === 1 ? "disabled" : ""}>\u2039</button>${Array.from({ length: pages }, (_, i) => i + 1).map((n) => `<button class="mc-page-number ${n === page ? "on" : ""}" data-a="mcPage" data-page="${n}" aria-current="${n === page ? "page" : "false"}">${n}</button>`).join("")}<button class="ib" data-a="mcPage" data-page="${Math.min(pages, page + 1)}" aria-label="Next page" ${page === pages ? "disabled" : ""}>\u203A</button></nav></footer>`;
  }
  function refreshInquiryRows() {
    const box = $("#mc-inquiry-results");
    if (box) box.innerHTML = inquiryRows();
  }
  document.addEventListener("input", (event) => {
    const input = event.target;
    if (!input.matches("[data-inquiry-search]")) return;
    FV.mcq = input.value;
    FV.mcp = 1;
    refreshInquiryRows();
  });
  function renderMessages() {
    ui.LF = logRows;
    queueMicrotask(async () => {
      try {
        msgs = await api("GET", "/admin/messages");
        if (!$("#mc-body")) return;
        const s = msgs.stats, c = msgs.channels, o = msgs.optin;
        const card = (k) => {
          const live = k === "email" ? c.email === "smtp" : c.sms === "twilio";
          return `<section class="xa-panel ai-ch"><div class="ai-ch-h"><i>${svg(k === "email" ? I2.mail : I2.phone)}</i><div><h3>${k === "email" ? "Email" : "SMS"}</h3><span class="b ${live ? "selected" : "applied"}">${live ? k === "email" ? "SMTP connected" : "Twilio connected" : "Log only (not connected)"}</span></div></div>
          <div class="ai-ch-s"><div><b>${s[k].sent}</b><small>sent in 7 days</small></div><div><b class="${s[k].failed ? "bad" : ""}">${s[k].failed}</b><small>failed</small></div><div><b>${o[k]}/${o.total}</b><small>students opted in</small></div></div>
          ${live ? "" : `<p class="mu ai-hint">${k === "email" ? "Emails are printed in the server terminal. Add EMAIL_HOST and the other EMAIL_ settings to your .env to send real emails." : "Messages are only recorded. Add your Twilio details (SMS_PROVIDER=twilio) to your .env to send real SMS."}</p>`}
          <button class="btn sm" data-a="mcTest" data-ch="${k}">Send a test ${k === "email" ? "email" : "SMS"}</button></section>`;
        };
        $("#mc-body").innerHTML = `<div class="an-two">${card("email")}${card("sms")}</div>
        <section class="xa-panel mc-inbox"><div class="mc-inbox-head"><div><h3>Student messages</h3><p class="mu">View and manage messages from students</p></div><span id="mc-unread-count" class="b ${msgs.unread_inquiries ? "rejected" : "selected"}">${msgs.unread_inquiries ? `${msgs.unread_inquiries} unread` : "All read"}</span></div>
        <div class="mc-inbox-toolbar"><label class="mc-inbox-search">${svg('<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>')}<input type="search" data-inquiry-search value="${esc(FV.mcq || "")}" placeholder="Search by name, email or message..." aria-label="Search student messages"></label><div class="mc-inbox-actions"><div class="mc-inbox-filter" role="group" aria-label="Filter student messages"><button class="${FV.mcUnread ? "" : "on"}" data-a="mcFilter" data-unread="false">All</button><button class="${FV.mcUnread ? "on" : ""}" data-a="mcFilter" data-unread="true">Unread</button></div><button class="btn sm" data-a="mcRefresh">${svg(I2.clock)}Refresh</button></div></div>
        <div id="mc-inquiry-results">${inquiryRows()}</div></section>
        <section class="xa-panel"><h3>${svg(I2.send)} Send an announcement</h3><p class="mu">Creates an in-app notification for each student and also sends it by email (and SMS if marked urgent) to those who opted in.</p>
        <form data-f="broadcast" class="ai-bc"><label>Message<textarea name="text" rows="3" maxlength="280" required placeholder="Placement orientation tomorrow at 10 AM in Seminar Hall A. Please carry your ID card."></textarea></label>
        <fieldset class="xa-deps"><legend>Send to departments <small>(none selected = everyone)</small></legend>${m(DEPTS, (x) => `<label class="xa-ck"><input type="checkbox" name="dep" value="${esc(x)}"><span>${esc(x)}</span></label>`)}</fieldset>
        <label class="xa-ck ai-urgent"><input type="checkbox" name="urgent"><span>Urgent: also send as SMS</span></label><button class="btn fill" type="submit">${svg(I2.send)}Send announcement</button></form></section>
        <section class="xa-panel"><h3>Delivery log</h3><div class="xa-bar mc-log-filters">${search("Search by student, email, phone or text")}<div class="xa-seg" role="group" aria-label="Channel"><button class="fl on" data-n="ch" data-v="" type="button">All</button><button class="fl" data-n="ch" data-v="email" type="button">Email</button><button class="fl" data-n="ch" data-v="sms" type="button">SMS</button></div>
          <select class="fl mc-status-filter" name="ms" aria-label="Status"><option value="">Any status</option><option value="sent">Sent</option><option value="failed">Failed</option></select></div><div id="lst">${logRows()}</div></section>`;
      } catch (e) {
        if ($("#mc-body")) $("#mc-body").innerHTML = fail(e);
      }
    });
    return `<div class="xa-page">${head("Message Centre", "Email and SMS alerts, announcements and the delivery log")}<div id="mc-body" class="xa-page">${loading(3)}</div></div>`;
  }
  A.mcTest = (d) => modal(
    `Send a test ${d.ch === "email" ? "email" : "SMS"}`,
    `<p class="mu">Checks that your ${d.ch === "email" ? "email" : "SMS"} settings work.</p>${fld(d.ch === "email" ? "Send to this email" : "Send to this mobile number", "to", d.ch === "email" ? db.admin?.e || "" : "", d.ch === "email" ? "email" : "tel", "required")}`,
    async (v) => {
      const r = await api("POST", "/admin/messages/test", { channel: d.ch, to: v.to }).catch((e) => {
        toast(e.error || "Could not send");
        return null;
      });
      if (!r) return false;
      toast(r.ok ? "Test message sent. Check the log below." : `Sending failed: ${r.message?.er || "see the delivery log"}`);
      await api("GET", "/admin/messages").then((x) => {
        msgs = x;
      });
      renderLogRefresh();
    },
    "Send test"
  );
  A.mcRead = (d) => call("POST", `/admin/messages/${d.id}/read`, void 0, "Message marked as read");
  A.mcPage = (d) => {
    FV.mcp = Number(d.page) || 1;
    refreshInquiryRows();
  };
  A.mcFilter = (d) => {
    FV.mcUnread = d.unread === "true";
    FV.mcp = 1;
    document.querySelectorAll(".mc-inbox-filter button").forEach((button) => button.classList.toggle("on", button.dataset.unread === "true" === FV.mcUnread));
    refreshInquiryRows();
  };
  A.mcView = async (d) => {
    const item = msgs?.inquiries.find((x) => x.id === Number(d.id));
    if (!item) return;
    modal(`Message from ${esc(item.name)}`, `<p class="mu">${esc(item.email)} \xB7 ${new Date(item.at).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })}</p><div class="mc-message-full">${esc(item.message)}</div>`, async () => {
    }, "Close", "mc-view-only");
    if (item.read) return;
    try {
      await api("POST", `/admin/messages/${item.id}/read`);
      item.read = true;
      if (msgs) msgs.unread_inquiries = Math.max(0, msgs.unread_inquiries - 1);
      const badge2 = $("#mc-unread-count");
      if (badge2 && msgs) {
        badge2.className = `b ${msgs.unread_inquiries ? "rejected" : "selected"}`;
        badge2.textContent = msgs.unread_inquiries ? `${msgs.unread_inquiries} unread` : "All read";
      }
      refreshInquiryRows();
    } catch (e) {
      toast(e?.error || "Could not mark message as read");
    }
  };
  A.mcRefresh = async () => {
    try {
      const refreshed = await api("GET", "/admin/messages");
      msgs = refreshed;
      const badge2 = $("#mc-unread-count");
      if (badge2) {
        badge2.className = `b ${refreshed.unread_inquiries ? "rejected" : "selected"}`;
        badge2.textContent = refreshed.unread_inquiries ? `${refreshed.unread_inquiries} unread` : "All read";
      }
      refreshInquiryRows();
      toast("Student messages refreshed");
    } catch (e) {
      toast(e?.error || "Could not refresh student messages");
    }
  };
  var renderLogRefresh = () => {
    const box = $("#lst");
    if (box) box.innerHTML = logRows();
  };
  F.broadcast = async (v, f) => {
    const deps = [...f.querySelectorAll("input[name=dep]:checked")].map((x) => x.value);
    const r = await call("POST", "/admin/broadcast", { text: v.text, departments: deps, urgent: !!f.querySelector("[name=urgent]").checked });
    if (r) toast(`Announcement sent to ${r.sent} student${r.sent == 1 ? "" : "s"}`);
  };

  // src/resources.ts
  var CATEGORIES = ["Study Material", "Career Guides", "Interview Prep", "Resume Templates", "Placement Tips", "Soft Skills", "Courses", "Tools", "Articles", "Others"];
  var TYPES = ["Guide", "Course", "Template", "Tool", "Article", "Study Material", "Video"];
  var list = () => db.resources || [];
  var fmt = (n) => new Intl.NumberFormat("en-IN").format(n);
  var typeIcon = (r) => {
    const ext = (r.fn || "").split(".").pop()?.toUpperCase();
    return ext || (r.url ? "LINK" : r.ty.toUpperCase());
  };
  var droppedFiles = /* @__PURE__ */ new WeakMap();
  function formatFileSize(size) {
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }
  function showResourceFile(input, file) {
    const upload = input.closest(".rm-upload"), dropzone = upload?.querySelector(".rm-dropzone"), selected = upload?.querySelector(".rm-selected-file");
    if (!upload || !dropzone || !selected) return;
    if (!file) {
      selected.hidden = true;
      dropzone.hidden = false;
      return;
    }
    const ext = file.name.toLowerCase().split(".").pop() || "";
    if (!["pdf", "doc", "docx", "zip", "mp4"].includes(ext)) {
      toast("Choose a PDF, DOC, DOCX, ZIP or MP4 file.");
      input.value = "";
      droppedFiles.delete(input);
      showResourceFile(input);
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      toast("Resource file must be under 50 MB.");
      input.value = "";
      droppedFiles.delete(input);
      showResourceFile(input);
      return;
    }
    const icon = selected.querySelector(".rm-selected-icon"), name = selected.querySelector(".rm-selected-name"), size = selected.querySelector(".rm-selected-size");
    if (icon) icon.textContent = ext.toUpperCase();
    if (name) name.textContent = file.name;
    if (size) size.textContent = formatFileSize(file.size);
    dropzone.hidden = true;
    selected.hidden = false;
    const url = $("input[name=url]");
    if (url) url.value = "";
  }
  function tableRows(rows2) {
    const page = pgr(rows2, 8);
    return rows2.length ? `<div class="tw rm-table"><table><thead><tr><th>#</th><th>Title</th><th>Category</th><th>Type</th><th>Downloads</th><th>Uploaded on</th><th>Status</th><th>Actions</th></tr></thead><tbody>${m(page.rows, (r, i) => `<tr><td>${page.o + i + 1}</td><td><span class="rm-title"><i class="rm-file ${r.file ? "has-file" : "has-link"}">${esc(typeIcon(r))}</i><span><b>${esc(r.t)}</b>${r.tags?.length ? `<small>${esc(r.tags.slice(0, 3).join(" \xB7 "))}</small>` : ""}</span></span></td><td>${esc(r.cat)}</td><td>${esc(r.ty)}</td><td>${fmt(r.dl || 0)}</td><td>${r.up ? fd(r.up) : "\u2014"}</td><td><span class="rm-status ${r.st.toLowerCase()}">${esc(r.st)}</span></td><td><div class="rm-actions">${r.file || r.url ? `<a class="ib" href="${esc(media(r.file) || r.url)}" target="_blank" rel="noopener noreferrer" aria-label="Preview ${esc(r.t)}">\u25C9</a>` : ""}<button class="ib" data-a="resourceEdit" data-id="${r.id}" aria-label="Edit ${esc(r.t)}">\u270F\uFE0F</button><button class="ib dn" data-a="resourceDelete" data-id="${r.id}" aria-label="Delete ${esc(r.t)}">\u{1F5D1}</button></div></td></tr>`)}</tbody></table></div>${page.bar}` : '<div class="emp rm-empty">No resources match these filters. Add a resource or adjust your search.</div>';
  }
  function renderResourceManagement() {
    const resources = list(), downloads = resources.reduce((sum, r) => sum + (r.dl || 0), 0), published = resources.filter((r) => r.st === "Published").length, popular = resources.filter((r) => (r.dl || 0) > 0).length;
    const counts = CATEGORIES.map((category) => ({ category, count: resources.filter((r) => r.cat === category).length })).filter((x) => x.count).sort((a, b) => b.count - a.count);
    const stat2 = (icon, label, value, tone) => `<div class="rm-stat ${tone}"><span>${icon}</span><small>${label}</small><b>${fmt(value)}</b></div>`;
    ui.LF = () => {
      const q = String(FV.q || "").toLowerCase(), rows2 = resources.filter((r) => (!q || `${r.t} ${r.ds} ${r.cat} ${r.ty} ${(r.tags || []).join(" ")}`.toLowerCase().includes(q)) && (!FV.rc || r.cat === FV.rc) && (!FV.rt || r.ty === FV.rt) && (!FV.rs || r.st === FV.rs));
      return tableRows(rows2);
    };
    return `<div class="rm-page"><header class="rm-heading"><span class="rm-heading-icon">\u25A3</span><div><h1>Resource Management</h1><p>Manage career resources, learning materials, guides and more.</p></div><button class="btn fill" data-a="resourceEdit">\uFF0B Add Resource</button></header>
<section class="rm-stats">${stat2("\u25A4", "Total resources", resources.length, "blue")}${stat2("\u2B07", "Total downloads", downloads, "green")}${stat2("\u2605", "Popular resources", popular, "purple")}${stat2("\u25B0", "Categories", new Set(resources.map((r) => r.cat)).size, "orange")}</section>
<div class="rm-workspace"><aside class="rm-categories"><div class="rm-section-title"><h2>Resource categories</h2><span>${counts.length}</span></div>${counts.length ? m(counts, (x) => `<button class="rm-category fl${FV.rc === x.category ? " on" : ""}" data-n="rc" data-v="${esc(x.category)}"><span>\u25A3</span><b>${esc(x.category)}</b><i>${x.count}</i></button>`) : '<p class="rm-muted">Categories appear here when resources are added.</p>'}<button class="rm-category rm-all fl${!FV.rc ? " on" : ""}" data-n="rc" data-v=""><span>\u2315</span><b>View all resources</b><i>${resources.length}</i></button></aside>
<section class="rm-list-panel"><div class="rm-list-head"><div><h2>All resources</h2><p>Published resources are available in the student portal.</p></div></div>${`<div class="flt rm-filters"><input class="fl" name="q" type="search" placeholder="Search resources..." value="${esc(FV.q || "")}" aria-label="Search resources"><select class="fl" name="rc" aria-label="Filter by category"><option value="">All categories</option>${m(CATEGORIES, (c) => `<option value="${esc(c)}" ${FV.rc === c ? "selected" : ""}>${esc(c)}</option>`)}</select><select class="fl" name="rt" aria-label="Filter by type"><option value="">All types</option>${m(TYPES, (t) => `<option ${FV.rt === t ? "selected" : ""}>${t}</option>`)}</select><select class="fl" name="rs" aria-label="Filter by status"><option value="">All statuses</option>${m(["Published", "Draft"], (s) => `<option ${FV.rs === s ? "selected" : ""}>${s}</option>`)}</select></div>`}<div id="lst">${ui.LF()}</div></section></div></div>`;
  }
  function resourceForm(resource) {
    const r = resource || {};
    const fileInfo = r.file ? `<div class="rm-current-file"><span class="rm-file has-file">${esc(typeIcon(r))}</span><span><b>${esc(r.fn)}</b><small>Current resource file</small></span><a href="${esc(media(r.file))}" target="_blank" rel="noopener noreferrer">Preview</a></div>` : "";
    const titleLength = (r.t || "").length, descriptionLength = (r.ds || "").length;
    const body = `<div class="rm-modal-head"><span>\u25A4</span><p>Share useful learning content with students.</p></div>
<div class="rm-form-grid"><label>Resource title *<input name="t" type="text" value="${esc(r.t || "")}" required maxlength="160" placeholder="e.g. Resume Writing Guide"><small class="rm-char-count">${titleLength}/160</small></label><label>Category *<select name="cat" required>${m(CATEGORIES, (c) => `<option ${r.cat === c ? "selected" : ""}>${esc(c)}</option>`)}</select></label>
<label>Resource type *<select name="ty" required>${m(TYPES, (t) => `<option ${r.ty === t ? "selected" : ""}>${esc(t)}</option>`)}</select></label><label>Publication status *<select name="st"><option ${!r.st || r.st === "Draft" ? "selected" : ""}>Draft</option><option ${r.st === "Published" ? "selected" : ""}>Published</option></select></label>
<label class="full">Description<textarea name="ds" rows="3" maxlength="300" placeholder="What will students learn from this resource?">${esc(r.ds || "")}</textarea><small class="rm-char-count">${descriptionLength}/300</small></label>
<label class="full">Tags <input name="tags" type="text" value="${esc((r.tags || []).join(", "))}" maxlength="320" placeholder="Resume, Interview, Career"></label>
<label class="full">Resource link <input name="url" type="url" value="${esc(r.url || "")}" maxlength="500" placeholder="https://..."><small>Use a link for courses, tools or articles hosted elsewhere.</small></label>
<div class="full rm-upload">${fileInfo}<button type="button" class="rm-dropzone" aria-label="Drop a resource file here or browse">
<span class="rm-upload-icon" aria-hidden="true">\u2191</span><span class="rm-drop-copy"><b>Drop file here or <span class="rm-browse">browse</span></b><small>PDF, DOC, DOCX, ZIP or MP4 \xB7 up to 50 MB</small></span></button>
<input class="rm-file-input" name="file" type="file" accept=".pdf,.doc,.docx,.zip,.mp4" aria-label="Upload resource file">
<div class="rm-selected-file" hidden aria-live="polite"><span class="rm-file rm-selected-icon"></span><span class="rm-selected-meta"><b class="rm-selected-name"></b><small class="rm-selected-size"></small></span><button type="button" class="rm-remove-selected" aria-label="Remove selected file">\xD7</button></div>
${r.file ? `<label class="rm-remove-file"><input type="checkbox" name="removeFile" value="1"> Remove current file (add a link first)</label>` : ""}</div></div>`;
    modal(resource ? "Edit resource" : "Add resource", body, async (values, form) => {
      const fields = ["t", "ds", "cat", "ty", "tags", "url", "st"];
      const fileInput = $("input[name=file]", form);
      const file = values.file instanceof File && values.file.size ? values.file : droppedFiles.get(fileInput);
      const hasCurrentFile = Boolean(resource?.file && values.removeFile !== "1");
      if (values.st === "Published" && !String(values.url || "").trim() && !file && !hasCurrentFile) {
        toast("Please add a link or upload a file.");
        return false;
      }
      let data = Object.fromEntries(fields.map((key) => [key, values[key] || ""]));
      if (file) {
        const formData = new FormData();
        fields.forEach((key) => formData.append(key, values[key] || ""));
        formData.append("file", file);
        data = formData;
      }
      if (values.removeFile === "1" && !(data instanceof FormData)) data.removeFile = "1";
      return ok(await call(resource ? "PUT" : "POST", `/admin/resources${resource ? "/" + resource.id : ""}`, data, resource ? "Resource updated" : "Resource added"));
    }, r.st === "Published" ? "Publish resource" : "Save draft", "resource-modal");
  }
  A.resourceEdit = (d) => resourceForm(d.id ? list().find((r) => r.id == +d.id) : void 0);
  A.resourceDelete = (d) => ask("Delete this resource? Students will no longer be able to access it.", () => call("DELETE", `/admin/resources/${d.id}`, void 0, "Resource deleted"));
  document.addEventListener("change", (e) => {
    const target = e.target;
    if (target instanceof HTMLSelectElement && target.matches(".resource-modal select[name=st]")) {
      const submit = target.form?.querySelector(".mf .btn.fill");
      if (submit) submit.textContent = target.value === "Published" ? "Publish resource" : "Save draft";
    }
    if (target instanceof HTMLInputElement && target.matches(".rm-upload input[type=file]")) {
      droppedFiles.delete(target);
      showResourceFile(target, target.files?.[0]);
    }
  });
  document.addEventListener("input", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) || !target.closest(".resource-modal") || !["t", "ds"].includes(target.name)) return;
    const counter = target.parentElement?.querySelector(".rm-char-count");
    if (counter) counter.textContent = `${target.value.length}/${target.maxLength}`;
  });
  document.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;
    const browse = target.closest(".rm-browse"), remove = target.closest(".rm-remove-selected");
    if (browse) {
      e.preventDefault();
      e.stopPropagation();
      browse.closest(".rm-upload")?.querySelector("input[type=file]")?.click();
      return;
    }
    if (remove) {
      const upload = remove.closest(".rm-upload"), input = upload?.querySelector("input[type=file]");
      if (input) {
        input.value = "";
        droppedFiles.delete(input);
        showResourceFile(input);
      }
      return;
    }
    const dropzone = target.closest(".rm-dropzone");
    if (dropzone) dropzone.parentElement?.querySelector("input[type=file]")?.click();
  });
  document.addEventListener("dragover", (e) => {
    const target = e.target;
    if (target instanceof Element && target.closest(".rm-dropzone")) {
      e.preventDefault();
      target.closest(".rm-dropzone")?.classList.add("is-dragging");
    }
  });
  document.addEventListener("dragleave", (e) => {
    const target = e.target;
    if (target instanceof Element && target.matches(".rm-dropzone") && !target.contains(e.relatedTarget)) target.classList.remove("is-dragging");
  });
  document.addEventListener("drop", (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;
    const dropzone = target.closest(".rm-dropzone");
    if (!dropzone) return;
    e.preventDefault();
    dropzone.classList.remove("is-dragging");
    const input = dropzone.querySelector("input[type=file]");
    const file = e.dataTransfer?.files[0];
    if (input && file) {
      droppedFiles.set(input, file);
      showResourceFile(input, file);
    }
  });

  // node_modules/fflate/esm/browser.js
  var u8 = Uint8Array;
  var u16 = Uint16Array;
  var i32 = Int32Array;
  var fleb = new u8([
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    1,
    1,
    1,
    1,
    2,
    2,
    2,
    2,
    3,
    3,
    3,
    3,
    4,
    4,
    4,
    4,
    5,
    5,
    5,
    5,
    0,
    /* unused */
    0,
    0,
    /* impossible */
    0
  ]);
  var fdeb = new u8([
    0,
    0,
    0,
    0,
    1,
    1,
    2,
    2,
    3,
    3,
    4,
    4,
    5,
    5,
    6,
    6,
    7,
    7,
    8,
    8,
    9,
    9,
    10,
    10,
    11,
    11,
    12,
    12,
    13,
    13,
    /* unused */
    0,
    0
  ]);
  var clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
  var freb = function(eb, start2) {
    var b = new u16(31);
    for (var i = 0; i < 31; ++i) {
      b[i] = start2 += 1 << eb[i - 1];
    }
    var r = new i32(b[30]);
    for (var i = 1; i < 30; ++i) {
      for (var j = b[i]; j < b[i + 1]; ++j) {
        r[j] = j - b[i] << 5 | i;
      }
    }
    return { b, r };
  };
  var _a = freb(fleb, 2);
  var fl = _a.b;
  var revfl = _a.r;
  fl[28] = 258, revfl[258] = 28;
  var _b = freb(fdeb, 0);
  var fd2 = _b.b;
  var revfd = _b.r;
  var rev = new u16(32768);
  for (i = 0; i < 32768; ++i) {
    x = (i & 43690) >> 1 | (i & 21845) << 1;
    x = (x & 52428) >> 2 | (x & 13107) << 2;
    x = (x & 61680) >> 4 | (x & 3855) << 4;
    rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
  }
  var x;
  var i;
  var hMap = function(cd, mb, r) {
    var s = cd.length;
    var i = 0;
    var l = new u16(mb);
    for (; i < s; ++i) {
      if (cd[i])
        ++l[cd[i] - 1];
    }
    var le = new u16(mb);
    for (i = 1; i < mb; ++i) {
      le[i] = le[i - 1] + l[i - 1] << 1;
    }
    var co2;
    if (r) {
      co2 = new u16(1 << mb);
      var rvb = 15 - mb;
      for (i = 0; i < s; ++i) {
        if (cd[i]) {
          var sv = i << 4 | cd[i];
          var r_1 = mb - cd[i];
          var v = le[cd[i] - 1]++ << r_1;
          for (var m2 = v | (1 << r_1) - 1; v <= m2; ++v) {
            co2[rev[v] >> rvb] = sv;
          }
        }
      }
    } else {
      co2 = new u16(s);
      for (i = 0; i < s; ++i) {
        if (cd[i]) {
          co2[i] = rev[le[cd[i] - 1]++] >> 15 - cd[i];
        }
      }
    }
    return co2;
  };
  var flt = new u8(288);
  for (i = 0; i < 144; ++i)
    flt[i] = 8;
  var i;
  for (i = 144; i < 256; ++i)
    flt[i] = 9;
  var i;
  for (i = 256; i < 280; ++i)
    flt[i] = 7;
  var i;
  for (i = 280; i < 288; ++i)
    flt[i] = 8;
  var i;
  var fdt = new u8(32);
  for (i = 0; i < 32; ++i)
    fdt[i] = 5;
  var i;
  var flm = /* @__PURE__ */ hMap(flt, 9, 0);
  var fdm = /* @__PURE__ */ hMap(fdt, 5, 0);
  var shft = function(p) {
    return (p + 7) / 8 | 0;
  };
  var slc = function(v, s, e) {
    if (s == null || s < 0)
      s = 0;
    if (e == null || e > v.length)
      e = v.length;
    return new u8(v.subarray(s, e));
  };
  var ec = [
    "unexpected EOF",
    "invalid block type",
    "invalid length/literal",
    "invalid distance",
    "stream finished",
    "no stream handler",
    ,
    // determined by compression function
    "no callback",
    "invalid UTF-8 data",
    "invalid extra field",
    "date not in range 1980-2099",
    "filename too long",
    "stream finishing",
    "invalid zip data",
    // determined by unknown compression method
    "comment too long"
  ];
  var err = function(ind, msg, nt) {
    var e = new Error(msg || ec[ind]);
    e.code = ind;
    if (Error.captureStackTrace)
      Error.captureStackTrace(e, err);
    if (!nt)
      throw e;
    return e;
  };
  var wbits = function(d, p, v) {
    v <<= p & 7;
    var o = p / 8 | 0;
    d[o] |= v;
    d[o + 1] |= v >> 8;
  };
  var wbits16 = function(d, p, v) {
    v <<= p & 7;
    var o = p / 8 | 0;
    d[o] |= v;
    d[o + 1] |= v >> 8;
    d[o + 2] |= v >> 16;
  };
  var hTree = function(d, mb) {
    var t = [];
    for (var i = 0; i < d.length; ++i) {
      if (d[i])
        t.push({ s: i, f: d[i] });
    }
    var s = t.length;
    var t2 = t.slice();
    if (s <= 1) {
      var c = s && t[0].s;
      var v = new u8(c + 1);
      v[c] = 1;
      return { t: v, l: 1 };
    }
    t.sort(function(a, b) {
      return a.f - b.f;
    });
    t.push({ s: -1, f: 25001 });
    var l = t[0], r = t[1], i0 = 0, i1 = 1, i2 = 2;
    t[0] = { s: -1, f: l.f + r.f, l, r };
    while (i1 != s - 1) {
      l = t[t[i0].f < t[i2].f ? i0++ : i2++];
      r = t[i0 != i1 && t[i0].f < t[i2].f ? i0++ : i2++];
      t[i1++] = { s: -1, f: l.f + r.f, l, r };
    }
    var maxSym = t2[0].s;
    for (var i = 1; i < s; ++i) {
      if (t2[i].s > maxSym)
        maxSym = t2[i].s;
    }
    var tr = new u16(maxSym + 1);
    var mbt = ln(t[i1 - 1], tr, 0);
    if (mbt > mb) {
      var i = 0, dt = 0;
      var lft = mbt - mb, cst = 1 << lft;
      t2.sort(function(a, b) {
        return tr[b.s] - tr[a.s] || a.f - b.f;
      });
      for (; i < s; ++i) {
        var i2_1 = t2[i].s;
        if (tr[i2_1] > mb) {
          dt += cst - (1 << mbt - tr[i2_1]);
          tr[i2_1] = mb;
        } else
          break;
      }
      dt >>= lft;
      while (dt > 0) {
        var i2_2 = t2[i].s;
        if (tr[i2_2] < mb)
          dt -= 1 << mb - tr[i2_2]++ - 1;
        else
          ++i;
      }
      for (; i >= 0 && dt; --i) {
        var i2_3 = t2[i].s;
        if (tr[i2_3] == mb) {
          --tr[i2_3];
          ++dt;
        }
      }
      mbt = mb;
    }
    return { t: new u8(tr), l: mbt };
  };
  var ln = function(n, l, d) {
    return n.s == -1 ? Math.max(ln(n.l, l, d + 1), ln(n.r, l, d + 1)) : l[n.s] = d;
  };
  var lc = function(c) {
    var s = c.length;
    while (s && !c[--s])
      ;
    var cl2 = new u16(++s);
    var cli = 0, cln = c[0], cls = 1;
    var w = function(v) {
      cl2[cli++] = v;
    };
    for (var i = 1; i <= s; ++i) {
      if (c[i] == cln && i != s)
        ++cls;
      else {
        if (!cln && cls > 2) {
          for (; cls > 138; cls -= 138)
            w(32754);
          if (cls > 2) {
            w(cls > 10 ? cls - 11 << 5 | 28690 : cls - 3 << 5 | 12305);
            cls = 0;
          }
        } else if (cls > 3) {
          w(cln), --cls;
          for (; cls > 6; cls -= 6)
            w(8304);
          if (cls > 2)
            w(cls - 3 << 5 | 8208), cls = 0;
        }
        while (cls--)
          w(cln);
        cls = 1;
        cln = c[i];
      }
    }
    return { c: cl2.subarray(0, cli), n: s };
  };
  var clen = function(cf, cl2) {
    var l = 0;
    for (var i = 0; i < cl2.length; ++i)
      l += cf[i] * cl2[i];
    return l;
  };
  var wfblk = function(out, pos, dat) {
    var s = dat.length;
    var o = shft(pos + 2);
    out[o] = s;
    out[o + 1] = s >> 8;
    out[o + 2] = out[o] ^ 255;
    out[o + 3] = out[o + 1] ^ 255;
    for (var i = 0; i < s; ++i)
      out[o + i + 4] = dat[i];
    return (o + 4 + s) * 8;
  };
  var wblk = function(dat, out, final, syms, lf, df, eb, li, bs, bl, p) {
    wbits(out, p++, final);
    ++lf[256];
    var _a2 = hTree(lf, 15), dlt = _a2.t, mlb = _a2.l;
    var _b2 = hTree(df, 15), ddt = _b2.t, mdb = _b2.l;
    var _c = lc(dlt), lclt = _c.c, nlc = _c.n;
    var _d = lc(ddt), lcdt = _d.c, ndc = _d.n;
    var lcfreq = new u16(19);
    for (var i = 0; i < lclt.length; ++i)
      ++lcfreq[lclt[i] & 31];
    for (var i = 0; i < lcdt.length; ++i)
      ++lcfreq[lcdt[i] & 31];
    var _e = hTree(lcfreq, 7), lct = _e.t, mlcb = _e.l;
    var nlcc = 19;
    for (; nlcc > 4 && !lct[clim[nlcc - 1]]; --nlcc)
      ;
    var flen = bl + 5 << 3;
    var ftlen = clen(lf, flt) + clen(df, fdt) + eb;
    var dtlen = clen(lf, dlt) + clen(df, ddt) + eb + 14 + 3 * nlcc + clen(lcfreq, lct) + 2 * lcfreq[16] + 3 * lcfreq[17] + 7 * lcfreq[18];
    if (bs >= 0 && flen <= ftlen && flen <= dtlen)
      return wfblk(out, p, dat.subarray(bs, bs + bl));
    var lm, ll, dm, dl;
    wbits(out, p, 1 + (dtlen < ftlen)), p += 2;
    if (dtlen < ftlen) {
      lm = hMap(dlt, mlb, 0), ll = dlt, dm = hMap(ddt, mdb, 0), dl = ddt;
      var llm = hMap(lct, mlcb, 0);
      wbits(out, p, nlc - 257);
      wbits(out, p + 5, ndc - 1);
      wbits(out, p + 10, nlcc - 4);
      p += 14;
      for (var i = 0; i < nlcc; ++i)
        wbits(out, p + 3 * i, lct[clim[i]]);
      p += 3 * nlcc;
      var lcts = [lclt, lcdt];
      for (var it = 0; it < 2; ++it) {
        var clct = lcts[it];
        for (var i = 0; i < clct.length; ++i) {
          var len = clct[i] & 31;
          wbits(out, p, llm[len]), p += lct[len];
          if (len > 15)
            wbits(out, p, clct[i] >> 5 & 127), p += clct[i] >> 12;
        }
      }
    } else {
      lm = flm, ll = flt, dm = fdm, dl = fdt;
    }
    for (var i = 0; i < li; ++i) {
      var sym = syms[i];
      if (sym > 255) {
        var len = sym >> 18 & 31;
        wbits16(out, p, lm[len + 257]), p += ll[len + 257];
        if (len > 7)
          wbits(out, p, sym >> 23 & 31), p += fleb[len];
        var dst = sym & 31;
        wbits16(out, p, dm[dst]), p += dl[dst];
        if (dst > 3)
          wbits16(out, p, sym >> 5 & 8191), p += fdeb[dst];
      } else {
        wbits16(out, p, lm[sym]), p += ll[sym];
      }
    }
    wbits16(out, p, lm[256]);
    return p + ll[256];
  };
  var deo = /* @__PURE__ */ new i32([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]);
  var et = /* @__PURE__ */ new u8(0);
  var dflt = function(dat, lvl, plvl, pre, post, st) {
    var s = st.z == null ? dat.length : st.z;
    var o = new u8(pre + s + 5 * (1 + Math.ceil(s / 7e3)) + post);
    var w = o.subarray(pre, o.length - post);
    var lst = st.l;
    var pos = (st.r || 0) & 7, wi = st.w || 0;
    if (lvl) {
      if (pos)
        w[0] = st.r >> 3;
      var opt = deo[lvl - 1];
      var n = opt >> 13, c = opt & 8191;
      var msk_1 = (1 << plvl) - 1;
      var prev = st.p || new u16(32768), head2 = st.h || new u16(msk_1 + 1);
      var bs1_1 = Math.ceil(plvl / 3), bs2_1 = 2 * bs1_1;
      var hsh = function(i2) {
        return (dat[i2] ^ dat[i2 + 1] << bs1_1 ^ dat[i2 + 2] << bs2_1) & msk_1;
      };
      var syms = new i32(25e3);
      var lf = new u16(288), df = new u16(32);
      var lc_1 = 0, eb = 0, i = st.i || 0, li = 0, bs = wi;
      for (; i + 2 < s; ++i) {
        var hv = hsh(i);
        var imod = i & 32767, pimod = head2[hv];
        prev[imod] = pimod;
        head2[hv] = imod;
        if (wi <= i) {
          var rem = s - i;
          if ((lc_1 > 7e3 || li > 24576) && (rem > 423 || !lst)) {
            pos = wblk(dat, w, 0, syms, lf, df, eb, li, bs, i - bs, pos);
            li = lc_1 = eb = 0, bs = i;
            for (var j = 0; j < 286; ++j)
              lf[j] = 0;
            for (var j = 0; j < 30; ++j)
              df[j] = 0;
          }
          var l = 2, d = 0, ch_1 = c, dif = imod - pimod & 32767;
          if (rem > 2 && hv == hsh(i - dif)) {
            var maxn = Math.min(n, rem) - 1;
            var maxd = Math.min(32767, i);
            var ml = Math.min(258, rem);
            while (dif <= maxd && --ch_1 && imod != pimod) {
              if (dat[i + l] == dat[i + l - dif]) {
                var nl = 0;
                for (; nl < ml && dat[i + nl] == dat[i + nl - dif]; ++nl)
                  ;
                if (nl > l) {
                  l = nl, d = dif;
                  if (nl > maxn)
                    break;
                  var mmd = Math.min(dif, nl - 2);
                  var md = 0;
                  for (var j = 0; j < mmd; ++j) {
                    var ti = i - dif + j & 32767;
                    var pti = prev[ti];
                    var cd = ti - pti & 32767;
                    if (cd > md)
                      md = cd, pimod = ti;
                  }
                }
              }
              imod = pimod, pimod = prev[imod];
              dif += imod - pimod & 32767;
            }
          }
          if (d) {
            syms[li++] = 268435456 | revfl[l] << 18 | revfd[d];
            var lin = revfl[l] & 31, din = revfd[d] & 31;
            eb += fleb[lin] + fdeb[din];
            ++lf[257 + lin];
            ++df[din];
            wi = i + l;
            ++lc_1;
          } else {
            syms[li++] = dat[i];
            ++lf[dat[i]];
          }
        }
      }
      for (i = Math.max(i, wi); i < s; ++i) {
        syms[li++] = dat[i];
        ++lf[dat[i]];
      }
      pos = wblk(dat, w, lst, syms, lf, df, eb, li, bs, i - bs, pos);
      if (!lst) {
        st.r = pos & 7 | w[pos / 8 | 0] << 3;
        pos -= 7;
        st.h = head2, st.p = prev, st.i = i;
      }
    } else {
      var z = Math.max(s, wi + lst);
      for (var i = wi; i < z; i += 65535) {
        var e = i + 65535;
        if (e >= s) {
          w[pos / 8 | 0] = lst;
          e = s;
        }
        pos = wfblk(w, pos + 1, dat.subarray(i, e));
      }
      st.i = s;
    }
    return slc(o, 0, pre + shft(pos) + post);
  };
  var crct = /* @__PURE__ */ function() {
    var t = new Int32Array(256);
    for (var i = 0; i < 256; ++i) {
      var c = i, k = 9;
      while (--k)
        c = (c & 1 && -306674912) ^ c >>> 1;
      t[i] = c;
    }
    return t;
  }();
  var crc = function() {
    var c = -1;
    return {
      p: function(d) {
        var cr = c;
        for (var i = 0; i < d.length; ++i)
          cr = crct[cr & 255 ^ d[i]] ^ cr >>> 8;
        c = cr;
      },
      d: function() {
        return ~c;
      }
    };
  };
  var dopt = function(dat, opt, pre, post, st) {
    if (!st) {
      st = { l: 1 };
      if (opt.dictionary) {
        var dict = opt.dictionary.subarray(-32768);
        var newDat = new u8(dict.length + dat.length);
        newDat.set(dict);
        newDat.set(dat, dict.length);
        dat = newDat;
        st.w = dict.length;
      }
    }
    return dflt(dat, opt.level == null ? 6 : opt.level, opt.mem == null ? st.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(dat.length))) * 1.5) : 20 : 12 + opt.mem, pre, post, st);
  };
  var mrg = function(a, b) {
    var o = {};
    for (var k in a)
      o[k] = a[k];
    for (var k in b)
      o[k] = b[k];
    return o;
  };
  var wbytes = function(d, b, v) {
    for (; v; ++b)
      d[b] = v, v >>>= 8;
  };
  var wbytes8 = function(d, b, v) {
    for (; v; ++b)
      v -= d[b] = v % 256, v /= 256;
  };
  function deflateSync(data, opts) {
    return dopt(data, opts || {}, 0, 0);
  }
  var fltn = function(d, p, t, o) {
    for (var k in d) {
      var val = d[k], n = p + k, op = o;
      if (Array.isArray(val))
        op = mrg(o, val[1]), val = val[0];
      if (ArrayBuffer.isView(val))
        t[n] = [val, op];
      else {
        t[n += "/"] = [new u8(0), op];
        fltn(val, n, t, o);
      }
    }
  };
  var te = typeof TextEncoder != "undefined" && /* @__PURE__ */ new TextEncoder();
  var td = typeof TextDecoder != "undefined" && /* @__PURE__ */ new TextDecoder();
  var tds = 0;
  try {
    td.decode(et, { stream: true });
    tds = 1;
  } catch (e) {
  }
  function strToU8(str, latin1) {
    if (latin1) {
      var ar_1 = new u8(str.length);
      for (var i = 0; i < str.length; ++i)
        ar_1[i] = str.charCodeAt(i);
      return ar_1;
    }
    if (te)
      return te.encode(str);
    var l = str.length;
    var ar = new u8(str.length + (str.length >> 1));
    var ai = 0;
    var w = function(v) {
      ar[ai++] = v;
    };
    for (var i = 0; i < l; ++i) {
      if (ai + 5 > ar.length) {
        var n = new u8(ai + 8 + (l - i << 1));
        n.set(ar);
        ar = n;
      }
      var c = str.charCodeAt(i);
      if (c < 128 || latin1)
        w(c);
      else if (c < 2048)
        w(192 | c >> 6), w(128 | c & 63);
      else if (c > 55295 && c < 57344)
        c = 65536 + ((c & 1023) << 10) | str.charCodeAt(++i) & 1023, w(240 | c >> 18), w(128 | c >> 12 & 63), w(128 | c >> 6 & 63), w(128 | c & 63);
      else
        w(224 | c >> 12), w(128 | c >> 6 & 63), w(128 | c & 63);
    }
    return slc(ar, 0, ai);
  }
  var exfl = function(ex) {
    var le = 0;
    if (ex) {
      for (var k in ex) {
        var l = ex[k].length;
        le += l + 4;
      }
    }
    if (le > 65535)
      err(9);
    return le;
  };
  var z64es = function(su, sc, lh) {
    return Math.max(su, sc, lh) > 4294967295 ? lh < 0 ? 20 : 28 : 0;
  };
  var wzh = function(d, b, f, fn, u, c, ce, co2) {
    var fl2 = fn.length, col = co2 && co2.length;
    var ex = f.extra, su = f.size;
    if (ex && ex[1])
      err(9);
    wbytes(d, b, ce >= 0 ? 33639248 : 67324752), b += 4;
    if (ce >= 0)
      d[b++] = 20, d[b++] = f.os;
    d[b] = 20, b += 2;
    d[b++] = f.flag << 1 | (c < 0 && 8), d[b++] = u && 8;
    d[b++] = f.compression, d[b++] = f.compression >> 8;
    var dt = new Date(f.mtime == null ? Date.now() : f.mtime), y = dt.getFullYear() - 1980;
    if (y < 0 || y > 119)
      err(10);
    wbytes(d, b, y << 25 | dt.getMonth() + 1 << 21 | dt.getDate() << 16 | dt.getHours() << 11 | dt.getMinutes() << 5 | dt.getSeconds() >> 1), b += 4;
    if (c >= 0) {
      var z64s = z64es(su, c, ce);
      if (z64s) {
        var z64e = new u8(z64s - 4);
        ex = mrg(ex || {}, { 1: z64e });
        wbytes8(z64e, 0, su);
        wbytes8(z64e, 8, c);
        if (ce >= 0) {
          wbytes8(z64e, 16, ce);
          ce = 4294967295;
        }
        su = c = 4294967295;
      }
      wbytes(d, b, f.crc);
      wbytes(d, b + 4, c);
      wbytes(d, b + 8, su);
    }
    wbytes(d, b + 12, fl2);
    wbytes(d, b + 14, exfl(ex)), b += 16;
    if (ce >= 0) {
      wbytes(d, b, col);
      wbytes(d, b + 6, f.attrs);
      wbytes(d, b + 10, ce), b += 14;
    }
    d.set(fn, b);
    b += fl2;
    for (var k in ex) {
      var exf = ex[k], l = exf.length;
      wbytes(d, b, +k);
      wbytes(d, b + 2, l);
      d.set(exf, b + 4), b += 4 + l;
    }
    if (col)
      d.set(co2, b), b += col;
    return b;
  };
  var zfl = function(c, e) {
    return c > 65535 || e > 4294967295 ? 98 : 22;
  };
  var wzf = function(o, b, p, c, d, e) {
    if (c > 65535 || e > 4294967295) {
      wbytes(o, b, 101075792);
      o[b + 4] = 44;
      o[b + 12] = o[b + 14] = 45;
      wbytes8(o, b + 24, c);
      wbytes8(o, b + 32, c);
      wbytes8(o, b + 40, d);
      wbytes8(o, b + 48, e);
      wbytes(o, b + 56, 117853008);
      wbytes8(o, b + 64, b + p);
      o[b + 72] = 1;
      c = 65535, d = e = 4294967295, b += 76;
    }
    wbytes(o, b, 101010256);
    wbytes(o, b + 8, c);
    wbytes(o, b + 10, c);
    wbytes(o, b + 12, d);
    wbytes(o, b + 16, e);
  };
  function zipSync(data, opts) {
    if (!opts)
      opts = {};
    var r = /* @__PURE__ */ Object.create(null);
    var files = [];
    fltn(data, "", r, opts);
    var o = 0;
    var tot = 0;
    for (var fn in r) {
      var _a2 = r[fn], file = _a2[0], p = _a2[1];
      var compression = p.level == 0 ? 0 : 8;
      var f = strToU8(fn), s = f.length;
      var com = p.comment, m2 = com && strToU8(com), ms = m2 ? m2.length : 0;
      var exl = exfl(p.extra);
      if (s > 65535)
        err(11);
      if (ms > 65535)
        err(15);
      var d = compression ? deflateSync(file, p) : file, l = d.length;
      var c = crc();
      c.p(file);
      files.push(mrg(p, {
        size: file.length,
        crc: c.d(),
        c: d,
        f,
        m: m2,
        u: s != fn.length || m2 && com.length != ms,
        o,
        compression
      }));
      var linc = 30 + s + exl + z64es(file.length, l, -1) + l;
      tot += linc + 46 + s + exl + z64es(file.length, l, o) + ms;
      o += linc;
    }
    var out = new u8(tot + zfl(files.length, o)), oe = o, cdl = tot - o;
    for (var i = 0; i < files.length; ++i) {
      var f = files[i];
      out.set(f.c, wzh(out, f.o, f, f.f, f.u, f.c.length, -1));
      o = wzh(out, o, f, f.f, f.u, f.c.length, f.o, f.m);
    }
    wzf(out, o, 0, files.length, cdl, oe);
    return out;
  }

  // src/report.ts
  var xml = (value) => value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
  var columnName = (column) => {
    let name = "";
    while (column > 0) {
      const remainder = (column - 1) % 26;
      name = String.fromCharCode(65 + remainder) + name;
      column = Math.floor((column - 1) / 26);
    }
    return name;
  };
  var cellXml = (cell, reference) => {
    if (!cell) return "";
    const style = cell.style === void 0 ? "" : ` s="${cell.style}"`;
    if (typeof cell.value === "number" && Number.isFinite(cell.value)) return `<c r="${reference}"${style}><v>${cell.value}</v></c>`;
    return `<c r="${reference}"${style} t="inlineStr"><is><t xml:space="preserve">${xml(String(cell.value))}</t></is></c>`;
  };
  var rowXml = (cells, row, merges) => {
    const merged = (column) => merges.some((range) => {
      const match = /^([A-Z]+)(\d+):([A-Z]+)(\d+)$/.exec(range);
      if (!match) return false;
      const first = match[1].split("").reduce((value, letter) => value * 26 + letter.charCodeAt(0) - 64, 0);
      const last = match[3].split("").reduce((value, letter) => value * 26 + letter.charCodeAt(0) - 64, 0);
      return Number(match[2]) === row && Number(match[4]) === row && column > first && column <= last;
    });
    const height = row === 1 ? ' ht="34" customHeight="1"' : [5, 9].includes(row) ? ' ht="25" customHeight="1"' : [6, 10].includes(row) ? ' ht="28" customHeight="1"' : "";
    const content = cells.map((cell, index) => merged(index + 1) ? "" : cellXml(cell, `${columnName(index + 1)}${row}`)).join("");
    return `<row r="${row}"${height}>${content}</row>`;
  };
  var stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="3"><numFmt numFmtId="164" formatCode="0&quot;%&quot;"/><numFmt numFmtId="165" formatCode="\u20B90.0&quot; LPA&quot;"/><numFmt numFmtId="166" formatCode="dd mmm yyyy"/></numFmts>
<fonts count="6">
<font><sz val="11"/><name val="Aptos"/><color rgb="FF243247"/></font>
<font><b/><sz val="20"/><name val="Aptos Display"/><color rgb="FFFFFFFF"/></font>
<font><sz val="10"/><name val="Aptos"/><color rgb="FF52647A"/></font>
<font><b/><sz val="10"/><name val="Aptos"/><color rgb="FFFFFFFF"/></font>
<font><b/><sz val="12"/><name val="Aptos"/><color rgb="FF173B65"/></font>
<font><b/><sz val="14"/><name val="Aptos"/><color rgb="FF173B65"/></font>
</fonts>
<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF173B65"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEAF2FB"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFD7E1EC"/></bottom><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="11">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="4" fillId="3" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="3" fillId="2" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="5" fillId="3" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="166" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;
  var worksheetXml = (sheet) => {
    const maxColumn = sheet.widths.length;
    const maxRow = sheet.rows.length;
    const columns = sheet.widths.map((width, index) => `<col min="${index + 1}" max="${index + 1}" width="${width}" customWidth="1"/>`).join("");
    const rows2 = sheet.rows.map((row, index) => rowXml(row, index + 1, sheet.merges)).join("");
    const merges = sheet.merges.length ? `<mergeCells count="${sheet.merges.length}">${sheet.merges.map((ref) => `<mergeCell ref="${ref}"/>`).join("")}</mergeCells>` : "";
    const filter = sheet.filter ? `<autoFilter ref="${sheet.filter}"/>` : "";
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<sheetViews><sheetView showGridLines="0" workbookViewId="0"><pane ySplit="${sheet.freezeRow}" topLeftCell="A${sheet.freezeRow + 1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A${sheet.freezeRow + 1}" sqref="A${sheet.freezeRow + 1}"/></sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="22"/><cols>${columns}</cols><sheetData>${rows2}</sheetData>${filter}${merges}
<pageMargins left="0.3" right="0.3" top="0.5" bottom="0.5" header="0.2" footer="0.2"/>
</worksheet>`;
  };
  function downloadPlacementReport(report, organization, scope) {
    const generated = /* @__PURE__ */ new Date();
    const generatedLabel = generated.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    const placements = report.placements.slice().sort((a, b) => a.d.localeCompare(b.d) || a.s.n.localeCompare(b.s.n));
    const departments = {
      name: "Summary",
      widths: [25, 16, 16, 16, 19, 22],
      freezeRow: 10,
      filter: `A10:F${Math.max(10, 10 + report.departmentRows.length)}`,
      merges: ["A1:F1", "A2:F2", "A3:F3", "A4:F4", "A5:F5", "A9:F9"],
      rows: [
        [{ value: "Placement Outcomes", style: 1 }],
        [{ value: organization || "CareerTrack", style: 2 }],
        [{ value: `Department scope: ${scope}`, style: 2 }],
        [{ value: `Generated: ${generatedLabel}`, style: 2 }],
        [{ value: "At a glance", style: 3 }],
        [
          { value: "Total students", style: 4 },
          { value: "Students applied", style: 4 },
          { value: "Students placed", style: 4 },
          { value: "Placement rate", style: 4 },
          { value: "Average package", style: 4 },
          { value: "Departments", style: 4 }
        ],
        [
          { value: report.students.length, style: 6 },
          { value: report.applied, style: 6 },
          { value: report.placements.length, style: 6 },
          { value: report.rate, style: 8 },
          { value: report.avg === "\u2014" ? "\u2014" : Number(report.avg), style: report.avg === "\u2014" ? 6 : 9 },
          { value: report.departmentRows.length, style: 6 }
        ],
        [],
        [{ value: "Department outcomes", style: 3 }],
        [
          { value: "Department", style: 4 },
          { value: "Students", style: 4 },
          { value: "Applied", style: 4 },
          { value: "Placed", style: 4 },
          { value: "Placement rate", style: 4 },
          { value: "Average package", style: 4 }
        ],
        ...report.departmentRows.map((row) => [
          { value: row.d, style: 5 },
          { value: row.students, style: 7 },
          { value: row.applied, style: 7 },
          { value: row.placed, style: 7 },
          { value: row.rate, style: 8 },
          { value: row.avg === "\u2014" ? "\u2014" : Number(row.avg), style: row.avg === "\u2014" ? 5 : 9 }
        ])
      ]
    };
    const register = {
      name: "Placement Register",
      widths: [27, 24, 28, 30, 20, 19],
      freezeRow: 6,
      filter: `A6:F${Math.max(6, 6 + placements.length)}`,
      merges: ["A1:F1", "A2:F2", "A3:F3", "A4:F4", ...!placements.length ? ["A7:F7"] : []],
      rows: [
        [{ value: "Confirmed Placements", style: 1 }],
        [{ value: organization || "CareerTrack", style: 2 }],
        [{ value: `Department scope: ${scope}`, style: 2 }],
        [{ value: `Generated: ${generatedLabel}`, style: 2 }],
        [{ value: `Placement register \xB7 ${placements.length} students`, style: 3 }],
        [
          { value: "Student", style: 4 },
          { value: "Department", style: 4 },
          { value: "Company", style: 4 },
          { value: "Role", style: 4 },
          { value: "Package", style: 4 },
          { value: "Selected on", style: 4 }
        ],
        ...placements.length ? placements.map((row) => {
          const selectedDate = row.selectedOn ? new Date(row.selectedOn) : null;
          const dateValue = selectedDate && !Number.isNaN(selectedDate.getTime()) ? Math.floor((selectedDate.getTime() - Date.UTC(1899, 11, 30)) / 864e5) : null;
          return [
            { value: row.s.n, style: 5 },
            { value: row.d, style: 5 },
            { value: row.company, style: 5 },
            { value: row.role, style: 5 },
            { value: row.package, style: 9 },
            dateValue === null ? null : { value: dateValue, style: 10 }
          ];
        }) : [[{ value: "No confirmed placement records for this scope.", style: 2 }]]
      ]
    };
    const sheets = [departments, register];
    const files = {
      "[Content_Types].xml": strToBytes(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`),
      "_rels/.rels": strToBytes(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`),
      "xl/workbook.xml": strToBytes(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<bookViews><workbookView/></bookViews><sheets>${sheets.map((sheet, index) => `<sheet name="${xml(sheet.name)}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`).join("")}</sheets>
</workbook>`),
      "xl/_rels/workbook.xml.rels": strToBytes(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`),
      "xl/styles.xml": strToBytes(stylesXml),
      "xl/worksheets/sheet1.xml": strToBytes(worksheetXml(departments)),
      "xl/worksheets/sheet2.xml": strToBytes(worksheetXml(register))
    };
    const bytes = zipSync(files, { level: 6 });
    const url = URL.createObjectURL(new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    const date = `${generated.getFullYear()}-${String(generated.getMonth() + 1).padStart(2, "0")}-${String(generated.getDate()).padStart(2, "0")}`;
    anchor.download = `placement-report-${date}.xlsx`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
  function strToBytes(value) {
    return new TextEncoder().encode(value);
  }

  // src/app.ts
  if (!S.get("admintok")) {
    location.replace("/portal.html?role=admin");
    throw 0;
  }
  var SS = ["Applied", "In Review", "Shortlisted", "Selected", "Rejected", "Closed"];
  var placed = () => new Set(db.apps.filter((a) => a.st == "Selected").map((a) => a.s));
  var eligList = (j) => db.st.filter((s) => s.s == "Active" && s.ob && elig(s, j).ok);
  var pend = (a) => ["Applied", "In Review"].includes(a.st) && (Date.now() - +new Date(a.dt)) / DAY > 7;
  var isNewApplication = (a) => {
    const age = Date.now() - new Date(a.dt).getTime();
    return a.st == "Applied" && age >= 0 && age <= 7 * DAY;
  };
  var bar = (ph, x = "", className = "") => `<div class="flt ${className}"><input class="fl" name="q" type="search" placeholder="${ph}" value="${esc(FV.q)}" aria-label="${ph}">${x}</div>`;
  var acts = (k, id) => `<td class="ac"><button class="ib" data-a="${k}E" data-id="${id}" aria-label="Edit">\u270F\uFE0F</button><button class="ib dn" data-a="${k}D" data-id="${id}" aria-label="Delete">\u{1F5D1}</button></td>`;
  var cl = (j) => {
    const r = left(j.dl);
    return r < 0 ? '<span class="b inactive">Closed</span>' : r <= 7 ? `<span class="b shortlisted">${r} day${r == 1 ? "" : "s"} left</span>` : fd(j.dl);
  };
  var sSel = (a) => `<select class="stsel" data-id="${a.id}" aria-label="Status">${m(SS, (x) => `<option value="${x}" ${x == a.st ? "selected" : ""}>${x == "Closed" ? "Application closed" : x}</option>`)}</select>`;
  var interviewInfo = (a) => {
    const rounds = db.iv.filter((i) => i.a == a.id).sort((x, y) => x.at - y.at);
    return `${rounds.length ? `<small>${rounds.map((i) => `${esc(i.r)} \xB7 ${new Date(i.at).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}`).join("<br>")}</small>` : '<small class="mu">Not scheduled</small>'}<button class="btn sm" data-a="ivE" data-id="${a.id}">${rounds.length ? "Add round" : "Schedule interview"}</button>`;
  };
  var who = (s) => `<a class="who" href="#/student/${s.id}">${avatar(s, "sm")}${esc(s.n)}</a>`;
  var applicantRankings = {};
  var rankingBreakdown = (r) => `Skills ${r.breakdown.skills}/50 \xB7 Graduation ${r.breakdown.graduation}/25 \xB7 10th/12th ${r.breakdown.school}/10 \xB7 Backlogs ${r.breakdown.backlogs}/10 \xB7 Projects/certifications ${r.breakdown.portfolio}/5`;
  async function loadApplicantRanking(jobId) {
    if (location.hash !== `#/jobd/${jobId}`) return;
    let panel = $("#job-ranking");
    if (!panel) {
      const heading = $$("h3").find((item) => item.textContent?.trim() === "Applicants");
      if (!heading) return;
      heading.insertAdjacentHTML("beforebegin", `<section class="pn rank-panel"><div class="row rank-heading"><div><h2>Ranked applicants</h2><p class="mu">Weighted score from skills, academics, backlogs and portfolio.</p></div></div><div id="job-ranking" data-job="${jobId}" aria-live="polite" aria-busy="true"><div class="mu">Loading applicant rankings\u2026</div></div></section>`);
      panel = $("#job-ranking");
    }
    panel.setAttribute("aria-busy", "true");
    try {
      const result = await api("GET", `/admin/jobs/${jobId}/ranking`);
      if (!$("#job-ranking") || location.hash !== `#/jobd/${jobId}`) return;
      applicantRankings[jobId] = result.rankings;
      const applied = result.rankings.filter((row) => row.status == "Applied").length;
      panel.setAttribute("aria-busy", "false");
      panel.innerHTML = result.rankings.length ? `${applied ? `<button class="btn fill sm" data-a="shortlistTop" data-id="${jobId}">Shortlist top ${Math.min(5, applied)} applicants</button>` : ""}${tbl(["Rank", "Student", "Score", "Status"], m(result.rankings, (row, index) => `<tr class="${index < 5 ? "rank-top" : ""}"><td>${index + 1}</td><td><a class="who" href="#/student/${row.student_id}">${esc(row.student_name)}</a><small class="rank-dept">${esc(row.department)}</small></td><td><span class="rank-score" title="${esc(rankingBreakdown(row))}"><b>${row.score}</b><span class="rank-track"><i style="width:${row.score}%"></i></span><small>${esc(rankingBreakdown(row))}</small></span></td><td>${badge(row.status)}</td></tr>`))}` : '<div class="emp">No applicants to rank yet.</div>';
    } catch (error) {
      if (!$("#job-ranking") || location.hash !== `#/jobd/${jobId}`) return;
      panel.setAttribute("aria-busy", "false");
      panel.innerHTML = `<div class="mu rank-error" role="alert">${esc(error.error || "Could not load applicant rankings.")} <button class="btn sm" data-a="rankRetry" data-id="${jobId}">Try again</button></div>`;
    }
  }
  var csv = (n, r) => {
    const cell = (value) => {
      const text = String(value ?? ""), safe = typeof value === "string" && /^[\t\r ]*[=+\-@]/.test(text) ? `'${text}` : text;
      return `"${safe.replace(/"/g, '""')}"`;
    }, url = URL.createObjectURL(new Blob(["\uFEFF" + r.map((x) => x.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" })), a = document.createElement("a");
    a.href = url;
    a.download = n;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
  };
  var reportSnapshot = () => {
    const departments = FV.d ? [FV.d] : DEPTS, students = db.st.filter((s) => !FV.d || s.d === FV.d), studentIds = new Set(students.map((s) => s.id)), applications = db.apps.filter((a) => studentIds.has(a.s)), selected = applications.filter((a) => a.st === "Selected"), bestByStudent = /* @__PURE__ */ new Map();
    selected.forEach((a) => {
      const current = bestByStudent.get(a.s);
      if (!current || pkmax(job(a.j).pk) > pkmax(job(current.j).pk)) bestByStudent.set(a.s, a);
    });
    const placements = [...bestByStudent.values()].map((a) => {
      const j = job(a.j), s = stu(a.s);
      return { s, d: s.d, company: co(j.c).n, role: j.t, package: pkmax(j.pk), selectedOn: a.h.find((x) => x.st === "Selected")?.dt || "" };
    });
    const departmentRows = departments.map((d) => {
      const group = students.filter((s) => s.d === d), ids = new Set(group.map((s) => s.id)), apps = applications.filter((a) => ids.has(a.s)), placed2 = placements.filter((p) => p.d === d), packages = placed2.map((p) => p.package);
      return { d, students: group.length, applied: new Set(apps.map((a) => a.s)).size, placed: placed2.length, rate: group.length ? Math.round(placed2.length / group.length * 100) : 0, avg: packages.length ? (packages.reduce((sum, n) => sum + n, 0) / packages.length).toFixed(1) : "\u2014" };
    });
    return { students, placements, departmentRows, applied: new Set(applications.map((a) => a.s)).size, rate: students.length ? Math.round(placements.length / students.length * 100) : 0, avg: placements.length ? (placements.reduce((sum, p) => sum + p.package, 0) / placements.length).toFixed(1) : "\u2014" };
  };
  var V = {
    resources: renderResourceManagement,
    interviews: renderInterviews,
    tests: renderTests,
    testd: renderTestDetail,
    analytics: renderAnalytics,
    recruiters: renderRecruiters,
    messages: renderMessages,
    drives: renderDrives,
    placed: renderPlaced,
    dashboard() {
      const slc2 = db.apps.filter((a) => a.st == "Selected"), pl = placed().size, open = db.jobs.filter((j) => left(j.dl) >= 0), students = db.st.length, companies = db.cos.length;
      const months = [...Array(9).keys()].map((i) => {
        const d = /* @__PURE__ */ new Date();
        d.setDate(1);
        d.setHours(0, 0, 0, 0);
        d.setMonth(d.getMonth() - 8 + i);
        return d;
      });
      const inMonth = (date2, month) => {
        const d = new Date(date2);
        return !Number.isNaN(d.getTime()) && d.getMonth() == month.getMonth() && d.getFullYear() == month.getFullYear();
      };
      const applications = months.map((month) => db.apps.filter((a) => inMonth(a.dt, month)).length);
      const offers2 = months.map((month) => db.apps.filter((a) => a.st == "Selected" && inMonth(a.h.find((h) => h.st == "Selected")?.dt || a.dt, month)).length);
      const overdue = db.apps.filter(pend).length, closing = open.filter((j) => left(j.dl) <= 7).length;
      const top = db.cos.map((c) => ({ company: c, jobs: db.jobs.filter((j) => j.c == c.id).length, apps: db.apps.filter((a) => job(a.j)?.c == c.id).length })).sort((a, b) => b.apps - a.apps || b.jobs - a.jobs).slice(0, 4);
      const deadlines = open.slice().sort((a, b) => a.dl.localeCompare(b.dl)).slice(0, 4);
      const activities = db.na.slice().sort((a, b) => b.tm - a.tm).slice(0, 4);
      const hour = (/* @__PURE__ */ new Date()).getHours(), greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
      const date = (/* @__PURE__ */ new Date()).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
      const stat2 = (href, icon2, label, value, tone, note) => `<a class="ad-stat ${tone}" href="${href}"><span class="ad-stat-icon">${icon2}</span><span class="ad-stat-copy"><small>${label}</small><b>${value.toLocaleString("en-IN")}</b><em>${note}</em></span><svg class="ad-stat-wave" viewBox="0 0 160 42" preserveAspectRatio="none" aria-hidden="true"><path d="M1 34 C24 31 27 23 48 26 S77 19 96 24 126 7 159 11"/></svg></a>`;
      const icon = (name) => ({ students: '<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>', companies: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 21V9h6v12M7 7h1m8 0h1m-10 4h1m8 0h1"/></svg>', jobs: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18m-11 0v2h4v-2"/></svg>', placed: '<svg viewBox="0 0 24 24"><path d="M12 3 14.8 8.7 21 9.6l-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z"/></svg>' })[name];
      const activityIcon = (text) => /student|profile|register/i.test(text) ? icon("students") : /company/i.test(text) ? icon("companies") : /job|drive/i.test(text) ? icon("jobs") : /select|shortlist|placement/i.test(text) ? icon("placed") : '<svg viewBox="0 0 24 24"><path d="M12 8v4l3 2"/><circle cx="12" cy="12" r="9"/></svg>';
      const chart = esc(JSON.stringify({ t: "line", leg: false, l: months.map((d) => d.toLocaleString("en", { month: "short" })), d: [{ n: "Applications", v: applications, c: "#4778e8" }, { n: "Offers", v: offers2, c: "#925de0" }] }));
      return `<div class="ad-dashboard">
<section class="ad-hero"><div class="ad-hero-copy"><span class="ad-eyebrow"><i></i> CAREERTRACK OVERVIEW</span><h1>${greeting}, ${esc(db.admin.n || "Admin")}!</h1><p>Here\u2019s what\u2019s happening across your placement portal today.</p><a class="ad-hero-link" href="#/reports">Explore placement insights <span>\u2192</span></a></div>
<div class="ad-hero-art" aria-hidden="true"><div class="ad-orbit ad-orbit-one"></div><div class="ad-orbit ad-orbit-two"></div><div class="ad-art-card"><span class="ad-art-top"><i></i><i></i><i></i></span><span class="ad-art-avatar"></span><span class="ad-art-lines"><i></i><i></i><i></i></span><span class="ad-art-chart"><i></i><i></i><i></i><i></i><i></i></span></div><span class="ad-art-cap">\u2726</span><span class="ad-art-spark">\u2197</span></div>
<span class="ad-date"><i>\u25A3</i>${date}</span></section>
${overdue || closing ? `<div class="ad-alert">${overdue ? `<a href="#/applications?st=Applied"><span>!</span>${overdue} application${overdue == 1 ? " is" : "s are"} waiting for review over a week <b>Review \u2192</b></a>` : ""}${closing ? `<a href="#/jobs"><span>\u25F7</span>${closing} job${closing == 1 ? " closes" : "s close"} within 7 days <b>View jobs \u2192</b></a>` : ""}</div>` : ""}
<section class="ad-stats" aria-label="Placement overview metrics">
${stat2("#/students", icon("students"), "Total students", students, "blue", `${db.st.filter((s) => s.s == "Active").length.toLocaleString("en-IN")} active student${db.st.filter((s) => s.s == "Active").length == 1 ? "" : "s"}`)}
${stat2("#/companies", icon("companies"), "Registered companies", companies, "violet", `${db.jobs.length.toLocaleString("en-IN")} job posting${db.jobs.length == 1 ? "" : "s"} total`)}
${stat2("#/jobs", icon("jobs"), "Open opportunities", open.length, "green", "Accepting applications now")}
${stat2("#/students", icon("placed"), "Students placed", pl, "orange", `${students ? Math.round(pl / students * 100) : 0}% of registered students`)}
</section>
<div class="ad-main-grid">
<section class="ad-panel ad-overview"><header class="ad-panel-head"><div><span class="ad-kicker">PLACEMENT PERFORMANCE</span><h2>Applications &amp; offers</h2><p>Monthly application activity and successful placements</p></div><a href="#/reports" class="ad-view-link">View reports <span>\u2192</span></a></header><div class="ad-chart-legend"><span><i class="blue"></i>Applications</span><span><i class="violet"></i>Offers</span></div><div class="ad-chart"><canvas data-ch="${chart}" aria-label="Monthly applications and offers chart"></canvas></div><div class="ad-chart-foot"><span><i></i>${db.apps.length.toLocaleString("en-IN")} total applications</span><span><i></i>${slc2.length.toLocaleString("en-IN")} offers accepted</span></div></section>
<section class="ad-panel ad-deadlines"><header class="ad-panel-head"><div><span class="ad-kicker">DON\u2019T MISS OUT</span><h2>Upcoming deadlines</h2><p>Open jobs closing soon</p></div><a href="#/jobs" class="ad-view-link">View all <span>\u2192</span></a></header>
${deadlines.length ? `<div class="ad-deadline-list">${m(deadlines, (j) => {
        const days = left(j.dl), company = co(j.c);
        return `<a class="ad-deadline" href="#/jobd/${j.id}"><span class="ad-deadline-date"><b>${(/* @__PURE__ */ new Date(j.dl + "T00:00:00")).getDate()}</b><small>${(/* @__PURE__ */ new Date(j.dl + "T00:00:00")).toLocaleString("en", { month: "short" })}</small></span><span class="ad-deadline-copy"><b>${esc(j.t)}</b><small>${esc(company?.n || "Company")} \xB7 ${esc(j.l)}</small></span><span class="ad-deadline-left ${days <= 3 ? "urgent" : ""}">${days === 0 ? "Today" : `${days}d left`}</span></a>`;
      })}</div>` : '<div class="ad-empty"><span>\u2713</span><b>You\u2019re all caught up</b><small>No upcoming job deadlines right now.</small></div>'}
</section></div>
<div class="ad-bottom-grid">
<section class="ad-panel ad-activity"><header class="ad-panel-head"><div><span class="ad-kicker">LATEST UPDATES</span><h2>Recent activity</h2></div><a href="#/notifications" class="ad-view-link">View all <span>\u2192</span></a></header>
${activities.length ? `<div class="ad-activity-list">${m(activities, (a) => `<div class="ad-activity-row"><span class="ad-activity-icon">${activityIcon(a.t)}</span><span class="ad-activity-text">${esc(a.t)}</span><small>${ago(a.tm)}</small></div>`)}</div>` : '<div class="ad-empty compact"><small>New updates will appear here.</small></div>'}
</section>
<section class="ad-panel ad-companies"><header class="ad-panel-head"><div><span class="ad-kicker">HIRING PARTNERS</span><h2>Top companies</h2></div><a href="#/companies" class="ad-view-link">View all <span>\u2192</span></a></header>
${top.length ? `<div class="ad-company-list">${m(top, (c) => `<a class="ad-company" href="#/companies"><span class="ad-company-mark">${c.company.lg ? `<img src="${esc(media(c.company.lg))}" alt="">` : esc((c.company.n || "?").slice(0, 1).toUpperCase())}</span><b>${esc(c.company.n)}</b><small>${c.apps} application${c.apps == 1 ? "" : "s"}</small></a>`)}</div>` : '<div class="ad-empty compact"><small>Add companies to see your hiring partners here.</small></div>'}
</section>
<section class="ad-panel ad-quick"><header class="ad-panel-head"><div><span class="ad-kicker">SHORTCUTS</span><h2>Quick actions</h2></div></header><div class="ad-quick-grid"><a href="#/companies" class="ad-quick-action"><i>${icon("companies")}</i><span><b>Add company</b><small>Manage hiring partners</small></span><em>\u2197</em></a><a href="#/jobs" class="ad-quick-action"><i>${icon("jobs")}</i><span><b>Post a job</b><small>Create an opportunity</small></span><em>\u2197</em></a><a href="#/applications" class="ad-quick-action"><i>${icon("placed")}</i><span><b>Review applications</b><small>${db.apps.filter((a) => a.st == "Applied").length} awaiting review</small></span><em>\u2197</em></a><a href="#/reports" class="ad-quick-action"><i>\u25A5</i><span><b>View reports</b><small>Explore placement data</small></span><em>\u2197</em></a></div></section>
</div></div>`;
    },
    students() {
      ui.LF = () => {
        const q = (FV.q || "").toLowerCase(), r = db.st.filter((s) => (!q || (s.n + s.e).toLowerCase().includes(q)) && (!FV.d || s.d == FV.d) && (!FV.s || s.s == FV.s) && (!FV.pl || (FV.pl == "p" ? offer(s.id) > 0 : offer(s.id) == 0))), p = pgr(r);
        return r.length ? tbl(["#", "Student", "Department", "%", "Backlogs", "Applied", "Placement", "Status", "Actions"], m(p.rows, (s, i) => {
          const o = offer(s.id);
          return `<tr><td>${p.o + i + 1}</td><td>${who(s)}</td><td>${esc(s.d)}</td><td>${s.pct}%</td><td>${s.bk || 0}</td><td>${db.apps.filter((a) => a.s == s.id).length}</td><td>${o ? `<span class="b selected">Placed \xB7 \u20B9${o} LPA</span>` : '<span class="b applied">Unplaced</span>'}</td><td>${badge(s.s)}</td><td class="ac"><a class="ib" href="#/student/${s.id}" aria-label="View">\u{1F441}</a><button class="ib dn" data-a="stD" data-id="${s.id}" aria-label="Delete">\u{1F5D1}</button></td></tr>`;
        })) + p.bar : empty("No students found.");
      };
      return head("Manage Students", "View and manage students with completed profiles", '<button class="btn students-export" data-a="csvS">Export CSV</button>') + bar("Search students", `<select class="fl" name="d" aria-label="Department"><option value="">All departments</option>${m(DEPTS, (d) => `<option>${d}</option>`)}</select><select class="fl" name="pl" aria-label="Placement"><option value="">All placement</option><option value="p">Placed</option><option value="u">Unplaced</option></select><select class="fl" name="s" aria-label="Status"><option value="">All status</option><option>Active</option><option>Inactive</option></select>`, "students-filters") + `<div id="lst">${ui.LF()}</div>`;
    },
    student(id) {
      const s = stu(id);
      if (!s) return V404();
      const ap = db.apps.filter((a) => a.s == s.id), o = offer(s.id);
      return `<a class="mu" href="#/students">\u2190 Back to students</a><section class="pn pf" style="margin-top:14px;align-items:center">${s.photo ? `<img class="bigav" src="${esc(media(s.photo))}" alt="">` : `<div class="bigav">${ini(s.n)}</div>`}<div class="grow"><h1 class="ttl sm">${esc(s.n)}</h1><p class="mu">${esc(s.d)} \xB7 Batch ${esc(s.b || "\u2014")} \xB7 ${s.pct}% \xB7 ${s.bk || 0} backlog(s)</p>${badge(s.s)} ${o ? `<span class="b selected">Placed \xB7 \u20B9${o} LPA</span>` : ""}</div></section><div class="g2"><section class="pn"><h3>Contact</h3><p>${esc(s.e)}<br>${esc(s.ph || "\u2014")}<br>${esc(s.loc || "")}</p><h3>Personal</h3><p class="mu">${s.dob ? fd(s.dob) + " \xB7 " : ""}${esc(s.gn || "")}<br>${esc(s.ad || "")}</p><h3>Skills</h3><div class="sk ro">${m(s.sk, (k) => `<span>${esc(k)}</span>`) || '<span class="mu">No skills added</span>'}</div><h3>Resume</h3><p>${s.rs ? `<a href="${esc(media(s.rsu))}" target="_blank" rel="noopener" style="color:var(--p)">${esc(s.rs)}</a>` : "Not uploaded"}</p></section><section class="pn"><h3>Education</h3><p><b>${esc(s.deg || "\u2014")}</b> \xB7 ${esc(s.d)}<br><small class="mu">${esc(s.col || "Not added")} \xB7 ${esc(s.yr || "")} \xB7 passing ${esc(s.py || "\u2014")}<br>10th ${s.p10 || "\u2014"}% \xB7 12th ${s.p12 || "\u2014"}% \xB7 ${esc(s.sty)} ${s.sc || "\u2014"} (\u2248 ${s.pct}%)</small></p><h3>Preferences</h3><p class="mu">${esc([...s.pref.roles, ...s.pref.cats].join(", ") || "Not set")}<br>${esc(s.pref.locs.join(", "))}</p><h3>Projects</h3>${m(s.pr, (p) => `<p><b>${esc(p.n)}</b><br><small class="mu">${esc(p.tk)}</small></p>`) || '<p class="mu">None added</p>'}</section></div><h3 style="margin-bottom:12px">Applications</h3>${ap.length ? tbl(["Job", "Company", "Applied on", "History", "Status"], m(ap, (a) => `<tr><td><a href="#/jobd/${a.j}">${esc(job(a.j).t)}</a></td><td>${esc(co(job(a.j).c).n)}</td><td>${fd(a.dt)}</td><td>${a.h.map((h) => h.st).join(" \u2192 ")}</td><td>${badge(a.st)}</td></tr>`)) : empty("No applications yet.")}`;
    },
    companies() {
      ui.LF = () => {
        const q = (FV.q || "").toLowerCase(), r = db.cos.filter((c) => !q || c.n.toLowerCase().includes(q));
        return r.length ? tbl(["#", "Company", "Website", "Contact", "Jobs", "Status", "Actions"], m(r, (c, i) => `<tr><td>${i + 1}</td><td><span class="cn">${c.lg ? `<img class="clg" src="${esc(media(c.lg))}" alt="">` : `<span class="clg" aria-hidden="true">${esc(c.n[0])}</span>`}<span><b>${esc(c.n)}</b>${c.tg ? `<small class="mu">${esc(c.tg)}</small>` : ""}</span></span></td><td><a href="${esc(c.w)}" target="_blank" rel="noopener" style="color:var(--p)">${esc(c.w)}</a></td><td>${esc(c.p)}</td><td>${db.jobs.filter((j) => j.c == c.id).length}</td><td>${badge(c.s)}</td>${acts("co", c.id)}</tr>`)) : empty("No companies found.");
      };
      return head("Manage Companies", "View and manage company details", '<button class="btn fill companies-add" data-a="coE">+ Add company</button>') + bar("Search companies") + `<div id="lst">${ui.LF()}</div>`;
    },
    jobs() {
      ui.LF = () => {
        const q = (FV.q || "").toLowerCase(), r = db.jobs.filter((j) => (!q || (j.t + co(j.c).n).toLowerCase().includes(q)) && (!FV.c || j.c == FV.c)), p = pgr(r);
        return r.length ? tbl(["#", "Job title", "Company", "Location", "Package", "Min %", "Eligible", "Applicants", "Closes", "Actions"], m(p.rows, (j, i) => `<tr><td>${p.o + i + 1}</td><td><a class="who" href="#/jobd/${j.id}"><b>${esc(j.t)}</b></a></td><td>${esc(co(j.c).n)}</td><td>${esc(j.l)}</td><td>${esc(j.pk)}</td><td>${j.min}%</td><td>${eligList(j).length}</td><td>${db.apps.filter((a) => a.j == j.id).length}</td><td>${cl(j)}</td><td class="ac"><a class="ib" href="#/jobd/${j.id}" aria-label="View">\u{1F441}</a><button class="ib" data-a="jE" data-id="${j.id}" aria-label="Edit">\u270F\uFE0F</button><button class="ib dn" data-a="jD" data-id="${j.id}" aria-label="Delete">\u{1F5D1}</button></td></tr>`)) + p.bar : empty("No jobs found.");
      };
      return head("Manage Jobs", "Post jobs with eligibility rules and see who qualifies", '<button class="btn fill jobs-post" data-a="jE">+ Post job</button>') + bar("Search jobs", `<select class="fl" name="c" aria-label="Company"><option value="">All companies</option>${m(db.cos, (c) => `<option value="${c.id}">${esc(c.n)}</option>`)}</select>`) + `<div id="lst">${ui.LF()}</div>`;
    },
    jobd(id) {
      const j = job(id);
      if (!j) return V404();
      const c = co(j.c), ap = db.apps.filter((a) => a.j == j.id), el = eligList(j), nap = el.filter((s) => !ap.some((a) => a.s == s.id));
      queueMicrotask(() => loadApplicantRanking(j.id));
      return `<a class="mu" href="#/jobs">\u2190 Back to jobs</a><section class="pn" style="margin-top:14px"><div class="row">${c.lg ? `<img class="clg big" src="${esc(media(c.lg))}" alt="">` : `<div class="co big">${esc(c.n[0])}</div>`}<div class="grow"><h1 class="ttl sm">${esc(j.t)}${j.hl ? ` <span class="b selected">${esc(j.hl)}</span>` : ""}</h1><p class="mu">${esc(c.n)} \xB7 ${esc(j.ty)} \xB7 ${esc(j.l)} \xB7 ${esc(j.pk)} \xB7 closes ${cl(j)}</p><p class="mu">Applications open ${fd(j.sd)} \xB7 Interview ${j.ivd ? fd(j.ivd) : "not set"} \xB7 ${esc(j.ex || "Freshers")}${j.ql ? " \xB7 " + esc(j.ql) : ""}</p></div><button class="btn" data-a="jE" data-id="${j.id}">Edit job</button><button class="btn fill" data-a="nfy" data-id="${j.id}" ${nap.length ? "" : "disabled"}>Notify ${nap.length} eligible student${nap.length == 1 ? "" : "s"}</button></div><div class="sk ro" style="margin-top:16px"><span>Min ${j.min}%</span><span>Max ${j.mb || 0} backlogs</span>${m(j.d, (d) => `<span>${esc(d)}</span>`)}${m(j.sk, (k) => `<span>${esc(k)}</span>`)}</div></section><div class="kp"><div class="k1"><small>Applicants</small><b>${ap.length}</b></div><div class="k2"><small>Eligible students</small><b>${el.length}</b></div><div class="k3"><small>Eligible, not applied</small><b>${nap.length}</b></div><div class="k4"><small>Selected</small><b>${ap.filter((a) => a.st == "Selected").length}</b></div></div><h3 style="margin-bottom:12px">Applicants</h3>${ap.length ? tbl(["Student", "%", "Eligibility", "Resume", "Applied on", "Status"], m(ap, (a) => {
        const s = stu(a.s), e = elig(s, j);
        return `<tr><td>${who(s)}</td><td>${s.pct}%</td><td>${e.ok ? '<span class="b selected">Eligible</span>' : `<span class="b rejected" title="${esc(e.why.join("; "))}">Not eligible</span>`}</td><td>${esc(s.rs || "\u2014")}</td><td>${fd(a.dt)}</td><td>${sSel(a)}</td></tr>`;
      })) : empty("No applications for this job yet.")}`;
    },
    applications() {
      ui.LF = () => {
        const q = (FV.q || "").toLowerCase(), r = db.apps.filter((a) => (!FV.st || a.st == FV.st) && (!FV.j || a.j == FV.j) && (!q || (stu(a.s).n + job(a.j).t + co(job(a.j).c).n).toLowerCase().includes(q))).sort((a, b) => b.dt > a.dt ? 1 : -1), p = pgr(r, 10);
        return r.length ? tbl(['<input type="checkbox" id="ckall" aria-label="Select all">', "Student", "Job", "Company", "Applied on", "Interview rounds", "Status"], m(p.rows, (a) => {
          const s = stu(a.s), j = job(a.j), isNew = isNewApplication(a);
          return `<tr class="${isNew ? "application-row-new" : ""}"><td><input type="checkbox" class="ck1" value="${a.id}" aria-label="Select"></td><td>${who(s)}</td><td><a href="#/jobd/${j.id}">${esc(j.t)}</a></td><td>${esc(co(j.c).n)}</td><td>${fd(a.dt)}${isNew ? ' <span class="application-new-badge">NEW</span>' : ""}${pend(a) ? ' <span class="b shortlisted">Review</span>' : ""}</td><td class="ad-interviews">${interviewInfo(a)}</td><td>${sSel(a)}</td></tr>`;
        })) + p.bar : empty("No applications here.");
      };
      return head("Applications", "Update each application stage, schedule interview rounds, or close an application") + bar("Search student, job or company", `<select class="fl" name="j" aria-label="Job"><option value="">All jobs</option>${m(db.jobs, (j) => `<option value="${j.id}">${esc(j.t)} \xB7 ${esc(co(j.c).n)}</option>`)}</select>`) + `<div class="chips">${m(["", ...SS], (x) => `<button class="chip fl ${(FV.st || "") == x ? "on" : ""}" data-n="st" data-v="${x}">${x || "All"}</button>`)}</div><div class="bulk" id="bk" hidden><b><span id="bn">0</span> selected</b><button class="btn sm" data-a="bulk" data-s="In Review">In review</button><button class="btn sm" data-a="bulk" data-s="Shortlisted">Shortlist</button><button class="btn sm" data-a="bulk" data-s="Selected">Mark selected</button><button class="btn sm" data-a="bulk" data-s="Rejected">Reject</button><button class="btn sm" data-a="bulk" data-s="Closed">Close applications</button></div><div id="lst">${ui.LF()}</div>`;
    },
    reports() {
      ui.LF = () => {
        const r = reportSnapshot(), scope = FV.d || "All departments", generated = (/* @__PURE__ */ new Date()).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
        const departments = tbl(["Department", "Students", "Applied", "Placed", "Placement rate", "Average package"], m(r.departmentRows, (d) => `<tr><td><b>${esc(d.d)}</b></td><td>${d.students}</td><td>${d.applied}</td><td>${d.placed}</td><td>${d.rate}%</td><td>${d.avg === "\u2014" ? "\u2014" : "\u20B9" + d.avg + " LPA"}</td></tr>`));
        const register = r.placements.length ? tbl(["Student", "Department", "Company", "Role", "Package", "Selected on"], m(r.placements.sort((a, b) => a.d.localeCompare(b.d) || a.s.n.localeCompare(b.s.n)), (p) => `<tr><td><b>${esc(p.s.n)}</b></td><td>${esc(p.d)}</td><td>${esc(p.company)}</td><td>${esc(p.role)}</td><td>${p.package ? "\u20B9" + p.package + " LPA" : "\u2014"}</td><td>${p.selectedOn ? fd(p.selectedOn) : "\u2014"}</td></tr>`)) : empty("No placement records for this selection.");
        const kpis = [
          { tone: "k3", label: "Students in scope", value: r.students.length, note: "Current department scope", icon: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.6v1"/></svg>' },
          { tone: "k4", label: "Students applied", value: r.applied, note: "Unique students with applications", icon: '<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/></svg>' },
          { tone: "k1", label: "Students placed", value: r.placements.length, note: "Confirmed selected students", icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="5"/><path d="m8.5 12-1 9 4.5-2.5 4.5 2.5-1-9M9.5 8l1.5 1.5L14.5 6"/></svg>' },
          { tone: "k2", label: "Placement rate", value: r.rate + "%", note: "Placed out of students in scope", icon: '<svg viewBox="0 0 24 24"><path d="M3 3v18h18M7 14l4-4 3 3 6-7"/><path d="M16 6h4v4"/></svg>' },
          { tone: "k5", label: "Average package", value: r.avg === "\u2014" ? "\u2014" : "\u20B9" + r.avg + " LPA", note: "Average among placed students", icon: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="14" rx="2"/><path d="M16 14h5M7 6V4a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2"/><circle cx="16" cy="14" r="1"/></svg>' }
        ];
        const stats = kpis.map((k) => `<div class="report-kpi ${k.tone}"><span class="report-kpi-heading"><span class="report-kpi-icon" aria-hidden="true">${k.icon}</span><small>${k.label}</small></span><b>${k.value}</b><span class="report-kpi-note">${k.note}</span></div>`).join("");
        return `<div class="report-page">
   <section class="report-summary"><div><span class="report-kicker">${esc(db.admin.org || "CareerTrack")} \xB7 PLACEMENT REPORT</span><h2>Placement outcomes</h2><p>${esc(scope)} \xB7 Department summary and confirmed student placements.</p></div><small>Generated ${generated}</small></section>
   <div class="kp report-kpis">${stats}</div>
   <section class="pn report-section"><div class="report-section-head"><div><h3>Department outcomes</h3><p class="mu">Compare application and placement results for the selected scope.</p></div><span class="report-scope">${esc(scope)}</span></div><div class="report-table">${departments}</div></section>
   <section class="pn report-section report-register"><div class="report-section-head"><div><h3>Placement register</h3><p class="mu">One record per placed student, using their highest selected package.</p></div><span class="report-scope">${r.placements.length} students</span></div><div class="report-table">${register}</div></section>
 </div>`;
      };
      return head("Placement Reports", "A concise, printable summary of department outcomes and confirmed placements", `<div class="acts reports-actions"><button class="btn" data-a="reportExcel">Download Excel report</button><button class="btn fill" data-a="reportPrint">Print report</button></div>`) + `<div class="flt reports-filter"><select class="fl" name="d" aria-label="Department"><option value="">All departments</option>${m(DEPTS, (d) => `<option ${FV.d === d ? "selected" : ""}>${d}</option>`)}</select></div><div id="lst">${ui.LF()}</div>`;
    },
    notifications() {
      const n = db.na.slice().sort((a, b) => b.tm - a.tm);
      return head("Notifications", "Stay updated with latest activities", '<button class="btn nt-read-all" data-a="readAll">Mark all as read</button>') + (m(n, (x) => `<button type="button" class="pn row nt ${x.rd ? "" : "un"}" data-a="readNote" data-id="${x.id}"><span class="ic" aria-hidden="true">\u{1F514}</span><span class="grow">${esc(x.t)}</span><small class="mu nt-state ${x.rd ? "" : "new"}">${x.rd ? "Seen" : "New"} \xB7 ${ago(x.tm)}</small></button>`) || empty("You are all caught up."));
    },
    settings() {
      const a = db.admin, p = db.pol;
      return head("Settings", "Manage admin preferences") + `<section class="pn"><h3>General</h3><form data-f="org" class="fg2">${fld("Organization name", "org", a.org, "text", "required")}${fld("Email address", "e", a.e, "email", "required")}${fld("Contact number", "ph", a.ph)}<div class="full"><button class="btn fill">Save changes</button></div></form></section><section class="pn"><h3>Placement policy</h3><form data-f="pol"><label class="sw"><input type="checkbox" name="one" ${p.one ? "checked" : ""}> One-offer policy: placed students can only get higher offers</label>${fld("Dream offer multiplier (a new offer must be at least this many times the current one)", "dream", p.dream, "number", "min=1 step=0.1")}<button class="btn fill">Save policy</button></form></section><section class="pn"><h3>Security</h3><form data-f="pw" class="fg2"><label>Current password<input name="o" type="password" required></label><label>New password<input name="n" type="password" minlength="6" required></label><div class="full"><button class="btn fill">Update password</button></div></form></section>`;
    }
  };
  F.org = (d) => call("PUT", "/admin/settings", { org: d.org, e: d.e, ph: d.ph }, "Settings saved", false);
  F.pol = (d) => call("PUT", "/admin/policy", { one: !!d.one, dream: +d.dream }, "Policy saved", false);
  F.pw = async (d, f) => {
    if (await call("POST", "/admin/password", { old: d.o, new: d.n }, "Password updated", false)) f.reset();
  };
  A.stD = (d) => ask("Delete this student and their applications?", async () => {
    if (await call("DELETE", "/admin/students/" + d.id, void 0, "Student deleted") && location.hash.includes("student/")) location.hash = "#/students";
  });
  A.coE = (d) => {
    const c = d.id ? co(d.id) : {};
    modal(d.id ? "Edit company" : "Add company", `<div class="fg2">${fld("Company name", "n", c.n, "text", "required")}${fld("Website", "w", c.w, "url", 'placeholder="https://"')}${fld("Contact number", "p", c.p)}${sel("Status", "s", ["Active", "Inactive"], c.s)}${fld("Tagline", "tg", c.tg, "text", 'maxlength=120 placeholder="Shown under the company name"')}${fld("Employees", "em", c.em, "text", 'maxlength=30 placeholder="e.g. 6L+"')}${fld("Countries", "ct", c.ct, "text", 'maxlength=30 placeholder="e.g. 50+"')}</div><label>About the company<textarea name="ab" rows="3" maxlength="600" placeholder="A short description students see on the job page">${esc(c.ab)}</textarea></label><div class="lgup">${c.lg ? `<img class="lg-preview" src="${esc(media(c.lg))}" alt="Current logo">` : '<span class="lgph lg-preview" aria-hidden="true">Logo</span>'}<label>Company logo<input name="logo" type="file" accept="image/png,image/jpeg,image/webp"><small class="mu">PNG, JPG or WEBP, up to 2 MB. Shown on job cards and job pages.</small></label>${c.lg ? '<label class="sw"><input type="checkbox" name="rmlogo">Remove current logo</label>' : ""}</div>`, async (v, f) => {
      const r = await call(d.id ? "PUT" : "POST", "/admin/companies" + (d.id ? "/" + d.id : ""), { n: v.n, w: v.w, p: v.p, s: v.s, tg: v.tg, ab: v.ab, em: v.em, ct: v.ct }, void 0, false);
      if (!r) return false;
      const id = d.id || r.id, file = f.querySelector("input[type=file]").files[0];
      try {
        if (file) {
          const fdt2 = new FormData();
          fdt2.append("file", file);
          await api("POST", "/admin/companies/" + id + "/logo", fdt2);
        } else if (v.rmlogo && c.lg) await api("DELETE", "/admin/companies/" + id + "/logo");
      } catch (x) {
        d.id = id;
        toast(x.error || "Could not save the logo");
        return false;
      }
      await boot();
      rr();
      toast("Company saved");
      return true;
    });
  };
  A.coD = (d) => ask("Delete this company, its jobs and their applications?", () => call("DELETE", "/admin/companies/" + d.id, void 0, "Company deleted"));
  A.ivE = (d) => {
    const application = db.apps.find((a) => a.id == d.id);
    if (application && ["Rejected", "Closed"].includes(application.st)) return toast("Interview cannot be scheduled for a rejected or closed application.");
    const date = new Date(Date.now() + 864e5), dval = date.toISOString().slice(0, 10), tval = "10:00";
    modal("Schedule interview", `<p class="mu">Scheduling adds an interview stage and notifies the student. Add another round from this action when needed.</p><div class="fg2">${fld("Round name", "r", "Interview", "text", 'maxlength="60" placeholder="Technical round" required')}${fld("Date", "date", dval, "date", "required")}${fld("Time", "time", tval, "time", "required")}<label>Mode<select name="md">${m(["On-campus", "Online", "Phone"], (x) => `<option>${x}</option>`)}</select></label>${fld("Location / meeting link", "lc", "", "text", 'maxlength="120" placeholder="Room or meeting link"')}</div>`, async (v) => {
      const at = (/* @__PURE__ */ new Date(`${v.date}T${v.time}`)).toISOString();
      return ok(await call("POST", `/admin/applications/${d.id}/interviews`, { at, r: v.r, md: v.md, lc: v.lc }, "Interview scheduled"));
    }, "Schedule");
  };
  A.jE = (d) => {
    const j = d.id ? job(d.id) : {};
    if (!db.cos.length) return toast("Add a company first");
    modal(d.id ? "Edit job" : "Post job", `<div class="fg2">${fld("Job title", "t", j.t, "text", "required")}<label>Company<select name="c">${m(db.cos, (c) => `<option value="${c.id}" ${c.id == j.c ? "selected" : ""}>${esc(c.n)}</option>`)}</select></label>${fld("Location", "l", j.l, "text", "required")}${sel("Type", "ty", ["Full Time", "Internship", "Part Time"], j.ty)}${fld("Package", "pk", j.pk, "text", 'placeholder="4 - 8 LPA"')}${sel("Category", "cat", CATS, j.cat)}${fld("Minimum graduation %", "min", j.min, "number", "min=0 max=100 required")}${fld("Max backlogs allowed", "mb", j.mb ?? 0, "number", "min=0 max=10")}${fld("Minimum 10th %", "m10", j.m10 || 0, "number", "min=0 max=100")}${fld("Minimum 12th / diploma %", "m12", j.m12 || 0, "number", "min=0 max=100")}${fld("Application start date (optional)", "sd", j.sd && d.id ? j.sd : "", "date")}${fld("Last date to apply", "dl", j.dl, "date", "required")}${fld("Interview date (optional)", "ivd", j.ivd, "date")}${fld("Experience", "ex", j.ex || "Freshers", "text", 'maxlength=40 placeholder="Freshers or 0 - 1 Year"')}${fld("Qualification", "ql", j.ql, "text", 'maxlength=80 placeholder="B.E / B.Tech"')}<label>Badge on the job card<select name="hl">${m(["", "Top Hiring", "Featured", "Popular"], (h) => `<option value="${h}" ${h == (j.hl || "") ? "selected" : ""}>${h || "None"}</option>`)}</select></label></div>${fld("Required skills, comma separated", "sk", (j.sk || []).join(", "), "text", "required")}<fieldset class="dp"><legend>Eligible departments</legend>${m(DEPTS, (x) => `<label class="sw"><input type="checkbox" name="d" value="${x}" ${(j.d || DEPTS).includes(x) ? "checked" : ""}>${x}</label>`)}</fieldset><label>Job description, one point per line<textarea name="ds" rows="4">${esc(j.ds)}</textarea></label><label>Benefits, one per line (optional)<textarea name="bn" rows="3" placeholder="Health insurance">${esc((j.bn || []).join("\n"))}</textarea></label>`, async (v, f) => ok(await call(d.id ? "PUT" : "POST", "/admin/jobs" + (d.id ? "/" + d.id : ""), { t: v.t, c: +v.c, l: v.l, ty: v.ty, pk: v.pk, cat: v.cat, min: +v.min, mb: +v.mb || 0, m10: +v.m10 || 0, m12: +v.m12 || 0, sk: v.sk.split(",").map((x) => x.trim()).filter(Boolean), dl: v.dl, ds: v.ds, d: new FormData(f).getAll("d"), sd: v.sd, ivd: v.ivd, ex: v.ex, ql: v.ql, hl: v.hl, bn: (v.bn || "").split("\n").map((x) => x.trim()).filter(Boolean) }, "Job saved")));
  };
  A.jD = (d) => ask("Delete this job and its applications?", async () => {
    if (await call("DELETE", "/admin/jobs/" + d.id, void 0, "Job deleted") && location.hash.includes("jobd/")) location.hash = "#/jobs";
  });
  A.nfy = (d) => {
    const j = job(d.id), n = eligList(j).filter((s) => !db.apps.some((a) => a.j == j.id && a.s == s.id));
    ask(`Send a notification to ${n.length} eligible student(s) who have not applied?`, async () => {
      const r = await call("POST", "/admin/jobs/" + d.id + "/notify", {});
      r && toast(`${r.notified} student(s) notified`);
    });
  };
  A.bulk = async (d) => {
    const ids = $$(".ck1:checked").map((c) => +c.value), r = await call("POST", "/admin/applications/bulk", { ids, status: d.s });
    r && toast(`${r.updated} updated${r.blocked ? `, ${r.blocked} blocked by placement policy` : ""}`);
  };
  A.rankRetry = (d) => loadApplicantRanking(+d.id);
  A.shortlistTop = (d) => {
    const jobId = +d.id, ranked = applicantRankings[jobId] || [], applied = ranked.filter((row) => row.status == "Applied");
    if (!applied.length) return toast("There are no Applied applicants to shortlist.");
    modal("Shortlist top applicants", `<p class="mu">Choose how many of the highest-ranked Applied applicants to shortlist. Other application statuses will not be changed.</p><label>Number to shortlist<input name="n" type="number" min="1" max="${applied.length}" value="${Math.min(5, applied.length)}" required></label>`, async (values) => {
      const count = Number(values.n);
      if (!Number.isInteger(count) || count < 1 || count > applied.length) {
        toast(`Enter a number from 1 to ${applied.length}.`);
        return false;
      }
      const selected = applied.slice(0, count);
      ask(`Move the top ${selected.length} ranked Applied applicant(s) to Shortlisted? Each student will receive a status notification.`, async () => {
        const result = await call("POST", "/admin/applications/bulk", { ids: selected.map((row) => row.application_id), status: "Shortlisted", from_status: "Applied", job: jobId });
        if (result) toast(`${result.updated} shortlisted${result.skipped ? `, ${result.skipped} skipped because status changed` : ""}${result.blocked ? `, ${result.blocked} blocked` : ""}`);
      });
      return true;
    }, "Continue");
  };
  A.readNote = (d) => {
    const note = db.na.find((x) => x.id === Number(d.id));
    if (note && !note.rd) return call("POST", "/admin/notifications/read", { id: note.id });
  };
  A.readAll = () => call("POST", "/admin/notifications/read", {}, "All marked as read");
  A.reportExcel = () => downloadPlacementReport(reportSnapshot(), db.admin.org || "CareerTrack", FV.d || "All departments");
  A.reportPrint = () => window.print();
  A.csvS = () => csv("students.csv", [["Name", "Email", "Department", "Percentage", "Backlogs", "Skills", "Placed (LPA)"], ...db.st.map((s) => [s.n, s.e, s.d, s.pct, s.bk || 0, s.sk.join("; "), offer(s.id) || ""])]);
  document.addEventListener("change", async (e) => {
    const t = e.target;
    if (t.classList.contains("stsel")) {
      try {
        await api("PUT", "/admin/applications/" + t.dataset.id, { status: t.value });
        await boot();
        toast("Status updated to " + t.value);
      } catch (x) {
        toast(x.error);
      }
      const ls = $("#lst");
      ls ? ls.innerHTML = ui.LF() : rr();
    }
    if (t.matches(".lgup input[type=file]") && t.files?.[0]) {
      const file = t.files[0], ext = file.name.toLowerCase().split(".").pop() || "";
      if (!["png", "jpg", "jpeg", "webp"].includes(ext)) {
        toast("Choose a PNG, JPG or WEBP logo.");
        t.value = "";
      } else if (file.size > 2 * 1024 * 1024) {
        toast("Company logo must be under 2 MB.");
        t.value = "";
      } else {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result !== "string") return;
          const box = t.closest(".lgup"), preview = box.querySelector(".lg-preview");
          if (preview instanceof HTMLImageElement) preview.src = reader.result;
          else {
            const img = document.createElement("img");
            img.className = "lg-preview";
            img.alt = "Selected logo preview";
            img.src = reader.result;
            preview.replaceWith(img);
          }
        };
        reader.onerror = () => toast("Could not preview this image. Choose a valid PNG, JPG or WEBP file.");
        reader.readAsDataURL(file);
      }
    }
    if (t.classList.contains("ck1") || t.id == "ckall") {
      if (t.id == "ckall") $$(".ck1").forEach((c) => c.checked = t.checked);
      const n = $$(".ck1:checked").length;
      $("#bk").hidden = !n;
      $("#bn").textContent = n;
    }
  });
  {
    const base2 = V.jobs;
    V.jobs = (a) => pendingJobsBanner() + base2(a);
  }
  var CFG = { role: "Admin Panel", nav: [["dashboard", "\u25A6", "Dashboard", "Overview"], ["students", "\u{1F393}", "Students", "Manage"], ["companies", "\u{1F3E2}", "Companies", "Manage"], ["jobs", "\u{1F4BC}", "Jobs", "Manage"], ["recruiters", "\u{1F91D}", "Recruiters", "Manage"], ["applications", "\u{1F4E8}", "Applications", "Manage"], ["interviews", "\u{1F4C5}", "Interviews & Calendar", "Campus"], ["drives", "\u{1F6A9}", "Placement Drives", "Campus"], ["tests", "\u{1F4DD}", "Aptitude Tests", "Campus"], ["placed", "\u{1F3C6}", "Placed Students", "Campus"], ["analytics", "\u{1F4C8}", "Analytics", "Insights"], ["reports", "\u{1F4CA}", "Reports", "Insights"], ["messages", "\u2709\uFE0F", "Message Centre", "System"], ["notifications", "\u{1F514}", "Notifications", "System"], ["resources", "\u{1F4DA}", "Resource Management", "System"], ["settings", "\u2699\uFE0F", "Settings", "System"]], al: { student: "students", jobd: "jobs", testd: "tests" }, views: V, to: "logout.html", sp: "Search students", sv: "students", pf: "settings", user: () => db.admin, unread: () => db.na.filter((x) => !x.rd).length };
  start(CFG).then(() => initShell(CFG));
})();
