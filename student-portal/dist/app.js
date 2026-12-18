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
    const paths = { dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>', profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', education: '<path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11v5c3.5 3 8.5 3 12 0v-5M22 9v6"/>', skills: '<path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1"/><circle cx="12" cy="12" r="4"/>', projects: '<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>', certificates: '<path d="M7 3h8l4 4v5"/><path d="M15 3v5h5"/><path d="M7 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3"/><path d="M8 11h7m-7 3h4"/><circle cx="17" cy="16" r="3"/><path d="m14.5 18-1 4 3.5-2 3.5 2-1-4"/>', resume: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8m-8 4h8"/>', prefs: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m16 8 4-4"/>', jobs: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18m-11 0v2h4v-2"/>', applications: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6m-12 5 3 2 3-2"/>', notifications: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4"/>', settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.7Z"/>', interviews: '<rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M8 2v4m8-4v4M3 10h18"/><path d="m9 15 2 2 4-4"/>', companies: '<path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16"/><path d="M15 9h3a2 2 0 0 1 2 2v10M2 21h20M8 7h3M8 11h3M8 15h3"/>', readiness: '<circle cx="12" cy="12" r="9"/><path d="m12 12 4.5-4.5"/><circle cx="12" cy="12" r="1.2"/><path d="M12 3v2m9 7h-2M5 12H3"/>', stats: '<path d="M4 20V10m6 10V4m6 16v-8m6 8H2"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>', resources: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 0 2 2h12M9 8h5"/>', builder: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8m-8 4h5"/><path d="m17 15 1.2 1.2L21 13.4"/>', tests: '<path d="M9 11l2 2 4-4"/><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 17h8"/>', matches: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>', careers: '<path d="M12 21V11m0 0 5-5m-5 5L7 6"/><circle cx="12" cy="4" r="1.6"/><circle cx="17" cy="6" r="1.6"/><circle cx="7" cy="6" r="1.6"/><path d="M5 21h14"/>', resumeai: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><circle cx="11" cy="14" r="3"/><path d="m13.2 16.2 2.3 2.3"/>', offers: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>' };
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
  var db = { st: [], jobs: [], cos: [], apps: [], nt: [], na: [], iv: [], sv: [], pl: 0, pol: { one: 1, dream: 1.5 }, resources: [], dr: [], dg: [], dreg: [], admin: { n: "Admin" } };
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
      location.replace("/portal.html?role=student");
      throw { error: "Session expired" };
    }
    if (!r.ok) throw { ...j, error: j.error || "Something went wrong", status: r.status };
    return j;
  }
  async function boot() {
    const d = await api("GET", "/" + ROLE + "/bootstrap");
    db = ROLE == "admin" ? { ...d, nt: [], iv: d.iv || [], sv: [], pl: 0, dg: [] } : { st: [d.me], dr: d.dr || [], dg: d.dg || [], dreg: [], np: d.np, nch: d.nch, jobs: d.jobs, cos: d.cos, apps: d.apps, nt: d.nt, iv: d.iv || [], sv: d.sv || [], pl: d.pl || 0, pol: d.pol, resources: d.resources || [], na: [] };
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
  var ISO = (t) => new Date(t).toISOString().slice(0, 10);
  var co = (id) => db.cos.find((c) => c.id == id);
  var job = (id) => db.jobs.find((j) => j.id == id);
  var ini = (n) => String(n || "?").split(" ").map((x) => x[0]).join("").slice(0, 2).toUpperCase();
  var fd = (d) => new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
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
    const has2 = (k) => s.sk.some((x) => x.toLowerCase() == k.toLowerCase()), miss = j.sk.filter((k) => !has2(k)), sm = j.sk.length ? Math.round((j.sk.length - miss.length) / j.sk.length * 100) : 100, c = { cr: j.d.includes(s.d), pc: s.pct >= j.min, p10: (s.p10 || 0) >= (j.m10 || 0), p12: (s.p12 || 0) >= (j.m12 || 0), bk: (s.bk || 0) <= (j.mb || 0), sk: sm >= 60 }, why = [];
    !c.cr && why.push("Your department is not eligible");
    !c.pc && why.push(`Needs ${j.min}% (you have ${s.pct}%)`);
    !c.p10 && why.push(`Needs ${j.m10}% in 10th`);
    !c.p12 && why.push(`Needs ${j.m12}% in 12th / diploma`);
    !c.bk && why.push(`Max ${j.mb || 0} backlog(s) allowed`);
    !c.sk && why.push("Skills match is below 60%");
    return { ok: !why.length, c, m: sm, miss, why };
  }
  function canApply(s, j) {
    const o = offer(s.id);
    if (db.apps.some((a) => a.s == s.id && a.j == j.id)) return { ok: 0, m: "You have already applied." };
    if (left(j.dl) < 0) return { ok: 0, m: "The application deadline has passed." };
    if (!s.rs) return { ok: 0, m: "Upload your resume to apply." };
    if (db.pol.one && o && pkmax(j.pk) < o * db.pol.dream) return { ok: 0, m: `You are already placed (\u20B9${o} LPA). Only dream offers (${db.pol.dream}x or more) are open to you.` };
    return { ok: 1, m: "" };
  }
  var fld = (l, n, v = "", t = "text", x = "") => `<label>${l}<input name="${n}" type="${t}" value="${esc(v)}" ${x}></label>`;
  var head = (t, s, b = "") => `<div class="ph2"><div><h1 class="ttl">${t}</h1><p class="sub">${s}</p></div>${b}</div>`;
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
  function modal(title, body, on, okb = "Save", kind = "") {
    const w = document.createElement("div");
    w.className = `md ${kind}`.trim();
    w.innerHTML = `<form class="mc" novalidate role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="mt"><h3>${title}</h3><button type="button" class="ib x" aria-label="Close">\u2715</button></div>${body}<div class="mf"><button type="button" class="btn x">Cancel</button><button class="btn fill">${okb}</button></div></form>`;
    if (kind === "portfolio-modal") {
      const h = $(".portfolio-modal-head", w), x = document.createElement("button");
      x.type = "button";
      x.className = "ib x";
      x.setAttribute("aria-label", "Close dialog");
      x.textContent = "\xD7";
      h && h.append(x);
    }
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
      if (!f.reportValidity()) return;
      const r = await on(Object.fromEntries(new FormData(f)), f);
      if (r !== false) close();
    };
    document.body.append(w);
    const i = $("input:not([type=hidden]):not([type=file]),select,textarea", f);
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
  var closeAppDropdown = (dropdown, restoreFocus = false) => {
    const trigger = $("[data-app-filter-toggle]", dropdown), menu = $(".application-select-menu", dropdown);
    dropdown.classList.remove("open");
    trigger?.setAttribute("aria-expanded", "false");
    menu?.setAttribute("aria-hidden", "true");
    $$(".application-select-option", dropdown).forEach((option) => option.tabIndex = -1);
    if (restoreFocus) trigger?.focus();
  };
  var openAppDropdown = (dropdown, focusOption = false) => {
    $$(".app-filter-dropdown.open").forEach((other) => {
      if (other !== dropdown) closeAppDropdown(other);
    });
    const trigger = $("[data-app-filter-toggle]", dropdown), menu = $(".application-select-menu", dropdown);
    dropdown.classList.add("open");
    trigger?.setAttribute("aria-expanded", "true");
    menu?.setAttribute("aria-hidden", "false");
    const options = $$(".application-select-option", dropdown);
    options.forEach((option) => option.tabIndex = 0);
    if (focusOption) (options.find((option) => option.getAttribute("aria-selected") === "true") || options[0])?.focus();
  };
  var closeCustomSelect = (dropdown, restoreFocus = false) => {
    const trigger = $("[data-custom-select-toggle]", dropdown), menu = $("[data-custom-select-menu]", dropdown);
    dropdown.classList.remove("open");
    trigger?.setAttribute("aria-expanded", "false");
    menu?.setAttribute("aria-hidden", "true");
    $$("[data-custom-select-option]", dropdown).forEach((option) => option.tabIndex = -1);
    if (restoreFocus) trigger?.focus();
  };
  var openCustomSelect = (dropdown, focusOption = false) => {
    $$(".custom-select.open").forEach((other) => {
      if (other !== dropdown) closeCustomSelect(other);
    });
    $$(".app-filter-dropdown.open").forEach((other) => closeAppDropdown(other));
    const trigger = $("[data-custom-select-toggle]", dropdown), menu = $("[data-custom-select-menu]", dropdown);
    dropdown.classList.add("open");
    trigger?.setAttribute("aria-expanded", "true");
    menu?.setAttribute("aria-hidden", "false");
    const options = $$("[data-custom-select-option]", dropdown);
    options.forEach((option) => option.tabIndex = 0);
    if (focusOption) (options.find((option) => option.getAttribute("aria-selected") === "true") || options[0])?.focus();
  };
  document.addEventListener("click", (e) => {
    const target = e.target, customOption = target.closest("[data-custom-select-option]"), customToggle = target.closest("[data-custom-select-toggle]");
    if (customOption) {
      const dropdown = customOption.closest(".custom-select"), value = customOption.dataset.value || "", label = customOption.dataset.label || $(".application-select-option-label", customOption)?.textContent || customOption.textContent || "", trigger = $("[data-custom-select-toggle]", dropdown), input = $("[data-custom-select-value]", dropdown);
      $(".application-select-value", dropdown).textContent = label;
      dropdown.classList.remove("invalid");
      if (input) {
        input.value = value;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
      }
      trigger?.setAttribute("aria-label", `${dropdown.dataset.label || "Select"}: ${label}`);
      $$("[data-custom-select-option]", dropdown).forEach((item2) => {
        const selected = item2 === customOption;
        item2.setAttribute("aria-selected", String(selected));
        $("i", item2).textContent = selected ? "\u2713" : "";
      });
      closeCustomSelect(dropdown, true);
      const action2 = dropdown.dataset.customSelectAction;
      if (action2 && A[action2]) A[action2](value, dropdown);
      return;
    }
    if (customToggle) {
      const dropdown = customToggle.closest(".custom-select");
      if (dropdown.classList.contains("open")) closeCustomSelect(dropdown);
      else openCustomSelect(dropdown);
      return;
    }
    if (!target.closest(".custom-select")) $$(".custom-select.open").forEach((dropdown) => closeCustomSelect(dropdown));
    const option = target.closest("[data-app-filter-option]"), toggle2 = target.closest("[data-app-filter-toggle]");
    if (option) {
      const dropdown = option.closest(".app-filter-dropdown"), name = option.dataset.name || "";
      FV[name] = option.dataset.value || "";
      FV.p = 1;
      $$(".application-select-option", dropdown).forEach((item2) => {
        const selected = item2 === option;
        item2.setAttribute("aria-selected", String(selected));
        $("i", item2).textContent = selected ? "\u2713" : "";
      });
      const trigger = $("[data-app-filter-toggle]", dropdown);
      $(".application-select-value", trigger).textContent = option.dataset.label || "";
      trigger.setAttribute("aria-label", `${dropdown.id.endsWith("job") ? "Filter by job" : "Filter by date"}: ${option.dataset.label || ""}`);
      closeAppDropdown(dropdown, true);
      $("#lst").innerHTML = ui.LF();
      charts();
      return;
    }
    if (toggle2) {
      const dropdown = toggle2.closest(".app-filter-dropdown");
      if (dropdown.classList.contains("open")) closeAppDropdown(dropdown);
      else openAppDropdown(dropdown);
      return;
    }
    if (!target.closest(".app-filter-dropdown")) $$(".app-filter-dropdown.open").forEach((dropdown) => closeAppDropdown(dropdown));
    const a = target.closest("[data-a]");
    if (a && A[a.dataset.a || ""]) {
      e.preventDefault();
      A[a.dataset.a || ""](a.dataset, a);
    }
    const t = target.closest("button.fl");
    if (t) {
      const n = t.dataset.n || "", v = t.dataset.v || "";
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
  document.addEventListener("reset", (e) => {
    const form = e.target;
    setTimeout(() => {
      $$(".custom-select", form).forEach((dropdown) => {
        const input = $("[data-custom-select-value]", dropdown);
        if (!input) return;
        const initial = input.dataset.customSelectInitialValue;
        if (initial !== void 0) input.value = initial;
        const option = $$("[data-custom-select-option]", dropdown).find((item2) => item2.dataset.value === input.value);
        if (!option) return;
        const label = option.dataset.label || $(".application-select-option-label", option)?.textContent || "", trigger = $("[data-custom-select-toggle]", dropdown);
        $(".application-select-value", dropdown).textContent = label;
        trigger?.setAttribute("aria-label", `${dropdown.dataset.label || "Select"}: ${label}`);
        $$("[data-custom-select-option]", dropdown).forEach((item2) => {
          const selected = item2 === option;
          item2.setAttribute("aria-selected", String(selected));
          $("i", item2).textContent = selected ? "\u2713" : "";
        });
        closeCustomSelect(dropdown);
      });
    }, 0);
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
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.classList.contains("fl") && $("#lst") && FV[t.name] !== t.value) {
      FV[t.name] = t.value;
      FV.p = 1;
      $("#lst").innerHTML = ui.LF();
      charts();
    }
  });
  document.addEventListener("keydown", (e) => {
    const target = e.target, customTrigger = target.closest("[data-custom-select-toggle]"), customOption = target.closest("[data-custom-select-option]"), customDropdown = target.closest(".custom-select");
    if (customTrigger && customDropdown) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        openCustomSelect(customDropdown, true);
      } else if (e.key === "Escape" && customDropdown.classList.contains("open")) {
        e.preventDefault();
        closeCustomSelect(customDropdown);
      }
      return;
    }
    if (customOption && customDropdown) {
      const options = $$("[data-custom-select-option]", customDropdown), index = options.indexOf(customOption);
      if (e.key === "Escape") {
        e.preventDefault();
        closeCustomSelect(customDropdown, true);
      } else if (e.key === "Tab") {
        closeCustomSelect(customDropdown);
      } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        options[(index + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length]?.focus();
      } else if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        options[e.key === "Home" ? 0 : options.length - 1]?.focus();
      }
      return;
    }
    const trigger = target.closest("[data-app-filter-toggle]"), option = target.closest("[data-app-filter-option]");
    if (trigger && ["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      const dropdown = trigger.closest(".app-filter-dropdown");
      if (!dropdown.classList.contains("open")) openAppDropdown(dropdown, true);
      else {
        const options = $$(".application-select-option", dropdown), index = options.findIndex((item2) => item2 === document.activeElement), next = e.key === "ArrowUp" ? options[Math.max(0, index - 1)] : options[Math.min(options.length - 1, Math.max(0, index + 1))];
        next?.focus();
      }
      return;
    }
    if (option) {
      const dropdown = option.closest(".app-filter-dropdown"), options = $$(".application-select-option", dropdown), index = options.indexOf(option);
      if (e.key === "Escape") {
        e.preventDefault();
        closeAppDropdown(dropdown, true);
      } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        options[(index + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length]?.focus();
      } else if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        options[e.key === "Home" ? 0 : options.length - 1]?.focus();
      }
      return;
    }
    if (e.key == "Escape") {
      $$(".app-filter-dropdown.open").forEach((dropdown) => closeAppDropdown(dropdown));
      $$(".custom-select.open").forEach((dropdown) => closeCustomSelect(dropdown));
    }
  });
  function charts() {
    if (!window.Chart) return;
    $$("canvas[data-ch]").forEach((c) => {
      const o = JSON.parse(c.dataset.ch), dn = o.t == "doughnut";
      new Chart(c, { type: o.t, data: { labels: o.l, datasets: o.d.map((d, i) => ({ label: d.n, data: d.v, borderColor: o.t == "line" ? PAL[i] : void 0, backgroundColor: dn ? PAL : o.t == "line" ? PAL[i] + "22" : PAL[i], fill: o.t == "line", tension: 0.4, borderRadius: 8, borderWidth: dn ? 0 : 2 })) }, options: { responsive: true, maintainAspectRatio: false, cutout: dn ? "68%" : void 0, plugins: { legend: { display: dn || o.d.length > 1, position: "bottom" } }, scales: dn ? {} : { y: { beginAtZero: true, ticks: { precision: 0 } }, x: { grid: { display: false } } } } });
    });
  }
  var offline = (e) => $("#root").innerHTML = `<div class="ld err"><h2>Server not reachable</h2><p>${esc(e.error)}</p><button class="btn fill" onclick="location.reload()">Try again</button></div>`;
  async function start(c) {
    if (!S.get(ROLE + "tok")) {
      location.replace("/portal.html?role=student");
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
    $("#root").innerHTML = `<div class="app"><aside class="sb" id="sb"><a class="logo" href="#/${HOME}">${LOGO}<span>Career<b>Track</b></span></a><p class="role"><span></span>${c.role}</p><nav id="nv" aria-label="Main"><span class="ind" id="ind"></span>${m(c.nav, (n, i) => (n[3] && n[3] !== (c.nav[i - 1] || [])[3] ? `<span class="nv-grp">${n[3]}</span>` : "") + `<a href="#/${n[0]}" data-id="${n[0]}"><i aria-hidden="true">${navIcon(n[0])}</i><span>${n[2]}</span></a>`)}</nav><div class="sb-actions">${c.home ? `<a class="out website" href="${c.home}"><i aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg></i><span>Website</span><svg class="action-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg></a>` : ""}<a class="out logout" href="#" data-a="out" data-to="${c.to}"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></svg></i><span>Log out</span></a></div></aside><div class="mn"><header class="tb"><div class="tb-start"><button class="ib mb" id="mb" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="sb">\u2630</button><nav class="crumb" aria-label="Breadcrumb"><a href="#/${HOME}">Dashboard</a><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg><span id="crumb-current">Overview</span></nav></div><div class="tb-actions"><a class="ib bell" href="#/notifications" aria-label="Notifications"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4"/></svg><em id="bc"></em></a><a class="profile-chip" id="profile-chip" href="#/${c.pf}" aria-label="Open student profile"><span class="av" id="av" aria-hidden="true"></span><span class="profile-name" id="profile-name"></span><svg class="profile-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></a></div></header><main id="pg" class="pg"></main></div><button class="ov" id="ov" type="button" aria-label="Close navigation" tabindex="-1"></button></div>`;
    const sb = $("#sb"), ov = $("#ov"), mb = $("#mb"), tg2 = (o) => {
      sb.classList.toggle("open", o);
      ov.classList.toggle("on", o);
      document.body.classList.toggle("nav-open", o);
      mb.setAttribute("aria-expanded", String(o));
      mb.setAttribute("aria-label", o ? "Close navigation" : "Open navigation");
      mb.textContent = o ? "\xD7" : "\u2630";
    };
    mb.onclick = () => tg2(!sb.classList.contains("open"));
    ov.onclick = () => tg2(false);
    addEventListener("keydown", (e) => {
      if (e.key === "Escape" && sb.classList.contains("open")) {
        tg2(false);
        mb.focus();
      }
    });
    addEventListener("resize", () => {
      if (innerWidth > 900) tg2(false);
    });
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
      $("#crumb-current").textContent = id === "dashboard" ? "Overview" : (c.nav.find((n2) => n2[0] === id) || c.nav.find((n2) => n2[0] === (c.al || {})[id]) || ["", "", id])[2];
      $$("#nv a").forEach((a) => a.classList.toggle("on", a.dataset.id == id || (c.al || {})[id] == a.dataset.id));
      const on = $("#nv a.on"), ind = $("#ind");
      if (on && ind) {
        const side2 = $("#sb"), sideRect = side2.getBoundingClientRect(), linkRect = on.getBoundingClientRect();
        if (linkRect.top < sideRect.top || linkRect.bottom > sideRect.bottom) on.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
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
      $("#profile-name").textContent = u.n.split(" ").slice(0, 2).map((part, i) => i === 1 ? part[0] + "." : part).join(" ");
      const n = c.unread();
      $("#bc").textContent = n;
      $("#bc").hidden = !n;
      tg2(false);
      scrollTo(0, 0);
      charts();
    };
    addEventListener("hashchange", go);
    go();
  }

  // src/profile.ts
  var ME = () => db.st[0];
  var YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Passed out"];
  var DEGREES = ["B.E.", "B.Tech", "B.Sc", "BCA", "M.Tech", "MCA", "Diploma"];
  var GENDERS = ["Male", "Female", "Other", "Prefer not to say"];
  var ROLES = ["Software Developer", "Frontend Developer", "Backend Developer", "Data Analyst", "DevOps Engineer", "Embedded Engineer", "Design Engineer", "System Engineer"];
  var CITIES = ["Pune", "Mumbai", "Bangalore", "Hyderabad", "Chennai", "Kolhapur", "Nashik"];
  var SKC = [["tech", "Technical Skills", ["Git", "SQL", "Linux", "Docker", "Excel", "AutoCAD", "DSA"]], ["lang", "Programming Languages", ["Python", "Java", "JavaScript", "C++", "C"]], ["fw", "Frameworks & Libraries", ["React", "Django", "Node.js", "Spring", "Express"]], ["soft", "Soft Skills", ["Communication", "Teamwork", "Problem Solving", "Leadership"]]];
  var pfSelect = (label, name, options, value, placeholder = "", required = false) => {
    const values = options.map(String), current = value === void 0 ? "" : String(value), selected = values.includes(current) ? current : placeholder ? "" : values[0] || "", display = selected || placeholder || values[0] || "";
    return `<div class="pf-select-field"><span class="pf-select-label" id="pf-${name}-label">${esc(label)}</span><div class="application-select custom-select pf-select" data-label="${esc(label)}"><button type="button" class="application-select-trigger" data-custom-select-toggle aria-label="${esc(label)}: ${esc(display)}" aria-haspopup="listbox" aria-controls="pf-${name}-options" aria-expanded="false"><span class="application-select-value">${esc(display)}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><div class="application-select-menu" id="pf-${name}-options" data-custom-select-menu role="listbox" aria-labelledby="pf-${name}-label" aria-hidden="true">${placeholder ? `<button type="button" class="application-select-option" role="option" aria-selected="${!selected}" tabindex="-1" data-custom-select-option data-value="" data-label="${esc(placeholder)}"><span class="application-select-option-label">${esc(placeholder)}</span><i aria-hidden="true">${selected ? "" : "\u2713"}</i></button>` : ""}${m(values, (x) => `<button type="button" class="application-select-option" role="option" aria-selected="${x === selected}" tabindex="-1" data-custom-select-option data-value="${esc(x)}" data-label="${esc(x)}"><span class="application-select-option-label">${esc(x)}</span><i aria-hidden="true">${x === selected ? "\u2713" : ""}</i></button>`)}</div><input type="hidden" name="${esc(name)}" value="${esc(selected)}" data-custom-select-value data-custom-select-initial-value="${esc(selected)}" ${required ? "data-custom-select-required" : ""}></div></div>`;
  };
  var W = {};
  var initW = (s) => {
    SKC.forEach((c) => W[c[0]] = s.skills.filter((x) => x.c == c[0]).map((x) => x.n));
    W.roles = [...s.pref.roles];
    W.locs = [...s.pref.locs];
    W.types = [...s.pref.types];
    W.cats = [...s.pref.cats];
  };
  var chips = (k) => m(W[k], (x, i) => `<span>${esc(x)}<button type="button" data-a="ciDel" data-k="${k}" data-i="${i}" aria-label="Remove ${esc(x)}">\u2715</button></span>`) || '<small class="mu">Nothing added yet</small>';
  var ci = (k, ph, sug) => `<div class="ci" data-k="${k}"><div class="sk">${chips(k)}</div><div class="inl"><input class="sk-in" data-k="${k}" list="dl-${k}" placeholder="${ph}" maxlength="40"><datalist id="dl-${k}">${m(sug, (x) => `<option value="${esc(x)}">`)}</datalist><button type="button" class="btn sm" data-a="ciAdd" data-k="${k}">+ Add</button></div></div>`;
  var tg = (k, opts) => `<div class="chips">${m(opts, (o) => `<button type="button" class="chip ${W[k].includes(o) ? "on" : ""}" data-a="tg" data-k="${k}" data-v="${esc(o)}">${esc(o)}</button>`)}</div>`;
  A.ciAdd = (d) => {
    const i = $(`.sk-in[data-k="${d.k}"]`), v = i.value.trim();
    if (v && !W[d.k].some((x) => x.toLowerCase() == v.toLowerCase()) && W[d.k].length < 30) W[d.k].push(v);
    i.value = "";
    $(`.ci[data-k="${d.k}"] .sk`).innerHTML = chips(d.k);
    i.focus();
  };
  A.ciDel = (d) => {
    W[d.k].splice(+d.i, 1);
    $(`.ci[data-k="${d.k}"] .sk`).innerHTML = chips(d.k);
  };
  A.tg = (d, b) => {
    const a = W[d.k], i = a.indexOf(d.v);
    i < 0 ? a.push(d.v) : a.splice(i, 1);
    b.classList.toggle("on", i < 0);
  };
  document.addEventListener("keydown", (e) => {
    if (e.key == "Enter" && e.target.classList.contains("sk-in")) {
      e.preventDefault();
      A.ciAdd(e.target.dataset);
    }
  });
  var phw = (s) => `<div class="phw">${s.photo ? `<img class="bigav" src="${esc(media(s.photo))}" alt="Profile photo">` : `<div class="bigav">${ini(s.n)}</div>`}<div><button type="button" class="btn sm" data-a="photo">${s.photo ? "Change photo" : "Upload photo"}</button>${s.photo ? '<button type="button" class="btn sm dn" data-a="photoD">Remove</button>' : ""}<p class="mu" style="font-size:13px;margin-top:6px">JPG, PNG or WEBP \xB7 max 2 MB</p><input id="pf" type="file" accept="image/jpeg,image/png,image/webp" hidden></div></div>`;
  var full = (m2) => m2 == "full" || m2 == "card";
  var save = (m2) => full(m2) ? '<div class="full"><button class="btn fill">Save changes</button></div>' : "";
  var plist = () => ME().pr.map((x) => ({ ...x }));
  var clist = () => ME().ce.map((x) => ({ ...x }));
  var SEC = {
    personal: {
      t: "Personal Information",
      s: "Tell us about yourself",
      ic: "\u{1F464}",
      render(s, md2) {
        return (md2 == "card" ? "" : phw(s)) + `<form id="secf" data-f="sec" data-k="personal" class="fg2">${full(md2) ? fld("Full name", "name", s.n, "text", "required") + fld("Mobile number", "phone", s.ph, "tel", "required") : ""}${fld("Date of birth", "dob", s.dob, "date", `required max="${ISO(Date.now())}"`)}${pfSelect("Gender", "gender", GENDERS, s.gn, "Select gender", true)}<div class="full">${fld("Current location", "loc", s.loc, "text", 'required placeholder="Pune, Maharashtra"')}</div><div class="full"><label>Address<textarea name="ad" rows="2" required>${esc(s.ad)}</textarea></label></div>${save(md2)}</form>`;
      },
      get: (d) => ({ ...d.name !== void 0 ? { name: d.name.trim(), phone: d.phone } : {}, dob: d.dob, gender: d.gender, loc: d.loc.trim(), ad: d.ad.trim() }),
      chk: (p) => p.dob && p.gender && p.loc && p.ad ? "" : "Fill in all the fields."
    },
    education: {
      t: "Education Details",
      s: "Add your academic information",
      ic: "\u{1F393}",
      render(s, md2) {
        const y = (/* @__PURE__ */ new Date()).getFullYear(), py = [...Array(8).keys()].map((i) => y - 1 + i);
        return `<form id="secf" data-f="sec" data-k="education" class="fg2"><div class="full">${fld("College name", "col", s.col, "text", "required")}</div>${pfSelect("Degree / Course", "deg", DEGREES, s.deg, "Select degree", true)}${pfSelect("Department", "d", DEPTS, s.col ? s.d : "", "Select department", true)}${pfSelect("Current year", "yr", YEARS, s.yr, "Select year", true)}${pfSelect("Passing year", "py", py, s.py, "Select year", true)}${fld("10th percentage", "p10", s.p10 || "", "number", "required min=0 max=100 step=0.01")}${fld("12th / Diploma percentage", "p12", s.p12 || "", "number", "required min=0 max=100 step=0.01")}${pfSelect("Graduation score type", "sty", ["CGPA", "Percentage"], s.sty || "CGPA")}<label>Graduation score<input name="sc" type="number" min="0" max="100" step="0.01" value="${s.sc || ""}" required><small class="mu" id="cv">${s.sty == "CGPA" && s.sc ? `\u2248 ${(s.sc * 9.5).toFixed(1)}% (CGPA \xD7 9.5)` : ""}</small></label>${fld("Active backlogs", "bk", s.bk || 0, "number", "required min=0 max=30")}${save(md2)}</form>`;
      },
      get: (d) => ({ col: d.col.trim(), deg: d.deg, d: d.d, yr: d.yr, py: +d.py, p10: +d.p10, p12: +d.p12, sty: d.sty, sc: +d.sc, bk: +d.bk || 0 }),
      chk: (p) => p.sty == "CGPA" && p.sc > 10 ? "CGPA cannot be more than 10." : ""
    },
    skills: {
      t: "Skills & Technologies",
      s: "Add your skills and expertise",
      ic: "\u{1F4A1}",
      render(s, md2) {
        initW(s);
        return `<form id="secf" data-f="sec" data-k="skills">${m(SKC, (c) => `<h4 class="skh">${c[1]}</h4>${ci(c[0], "Add a skill", c[2])}`)}<p class="mu" style="margin-top:16px">Add at least 3 technical skills. They are matched with each job's required skills.</p>${full(md2) ? '<button class="btn fill" style="margin-top:12px">Save changes</button>' : ""}</form>`;
      },
      get: () => ({ skills: SKC.flatMap((c) => W[c[0]].map((n) => ({ n, c: c[0] }))) }),
      chk: (p) => p.skills.filter((x) => x.c != "soft").length < 3 ? "Add at least 3 technical skills (soft skills do not count)." : ""
    },
    projects: {
      t: "Projects & Certifications",
      s: "Showcase your work, skills, and achievements",
      ic: "\u{1F3C6}",
      opt: 1,
      render(s) {
        const projects = s.pr || [], certs = s.ce || [], icon = (kind) => kind == "project" ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="m8 10-2 2 2 2m8-4 2 2-2 2m-4-5-2 6"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8L12 3Z"/><path d="m8 17-1 4 5-2 5 2-1-4"/></svg>';
        return `<div class="portfolio">
<div class="portfolio-summary"><span class="portfolio-summary-mark" aria-hidden="true">\u2726</span><p><b>Your career story, at a glance.</b><small>Show recruiters what you\u2019ve built and what you\u2019ve learned.</small></p><div class="portfolio-totals"><span><b>${projects.length}</b> ${projects.length == 1 ? "project" : "projects"}</span><i></i><span><b>${certs.length}</b> ${certs.length == 1 ? "certificate" : "certificates"}</span></div></div>
<section class="portfolio-section" aria-labelledby="portfolio-projects"><div class="portfolio-heading"><div><span class="portfolio-eyebrow">BUILT BY YOU</span><h2 id="portfolio-projects">Projects</h2><p>Ideas and work you\u2019re proud to share.</p></div><button class="btn fill portfolio-add" data-a="pr"><span aria-hidden="true">\uFF0B</span> Add project</button></div>
${projects.length ? `<div class="portfolio-project-grid">${m(projects, (p, i) => `<article class="portfolio-project"><div class="portfolio-card-top"><span class="portfolio-icon project-icon">${icon("project")}</span><div class="portfolio-actions"><button class="portfolio-action" data-a="pr" data-i="${i}" aria-label="Edit ${esc(p.n)}">Edit</button><button class="portfolio-action remove" data-a="prD" data-i="${i}" aria-label="Remove ${esc(p.n)}">Remove</button></div></div><h3>${esc(p.n)}</h3><p class="portfolio-description">${esc(p.ds) || "Add a short description to tell recruiters about this project."}</p>${p.tk ? `<div class="portfolio-tags" aria-label="Technologies used">${m(String(p.tk).split(",").map((x) => x.trim()).filter(Boolean), (x) => `<span>${esc(x)}</span>`)}</div>` : ""}<div class="portfolio-card-footer">${p.lk ? `<a class="portfolio-link" href="${esc(p.lk)}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6m-11 5L20 4"/><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/></svg>View project</a>` : '<span class="portfolio-link muted">Project showcase</span>'}<span class="portfolio-card-index">${String(i + 1).padStart(2, "0")}</span></div></article>`)}</div>` : `<div class="portfolio-empty"><span class="portfolio-empty-icon">${icon("project")}</span><b>Your projects will shine here</b><p>Add a project to showcase your skills and hands-on experience.</p><button class="btn sm" data-a="pr">Add your first project</button></div>`}</section>
<section class="portfolio-section certification-section" aria-labelledby="portfolio-certifications"><div class="portfolio-heading"><div><span class="portfolio-eyebrow">RECOGNITION & LEARNING</span><h2 id="portfolio-certifications">Certifications</h2><p>Courses and credentials that move you forward.</p></div><button class="btn portfolio-add" data-a="ce"><span aria-hidden="true">\uFF0B</span> Add certification</button></div>
${certs.length ? `<div class="portfolio-cert-list">${m(certs, (c, i) => `<article class="portfolio-cert">${c.img ? `<a class="portfolio-cert-image" href="${esc(media(c.img))}" target="_blank" rel="noopener noreferrer" aria-label="View certificate image for ${esc(c.n)}"><img src="${esc(media(c.img))}" alt="Certificate: ${esc(c.n)}"></a>` : `<span class="portfolio-icon cert-icon">${icon("cert")}</span>`}<div class="portfolio-cert-copy"><h3>${esc(c.n)}</h3><p>${esc(c.o) || "Issuing organization"}${c.y ? `<span aria-hidden="true"> \xB7 </span>${esc(c.y)}` : ""}</p></div><span class="portfolio-verified"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg> Credential</span><div class="portfolio-actions"><button class="portfolio-action" data-a="ce" data-i="${i}" aria-label="Edit ${esc(c.n)}">Edit</button><button class="portfolio-action remove" data-a="ceD" data-i="${i}" aria-label="Remove ${esc(c.n)}">Remove</button></div></article>`)}</div>` : `<div class="portfolio-empty cert-empty"><span class="portfolio-empty-icon">${icon("cert")}</span><b>No certifications added yet</b><p>Share completed courses and credentials with recruiters.</p><button class="btn sm" data-a="ce">Add a certification</button></div>`}</section>
</div>`;
      }
    },
    resume: {
      t: "Resume Upload",
      s: "Upload your latest resume",
      ic: "\u{1F4C4}",
      opt: 1,
      render(s) {
        return `<label class="dz" for="rf"><span>\u2601\uFE0F</span><b>Drag &amp; drop your resume here</b><small class="mu">or click to browse \xB7 PDF, DOC, DOCX \xB7 max 5 MB</small><input id="rf" type="file" accept=".pdf,.doc,.docx" hidden></label>${s.rs ? `<div class="row"><div class="ic">\u{1F4C4}</div><div class="grow"><b>${esc(s.rs)}</b><br><small class="mu">Uploaded ${s.rsd ? fd(s.rsd) : ""}</small></div><a class="btn sm" href="${esc(media(s.rsu))}" target="_blank" rel="noopener">View</a><button class="btn sm dn" data-a="rsD">Remove</button></div>` : '<p class="mu">A resume is required before you can apply for jobs.</p>'}`;
      }
    },
    prefs: {
      t: "Career Preferences",
      s: "Help us find the best opportunities for you",
      ic: "\u{1F3AF}",
      opt: 1,
      render(s, md2) {
        initW(s);
        return `<form id="secf" data-f="sec" data-k="prefs"><h4 class="skh">Preferred job roles</h4>${ci("roles", "e.g. Software Developer", ROLES)}<h4 class="skh">Preferred locations</h4>${ci("locs", "e.g. Pune", CITIES)}<h4 class="skh">Employment type</h4>${tg("types", ["Full-Time", "Internship"])}<div style="margin-top:16px">${fld("Expected salary (LPA)", "sal", s.pref.sal || "", "number", "min=0 max=200 step=0.5")}</div><h4 class="skh">Interested categories</h4>${tg("cats", CATS)}${full(md2) ? '<button class="btn fill" style="margin-top:18px">Save changes</button>' : ""}</form>`;
      },
      get: (d) => ({ pref: { roles: W.roles, locs: W.locs, types: W.types, sal: +d.sal || 0, cats: W.cats } }),
      chk: (p) => (p.pref.roles.length || p.pref.cats.length) && p.pref.locs.length ? "" : "Add at least one role or category, and one location."
    }
  };
  function renderPortfolio(s, kind) {
    const projects = s.pr || [], certs = s.ce || [], projectView = kind == "projects", published = projects.filter((p) => p.st != "Draft").length, drafts = projects.length - published, linked = certs.filter((c) => c.vl).length, latest = certs.map((c) => c.idat).filter(Boolean).sort().pop();
    const projectCards = projects.length ? `<div class="portfolio-project-grid ${projects.length === 1 ? "single-project" : ""}">${m(projects, (p, i) => `<article class="portfolio-project"><div class="portfolio-project-image">${p.thumb ? `<img src="${esc(media(p.thumb))}" alt="${esc(p.n)} thumbnail">` : '<div class="portfolio-project-art" aria-hidden="true"><div class="project-art-window"><span></span><span></span><span></span><b>&lt;/&gt;</b><small>design \xB7 code \xB7 create</small></div><i></i></div>'}<span class="portfolio-status ${p.st == "Draft" ? "draft" : "published"}">${esc(p.st || "Published")}</span><div class="portfolio-actions"><button class="portfolio-action" data-a="pr" data-i="${i}">Edit</button><button class="portfolio-action remove" data-a="prD" data-i="${i}">Remove</button></div></div><div class="portfolio-project-copy"><h3>${esc(p.n)}</h3><p class="portfolio-description">${esc(p.ds) || "Add a short description to tell recruiters about this project."}</p>${p.tk ? `<div class="portfolio-tags">${m(String(p.tk).split(",").map((x) => x.trim()).filter(Boolean), (x) => `<span>${esc(x)}</span>`)}</div>` : ""}<div class="portfolio-card-footer">${p.lk ? `<a class="portfolio-link" href="${esc(p.lk)}" target="_blank" rel="noopener noreferrer">\u25C9 GitHub</a>` : ""}${p.demo ? `<a class="portfolio-link" href="${esc(p.demo)}" target="_blank" rel="noopener noreferrer">\u2197 Live demo</a>` : ""}</div></div></article>`)}</div>` : `<div class="portfolio-empty"><span class="portfolio-empty-icon">\u2318</span><b>Your projects will shine here</b><p>Add a project to showcase your skills and hands-on experience.</p><button class="btn sm" data-a="pr">Add your first project</button></div>`;
    const isPdf = (name) => String(name || "").toLowerCase().endsWith(".pdf");
    const certCards = certs.length ? `<div class="portfolio-cert-list">${m(certs, (c, i) => `<article class="portfolio-cert">${c.file ? `<a class="portfolio-cert-image ${isPdf(c.fn) ? "pdf" : ""}" href="${esc(media(c.file))}" target="_blank" rel="noopener noreferrer" aria-label="View ${esc(c.n)} certificate">${isPdf(c.fn) ? "<span>PDF</span>" : `<img src="${esc(media(c.file))}" alt="Certificate: ${esc(c.n)}">`}</a>` : c.img ? `<a class="portfolio-cert-image" href="${esc(media(c.img))}" target="_blank" rel="noopener noreferrer"><img src="${esc(media(c.img))}" alt="Certificate: ${esc(c.n)}"></a>` : '<div class="portfolio-cert-image portfolio-certificate-art" aria-hidden="true"><small>CAREERTRACK \xB7 CREDENTIAL</small><b>CERTIFICATE</b><span>OF COMPLETION</span><i>\u2605</i></div>'}<div class="portfolio-cert-copy"><div class="portfolio-cert-title"><h3>${esc(c.n)}</h3><span class="portfolio-status ${c.vl ? "published" : "draft"}">${c.vl ? "Linked" : "No link"}</span></div><p>${esc(c.o) || "Issuing organization"}${c.idat ? ` \xB7 Issued ${esc(fd(c.idat))}` : c.y ? ` \xB7 ${esc(c.y)}` : ""}</p>${c.cid ? `<small>Credential ID: ${esc(c.cid)}</small>` : ""}</div><div class="portfolio-cert-actions">${c.vl ? `<a class="btn sm" href="${esc(c.vl)}" target="_blank" rel="noopener noreferrer">Verify</a>` : ""}${c.file ? `<a class="btn sm" href="${esc(media(c.file))}" target="_blank" rel="noopener">View</a><a class="btn sm" href="${esc(media(c.file))}" download="${esc(c.fn)}">Download</a>` : c.img ? `<a class="btn sm" href="${esc(media(c.img))}" target="_blank" rel="noopener">View</a>` : ""}<button class="portfolio-action" data-a="ce" data-i="${i}">Edit</button><button class="portfolio-action remove" data-a="ceD" data-i="${i}">Delete</button></div></article>`)}</div>` : `<div class="portfolio-empty cert-empty"><span class="portfolio-empty-icon">\u2605</span><b>No certificates added yet</b><p>Share completed courses and credentials with recruiters.</p><button class="btn sm" data-a="ce">Upload your first certificate</button></div>`;
    const title = projectView ? "My Projects" : "My Certificates", subtitle = projectView ? "Showcase your amazing projects and skills." : "Manage and showcase your certifications.", add = projectView ? "Add New Project" : "Upload Certificate";
    return `<div class="portfolio-page ${projectView ? "projects-only" : "certificates-only"}"><header class="portfolio-page-heading"><span class="portfolio-page-icon">${projectView ? "\u2318" : "\u2605"}</span><div><h1>${title}</h1><p>${subtitle}</p></div><button class="btn fill portfolio-add" data-a="${projectView ? "pr" : "ce"}">${projectView ? "\uFF0B" : "\u21E7"} ${add}</button></header>${projectView ? `<div class="portfolio-stats"><div><span class="portfolio-stat-icon blue">\u2318</span><small>Total Projects</small><b>${projects.length}</b></div><div><span class="portfolio-stat-icon green">\u2713</span><small>Published</small><b>${published}</b></div><div><span class="portfolio-stat-icon orange">\u25A3</span><small>Draft</small><b>${drafts}</b></div></div><section class="portfolio-section">${projectCards}</section><div class="portfolio-banner"><span>\u{1F3C6}</span><div><b>Keep building amazing projects!</b><small>Your projects help showcase your skills to recruiters.</small></div></div>` : `<div class="portfolio-stats"><div><span class="portfolio-stat-icon purple">\u2605</span><small>Total Certificates</small><b>${certs.length}</b></div><div><span class="portfolio-stat-icon green">\u2713</span><small>With verification link</small><b>${linked}</b></div><div><span class="portfolio-stat-icon orange">\u25A6</span><small>Latest issue</small><b>${latest ? esc((/* @__PURE__ */ new Date(latest + "T00:00:00")).getFullYear()) : "\u2014"}</b></div></div><section class="portfolio-section certification-section">${certCards}</section><div class="portfolio-banner cert-banner"><span>\u{1F3C5}</span><div><b>Keep adding your certificates!</b><small>Certifications boost your profile and increase your chances of getting hired.</small></div></div>`}</div>`;
  }
  F.sec = async (d, f) => {
    const missing = f.querySelector("[data-custom-select-required]");
    if (missing && !missing.value) {
      const dropdown = missing.closest(".custom-select");
      dropdown?.classList.add("invalid");
      const trigger = dropdown?.querySelector("[data-custom-select-toggle]");
      trigger?.focus();
      return toast(`Select ${dropdown?.dataset.label?.toLowerCase() || "an option"}.`);
    }
    const k = f.dataset.k, x = SEC[k], p = x.get(d, f), e = x.chk && x.chk(p);
    if (e) return toast(e);
    if (window.WZ) p.step = window.WZ.n(k);
    const y = scrollY, r = await call("PUT", "/student/profile", p, window.WZ ? "" : "Saved changes", !window.WZ);
    if (!window.WZ) scrollTo(0, y);
    if (r && window.WZ) window.WZ.after(k);
  };
  document.addEventListener("input", (e) => {
    const f = e.target.closest("form[data-k=education]");
    if (f) {
      const v = +f.elements.sc.value, h = $("#cv");
      if (h) h.textContent = f.elements.sty.value == "CGPA" && v ? `\u2248 ${(v * 9.5).toFixed(1)}% (CGPA \xD7 9.5)` : "";
    }
  });
  A.pr = (d) => {
    const s = ME(), p = s.pr[d.i] || {}, thumbnail = `<div class="portfolio-upload-box"><div class="portfolio-upload-preview" id="project-thumb-preview">${p.thumb ? `<img src="${esc(media(p.thumb))}" alt="Current project thumbnail">` : "<span>\u21E7</span>"}</div><b>Upload project thumbnail</b><small>PNG, JPG \xB7 Max 5 MB</small><label class="btn sm" for="project-thumb">Choose image</label><input id="project-thumb" name="thumbnail" type="file" accept=".png,.jpg,.jpeg" hidden>${p.thumb ? '<label class="portfolio-remove-file"><input type="checkbox" name="removeThumbnail" value="1"> Remove current thumbnail</label>' : ""}</div>`;
    const body = `<div class="portfolio-modal-head"><span class="portfolio-modal-mark">\u2318</span><div><h2>${d.i === void 0 ? "Add New Project" : "Edit Project"}</h2><p>Showcase your amazing projects and skills.</p></div></div><div class="portfolio-project-form"><div>${thumbnail}</div><div class="portfolio-modal-fields">${fld("Project Title *", "n", p.n, "text", 'required maxlength=120 placeholder="Enter project title..."')}<label>Project Description *<textarea name="ds" rows="3" maxlength="600" required placeholder="Describe your project in detail...">${esc(p.ds)}</textarea></label></div></div><div class="portfolio-modal-fields portfolio-project-links">${fld("Technologies Used", "tk", p.tk, "text", 'maxlength=200 placeholder="e.g. React, Node.js, MongoDB..."')}${fld("GitHub Link", "lk", p.lk, "url", 'placeholder="https://github.com/..."')}${fld("Live Demo Link", "demo", p.demo, "url", 'placeholder="https://..."')}</div><fieldset class="portfolio-status-field"><legend>Project Status</legend><label><input type="radio" name="st" value="Published" ${p.st != "Draft" ? "checked" : ""}> <span>\u2713 Published</span></label><label><input type="radio" name="st" value="Draft" ${p.st == "Draft" ? "checked" : ""}> <span>\u25F7 Draft</span></label></fieldset>`;
    modal(d.i === void 0 ? "Add New Project" : "Edit Project", body, async (v) => {
      const image = v.thumbnail instanceof File && v.thumbnail.size ? v.thumbnail : void 0, remove = v.removeThumbnail === "1";
      if (image && !/\.(png|jpe?g)$/i.test(image.name)) {
        toast("Project thumbnail must be PNG or JPG");
        return false;
      }
      if (image && image.size > 5 * 1048576) {
        toast("Project thumbnail must be under 5 MB");
        return false;
      }
      const record = { ...p, id: p.id, n: v.n.trim(), ds: v.ds.trim(), tk: v.tk.trim(), lk: v.lk.trim(), demo: v.demo.trim(), st: v.st || "Published", thumb: p.thumb || "" }, L = plist(), index = d.i === void 0 ? L.length : +d.i;
      d.i === void 0 ? L.push(record) : L[index] = record;
      const saved = await call("PUT", "/student/profile", { pr: L }, image || remove ? "" : "Project saved");
      if (!saved) return false;
      const project = saved.me.pr[index];
      if (image) {
        const fd2 = new FormData();
        fd2.append("file", image);
        return ok(await call("POST", `/student/projects/${project.id}/thumbnail`, fd2, "Project saved"));
      }
      if (remove && project?.id) return ok(await call("DELETE", `/student/projects/${project.id}/thumbnail`, void 0, "Project saved"));
    }, d.i === void 0 ? "Add Project \u2192" : "Save Changes", "portfolio-modal");
  };
  A.prD = (d) => ask("Remove this project?", () => call("PUT", "/student/profile", { pr: plist().filter((_, i) => i != d.i) }, "Project removed"));
  A.ce = (d) => {
    const s = ME(), c = s.ce[d.i] || {}, fileBody = `<div class="portfolio-cert-upload"><div class="portfolio-cert-file-preview" id="cert-file-preview">${c.file ? `<span>${String(c.fn || "").toLowerCase().endsWith(".pdf") ? "PDF" : "IMG"}</span><b>${esc(c.fn)}</b>` : c.img ? `<img src="${esc(media(c.img))}" alt="Current certificate">` : '<span class="portfolio-file-symbol">PDF</span><b>Upload Certificate File</b>'}</div><small>PDF, JPG, PNG \xB7 Max 5 MB</small><label class="btn sm" for="cert-file">\u21E7 Choose File</label><input id="cert-file" name="file" type="file" accept=".pdf,.jpg,.jpeg,.png" hidden>${c.file ? '<label class="portfolio-remove-file"><input type="checkbox" name="removeFile" value="1"> Remove current file</label>' : ""}</div>`;
    const body = `<div class="portfolio-modal-head cert-modal-head"><span class="portfolio-modal-mark">\u2605</span><div><h2>${d.i === void 0 ? "Upload Certificate" : "Edit Certificate"}</h2><p>Add your certifications to build credibility.</p></div></div>${fileBody}<div class="portfolio-modal-fields cert-form-grid">${fld("Certificate Name *", "n", c.n, "text", 'required maxlength=160 placeholder="e.g. Google Data Analytics"')}${fld("Issuing Organization *", "o", c.o, "text", 'required maxlength=120 placeholder="e.g. Google"')}${fld("Issue Date *", "idat", c.idat || (c.y ? `${c.y}-01-01` : ""), "date", "required")}${fld("Credential ID", "cid", c.cid, "text", 'maxlength=120 placeholder="e.g. GDA-2024-12345"')}<div class="full">${fld("Verification Link (Optional)", "vl", c.vl, "url", 'maxlength=500 placeholder="https://verify.example.com"')}</div></div>`;
    modal(d.i === void 0 ? "Upload Certificate" : "Edit Certificate", body, async (v) => {
      const file = v.file instanceof File && v.file.size ? v.file : void 0, remove = v.removeFile === "1", ext = file?.name.toLowerCase().split(".").pop();
      if (file && !["pdf", "jpg", "jpeg", "png"].includes(ext || "")) {
        toast("Certificate must be PDF, JPG or PNG");
        return false;
      }
      if (file && file.size > 5 * 1048576) {
        toast("Certificate file must be under 5 MB");
        return false;
      }
      const record = { ...c, id: c.id, n: v.n.trim(), o: v.o.trim(), y: v.idat.slice(0, 4), idat: v.idat, cid: v.cid.trim(), vl: v.vl.trim() }, L = clist(), index = d.i === void 0 ? L.length : +d.i;
      d.i === void 0 ? L.push(record) : L[index] = { ...L[index], ...record };
      const saved = await call("PUT", "/student/profile", { ce: L }, file || remove ? "" : "Certificate saved");
      if (!saved) return false;
      const cert = saved.me.ce[index];
      if (file) {
        const fd2 = new FormData();
        fd2.append("file", file);
        return ok(await call("POST", `/student/certifications/${cert.id}/file`, fd2, "Certificate saved"));
      }
      if (remove && cert?.id) return ok(await call("DELETE", `/student/certifications/${cert.id}/file`, void 0, "Certificate saved"));
    }, d.i === void 0 ? "Upload Certificate" : "Save Changes", "portfolio-modal");
  };
  A.ceD = (d) => ask("Remove this certification?", () => call("PUT", "/student/profile", { ce: clist().filter((_, i) => i != d.i) }, "Certification removed"));
  A.photo = () => $("#pf").click();
  A.photoD = () => call("DELETE", "/student/photo", void 0, "Photo removed");
  A.rsD = () => call("DELETE", "/student/resume", void 0, "Resume removed");
  var pick = async (f, re, max, label, path, msg, after) => {
    if (!f) return;
    if (!re.test(f.name)) return toast(label + " must be " + (label == "Photo" ? "JPG, PNG or WEBP" : "PDF, DOC or DOCX"));
    if (f.size > max * 1048576) return toast(label + " must be under " + max + " MB");
    const fd2 = new FormData();
    fd2.append("file", f);
    const r = await call("POST", path, fd2, msg, !after);
    if (r && after) after();
  };
  var upPhoto = (f) => pick(f, /\.(jpe?g|png|webp)$/i, 2, "Photo", "/student/photo", "Photo updated", () => {
    const w = $(".phw");
    w && (w.outerHTML = phw(ME()));
    if (!window.WZ) rr();
  });
  var upResume = (f) => pick(f, /\.(pdf|docx?)$/i, 5, "Resume", "/student/resume", "Resume uploaded");
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.id == "pf") upPhoto(t.files[0]);
    if (t.id == "rf") upResume(t.files[0]);
  });
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.id === "ce-image" && t.files?.[0]) {
      const f = t.files[0], preview = $("#ce-preview"), placeholder = $("#ce-image-placeholder");
      if (!/\.(jpe?g|png|webp)$/i.test(f.name)) {
        toast("Certificate image must be JPG, PNG or WEBP");
        t.value = "";
        return;
      }
      if (f.size > 3 * 1048576) {
        toast("Certificate image must be under 3 MB");
        t.value = "";
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        preview.src = String(reader.result);
        preview.hidden = false;
        if (placeholder) placeholder.hidden = true;
      };
      reader.readAsDataURL(f);
      const remove = $("input[name=removeImage]");
      if (remove) remove.checked = false;
    }
  });
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (!t.files?.[0] || !["project-thumb", "cert-file"].includes(t.id)) return;
    const f = t.files[0], project = t.id === "project-thumb", preview = $(project ? "#project-thumb-preview" : "#cert-file-preview"), ext = f.name.toLowerCase().split(".").pop(), allowed = project ? ["png", "jpg", "jpeg"].includes(ext || "") : ["pdf", "jpg", "jpeg", "png"].includes(ext || "");
    if (!allowed) {
      toast(project ? "Project thumbnail must be PNG or JPG" : "Certificate must be PDF, JPG or PNG");
      t.value = "";
      return;
    }
    if (f.size > 5 * 1048576) {
      toast("File must be under 5 MB");
      t.value = "";
      return;
    }
    if (project || ext != "pdf") {
      const reader = new FileReader();
      reader.onload = () => preview.innerHTML = `<img src="${String(reader.result)}" alt="${project ? "Project thumbnail" : "Certificate"} preview">`;
      reader.readAsDataURL(f);
    } else preview.innerHTML = `<span>PDF</span><b>${esc(f.name)}</b>`;
    const remove = $(`input[name="${project ? "removeThumbnail" : "removeFile"}"]`);
    if (remove) remove.checked = false;
  });
  document.addEventListener("dragover", (e) => e.target.closest(".dz") && e.preventDefault());
  document.addEventListener("drop", (e) => {
    if (e.target.closest(".dz")) {
      e.preventDefault();
      upResume(e.dataTransfer.files[0]);
    }
  });

  // src/shared.ts
  var logo = (c, cls = "") => c.lg ? `<span class="co logo ${cls}"><img src="${esc(media(c.lg))}" alt="" loading="lazy"></span>` : `<span class="co ${cls}" aria-hidden="true">${esc(c.n[0])}</span>`;
  var IC = {
    bag: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 13h18"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4m8-4v4M3.5 10h17"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    rupee: '<path d="M7 5h10M7 9h10M7 5c5 0 7 1.5 7 4s-2.5 4-7 4l6 6"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.500A2.5 2.5 0 0 0 4 20.500v-15Z"/><path d="M4 20.500A2.5 2.5 0 0 0 6.5 23H20"/>',
    cap: '<path d="m2.5 9.5 9.5-5 9.5 5-9.5 5-9.5-5Z"/><path d="M6.5 12v4.500c0 1.4 2.5 2.8 5.5 2.800s5.5-1.4 5.5-2.800V12M21.5 9.500v6"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5M3 17.500l9 5 9-5"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    filter: '<path d="M4 5h16l-6 7.500V19l-4 1.500v-8L4 5Z"/>',
    bookmark: '<path d="M6.5 4h11v17L12 17l-5.5 4V4Z"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.200L3 9.600l6.2-.900L12 3Z"/>',
    gem: '<path d="M6 4h12l3.5 5L12 21 2.5 9 6 4Z"/><path d="M2.5 9h19M9 4l-1.5 5L12 21l4.5-12L15 4"/>',
    bolt: '<path d="m13 3-8 11h6l-1 7 8-11h-6l1-7Z"/>',
    flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.5 1 2 2 2 0-3-1-5 1-8Z"/>',
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
    send: '<path d="m21 3-9.5 18-2-7.500L2 11.5 21 3Z"/><path d="m21 3-11.5 10.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.500v.01"/>',
    code: '<path d="m8 8-4 4 4 4m8-8 4 4-4 4M13.5 6l-3 12"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    gift: '<rect x="3" y="8" width="18" height="4.5" rx="1"/><path d="M5 12.500V21h14v-8.500M12 8v13M12 8S10.5 3.5 8 4.5 8 8 12 8Zm0 0s1.5-4.5 4-3.500S16 8 12 8Z"/>',
    building: '<path d="M4 21V4.500A1.5 1.5 0 0 1 5.5 3h8A1.5 1.5 0 0 1 15 4.500V21M15 9h4.500A1.5 1.5 0 0 1 21 10.500V21M2.5 21h19M8 7.500h3M8 11.500h3M8 15.500h3"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.200A5 5 0 0 1 21 19"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9S14.5 18.5 12 21c-2.5-2.5-3.5-5.5-3.5-9S9.5 5.5 12 3Z"/>',
    ext: '<path d="M14 4h6v6m0-6-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    check: '<path d="m5 12.5 4.5 4.500L19 7"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    alert: '<path d="M12 4 2.5 20h19L12 4Z"/><path d="M12 10v4.500M12 17.500v.01"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4.500v1.500A3.5 3.5 0 0 0 8 11M16 6h3.500v1.500A3.5 3.5 0 0 1 16 11M12 13v4m-3.5 3h7M10 17h4"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.5-5.800M4 4v4.500h4.5"/>'
  };
  var ico = (k, c = "") => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
  var verified = '<svg class="vf" viewBox="0 0 24 24" role="img" aria-label="Verified by the placement cell"><title>Verified by the placement cell</title><path d="M12 2.500l2.5 1.8 3-.2 1.2 2.8 2.6 1.6-.8 3 .8 3-2.6 1.6-1.2 2.8-3-.2L12 21.500l-2.5-1.8-3 .2-1.2-2.800L2.7 15.500l.8-3-.8-3 2.6-1.6 1.2-2.8 3 .2L12 2.500Z" fill="currentColor"/><path d="m8.5 12.2 2.4 2.4 4.6-4.8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function campus() {
    let win = "";
    for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) win += `<rect x="${134 + c * 22}" y="${62 + r * 23}" width="13" height="14" rx="2" fill="${(r * 3 + c * 5) % 7 === 0 ? "#ffe9a8" : "#a9bdfc"}"/>`;
    let wing = "";
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) wing += `<rect x="${44 + c * 20}" y="${130 + r * 23}" width="12" height="13" rx="2" fill="#b9c8fd"/>`;
    return `<svg class="dx-campus" viewBox="0 0 380 210" aria-hidden="true"><defs><linearGradient id="dxb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e4eaff"/></linearGradient></defs>
<rect x="124" y="50" width="196" height="160" rx="6" fill="url(#dxb)" stroke="#c4d0f7"/><rect x="118" y="44" width="208" height="10" rx="4" fill="#9fb2f3"/>${win}
<rect x="34" y="118" width="80" height="92" rx="5" fill="url(#dxb)" stroke="#c4d0f7"/><rect x="30" y="113" width="88" height="8" rx="4" fill="#b4c3fa"/>${wing}
<rect x="206" y="176" width="32" height="34" rx="3" fill="#7b92ee"/>
<circle cx="344" cy="168" r="30" fill="#7fd1a3"/><circle cx="364" cy="184" r="22" fill="#5cbd88"/><rect x="341" y="184" width="6" height="26" fill="#8a6a4a"/>
<circle cx="18" cy="176" r="24" fill="#8ad8ad"/><rect x="15" y="186" width="6" height="24" fill="#8a6a4a"/>
<rect x="0" y="206" width="380" height="4" fill="#cfd9fb"/></svg>`;
  }

  // src/dashboard.ts
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var pad = (n) => String(n).padStart(2, "0");
  var dayKey = (t) => {
    const d = new Date(t);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };
  function monthKeys(n, ahead = 0) {
    const now = /* @__PURE__ */ new Date(), out = [];
    for (let i = n - 1; i >= 0; i--) {
      const x = new Date(now.getFullYear(), now.getMonth() + ahead - i, 1);
      out.push({ k: `${x.getFullYear()}-${pad(x.getMonth() + 1)}`, l: MON[x.getMonth()] });
    }
    return out;
  }
  var perMonth = (dates, keys) => keys.map((k) => dates.filter((d) => d.slice(0, 7) === k.k).length);
  var IC2 = {
    people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.2A5 5 0 0 1 21 19"/>',
    bag: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 13h18"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.4 2.7 2.7L16 9.6"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4.5v1.5A3.5 3.5 0 0 0 8 11M16 6h3.5v1.5A3.5 3.5 0 0 1 16 11M12 13v4m-3.5 3h7M10 17h4"/>',
    chart: '<path d="M5 20V11m7 9V4m7 16v-6"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4m8-4v4M3.5 10h17"/>',
    bolt: '<path d="m13 3-8 11h6l-1 7 8-11h-6l1-7Z"/>',
    doc: '<path d="M7 3h7l4 4v14H7V3Z"/><path d="M14 3v4h4M10 12h5m-5 3.5h5"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    track: '<path d="M4 6h16M4 12h10M4 18h6"/><circle cx="18" cy="16" r="3"/><path d="m20.2 18.2 1.8 1.8"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>'
  };
  var ico2 = (k, c = "") => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${IC2[k]}</svg>`;
  var skillGapRequest = 0;
  async function loadSkillGap() {
    const request = ++skillGapRequest, panel = $("#dx-skill-gap");
    if (!panel) return;
    panel.setAttribute("aria-busy", "true");
    panel.innerHTML = '<div class="dx-skill-loading" role="status">Finding skills that can improve your job matches\u2026</div>';
    try {
      const result = await api("GET", "/student/skill-gap");
      if (request !== skillGapRequest || !$("#dx-skill-gap")) return;
      panel.setAttribute("aria-busy", "false");
      panel.innerHTML = result.skills.length ? `<ul class="dx-skill-list">${m(result.skills, (item2) => `<li class="dx-skill-item"><div class="dx-skill-copy"><b>${esc(item2.skill)}</b><small>${item2.job_count} open ${item2.job_count === 1 ? "job" : "jobs"} \xB7 ${esc(item2.job_titles.join(", "))}</small>${item2.more_jobs ? `<small class="dx-skill-benefit">Learning this could meet the skills threshold for ${item2.more_jobs} more ${item2.more_jobs === 1 ? "job" : "jobs"}.</small>` : ""}</div><span class="dx-skill-count" aria-label="Required by ${item2.job_count} open ${item2.job_count === 1 ? "job" : "jobs"}">${item2.job_count}</span><a class="btn sm" href="#/skills">Add this skill</a></li>`)}</ul>` : '<div class="dx-skill-empty">No missing skills found for open jobs in your department.</div>';
    } catch (error) {
      if (request !== skillGapRequest || !$("#dx-skill-gap")) return;
      const message = error?.error || "Skill gap recommendations could not be loaded.";
      panel.setAttribute("aria-busy", "false");
      panel.innerHTML = `<div class="dx-skill-error" role="alert">${esc(message)} <button class="btn sm" type="button" data-dx-skill-retry>Try again</button></div>`;
    }
  }
  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-dx-skill-retry]")) loadSkillGap();
  });
  function spark(v, id) {
    const mx = Math.max(1, ...v), pts = v.map((x, i) => [i / (v.length - 1) * 120, 33 - x / mx * 26]);
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = (x0 + x1) / 2;
      d += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`;
    }
    return `<svg class="dx-spark" viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".3"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="${d} L120,40 L0,40 Z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
  }
  function bars(n) {
    const ks = monthKeys(n), v = perMonth(db.apps.filter((a) => a.s == ME().id).map((a) => a.dt), ks), mx = Math.max(1, ...v);
    return `<div class="dx-bars" style="--n:${n}" role="img" aria-label="Applications per month: ${ks.map((k, i) => k.l + " " + v[i]).join(", ")}">${m(ks, (k, i) => `<div class="dx-bar"><b>${v[i]}</b><i style="height:${v[i] ? Math.max(v[i] / mx * 100, 9) : 3}%"></i><span>${k.l}</span></div>`)}</div>${v.some(Boolean) ? "" : '<p class="dx-note">No applications in this period yet.</p>'}`;
  }
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.id === "dx-range") $("#dx-bars").innerHTML = bars(+t.value);
  });
  function donut(parts, pct) {
    const R = 52, C = 2 * Math.PI * R, tot = parts.reduce((a, p) => a + p.n, 0);
    let off = 0;
    const arcs = tot ? parts.filter((p) => p.n).map((p) => {
      const len = p.n / tot * C, gap = parts.filter((x) => x.n).length > 1 ? 3 : 0, el = `<circle cx="70" cy="70" r="${R}" fill="none" stroke="${p.c}" stroke-width="16" stroke-dasharray="${Math.max(len - gap, 0.5)} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"/>`;
      off += len;
      return el;
    }).join("") : "";
    return `<div class="dx-donut" title="Share of your applications that reached the shortlist or an offer"><svg viewBox="0 0 140 140" role="img" aria-label="Application status: ${parts.map((p) => p.l + " " + p.n).join(", ")}"><circle cx="70" cy="70" r="${R}" fill="none" stroke="#eeeafc" stroke-width="16"/>${arcs}</svg><div><b>${pct}%</b><small>Overall progress</small></div></div>`;
  }
  function renderDashboard(d) {
    const s = ME(), ap = db.apps.filter((a) => a.s == s.id), now = Date.now(), first = s.n.split(" ")[0];
    const byStatus = (k) => ap.filter((a) => a.st == k).length;
    const ups = db.iv.filter((i) => i.at >= now && db.apps.some((a) => a.id == i.a && a.s == s.id)).sort((a, b) => a.at - b.at);
    const o = offer(s.id), checks = d.CK(s), done = checks.filter((c) => c[1]).length;
    const open3 = db.jobs.filter((j) => left(j.dl) >= 0), soon = open3.filter((j) => left(j.dl) <= 7 && !ap.some((a) => a.j == j.id) && elig(s, j).ok);
    const latest = open3.slice().sort((a, b) => b.id - a.id).slice(0, 3);
    const cut = dayKey(now - 30 * 864e5), k6 = monthKeys(6), k6n = monthKeys(6, 1);
    const dApplied = ap.map((a) => a.dt), dShort = ap.flatMap((a) => a.h.filter((h) => h.st == "Shortlisted").map((h) => h.dt)), dSel = ap.flatMap((a) => a.h.filter((h) => h.st == "Selected").map((h) => h.dt)), dIv = db.iv.map((i) => dayKey(i.at));
    const week = ups.filter((i) => i.at <= now + 7 * 864e5).length;
    const stats = [
      { c: "blue", ic: "people", n: ap.length, l: "Applied jobs", up: dApplied.filter((x) => x >= cut).length, tip: "new in the last 30 days", sp: perMonth(dApplied, k6), href: "#/applications" },
      { c: "violet", ic: "bag", n: dShort.length, l: "Shortlisted", up: dShort.filter((x) => x >= cut).length, tip: "new in the last 30 days", sp: perMonth(dShort, k6), href: "#/applications?st=Shortlisted" },
      { c: "green", ic: "check", n: ups.length, l: "Upcoming interviews", up: week, tip: "in the next 7 days", sp: perMonth(dIv, k6n), href: "" },
      { c: "orange", ic: "trophy", n: byStatus("Selected"), l: "Selected", up: dSel.filter((x) => x >= cut).length, tip: "new in the last 30 days", sp: perMonth(dSel, k6), href: "#/applications?st=Selected" }
    ];
    const statCard = (x, i) => {
      const body = `<span class="dx-stat-ic">${ico2(x.ic)}</span><span class="dx-stat-tx"><b>${x.n}</b><small>${x.l}</small></span><span class="dx-delta${x.up ? "" : " zero"}" title="${x.up} ${x.tip}">${x.up ? "\u2191" : ""} +${x.up}</span>${spark(x.sp, "dxs" + i)}`;
      return x.href ? `<a class="dx-stat ${x.c}" href="${x.href}">${body}</a>` : `<div class="dx-stat ${x.c}">${body}</div>`;
    };
    const parts = [
      { l: "Applied", n: byStatus("Applied"), c: "#3b6cff" },
      { l: "Shortlisted", n: byStatus("Shortlisted"), c: "#14b8a6" },
      { l: "Rejected", n: byStatus("Rejected"), c: "#f59e0b" },
      { l: "Selected", n: byStatus("Selected"), c: "#8b5cf6" }
    ];
    const pct = ap.length ? Math.round((byStatus("Shortlisted") + byStatus("Selected")) / ap.length * 100) : 0;
    const ivRow = (i) => {
      const a = db.apps.find((x) => x.id == i.a), j = db.jobs.find((x) => x.id == a.j), c = co(j.c), dt = new Date(i.at);
      return `<article class="dx-iv">${logo(c)}<div class="dx-iv-tx"><h3>${esc(c.n)}</h3><p>${esc(j.t)} \xB7 ${esc(i.r)}</p><div class="dx-iv-meta"><span>${ico2("cal")}${dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</span><span>${ico2("clock")}${dt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }).toUpperCase()}</span><span>${ico2("pin")}${esc(i.md)}${i.lc ? " \xB7 " + esc(i.lc) : ""}</span></div></div><a class="btn fill sm" href="#/track/${a.id}">View details</a></article>`;
    };
    const jobRow = (j) => {
      const c = co(j.c), a = db.apps.find((x) => x.s == s.id && x.j == j.id), e = elig(s, j), ca = canApply(s, j);
      const act = a ? badge(a.st) : ca.ok ? `<button class="btn fill sm" data-a="apply" data-id="${j.id}">Apply now</button>` : `<a class="btn sm" href="#/job/${j.id}" title="${esc(ca.m)}">View details</a>`;
      return `<article class="dx-job">${logo(c)}<div class="dx-job-tx"><h3><a href="#/job/${j.id}">${esc(j.t)}</a></h3><p>${esc(c.n)}</p><div class="dx-iv-meta"><span>${ico2("pin")}${esc(j.l)}</span><span>Min ${j.min}%</span><span>\u20B9 ${esc(j.pk)}</span>${d.dlt(j)}</div></div>${e.ok ? `<span class="dx-match" title="How many of the required skills you have">${e.m}% match</span>` : ""}<div class="dx-job-act">${act}</div></article>`;
    };
    const quick = [
      ["violet", "doc", "Update resume", "#/resume"],
      ["green", "search", "Browse jobs", "#/jobs"],
      ["blue", "track", "Track applications", "#/applications"],
      ["orange", "user", "Edit profile", "#/profile"]
    ];
    const inProgress = byStatus("Applied") + byStatus("Shortlisted");
    const lead = ap.length ? `${inProgress} ${inProgress == 1 ? "application is" : "applications are"} in progress${ups.length ? ` and ${ups.length} ${ups.length == 1 ? "interview is" : "interviews are"} coming up` : ""}. Keep it going!` : "Your career journey starts with one application. Browse jobs and apply to the ones that fit.";
    queueMicrotask(loadSkillGap);
    return `<div class="dashboard dx">
<header class="dx-hero"><div class="dx-hero-tx"><h1>Welcome back, <em>${esc(first)}</em>! <span aria-hidden="true">\u{1F44B}</span></h1><p>${lead}</p>
<div class="dx-pc"><span>Profile completion</span><div class="pbar" role="progressbar" aria-label="Profile completion" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${s.pp}"><i style="width:${s.pp}%"></i></div><b>${s.pp}%</b></div></div>
<div class="dx-hero-art" aria-hidden="true"><span class="dx-tag">Dream big\u2026<br>Get placed!</span>${campus()}</div></header>
${o ? `<div class="ban dash-offer"><span class="dash-offer-icon" aria-hidden="true">\u2726</span><span><b>Congratulations on your offer!</b><small>You\u2019re placed with an offer up to \u20B9${o} LPA. You can now apply to dream offers of ${db.pol.dream}x or more.</small></span></div>` : ""}
<section class="dx-stats" aria-label="Career overview">${m(stats, statCard)}</section>
<div class="dx-row">
<section class="dx-panel"><div class="dx-ph"><h2>${ico2("chart")}Application statistics</h2><select id="dx-range" class="dx-select" aria-label="Chart period"><option value="6">Last 6 months</option><option value="3">Last 3 months</option><option value="12">Last 12 months</option></select></div>
<div class="dx-stat-body"><div class="dx-donut-wrap">${donut(parts, pct)}<ul class="dx-legend">${m(parts, (p) => `<li><i style="background:${p.c}"></i><span>${p.l}</span><b>${p.n}</b></li>`)}</ul></div><div id="dx-bars" class="dx-bars-wrap">${bars(6)}</div></div></section>
<section class="dx-panel"><div class="dx-ph"><h2>${ico2("cal")}Upcoming interviews</h2><a class="dx-link" href="#/applications">My applications ${ico2("arrow")}</a></div>
${ups.length ? `<div class="dx-list">${m(ups.slice(0, 3), ivRow)}</div>` : `<div class="dx-empty">${ico2("cal")}<b>No interviews scheduled yet</b><small>When the placement cell schedules one for you, it will show up here with the date, time and place.</small></div>`}</section>
</div>
<div class="dx-row">
<section class="dx-panel"><div class="dx-ph"><h2>${ico2("bag")}Latest job opportunities</h2><a class="dx-link" href="#/jobs">Browse all jobs ${ico2("arrow")}</a></div>
${latest.length ? `<div class="dx-list flat">${m(latest, jobRow)}</div>` : empty("No open jobs right now. New openings will appear here.")}</section>
<section class="dx-panel"><div class="dx-ph"><h2>${ico2("bolt")}Quick actions</h2></div><div class="dx-quick">${m(quick, (q) => `<a class="dx-q ${q[0]}" href="${q[3]}"><span>${ico2(q[1])}</span>${q[2]}</a>`)}</div></section>
</div>
<section class="dx-panel dx-skill-panel" aria-labelledby="dx-skill-title"><div class="dx-ph"><div><h2 id="dx-skill-title">${ico2("bolt")}Skill gap</h2><p class="dx-skill-intro">Skills in demand across open jobs that match your department.</p></div><a class="dx-link" href="#/skills">Manage skills ${ico2("arrow")}</a></div><div id="dx-skill-gap" aria-live="polite" aria-busy="true"><div class="dx-skill-loading" role="status">Finding skills that can improve your job matches\u2026</div></div></section>
${done < checks.length || soon.length ? `<div class="dx-duo${done < checks.length && soon.length ? "" : " one"}">
${done < checks.length ? `<section class="pn dash-panel dash-profile"><div class="dash-panel-head"><div><h2>Finish your profile</h2><p>A complete profile helps recruiters and your job matches.</p></div><span class="dash-percent">${done}/${checks.length}</span></div><ul class="cl dash-checklist">${m(checks, (c) => `<li>${c[1] ? '<span class="y dash-check" aria-label="Complete">\u2713</span>' : '<span class="n dash-check" aria-label="Incomplete">\u25CB</span>'}<span class="grow">${c[0]}</span>${c[1] ? '<span class="dash-done">Done</span>' : `<a class="btn sm" href="#/${c[2]}">Complete</a>`}</li>`)}</ul></section>` : ""}
${soon.length ? `<section class="pn dash-panel dash-closing"><div class="dash-section-head"><div><h2>Closing soon</h2><p>Eligible roles with deadlines this week.</p></div></div><ul class="cl dash-closing-list">${m(soon, (j) => `<li><span class="dash-deadline-icon" aria-hidden="true">${ico2("clock")}</span><span class="grow"><b>${esc(j.t)}</b><small>${esc(co(j.c).n)} \xB7 ${esc(j.l)}</small></span>${d.dlt(j)}<a class="btn sm" href="#/job/${j.id}">View role</a></li>`)}</ul></section>` : ""}</div>` : ""}
</div>`;
  }

  // src/myprofile.ts
  var TABS = [
    { id: "personal", label: "Personal info", ic: "user", secs: ["personal"] },
    { id: "academic", label: "Academic details", ic: "cap", secs: ["education"] },
    { id: "skills", label: "Skills & interests", ic: "star", secs: ["skills", "prefs"] },
    { id: "docs", label: "Resume", ic: "doc", secs: ["resume"] }
  ];
  var NEXT_ROUTE = {
    personal: "#/profile/personal",
    education: "#/profile/academic",
    skills: "#/profile/skills",
    prefs: "#/profile/skills",
    projects: "#/projects",
    resume: "#/profile/docs"
  };
  var NEXT = {
    personal: "your personal details",
    education: "your academic details",
    skills: "at least 3 technical skills",
    prefs: "your career interests",
    projects: "a project or certification",
    resume: "your resume"
  };
  var META = {
    personal: { t: "Personal information", s: "Your basic personal details", ic: "user" },
    education: { t: "Academic information", s: "Your educational background", ic: "cap" },
    skills: { t: "Skills", s: "Technical and soft skills that are matched with jobs", ic: "star" },
    prefs: { t: "Career interests", s: "Roles, places and fields you want to work in", ic: "target" }
  };
  var IC3 = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    cap: '<path d="m2.5 9.5 9.5-5 9.5 5-9.5 5-9.5-5Z"/><path d="M6.5 12v4.5c0 1.4 2.5 2.8 5.5 2.8s5.5-1.4 5.5-2.800V12M21.5 9.500v6"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.200L3 9.600l6.2-.900L12 3Z"/>',
    doc: '<path d="M7 3h7l4 4v14H7V3Z"/><path d="M14 3v4h4M10 12h5m-5 3.500h5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4m8-4v4M3.5 10h17"/>',
    gender: '<circle cx="10" cy="14" r="4.5"/><path d="m13.5 10.5 6-6m0 0h-4.500m4.5 0v4.5"/>',
    edit: '<path d="m4 20 1-4L16.5 4.500a2.1 2.1 0 0 1 3 3L8 19l-4 1Z"/><path d="m14.5 6.5 3 3"/>',
    camera: '<path d="M4 8h3l1.5-2h7L17 8h3v11H4V8Z"/><circle cx="12" cy="13" r="3.5"/>',
    download: '<path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/>',
    upload: '<path d="M12 16V5m0 0-4 4m4-4 4 4M5 20h14"/>',
    check: '<path d="m5 12.5 4.5 4.500L19 7"/>',
    home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4v-9Z"/>',
    book: '<path d="M4 5.500A2.5 2.5 0 0 1 6.5 3H20v15H6.500A2.5 2.5 0 0 0 4 20.500v-15Z"/><path d="M4 20.500A2.5 2.5 0 0 0 6.5 23H20"/>',
    percent: '<path d="m19 5-14 14"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
    alert: '<path d="M12 4 2.5 20h19L12 4Z"/><path d="M12 10v4.500M12 17.500v.01"/>',
    trash: '<path d="M4 7h16M10 3h4M6 7l1 13h10l1-13"/>'
  };
  var ico3 = (k, c = "") => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${IC3[k]}</svg>`;
  var val = (v) => v === "" || v == null || v === 0 ? '<span class="pf-na">Not added</span>' : esc(v);
  var item = (ic, label, v, wide = false) => `<div class="pf-it${wide ? " wide" : ""}"><span class="pf-ico">${ico3(ic)}</span><div><small>${label}</small><b>${v}</b></div></div>`;
  var chips2 = (a) => a.length ? `<div class="pf-chips">${m([...new Set(a)], (x) => `<span class="pf-chip">${esc(x)}</span>`)}</div>` : '<span class="pf-na">Not added</span>';
  var VIEW = {
    personal: (s) => `<div class="pf-items">${item("user", "Full name", val(s.n))}${item("user", "Gender", val(s.gn))}${item("mail", "Email address", val(s.e))}${item("cal", "Date of birth", s.dob ? esc(fd(s.dob)) : val(""))}${item("phone", "Mobile number", val(s.ph))}${item("pin", "Current location", val(s.loc))}${item("home", "Address", val(s.ad), true)}</div>`,
    education: (s) => `<div class="pf-items">${item("cap", "Degree / program", val(s.deg))}${item("percent", s.sty == "CGPA" ? "Graduation CGPA" : "Graduation percentage", s.sc ? esc(s.sc) + (s.sty == "CGPA" ? ` <em>(\u2248 ${s.pct}%)</em>` : "%") : val(""))}${item("book", "Branch / department", s.col ? val(s.d) : val(""))}${item("home", "College", val(s.col))}${item("cal", "Current year", val(s.yr))}${item("cal", "Expected graduation", val(s.py))}${item("percent", "10th percentage", s.p10 ? esc(s.p10) + "%" : val(""))}${item("percent", "12th / diploma percentage", s.p12 ? esc(s.p12) + "%" : val(""))}${item("alert", "Active backlogs", s.col ? esc(s.bk || 0) : val(""))}</div>`,
    skills: (s) => {
      const tech = s.skills.filter((x) => x.c != "soft").length, groups = SKC.map((c) => [c[1], s.skills.filter((x) => x.c == c[0]).map((x) => x.n)]).filter((g) => g[1].length);
      return (groups.length ? m(groups, (g) => `<div class="pf-grp"><h3>${g[0]}</h3>${chips2(g[1])}</div>`) : '<p class="pf-na pf-blank">No skills added yet.</p>') + (tech < 3 ? `<p class="pf-warn">${ico3("alert")}Add at least 3 technical skills (${tech} so far). Soft skills do not count. Skills are matched with each job\u2019s requirements.</p>` : "");
    },
    prefs: (s) => `<div class="pf-grp"><h3>Preferred job roles</h3>${chips2(s.pref.roles)}</div><div class="pf-grp"><h3>Preferred locations</h3>${chips2(s.pref.locs)}</div><div class="pf-grp"><h3>Employment type</h3>${chips2(s.pref.types)}</div><div class="pf-grp"><h3>Expected salary</h3>${s.pref.sal ? `<b class="pf-sal">\u20B9 ${esc(s.pref.sal)} LPA</b>` : '<span class="pf-na">Not added</span>'}</div><div class="pf-grp"><h3>Fields you are interested in</h3>${chips2(s.pref.cats)}</div>`
  };
  var open = "";
  var inner = (k, ed) => {
    const M = META[k];
    return `<div class="pf-ch"><span class="pf-cic">${ico3(M.ic)}</span><div><h2>${M.t}</h2><p>${M.s}</p></div>${ed ? `<button type="button" class="pf-btn" data-a="pfCancel" data-k="${k}">Cancel</button>` : `<button type="button" class="pf-btn" data-a="pfEdit" data-k="${k}">${ico3("edit")}Edit</button>`}</div>${ed ? `<div class="pf-form">${SEC[k].render(ME(), "card")}</div>` : VIEW[k](ME())}`;
  };
  var card = (k) => `<section class="pf-card" data-card="${k}">${inner(k, false)}</section>`;
  var draw = (k, ed) => {
    const el = $(`[data-card="${k}"]`);
    if (!el) return;
    el.innerHTML = inner(k, ed);
    el.classList.toggle("ed", ed);
  };
  A.pfEdit = (d) => {
    if (open && open !== d.k) draw(open, false);
    open = d.k;
    draw(d.k, true);
    const f = document.querySelector(`[data-card="${d.k}"] input:not([type=hidden]), [data-card="${d.k}"] select`);
    f && f.focus();
  };
  A.pfCancel = (d) => {
    draw(d.k, false);
    open = "";
  };
  A.rfPick = () => $("#rf").click();
  function resumeCard(s) {
    const ext = (s.rs.split(".").pop() || "pdf").toUpperCase().slice(0, 4);
    return `<section class="pf-card" data-card="resume"><div class="pf-ch"><span class="pf-cic">${ico3("doc")}</span><div><h2>Resume</h2><p>Recruiters see this when you apply. PDF, DOC or DOCX, up to 5 MB.</p></div></div>
${s.rs ? `<div class="pf-file"><span class="pf-ext">${esc(ext)}</span><div class="pf-file-tx"><b>${esc(s.rs)}</b><small>${s.rsd ? "Uploaded on " + esc(fd(s.rsd)) : "Uploaded"}</small></div><div class="pf-file-act"><a class="pf-btn" href="${esc(media(s.rsu))}" target="_blank" rel="noopener">View</a><a class="pf-btn" href="${esc(media(s.rsu))}" download="${esc(s.rs)}">${ico3("download")}Download</a><button type="button" class="pf-btn" data-a="rfPick">${ico3("upload")}Replace</button><button type="button" class="pf-btn danger" data-a="rsD">${ico3("trash")}Remove</button></div></div>` : `<label class="dz" for="rf"><span>\u2601\uFE0F</span><b>Drag &amp; drop your resume here</b><small class="mu">or click to browse \xB7 PDF, DOC, DOCX \xB7 max 5 MB</small></label><p class="pf-warn">${ico3("alert")}A resume is required before you can apply for jobs.</p>`}
<input id="rf" type="file" accept=".pdf,.doc,.docx" hidden></section>`;
  }
  function side(s) {
    const miss = ["personal", "education", "skills", "prefs", "projects", "resume"].find((k) => !s.sec[k]), R = 36, C = 2 * Math.PI * R;
    const head2 = [s.deg, s.col ? s.d : ""].filter(Boolean).join(" \xB7 ");
    return `<aside class="pf-side"><div class="pf-cover"></div>
<div class="pf-av">${s.photo ? `<img src="${esc(media(s.photo))}" alt="Profile photo">` : `<span>${esc(s.n.split(" ").map((x) => x[0]).join("").slice(0, 2).toUpperCase())}</span>`}<button type="button" class="pf-cam" data-a="photo" aria-label="${s.photo ? "Change" : "Upload"} profile photo">${ico3("camera")}</button><input id="pf" type="file" accept="image/jpeg,image/png,image/webp" hidden></div>
${s.photo ? '<button type="button" class="pf-rm" data-a="photoD">Remove photo</button>' : '<small class="pf-hint">JPG, PNG or WEBP \xB7 max 2 MB</small>'}
<h2 class="pf-name">${esc(s.n)}</h2>${head2 ? `<p class="pf-sub">${esc(head2)}</p>` : ""}${s.col ? `<p class="pf-sub2">${esc(s.col)}</p>` : ""}
<span class="pf-pill${s.pp >= 100 ? "" : " warn"}">${ico3(s.pp >= 100 ? "check" : "alert")}Profile ${s.pp}% complete</span>
<div class="pf-ring"><svg viewBox="0 0 84 84" role="img" aria-label="Profile ${s.pp}% complete"><circle cx="42" cy="42" r="${R}" fill="none" stroke="#e9ecfb" stroke-width="9"/><circle cx="42" cy="42" r="${R}" fill="none" stroke="${s.pp >= 100 ? "#12a566" : "#3f5cf0"}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C * s.pp / 100} ${C}" transform="rotate(-90 42 42)"/></svg><b>${s.pp}%</b>
<div><h3>${s.pp >= 100 ? "Profile complete" : "Keep going"}</h3><p>${miss ? `Next: add ${NEXT[miss]}. <a href="${NEXT_ROUTE[miss]}">Go there</a>` : "Great! Your profile is fully up to date."}</p></div></div>
<ul class="pf-contact"><li>${ico3("mail")}<span>${esc(s.e)}</span></li><li>${ico3("phone")}<span>${val(s.ph)}</span></li><li>${ico3("pin")}<span>${val(s.loc)}</span></li>${s.jn ? `<li>${ico3("cal")}<span>Joined on ${esc(fd(s.jn))}</span></li>` : ""}</ul>
${s.rs ? `<a class="btn fill full pf-dl" href="${esc(media(s.rsu))}" download="${esc(s.rs)}">${ico3("download")}Download resume</a>` : '<a class="btn fill full pf-dl" href="#/profile/docs">' + ico3("upload") + "Upload resume</a>"}</aside>`;
  }
  function renderProfile(arg) {
    const s = ME(), tab = (TABS.find((t) => t.id == arg) || TABS[0]).id, T = TABS.find((t) => t.id == tab);
    open = "";
    const body = tab == "personal" ? card("personal") : tab == "academic" ? card("education") : tab == "skills" ? card("skills") + card("prefs") : resumeCard(s);
    const first = T.secs[0], action2 = tab == "docs" ? `<button type="button" class="btn fill pf-top" data-a="rfPick">${ico3("upload")}${s.rs ? "Replace resume" : "Upload resume"}</button>` : `<button type="button" class="btn fill pf-top" data-a="pfEdit" data-k="${first}">${ico3("edit")}Edit profile</button>`;
    setTimeout(() => {
      const l = $(".pf-tabs"), t = $(".pf-tab.on");
      if (l && t) l.scrollLeft = t.offsetLeft - (l.clientWidth - t.offsetWidth) / 2;
    }, 0);
    return `<div class="dx pf"><header class="pf-head"><span class="pf-hic">${ico3("user")}</span><div><h1>My Profile</h1><p>Manage your profile information and keep it up to date.</p></div>${action2}</header>
<div class="pf-grid">${side(s)}<div class="pf-main"><nav class="pf-tabs" aria-label="Profile sections">${m(TABS, (t) => {
      const bad = t.secs.some((k) => !s.sec[k]);
      return `<a class="pf-tab${t.id == tab ? " on" : ""}" href="#/profile/${t.id}" ${t.id == tab ? 'aria-current="page"' : ""}>${ico3(t.ic)}<span>${t.label}</span>${bad ? '<i class="pf-dot" title="Something is missing in this tab"></i>' : ""}</a>`;
    })}</nav><div class="pf-panel">${body}</div></div></div></div>`;
  }
  function renderPortfolioPage(kind) {
    return renderPortfolio(ME(), kind);
  }

  // src/jobs.ts
  var TYPES = ["Full Time", "Internship", "Part Time"];
  var TAB_LABEL = { all: "All jobs", "Internship": "Internships", "Full Time": "Full time", "Part Time": "Part time", saved: "Saved" };
  var TAB_ICON = { all: "bag", "Internship": "cap", "Full Time": "bag", "Part Time": "clock", saved: "bookmark" };
  var PKG = [[0, "Any package"], [3, "3+ LPA"], [5, "5+ LPA"], [8, "8+ LPA"], [10, "10+ LPA"], [15, "15+ LPA"]];
  var SORTS = [["n", "Newest first"], ["m", "Best match"], ["d", "Closing soon"], ["p", "Highest package"]];
  var fresh = () => ({ q: "", c: "", ty: [], l: "", pm: 0, so: "n", el: false, cl: false, sv: false });
  var JF = fresh();
  var D;
  var selectId = 0;
  var calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  var isNew = (j) => Date.now() - new Date(j.cr).getTime() < 7 * 864e5;
  var due = (j) => {
    const r = left(j.dl);
    return r < 0 ? "Closed" : r == 0 ? "Last day" : r <= 7 ? `${r} day${r > 1 ? "s" : ""} left` : "Apply by " + fd(j.dl);
  };
  function flag(j) {
    if (left(j.dl) < 0) return ["gray", "alert", "Closed"];
    if (j.hl == "Top Hiring") return ["green", "star", "Top hiring"];
    if (j.hl == "Featured") return ["violet", "gem", "Featured"];
    if (j.hl == "Popular") return ["orange", "flame", "Popular"];
    return isNew(j) ? ["blue", "bolt", "New"] : null;
  }
  var flagHTML = (j) => {
    const f = flag(j);
    return f ? `<span class="jx-flag ${f[0]}">${ico(f[1])}${f[2]}</span>` : "";
  };
  var customSelect = (name, ariaLabel, options) => {
    const id = `jx-select-${++selectId}`;
    return `<div class="jx-selectbox" data-jx-select><input type="hidden" data-jx name="${name}" value="" aria-hidden="true"><button type="button" class="jx-select-trigger" aria-label="${esc(ariaLabel)}" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}"><span></span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></button><div class="jx-select-menu" id="${id}" role="listbox" aria-label="${esc(ariaLabel)}">${m(options, (o) => `<button type="button" class="jx-select-option" role="option" aria-selected="false" data-value="${esc(o.value)}">${esc(o.label)}</button>`)}</div></div>`;
  };
  function pass(s, j, skipTabs = false) {
    const c = co(j.c);
    if (JF.q) {
      const t = `${j.t} ${c.n} ${j.sk.join(" ")} ${j.l} ${j.cat}`.toLowerCase();
      if (!JF.q.toLowerCase().split(/\s+/).every((w) => t.includes(w))) return false;
    }
    if (JF.c && j.c != +JF.c) return false;
    if (JF.l && j.l != JF.l) return false;
    if (JF.pm && pkmax(j.pk) < JF.pm) return false;
    if (JF.el && !elig(s, j).ok) return false;
    if (!JF.cl && left(j.dl) < 0) return false;
    if (!skipTabs) {
      if (JF.sv && !db.sv.includes(j.id)) return false;
      if (JF.ty.length && !JF.ty.includes(j.ty)) return false;
    }
    return true;
  }
  function rows() {
    const s = ME(), r = db.jobs.filter((j) => pass(s, j));
    r.sort((a, b) => JF.so == "d" ? left(a.dl) - left(b.dl) : JF.so == "p" ? pkmax(b.pk) - pkmax(a.pk) : JF.so == "m" ? D.rank(s, b) - D.rank(s, a) : b.cr > a.cr ? 1 : b.cr < a.cr ? -1 : b.id - a.id);
    return r;
  }
  var saveIcon = (id) => `<button type="button" class="jx-bm${db.sv.includes(id) ? " on" : ""}" data-a="jsave" data-id="${id}" aria-pressed="${db.sv.includes(id)}" aria-label="Save this job" title="Save job">${ico("bookmark")}</button>`;
  function action(s, j) {
    const a = db.apps.find((x) => x.s == s.id && x.j == j.id), ca = canApply(s, j);
    if (a) return `<a class="btn jx-st" href="#/track/${a.id}">${badge(a.st)}<span>View status</span></a>`;
    if (left(j.dl) < 0) return '<button type="button" class="btn" disabled>Closed</button>';
    if (ca.ok) return `<button type="button" class="btn fill" data-a="apply" data-id="${j.id}">Apply now ${ico("arrow")}</button>`;
    return `<a class="btn" href="#/job/${j.id}">View details</a><small class="jx-why">${esc(ca.m)}</small>`;
  }
  function row(s, j) {
    const c = co(j.c), e = elig(s, j), h = D.hit(s, j), pref = h.loc || h.cat || h.role, shown = j.sk.slice(0, 4);
    return `<article class="jx-job">${logo(c, "jx-logo")}
<div class="jx-info"><h3><a href="#/job/${j.id}">${esc(c.n)}</a>${verified}</h3><p class="jx-role">${esc(j.t)}</p>
<div class="jx-meta"><span>${ico("bag")}${esc(j.ty)}</span><span>${ico("pin")}${esc(j.l)}</span><span>${ico("rupee")}${esc(j.pk)}</span><span class="${left(j.dl) >= 0 && left(j.dl) <= 7 ? "soon" : ""}">${ico("cal")}${due(j)}</span></div>
<div class="jx-sk">${m(shown, (k) => `<span class="${D.has(s, k) ? "ok" : ""}">${D.has(s, k) ? "\u2713 " : ""}${esc(k)}</span>`)}${j.sk.length > 4 ? `<span class="more">+${j.sk.length - 4}</span>` : ""}</div></div>
<div class="jx-mid">${flagHTML(j)}<span class="jx-match ${e.m >= 80 ? "hi" : e.m >= 50 ? "mid" : "lo"}" title="How many of the required skills you have">${e.m}% match</span>${pref ? '<span class="jx-pref">\u2605 Fits your preferences</span>' : ""}</div>
<div class="jx-act">${action(s, j)}</div>${saveIcon(j.id)}</article>`;
  }
  function listHTML() {
    const r = rows(), p = pgr(r, 6);
    if (r.length) return `<div class="jx-list">${m(p.rows, (j) => row(ME(), j))}</div>${p.bar}`;
    return `<div class="jx-none">${ico(JF.sv ? "bookmark" : "search")}<b>${JF.sv ? "No saved jobs yet" : "No jobs match your filters"}</b><small>${JF.sv ? "Tap the bookmark on a job to keep it here for later." : "Try a different search, or clear the filters to see everything that is open."}</small>${JF.sv ? "" : '<button type="button" class="btn" data-a="jreset">Reset all filters</button>'}</div>`;
  }
  function tabsHTML() {
    const s = ME(), base = db.jobs.filter((j) => pass(s, j, true)), n = { all: base.length, saved: base.filter((j) => db.sv.includes(j.id)).length };
    TYPES.forEach((t) => n[t] = base.filter((j) => j.ty == t).length);
    const on = JF.sv ? "saved" : JF.ty.length == 0 ? "all" : JF.ty.length == 1 ? JF.ty[0] : "";
    return m(["all", "Internship", "Full Time", "Part Time", "saved"], (k) => `<button type="button" role="tab" class="jx-tab${k == on ? " on" : ""}" aria-selected="${k == on}" data-a="jtab" data-v="${k}">${ico(TAB_ICON[k])}${TAB_LABEL[k]} <i>${n[k]}</i></button>`);
  }
  function sync() {
    document.querySelectorAll("[data-jx]").forEach((e) => {
      const n = e.name;
      if (n == "q") {
        if (document.activeElement !== e) e.value = JF.q;
      } else if (n == "c") e.value = JF.c;
      else if (n == "l") e.value = JF.l;
      else if (n == "pm") e.value = String(JF.pm);
      else if (n == "so") e.value = JF.so;
      else if (n == "ty1") e.value = JF.ty.length > 1 ? "*" : JF.ty[0] || "";
      else if (n == "ty") e.checked = JF.ty.includes(e.value);
      else if (n == "el") e.checked = JF.el;
      else if (n == "cl") e.checked = JF.cl;
      if (e.type == "hidden") {
        const root = e.closest("[data-jx-select]");
        if (!root) return;
        const value = e.value, options = [...root.querySelectorAll(".jx-select-option")];
        const selected = options.find((o) => o.dataset.value == value) || options[0];
        root.querySelector(".jx-select-trigger span").textContent = selected.textContent;
        options.forEach((o) => o.setAttribute("aria-selected", String(o === selected)));
      }
    });
  }
  function paint() {
    if (!$("#lst")) return;
    $("#jx-tabs").innerHTML = tabsHTML();
    $("#lst").innerHTML = listHTML();
    sync();
  }
  function renderJobs(deps) {
    D = deps;
    if (Q.has("q")) JF = { ...fresh(), q: FV.q };
    const s = ME(), open3 = db.jobs.filter((j) => left(j.dl) >= 0), locs = [...new Set(db.jobs.map((j) => j.l))].sort(), cos = db.cos.filter((c) => db.jobs.some((j) => j.c == c.id));
    ui.LF = listHTML;
    const companyOptions = [{ value: "", label: "All companies" }, ...cos.map((c) => ({ value: String(c.id), label: c.n }))], locationOptions = [{ value: "", label: "All locations" }, ...locs.map((l) => ({ value: l, label: l }))], packageOptions = PKG.map((p) => ({ value: String(p[0]), label: p[0] ? "Min " + p[1] : "Min package" })), typeOptions = [{ value: "", label: "All job types" }, ...TYPES.map((t) => ({ value: t, label: t })), { value: "*", label: "Several types" }], sortOptions = SORTS.map((o) => ({ value: o[0], label: o[1] }));
    const stat2 = (ic, n, l) => `<div class="jx-stat">${ico(ic)}<div><b>${n}</b><small>${l}</small></div></div>`;
    setTimeout(sync, 0);
    return `<div class="dx jx">
<header class="jx-head"><span class="pf-hic">${ico("bag")}</span><div><h1>Job opportunities</h1><p>Discover the best placement opportunities from top companies.</p></div>
<div class="jx-stats">${stat2("bag", open3.length, "Open jobs")}${stat2("building", new Set(open3.map((j) => j.c)).size, "Companies hiring")}${stat2("trophy", db.pl, "Students placed")}</div></header>
<section class="jx-hero"><div class="jx-hero-tx"><h2>Your career, <em>our priority</em></h2><p>Explore top job opportunities and take the next step towards your dream career.</p><button type="button" class="btn jx-explore" data-a="jexplore">Explore jobs ${ico("arrow")}</button></div>
<div class="jx-hero-art" aria-hidden="true"><span>Dream big\u2026<br>Get placed!</span>${campus()}</div></section>
<form class="jx-bar" role="search" data-jxform><label class="jx-search">${ico("search")}<input data-jx name="q" type="search" placeholder="Search jobs by title, company or skill\u2026" aria-label="Search jobs" autocomplete="off"></label>
${customSelect("c", "Company", companyOptions)}${customSelect("ty1", "Job type", typeOptions)}${customSelect("l", "Location", locationOptions)}${customSelect("pm", "Minimum package", packageOptions)}
<button type="submit" class="btn fill">${ico("search")}Search</button></form>
<div class="jx-grid" id="jx-top"><div class="jx-main"><div class="jx-row"><div id="jx-tabs" class="jx-tabs" role="tablist" aria-label="Job type">${tabsHTML()}</div>
<div class="jx-ctl"><button type="button" class="btn jx-ftog" data-a="jfilters">${ico("filter")}Filters</button><label class="jx-sort">Sort by${customSelect("so", "Sort jobs", sortOptions)}</label></div></div>
<div id="lst">${listHTML()}</div></div>
<button type="button" class="jx-filter-backdrop" data-a="jfiltersClose" aria-label="Close filters"></button>
<aside class="jx-filters" id="jx-filters" aria-label="Filters" role="region"><div class="jx-fh"><span class="jx-sheet-handle" aria-hidden="true"></span><div class="jx-fh-title"><h2>${ico("filter")}Filters</h2><div class="jx-fh-actions"><button type="button" class="jx-reset" data-a="jreset">Reset all${ico("reset")}</button><button type="button" class="jx-fclose" data-a="jfiltersClose" aria-label="Close filters">\xD7</button></div></div></div>
<fieldset><legend>Job type</legend>${m(TYPES, (t) => `<label class="jx-ck"><input data-jx type="checkbox" name="ty" value="${t}"><span>${t}</span></label>`)}</fieldset>
<label>Location${customSelect("l", "Location", locationOptions)}</label>
<label>Salary package${customSelect("pm", "Salary package", packageOptions)}</label>
<label>Company${customSelect("c", "Company", companyOptions)}</label>
<fieldset><legend>Show</legend><label class="jx-ck"><input data-jx type="checkbox" name="el"><span>Only jobs I am eligible for</span></label><label class="jx-ck"><input data-jx type="checkbox" name="cl"><span>Include closed jobs</span></label></fieldset>
<button type="button" class="btn fill full" data-a="jsearch">${ico("filter")}Apply filters</button></aside></div></div>`;
  }
  var field = (e) => e;
  document.addEventListener("input", (e) => {
    const t = field(e.target);
    if (t && t.matches && t.matches("[data-jx]") && t.name == "q") {
      clearTimeout(t._d);
      t._d = setTimeout(() => ctl(t), 160);
    }
  });
  document.addEventListener("change", (e) => {
    const t = field(e.target);
    if (t && t.matches && t.matches("[data-jx]") && t.name != "q") ctl(t);
  });
  document.addEventListener("click", (e) => {
    const target = e.target, trigger = target.closest(".jx-select-trigger"), option = target.closest(".jx-select-option");
    if ($("#jx-filters.open") && !target.closest(".jx-filters") && !target.closest(".jx-ftog")) {
      closeFilters();
      e.preventDefault();
      return;
    }
    if (target.closest(".jx-filter-backdrop")) {
      closeFilters();
      return;
    }
    if (trigger) {
      const root = trigger.closest("[data-jx-select]");
      if (!root) return;
      const opening = !root.classList.contains("open");
      document.querySelectorAll(".jx-selectbox.open").forEach((item2) => {
        item2.classList.remove("open");
        item2.querySelector(".jx-select-trigger").setAttribute("aria-expanded", "false");
      });
      if (opening) {
        root.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
      }
      return;
    }
    if (option) {
      const root = option.closest("[data-jx-select]");
      if (!root) return;
      const input = root.querySelector("[data-jx]"), triggerButton = root.querySelector(".jx-select-trigger");
      if (!input || !triggerButton) return;
      input.value = option.dataset.value || "";
      root.classList.remove("open");
      triggerButton.setAttribute("aria-expanded", "false");
      input.dispatchEvent(new Event("change", { bubbles: true }));
      triggerButton.focus();
      return;
    }
    if (!target.closest("[data-jx-select]")) document.querySelectorAll(".jx-selectbox.open").forEach((item2) => {
      item2.classList.remove("open");
      item2.querySelector(".jx-select-trigger").setAttribute("aria-expanded", "false");
    });
  });
  document.addEventListener("keydown", (e) => {
    const target = e.target, trigger = target.closest(".jx-select-trigger"), option = target.closest(".jx-select-option");
    if (e.key == "Escape" && $("#jx-filters.open") && !option) {
      closeFilters();
      return;
    }
    if (trigger && (e.key == "ArrowDown" || e.key == "ArrowUp")) {
      e.preventDefault();
      const root = trigger.closest("[data-jx-select]");
      if (!root) return;
      document.querySelectorAll(".jx-selectbox.open").forEach((item2) => {
        item2.classList.remove("open");
        item2.querySelector(".jx-select-trigger").setAttribute("aria-expanded", "false");
      });
      root.classList.add("open");
      trigger.setAttribute("aria-expanded", "true");
      const options = [...root.querySelectorAll(".jx-select-option")], selected = options.findIndex((item2) => item2.getAttribute("aria-selected") == "true");
      options[e.key == "ArrowDown" ? (selected + 1 + options.length) % options.length : selected > 0 ? selected - 1 : options.length - 1].focus();
    } else if (option) {
      const root = option.closest("[data-jx-select]");
      if (!root) return;
      const options = [...root.querySelectorAll(".jx-select-option")], index = options.indexOf(option);
      let next = -1;
      if (e.key == "ArrowDown") next = (index + 1) % options.length;
      else if (e.key == "ArrowUp") next = (index - 1 + options.length) % options.length;
      else if (e.key == "Home") next = 0;
      else if (e.key == "End") next = options.length - 1;
      else if (e.key == "Escape") {
        e.preventDefault();
        root.classList.remove("open");
        root.querySelector(".jx-select-trigger").setAttribute("aria-expanded", "false");
        root.querySelector(".jx-select-trigger").focus();
      } else if (e.key == "Tab") {
        root.classList.remove("open");
        root.querySelector(".jx-select-trigger").setAttribute("aria-expanded", "false");
      }
      if (next >= 0) {
        e.preventDefault();
        options[next].focus();
      }
    }
  });
  var dragStartY = 0;
  var dragStartTime = 0;
  var draggingFilters = false;
  document.addEventListener("pointerdown", (e) => {
    const handle2 = e.target.closest(".jx-sheet-handle"), filters = $("#jx-filters.open");
    if (!handle2 || !filters || !matchMedia("(max-width: 640px)").matches) return;
    draggingFilters = true;
    dragStartY = e.clientY;
    dragStartTime = Date.now();
    filters.classList.add("dragging");
    handle2.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  document.addEventListener("pointermove", (e) => {
    if (!draggingFilters) return;
    const distance = Math.max(0, e.clientY - dragStartY);
    $("#jx-filters")?.style.setProperty("--jx-drag-y", `${distance}px`);
  });
  var finishFilterDrag = (e) => {
    if (!draggingFilters) return;
    draggingFilters = false;
    const distance = Math.max(0, e.clientY - dragStartY), elapsed = Math.max(1, Date.now() - dragStartTime);
    const filters = $("#jx-filters");
    filters?.classList.remove("dragging");
    if (distance > 90 || distance > 35 && distance / elapsed > 0.45) closeFilters();
    else filters?.style.removeProperty("--jx-drag-y");
  };
  document.addEventListener("pointerup", finishFilterDrag);
  document.addEventListener("pointercancel", finishFilterDrag);
  document.addEventListener("submit", (e) => {
    if (field(e.target).matches && field(e.target).matches("[data-jxform]")) {
      e.preventDefault();
      A.jsearch();
    }
  });
  function ctl(t) {
    const n = t.name, v = t.value, before = JSON.stringify(JF);
    if (n == "q") JF.q = v.trim();
    else if (n == "c") JF.c = v;
    else if (n == "l") JF.l = v;
    else if (n == "pm") JF.pm = +v;
    else if (n == "so") JF.so = v;
    else if (n == "ty1") {
      JF.ty = v && v != "*" ? [v] : [];
      JF.sv = false;
    } else if (n == "ty") {
      JF.ty = [...document.querySelectorAll("[data-jx][name=ty]")].filter((x) => x.checked).map((x) => x.value);
      JF.sv = false;
    } else if (n == "el") JF.el = t.checked;
    else if (n == "cl") JF.cl = t.checked;
    if (JSON.stringify(JF) === before) return;
    FV.p = 1;
    paint();
  }
  A.jtab = (d) => {
    JF.sv = d.v == "saved";
    JF.ty = d.v == "all" || d.v == "saved" ? [] : [d.v];
    FV.p = 1;
    paint();
  };
  A.jreset = () => {
    JF = fresh();
    FV.p = 1;
    paint();
  };
  A.jsearch = () => {
    FV.p = 1;
    paint();
    closeFilters();
    const t = $("#jx-top");
    t && t.scrollIntoView({ behavior: calm(), block: "start" });
  };
  A.jexplore = () => {
    const i = document.querySelector(".jx-search input");
    i && i.scrollIntoView({ behavior: calm(), block: "center" });
    i && i.focus({ preventScroll: true });
  };
  var filterScrollY = 0;
  function closeFilters() {
    const filters = $("#jx-filters");
    filters?.classList.remove("open");
    filters?.classList.remove("dragging");
    filters?.style.removeProperty("--jx-drag-y");
    filters?.setAttribute("role", "region");
    filters?.removeAttribute("aria-modal");
    document.querySelector(".jx")?.classList.remove("jx-filters-open");
    const wasLocked = document.body.classList.contains("jx-modal-open");
    document.body.classList.remove("jx-modal-open");
    document.documentElement.style.removeProperty("--jx-scroll-lock-top");
    if (wasLocked) window.scrollTo(0, filterScrollY);
    $(".jx-ftog")?.focus({ preventScroll: true });
  }
  A.jfilters = () => {
    const filters = $("#jx-filters"), opening = !filters.classList.contains("open");
    filters.classList.toggle("open", opening);
    $(".jx")?.classList.toggle("jx-filters-open", opening);
    const mobile = opening && matchMedia("(max-width: 640px)").matches;
    if (mobile) {
      filterScrollY = window.scrollY;
      document.documentElement.style.setProperty("--jx-scroll-lock-top", `-${filterScrollY}px`);
    }
    document.body.classList.toggle("jx-modal-open", mobile);
    filters.setAttribute("role", mobile ? "dialog" : "region");
    if (mobile) {
      filters.setAttribute("aria-modal", "true");
      $(".jx-fclose")?.focus();
    } else filters.removeAttribute("aria-modal");
  };
  A.jfiltersClose = closeFilters;
  function paintSaves() {
    document.querySelectorAll("[data-a=jsave]").forEach((b) => {
      const on = db.sv.includes(+b.dataset.id), lab = b.querySelector(".lab");
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
      if (lab) lab.textContent = on ? "Saved" : "Save job";
    });
  }
  A.jsave = async (d) => {
    const id = +d.id, on = !db.sv.includes(id);
    db.sv = on ? [...db.sv, id] : db.sv.filter((x) => x != id);
    paintSaves();
    const r = await call("POST", "/student/saved", { job: id, on }, on ? "Job saved" : "Removed from saved jobs", false);
    if (!r) {
      db.sv = on ? db.sv.filter((x) => x != id) : [...db.sv, id];
      paintSaves();
    }
    paint();
  };
  var lock = 0;
  var mark = (id) => document.querySelectorAll(".jd-tab").forEach((b) => b.classList.toggle("on", b.dataset.t == id));
  function follow() {
    if (Date.now() < lock) return;
    const tabs = [...document.querySelectorAll(".jd-tab")].map((b) => b.dataset.t);
    if (!tabs.length) return;
    let cur = tabs[0];
    document.querySelectorAll(".jd-main .jd-sec").forEach((x) => {
      if (tabs.includes(x.id) && x.getBoundingClientRect().top <= 180) cur = x.id;
    });
    mark(cur);
  }
  var ticking = false;
  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        follow();
      });
    }
  }, { passive: true });
  A.jgo = (d) => {
    const t = document.getElementById(d.t);
    if (!t) return;
    lock = Date.now() + 1e3;
    mark(d.t);
    t.scrollIntoView({ behavior: calm(), block: "start" });
  };
  A.jmore = (_d, b) => {
    const w = b.closest(".jd-skills"), all = w.classList.toggle("all");
    b.textContent = all ? "Show less" : b.dataset.label;
  };
  function renderJob(id, deps) {
    D = deps;
    const s = ME(), j = job(id);
    if (!j) return V404();
    const c = co(j.c), e = elig(s, j), a = db.apps.find((x) => x.s == s.id && x.j == j.id), ca = canApply(s, j), closed = left(j.dl) < 0;
    const points = j.ds.split("\n").map((x) => x.replace(/^\s*[-•*]\s*/, "").trim()).filter(Boolean), open3 = db.jobs.filter((x) => x.c == c.id && left(x.dl) >= 0).length;
    const skills = j.sk, show = 6, crit = (ok2, l, need, have) => `<li class="${ok2 ? "ok" : "no"}"><span class="jd-tick">${ico(ok2 ? "check" : "x")}</span><b>${l}</b><span>${need}</span><em>You: ${have}</em></li>`;
    const tabs = [["jd-overview", "info", "Overview"], ["jd-eligibility", "check", "Eligibility"], ["jd-description", "list", "Job description"]];
    if (j.bn.length) tabs.push(["jd-benefits", "gift", "Benefits"]);
    tabs.push(["jd-about", "building", "About company"]);
    const status = a ? `<a class="btn jd-go" href="#/track/${a.id}">${badge(a.st)}<span>View application status</span></a>` : closed ? '<button type="button" class="btn jd-go" disabled>Applications closed</button>' : `<button type="button" class="btn fill jd-go" data-a="apply" data-id="${j.id}" ${ca.ok ? "" : "disabled"}>${ico("send")}Apply now</button>`;
    const stat2 = (ic, v, l) => v ? `<div>${ico(ic)}<b>${esc(v)}</b><small>${l}</small></div>` : "";
    return `<div class="dx jd"><a class="jd-back" href="#/jobs">${ico("back")}Back to jobs</a>
<header class="jd-hero"><div class="jd-art" aria-hidden="true">${campus()}</div>${logo(c, "jd-logo")}
<div class="jd-ht"><h1>${esc(j.t)}${verified}</h1><p class="jd-co">${esc(c.n)}</p><div class="jd-chips"><span>${ico("bag")}${esc(j.ty)}</span><span>${ico("pin")}${esc(j.l)}</span><span>${ico("rupee")}${esc(j.pk)}</span></div></div>
<div class="jd-flags">${flagHTML(j)}<span class="jd-due${!closed && left(j.dl) <= 7 ? " soon" : ""}">${ico("clock")}${due(j)}</span></div></header>
<nav class="jd-tabs" aria-label="Job sections">${m(tabs, (t, i) => `<button type="button" class="jd-tab${i ? "" : " on"}" data-a="jgo" data-t="${t[0]}">${ico(t[1])}${t[2]}</button>`)}</nav>
<div class="jd-grid"><div class="jd-main">
<section class="jd-sec" id="jd-overview"><h2>${ico("info")}Job overview</h2><p>${esc(c.n)} is hiring ${/^[aeiou]/i.test(j.t) ? "an" : "a"} ${esc(j.t)} for its ${esc(j.l)} office. This is a ${esc(j.ty.toLowerCase())} role open to students from ${esc(j.d.join(", "))} who meet the eligibility criteria below.</p>
<div class="jd-tiles"><div>${ico("layers")}<small>Experience</small><b>${esc(j.ex || "Freshers")}</b></div><div>${ico("cap")}<small>Qualification</small><b>${esc(j.ql || j.d.join(", "))}</b></div><div>${ico("rupee")}<small>Salary package</small><b>${esc(j.pk)}</b></div><div>${ico("pin")}<small>Location</small><b>${esc(j.l)}</b></div></div>
<h3>${ico("code")}Key skills required</h3><div class="jd-skills">${m(skills, (k, i) => `<span class="${D.has(s, k) ? "ok" : ""}${i >= show ? " x" : ""}">${D.has(s, k) ? "\u2713 " : ""}${esc(k)}</span>`)}${skills.length > show ? `<button type="button" class="jd-more" data-a="jmore" data-label="+${skills.length - show} more">+${skills.length - show} more</button>` : ""}</div></section>
<section class="jd-sec" id="jd-eligibility"><h2>${ico("check")}Eligibility</h2><div class="res ${e.ok ? "ok" : "no"}">${e.ok ? "\u2714 You meet the listed criteria" : "\u2716 Your profile does not meet all listed criteria. You can still apply; the recruiter and placement cell will review your application."}</div>
<ul class="jd-crit">${crit(e.c.cr, "Department", esc(j.d.join(", ")), esc(s.d))}${crit(e.c.pc, "Graduation %", "Min " + j.min + "%", s.pct + "%")}${j.m10 ? crit(e.c.p10, "10th %", "Min " + j.m10 + "%", (s.p10 || 0) + "%") : ""}${j.m12 ? crit(e.c.p12, "12th / diploma %", "Min " + j.m12 + "%", (s.p12 || 0) + "%") : ""}${crit(e.c.bk, "Backlogs", "Max " + (j.mb || 0), String(s.bk || 0))}${crit(e.c.sk, "Skills match", "At least 60%", e.m + "%")}</ul>
${e.miss.length ? `<p class="jd-miss">Missing skills: ${esc(e.miss.join(", "))}. <a href="#/skills"><b>Add skills to your profile</b></a></p>` : ""}</section>
<section class="jd-sec" id="jd-description"><h2>${ico("list")}Job description</h2>${points.length > 1 ? `<ul class="jd-points">${m(points, (p) => `<li>${esc(p)}</li>`)}</ul>` : `<p>${esc(points[0] || "The company has not added a description yet.")}</p>`}</section>
${j.bn.length ? `<section class="jd-sec" id="jd-benefits"><h2>${ico("gift")}Benefits</h2><ul class="jd-ben">${m(j.bn, (b) => `<li>${ico("check")}${esc(b)}</li>`)}</ul></section>` : ""}
<section class="jd-sec" id="jd-dates"><h2>${ico("cal")}Important dates</h2><div class="jd-dates"><div class="g"><small>Application start date</small><b>${fd(j.sd)}</b></div><div class="r"><small>Last date to apply</small><b>${fd(j.dl)}</b></div><div class="b"><small>Interview date</small><b>${j.ivd ? fd(j.ivd) : "To be announced"}</b></div></div></section></div>
<aside class="jd-aside"><section class="jd-about jd-sec" id="jd-about"><h2>${ico("building")}About ${esc(c.n)}</h2><div class="jd-ab"><div class="jd-abh">${logo(c, "jd-ablogo")}<div><h3>${esc(c.n)}${verified}</h3>${c.tg ? `<p>${esc(c.tg)}</p>` : ""}</div></div>${c.ab ? `<p class="jd-abt">${esc(c.ab)}</p>` : ""}
<div class="jd-cs">${stat2("users", c.em, "Employees")}${stat2("globe", c.ct, "Countries")}${stat2("bag", String(open3), "Open jobs")}</div>
${c.w ? `<a class="btn full" href="${esc(c.w)}" target="_blank" rel="noopener noreferrer">Visit company website ${ico("ext")}</a>` : ""}</div></section>
<section class="jd-apply"><h2>${ico("send")}Ready to apply?</h2><p>Don\u2019t miss this opportunity to kickstart your career with ${esc(c.n)}!</p>${status}
<button type="button" class="btn jd-savebtn${db.sv.includes(j.id) ? " on" : ""}" data-a="jsave" data-id="${j.id}" aria-pressed="${db.sv.includes(j.id)}">${ico("bookmark")}<span class="lab">${db.sv.includes(j.id) ? "Saved" : "Save job"}</span></button>
${!a && !closed && !ca.ok ? `<p class="jd-why">${esc(ca.m)} ${s.rs ? "" : '<a href="#/resume"><b>Go to resume</b></a>'}</p>` : ""}</section></aside></div></div>`;
  }

  // src/resources.ts
  var TYPES2 = ["All resources", "Guides", "Courses", "Templates", "Tools", "Articles"];
  var ICONS = { Guide: "\u25A3", Course: "\u25A4", Template: "\u25A7", Tool: "\u2318", Article: "\u2726", "Study Material": "\u25A5", Video: "\u25B6" };
  var activeType = "All resources";
  var activeCategory = "All categories";
  var query = "";
  var resources = () => db.resources || [];
  var typeMatch = (r) => activeType === "All resources" || (activeType === "Guides" ? ["Guide", "Study Material"].includes(r.ty) : r.ty === activeType.slice(0, -1) || r.ty === activeType);
  function cards(rows2) {
    if (!rows2.length) return '<div class="cr-empty"><span>\u2315</span><h3>No resources found</h3><p>Try a different search or category.</p></div>';
    return m(rows2, (r) => `<article class="cr-card"><div class="cr-card-art ${r.ty.toLowerCase().replace(/\s/g, "-")}"><span>${ICONS[r.ty] || "\u25A4"}</span><small>${esc(r.ty)}</small></div><div class="cr-card-content"><div class="cr-card-meta"><span>${esc(r.cat)}</span><span class="cr-kind">${esc(r.ty)}</span></div><h3>${esc(r.t)}</h3><p>${esc(r.ds || "Explore this resource to build your career skills.")}</p>${r.tags?.length ? `<div class="cr-tags">${m(r.tags.slice(0, 3), (t) => `<span>${esc(t)}</span>`)}</div>` : ""}<div class="cr-card-foot"><span>${r.file ? `\u25A7 ${esc((r.fn || "File").split(".").pop()?.toUpperCase() || "FILE")}` : "\u2197 External link"}${r.dl ? ` \xB7 ${new Intl.NumberFormat("en-IN").format(r.dl)} opens` : ""}</span><button class="btn fill sm" data-a="resourceOpen" data-id="${r.id}">${r.ty === "Tool" ? "Open tool" : "Explore"} <b>\u2192</b></button></div></div></article>`);
  }
  function renderCards() {
    const all = resources().filter((r) => typeMatch(r) && (!activeCategory || activeCategory === "All categories" || r.cat === activeCategory) && (!query || `${r.t} ${r.ds} ${r.cat} ${r.ty} ${(r.tags || []).join(" ")}`.toLowerCase().includes(query)));
    const grid = $("#cr-grid");
    if (grid) grid.innerHTML = cards(all);
    const count = $("#cr-count");
    if (count) count.textContent = `${all.length} resource${all.length === 1 ? "" : "s"}`;
  }
  function renderCareerResources() {
    activeType = "All resources";
    activeCategory = "All categories";
    query = "";
    const cats = [...new Set(resources().map((r) => r.cat))];
    const featured = resources().slice().sort((a, b) => (b.dl || 0) - (a.dl || 0))[0];
    return `<div class="cr-page"><section class="cr-hero"><div class="cr-hero-copy"><span class="cr-eyebrow"><i></i> YOUR CAREER, YOUR NEXT STEP</span><h1>Resources to help<br>you <em>move forward.</em></h1><p>Explore hand-picked guides, courses, templates and tools to help you learn, prepare and get hired.</p><div class="cr-hero-stats"><span><b>${resources().length}</b> useful resources</span><i></i><span><b>${cats.length}</b> categories</span></div></div><div class="cr-hero-art" aria-hidden="true"><div class="cr-orbit cr-orbit-one"></div><div class="cr-orbit cr-orbit-two"></div><div class="cr-hero-book">\u2727<small>LEARN<br>GROW<br>THRIVE</small></div><span class="cr-float cr-float-one">\u2197</span><span class="cr-float cr-float-two">\u2726</span><span class="cr-float cr-float-three">\u2318</span></div><div class="cr-hero-bottom"><span>\u2726 &nbsp;Curated for your career journey</span><span>Find your next opportunity to grow &nbsp;\u2192</span></div></section>
<div class="cr-explore"><div class="cr-main"><div class="cr-heading"><div><span class="cr-kicker">LEARN SOMETHING NEW</span><h2>Explore career resources</h2><p>Everything you need to feel ready for what's next.</p></div><label class="cr-search"><span>\u2315</span><input id="cr-search" type="search" placeholder="Search resources..." aria-label="Search resources"><kbd>Search</kbd></label></div>
<section class="cr-categories"><div class="cr-label-row"><h3>Browse by category</h3><span>${cats.length} categories</span></div><div class="cr-category-list"><button class="cr-category on" data-category="All categories"><span>\u2726</span>All resources</button>${m(cats, (c) => `<button class="cr-category" data-category="${esc(c)}"><span>${c === "Courses" ? "\u25A4" : c === "Tools" ? "\u2318" : c === "Articles" ? "\u2727" : "\u25A3"}</span>${esc(c)}</button>`)}</div></section>
<div class="cr-tabs" role="tablist" aria-label="Resource types">${m(TYPES2, (t) => `<button role="tab" aria-selected="${t === "All resources"}" class="${t === "All resources" ? "on" : ""}" data-type="${esc(t)}">${esc(t)}</button>`)}</div>
<div class="cr-result-head"><h3>Learning library</h3><span id="cr-count">${resources().length} resource${resources().length === 1 ? "" : "s"}</span></div><div class="cr-grid" id="cr-grid">${cards(resources())}</div></div>
<aside class="cr-side"><section class="cr-side-card cr-featured"><span class="cr-side-kicker">FEATURED RESOURCE</span>${featured ? `<div class="cr-feature-icon">${ICONS[featured.ty] || "\u25A4"}</div><span class="cr-feature-cat">${esc(featured.cat)}</span><h3>${esc(featured.t)}</h3><p>${esc(featured.ds || "A hand-picked resource to support your next career step.")}</p><button class="cr-text-link" data-a="resourceOpen" data-id="${featured.id}">Explore resource <b>\u2192</b></button>` : "<h3>Coming soon</h3><p>New learning resources will appear here.</p>"}</section><section class="cr-side-card cr-tip"><div class="cr-tip-icon">\u2726</div><div><h3>Make it count</h3><p>Set aside 20 minutes to explore one new resource today. Small steps add up.</p></div></section><a class="cr-help" href="#/profile">Ready to apply? Make sure your resume is up to date <b>\u2192</b></a></aside></div></div>`;
  }
  A.resourceOpen = async (data) => {
    const resource = resources().find((r) => r.id === +data.id);
    if (!resource) return toast("This resource is no longer available.");
    const tab = window.open("about:blank", "_blank");
    const result = await call("POST", `/student/resources/${resource.id}/open`, {}, void 0, false);
    if (!result) {
      tab?.close();
      return;
    }
    const url = media(result.url);
    if (!url) {
      tab?.close();
      return toast("This resource is not available.");
    }
    if (tab) {
      tab.opener = null;
      tab.location.href = url;
    } else location.href = url;
    const updated = resources().find((r) => r.id === resource.id);
    if (updated) updated.dl = result.downloads;
    renderCards();
  };
  document.addEventListener("input", (e) => {
    const target = e.target;
    if (target.id === "cr-search") {
      query = target.value.trim().toLowerCase();
      renderCards();
    }
  });
  document.addEventListener("click", (e) => {
    const target = e.target.closest("[data-type],[data-category]");
    if (!target) return;
    if (target.dataset.type) {
      activeType = target.dataset.type;
      document.querySelectorAll("[data-type]").forEach((x) => {
        x.classList.toggle("on", x.dataset.type === activeType);
        x.setAttribute("aria-selected", String(x.dataset.type === activeType));
      });
    }
    if (target.dataset.category) {
      activeCategory = target.dataset.category;
      document.querySelectorAll("[data-category]").forEach((x) => x.classList.toggle("on", x.dataset.category === activeCategory));
    }
    renderCards();
  });

  // src/extras.ts
  var me = () => db.st[0];
  var svg = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  var I = {
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    cal: '<rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M8 2v4m8-4v4M3 10h18"/>',
    flag: '<path d="M5 21V4m0 0h12l-2 4 2 4H5"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="8" r="3.5"/><path d="M21 21v-2a4 4 0 0 0-3-3.9M16 4.2a3.5 3.5 0 0 1 0 6.6"/>',
    down: '<path d="M12 3v12m-5-5 5 5 5-5M5 21h14"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    chev: '<path d="m9 5 7 7-7 7"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
    job: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>'
  };
  var logo2 = (c, cls = "xp-logo") => c && c.lg ? `<span class="${cls}"><img src="${esc(media(c.lg))}" alt=""></span>` : `<span class="${cls} ph">${esc((c?.n || "?").slice(0, 1).toUpperCase())}</span>`;
  var pad2 = (n) => String(n).padStart(2, "0");
  var keyOf = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  var todayKey = () => keyOf(/* @__PURE__ */ new Date());
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var isUrl = (s) => /^https?:\/\//i.test(s.trim());
  function parseTime(tm) {
    const x = /^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i.exec((tm || "").trim());
    if (!x) return null;
    let h = +x[1];
    const ap = (x[3] || "").toUpperCase();
    if (ap === "PM" && h < 12) h += 12;
    if (ap === "AM" && h === 12) h = 0;
    return [h, +x[2]];
  }
  function events() {
    const s = me(), now = Date.now(), out = [];
    db.iv.forEach((i) => {
      const a = db.apps.find((x) => x.id == i.a);
      if (!a) return;
      const j = job(a.j), c = co(j.c), d = new Date(i.at);
      out.push({
        id: "i" + i.id,
        kind: "interview",
        key: keyOf(d),
        at: i.at,
        title: i.r,
        sub: `${j.t} \xB7 ${c.n}`,
        time: d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }),
        place: i.lc,
        mode: i.md,
        ref: i.id,
        past: i.at < now
      });
    });
    db.dr.forEach((d) => {
      const c = co(d.c), t = parseTime(d.tm), when2 = /* @__PURE__ */ new Date(d.dt + "T00:00:00");
      if (t) when2.setHours(t[0], t[1]);
      out.push({
        id: "d" + d.id,
        kind: "drive",
        key: d.dt,
        at: +when2,
        title: d.t,
        sub: c?.n || "Placement drive",
        time: d.tm,
        place: d.vn,
        mode: d.md,
        ref: d.id,
        badge: db.dg.includes(d.id) ? "Registered" : "",
        past: d.dt < todayKey()
      });
    });
    db.jobs.forEach((j) => {
      if (left(j.dl) < 0 || db.apps.some((a) => a.j == j.id)) return;
      if (!db.sv.includes(j.id) && !elig(s, j).ok) return;
      const c = co(j.c);
      out.push({
        id: "j" + j.id,
        kind: "deadline",
        key: j.dl,
        at: +/* @__PURE__ */ new Date(j.dl + "T23:59:00"),
        title: `Apply by: ${j.t}`,
        sub: c?.n || "",
        time: "",
        place: j.l,
        mode: "",
        ref: j.id,
        badge: db.sv.includes(j.id) ? "Saved" : "",
        past: false
      });
    });
    return out.sort((a, b) => a.at - b.at);
  }
  var cal = { y: 0, m: 0, sel: "", f: { interview: true, drive: true, deadline: true } };
  var KIND_LABEL = { interview: "Interviews", drive: "Drives", deadline: "Deadlines" };
  var KIND_ICON = { interview: I.users, drive: I.flag, deadline: I.clock };
  var visible = () => events().filter((e) => cal.f[e.kind]);
  function eventCard(e) {
    const online = /online|phone|hybrid/i.test(e.mode);
    const joinable = isUrl(e.place);
    const when2 = e.kind === "deadline" ? `Closes ${fd(e.key)}` : [fd(e.key), e.time].filter(Boolean).join(" \xB7 ");
    const drive = e.kind === "drive" ? db.dr.find((d) => d.id == e.ref) : null;
    const registered = drive && db.dg.includes(drive.id);
    const open3 = drive && todayKey() <= (drive.rb || drive.dt);
    const okDept = drive && (!drive.d.length || drive.d.includes(me().d));
    let action2 = "";
    if (drive && !e.past) {
      action2 = registered ? open3 ? `<button class="btn sm dn" data-a="drUn" data-id="${drive.id}">Cancel registration</button>` : '<span class="b selected">Registered</span>' : !okDept ? `<span class="xp-note">Not open to ${esc(me().d)}</span>` : open3 ? `<button class="btn fill sm" data-a="drReg" data-id="${drive.id}">Register</button>` : '<span class="b inactive">Registration closed</span>';
    }
    if (e.kind === "deadline") action2 = `<a class="btn sm" href="#/job/${e.ref}">View job</a>`;
    return `<article class="xp-ev k-${e.kind} ${e.past ? "past" : ""}">
    <span class="xp-ev-ic">${svg(KIND_ICON[e.kind])}</span>
    <div class="xp-ev-b">
      <div class="xp-ev-h"><h4>${esc(e.title)}</h4>${e.badge && e.kind !== "drive" ? `<span class="b applied">${esc(e.badge)}</span>` : ""}${e.past && e.kind !== "deadline" ? '<span class="b inactive">Completed</span>' : ""}</div>
      <p>${esc(e.sub)}</p>
      <div class="xp-ev-m"><span>${svg(I.cal)}${esc(when2)}</span>${e.place ? `<span>${svg(online ? I.video : I.pin)}${joinable ? `<a href="${esc(e.place)}" target="_blank" rel="noopener">Join link</a>` : esc(e.place)}</span>` : ""}${e.mode ? `<span class="xp-chip">${esc(e.mode)}</span>` : ""}</div>
      ${drive && drive.ds ? `<p class="xp-ev-d">${esc(drive.ds)}</p>` : ""}
    </div>
    <div class="xp-ev-a">${action2}${e.kind !== "deadline" && !e.past ? `<button class="xp-ics" data-a="ics" data-id="${e.id}" aria-label="Add to my calendar" title="Add to my calendar">${svg(I.down)}</button>` : ""}</div>
  </article>`;
  }
  function monthHtml() {
    const first = new Date(cal.y, cal.m, 1), start2 = new Date(cal.y, cal.m, 1 - first.getDay());
    const byDay = /* @__PURE__ */ new Map();
    visible().forEach((e) => {
      const l = byDay.get(e.key) || [];
      if (!l.includes(e.kind)) l.push(e.kind);
      byDay.set(e.key, l);
    });
    let cells = "";
    for (let i = 0; i < 42; i++) {
      const d = new Date(start2.getFullYear(), start2.getMonth(), start2.getDate() + i), k = keyOf(d), kinds = byDay.get(k) || [];
      cells += `<button type="button" class="xp-day ${d.getMonth() !== cal.m ? "out" : ""} ${k === todayKey() ? "today" : ""} ${k === cal.sel ? "sel" : ""}" data-a="calDay" data-k="${k}" aria-label="${d.toDateString()}${kinds.length ? ", " + kinds.length + " event type(s)" : ""}"><b>${d.getDate()}</b><span>${kinds.map((x) => `<i class="k-${x}"></i>`).join("")}</span></button>`;
    }
    return `<div class="xp-cal-h"><h3>${MONTHS[cal.m]} <small>${cal.y}</small></h3><div class="xp-cal-nav"><button class="ib" data-a="calPrev" aria-label="Previous month">${svg('<path d="m15 5-7 7 7 7"/>')}</button><button class="btn sm" data-a="calToday">Today</button><button class="ib" data-a="calNext" aria-label="Next month">${svg(I.chev)}</button></div></div>
  <div class="xp-wk">${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((x) => `<span>${x}</span>`).join("")}</div>
  <div class="xp-grid">${cells}</div>
  <div class="xp-legend">${Object.keys(KIND_LABEL).map((k) => `<button type="button" class="xp-lg k-${k} ${cal.f[k] ? "on" : ""}" data-a="calFilter" data-k="${k}" aria-pressed="${cal.f[k]}"><i></i>${KIND_LABEL[k]}</button>`).join("")}</div>`;
  }
  function dayHtml() {
    const list = visible().filter((e) => e.key === cal.sel);
    const label = cal.sel === todayKey() ? "Today" : fd(cal.sel);
    return `<h3>${esc(label)}<small>${list.length ? `${list.length} event${list.length > 1 ? "s" : ""}` : ""}</small></h3>${list.length ? m(list, eventCard) : `<div class="xp-empty">${svg(I.cal)}<b>Nothing scheduled</b><p>Pick another date, or check the upcoming list below.</p></div>`}`;
  }
  function upcomingHtml() {
    const now = Date.now(), list = visible().filter((e) => !e.past && e.at >= now - 36e5 && e.kind !== "deadline").slice(0, 6);
    return list.length ? m(list, eventCard) : `<div class="xp-empty">${svg(I.cal)}<b>No upcoming interviews or drives</b><p>When the placement cell schedules one for you, it will appear here.</p></div>`;
  }
  function prepHtml() {
    const next = events().find((e2) => e2.kind === "interview" && !e2.past);
    if (!next) return "";
    const iv = db.iv.find((i) => "i" + i.id == next.id), a = db.apps.find((x) => x.id == iv.a), j = job(a.j), e = elig(me(), j);
    const days = Math.max(0, Math.ceil((next.at - Date.now()) / 864e5));
    const steps = [
      `Read the job description for <b>${esc(j.t)}</b> once more and note 3 projects that match it.`,
      e.miss.length ? `Revise these skills the role asks for: <b>${e.miss.map(esc).join(", ")}</b>.` : "You match every listed skill. Practise explaining each with one real example.",
      /online|phone/i.test(next.mode) ? "Test your internet, camera and microphone, and keep a quiet room ready." : "Carry two printed resumes, your college ID and certificates.",
      "Prepare a 60 second introduction and two questions to ask the interviewer."
    ];
    return `<section class="pn xp-prep"><div class="xp-prep-h"><span class="xp-pill">${days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`}</span><h3>Get ready for ${esc(next.title)}</h3><p class="mu">${esc(next.sub)}</p></div><ol class="xp-steps">${m(steps, (s) => `<li>${s}</li>`)}</ol><a class="btn sm" href="#/resources">Open interview resources</a></section>`;
  }
  function drivesHtml() {
    const t = todayKey(), up = db.dr.filter((d) => d.dt >= t), past = db.dr.filter((d) => d.dt < t).slice(-3).reverse();
    const card2 = (d) => {
      const c = co(d.c), reg = db.dg.includes(d.id), open3 = t <= (d.rb || d.dt), ok2 = !d.d.length || d.d.includes(me().d), isPast = d.dt < t;
      const act = isPast ? '<span class="b inactive">Completed</span>' : reg ? open3 ? `<button class="btn sm dn" data-a="drUn" data-id="${d.id}">Cancel</button>` : '<span class="b selected">Registered</span>' : !ok2 ? '<span class="xp-note">Not for your department</span>' : open3 ? `<button class="btn fill sm" data-a="drReg" data-id="${d.id}">Register</button>` : '<span class="b inactive">Closed</span>';
      return `<article class="xp-drive ${isPast ? "past" : ""}">${logo2(c)}<div class="xp-drive-b"><h4>${esc(d.t)}</h4><p>${esc(c?.n || "")}</p><div class="xp-ev-m"><span>${svg(I.cal)}${fd(d.dt)}${d.tm ? " \xB7 " + esc(d.tm) : ""}</span>${d.vn ? `<span>${svg(I.pin)}${esc(d.vn)}</span>` : ""}<span class="xp-chip">${esc(d.md)}</span></div>${reg && !isPast ? '<span class="b selected xp-reg">You are registered</span>' : ""}${!isPast && d.rb && !reg ? `<small class="mu">Register by ${fd(d.rb)}</small>` : ""}</div><div class="xp-drive-a">${act}</div></article>`;
    };
    return up.length || past.length ? m(up, card2) + (past.length ? `<p class="xp-sub">Recently completed</p>` + m(past, card2) : "") : `<div class="xp-empty">${svg(I.flag)}<b>No drives announced yet</b><p>Placement drives posted by the admin will show up here.</p></div>`;
  }
  function refresh() {
    const w = $("#cal-wrap");
    if (!w) return;
    w.innerHTML = monthHtml();
    $("#cal-day").innerHTML = dayHtml();
    $("#xp-up").innerHTML = upcomingHtml();
    $("#xp-drives").innerHTML = drivesHtml();
  }
  function stat(icon, n, l, c) {
    return `<div class="xp-stat ${c}"><span>${svg(icon)}</span><div><b>${n}</b><small>${l}</small></div></div>`;
  }
  function renderInterviews() {
    const now = /* @__PURE__ */ new Date();
    cal.y = now.getFullYear();
    cal.m = now.getMonth();
    cal.sel = todayKey();
    cal.f = { interview: true, drive: true, deadline: true };
    const ev = events(), nextIv = ev.find((e) => e.kind === "interview" && !e.past);
    const weekAhead = ev.filter((e) => !e.past && e.kind !== "deadline" && e.at < Date.now() + 7 * 864e5).length;
    const nextText = nextIv ? (() => {
      const d = Math.ceil((nextIv.at - Date.now()) / 864e5);
      return d <= 0 ? "Today" : d === 1 ? "Tomorrow" : `${d} days`;
    })() : "-";
    return `<div class="xp-page">
  ${head("Interviews & Calendar", "Your interviews, campus drives and application deadlines in one place")}
  <div class="xp-stats">${stat(I.users, ev.filter((e) => e.kind === "interview" && !e.past).length, "Upcoming interviews", "p")}${stat(I.flag, db.dg.filter((id) => db.dr.some((d) => d.id == id && d.dt >= todayKey())).length, "Drives registered", "g")}${stat(I.clock, nextText, "Next interview in", "o")}${stat(I.cal, weekAhead, "Events this week", "b")}</div>
  <div class="xp-split">
    <section class="pn xp-calbox"><div id="cal-wrap">${monthHtml()}</div></section>
    <section class="pn xp-day-panel" id="cal-day">${dayHtml()}</section>
  </div>
  ${prepHtml()}
  <div class="xp-split two">
    <section class="xp-col"><div class="xp-col-h"><h3>Upcoming interviews & drives</h3></div><div id="xp-up">${upcomingHtml()}</div></section>
    <section class="xp-col"><div class="xp-col-h"><h3>Placement drives</h3><span class="mu">Register to get updates</span></div><div id="xp-drives">${drivesHtml()}</div></section>
  </div></div>`;
  }
  A.calPrev = () => {
    const d = new Date(cal.y, cal.m - 1, 1);
    cal.y = d.getFullYear();
    cal.m = d.getMonth();
    refresh();
  };
  A.calNext = () => {
    const d = new Date(cal.y, cal.m + 1, 1);
    cal.y = d.getFullYear();
    cal.m = d.getMonth();
    refresh();
  };
  A.calToday = () => {
    const n = /* @__PURE__ */ new Date();
    cal.y = n.getFullYear();
    cal.m = n.getMonth();
    cal.sel = todayKey();
    refresh();
  };
  A.calDay = (d) => {
    cal.sel = d.k;
    const dt = /* @__PURE__ */ new Date(d.k + "T00:00:00");
    if (dt.getMonth() !== cal.m) {
      cal.y = dt.getFullYear();
      cal.m = dt.getMonth();
    }
    refresh();
    if (matchMedia("(max-width:900px)").matches) $("#cal-day")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };
  A.calFilter = (d) => {
    cal.f[d.k] = !cal.f[d.k];
    refresh();
  };
  A.drReg = async (d) => {
    if (await call("POST", `/student/drives/${d.id}/register`, void 0, "You are registered for this drive", false)) refresh();
  };
  A.drUn = (d) => ask("Cancel your registration for this drive?", async () => {
    if (await call("DELETE", `/student/drives/${d.id}/register`, void 0, "Registration cancelled", false)) refresh();
  });
  A.ics = (d) => {
    const e = events().find((x) => x.id == d.id);
    if (!e) return;
    const start2 = new Date(e.at), end = new Date(e.at + (e.kind === "drive" ? 2 : 1) * 36e5);
    const f = (x) => `${x.getFullYear()}${pad2(x.getMonth() + 1)}${pad2(x.getDate())}T${pad2(x.getHours())}${pad2(x.getMinutes())}00`;
    const t = (s) => s.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//CareerTrack//EN",
      "BEGIN:VEVENT",
      `UID:${e.id}@careertrack`,
      `DTSTAMP:${f(/* @__PURE__ */ new Date())}`,
      `DTSTART:${f(start2)}`,
      `DTEND:${f(end)}`,
      `SUMMARY:${t(e.title)} - ${t(e.sub)}`,
      `LOCATION:${t(e.place)}`,
      "BEGIN:VALARM",
      "TRIGGER:-PT60M",
      "ACTION:DISPLAY",
      "DESCRIPTION:Starts in 1 hour",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "careertrack-event.ics";
    document.body.append(a);
    a.click();
    a.remove();
    toast("Added to a calendar file. Open it to save the reminder.");
  };
  var coSort = "jobs";
  var openJobs = (c) => db.jobs.filter((j) => j.c == c.id && left(j.dl) >= 0);
  function companyList() {
    const q = (FV.q || "").toLowerCase().trim();
    const list = db.cos.filter((c) => c.s !== "Inactive" && (!q || `${c.n} ${c.tg} ${c.ab}`.toLowerCase().includes(q) || db.jobs.some((j) => j.c == c.id && `${j.t} ${j.cat}`.toLowerCase().includes(q)))).filter((c) => FV.show !== "hiring" || openJobs(c).length).sort((a, b) => coSort === "name" ? a.n.localeCompare(b.n) : openJobs(b).length - openJobs(a).length || a.n.localeCompare(b.n));
    if (!list.length) return `<div class="xp-empty">${svg(I.job)}<b>No companies match</b><p>Try a different name or clear the filters.</p></div>`;
    return `<div class="xp-cos">${m(list, (c) => {
      const n = openJobs(c).length, applied = db.apps.filter((a) => job(a.j)?.c == c.id).length;
      return `<a class="xp-co" href="#/companies/${c.id}">${logo2(c, "xp-logo lg")}<div class="xp-co-b"><h4>${esc(c.n)}</h4><p>${esc(c.tg || "Hiring partner")}</p></div>
      <div class="xp-co-m"><span class="${n ? "hot" : ""}">${n ? `${n} open role${n > 1 ? "s" : ""}` : "No open roles"}</span>${applied ? `<span class="b applied">Applied</span>` : ""}</div>
      <div class="xp-co-f">${c.em ? `<span>${svg(I.users)}${esc(c.em)}</span>` : ""}${c.ct ? `<span>${svg(I.globe)}${esc(c.ct)} countries</span>` : ""}<em>${svg(I.chev)}</em></div></a>`;
    })}</div>`;
  }
  function companyDetail(id) {
    const c = db.cos.find((x) => x.id == +id);
    if (!c) return `<div class="e404"><b>404</b><h2>Company not found</h2><a class="btn fill" href="#/companies">All companies</a></div>`;
    const jobs = openJobs(c), s = me(), t = todayKey();
    const drives = db.dr.filter((d) => d.c == c.id && d.dt >= t);
    const hist = db.jobs.filter((j) => j.c == c.id && left(j.dl) < 0).length;
    return `<div class="xp-page"><a class="mu xp-back" href="#/companies">\u2190 All companies</a>
  <section class="pn xp-cohead">${logo2(c, "xp-logo xl")}<div class="xp-cohead-b"><h1>${esc(c.n)}</h1><p>${esc(c.tg || "Hiring partner of the placement cell")}</p>
    <div class="xp-ev-m">${c.em ? `<span>${svg(I.users)}${esc(c.em)} employees</span>` : ""}${c.ct ? `<span>${svg(I.globe)}${esc(c.ct)} countries</span>` : ""}${c.w ? `<span>${svg(I.link)}<a href="${esc(c.w)}" target="_blank" rel="noopener">Website</a></span>` : ""}</div></div></section>
  <div class="xp-stats three">${stat(I.job, jobs.length, "Open roles", "p")}${stat(I.flag, drives.length, "Upcoming drives", "g")}${stat(I.clock, hist, "Past openings", "o")}</div>
  <div class="xp-split two"><section class="pn"><h3>About ${esc(c.n)}</h3><p class="xp-about">${esc(c.ab || "The placement cell has not added a company description yet.")}</p></section>
  <section class="pn"><h3>Upcoming drives</h3>${drives.length ? m(drives, (d) => `<div class="xp-mini"><b>${esc(d.t)}</b><span>${fd(d.dt)}${d.tm ? " \xB7 " + esc(d.tm) : ""}</span></div>`) + '<a class="btn sm" href="#/interviews">Open calendar</a>' : '<p class="mu">No drives announced for this company right now.</p>'}</section></div>
  <h3 class="xp-h">Open roles</h3>
  ${jobs.length ? `<div class="xp-jobs">${m(jobs, (j) => {
      const e = elig(s, j), a = db.apps.find((x) => x.j == j.id && x.s == s.id), r = left(j.dl);
      return `<a class="xp-job" href="#/job/${j.id}"><div><h4>${esc(j.t)}</h4><p>${esc(j.l)} \xB7 ${esc(j.ty)} \xB7 ${esc(j.pk)}</p><div class="xp-tags">${m(j.sk.slice(0, 5), (k) => `<span class="${s.sk.some((x) => x.toLowerCase() == k.toLowerCase()) ? "ok" : ""}">${esc(k)}</span>`)}</div></div>
      <div class="xp-job-r"><b>${e.m}%</b><small>skill match</small>${a ? `<span class="b applied">${esc(a.st)}</span>` : e.ok ? `<span class="b selected">Eligible</span>` : '<span class="b inactive">Not eligible</span>'}<small class="mu">${r === 0 ? "Last day" : r + " day" + (r > 1 ? "s" : "") + " left"}</small></div></a>`;
    })}</div>` : `<div class="xp-empty">${svg(I.job)}<b>No open roles right now</b><p>You will get a notification when ${esc(c.n)} posts a new job.</p></div>`}</div>`;
  }
  function renderCompanies(id) {
    if (id) return companyDetail(id);
    coSort = "jobs";
    ui.LF = companyList;
    const active = db.cos.filter((c) => c.s !== "Inactive"), hiring = active.filter((c) => openJobs(c).length).length;
    return `<div class="xp-page">${head("Company Directory", "Explore the companies that recruit from your campus")}
  <div class="xp-stats three">${stat(I.job, active.length, "Hiring partners", "p")}${stat(I.flag, hiring, "Hiring right now", "g")}${stat(I.clock, db.jobs.filter((j) => left(j.dl) >= 0).length, "Open roles", "o")}</div>
  <div class="xp-bar"><div class="xp-search">${svg('<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>')}<input class="fl" name="q" type="search" placeholder="Search company, role or category" value="${esc(FV.q)}" aria-label="Search companies"></div>
  <div class="xp-seg" role="group" aria-label="Filter"><button class="fl on" data-n="show" data-v="" type="button">All</button><button class="fl" data-n="show" data-v="hiring" type="button">Hiring now</button></div></div>
  <div id="lst">${companyList()}</div></div>`;
  }

  // src/ai.ts
  var svg2 = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  var I2 = {
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    dot: '<circle cx="12" cy="12" r="8"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
    doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8m-8 4h5"/>',
    flag: '<path d="M5 21V4m0 0h12l-2 4 2 4H5"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 0 2 2h12"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 21a2 2 0 0 0 4 0"/>'
  };
  var pcTone = (n) => n >= 75 ? "g" : n >= 55 ? "b" : n >= 35 ? "o" : "r";
  var jobById = (id) => db.jobs.find((j) => j.id == id);
  var empty2 = (t, s, icon = I2.star) => `<div class="xp-empty">${svg2(icon)}<b>${t}</b><p>${s}</p></div>`;
  var loading = (n = 3) => Array.from({ length: n }, () => '<div class="xp-skel tall"></div>').join("");
  var fail = (e) => `<div class="xp-empty"><b>${esc(e?.error || "Something went wrong")}</b><p>Please try again in a moment.</p></div>`;
  function ring(n, label = "", cls = "") {
    const r = 42, c = 2 * Math.PI * r;
    return `<svg class="ai-ring ${cls} ${pcTone(n)}" viewBox="0 0 100 100" role="img" aria-label="${n} out of 100"><circle cx="50" cy="50" r="${r}" class="bg"/><circle cx="50" cy="50" r="${r}" class="fg" stroke-dasharray="${(c * n / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="${label ? 49 : 56}" text-anchor="middle" class="n">${n}</text>${label ? `<text x="50" y="66" text-anchor="middle" class="u">${label}</text>` : ""}</svg>`;
  }
  var matches = [];
  function matchCard(x) {
    const j = jobById(x.job);
    if (!j) return "";
    const c = co(j.c);
    return `<article class="ai-match ${x.eligible ? "" : "inel"}"><div class="ai-match-top">${logo2(c, "xp-logo lg")}<div class="ai-match-t"><h4>${esc(j.t)}</h4><p>${esc(c?.n || "")} \xB7 ${esc(j.l)} \xB7 ${esc(j.pk)}</p></div>${ring(x.score, "match", "sm")}</div>
    <div class="ai-why"><b>Why this match</b>${x.reasons.length ? `<ul>${m(x.reasons, (r) => `<li>${svg2(I2.check)}${esc(r)}</li>`)}</ul>` : '<p class="mu">A general fit based on your profile.</p>'}</div>
    ${x.missing.length ? `<div class="ai-miss"><b>Skills to add</b><div class="xp-tags">${m(x.missing.slice(0, 5), (k) => `<span>${esc(k)}</span>`)}</div></div>` : ""}
    ${!x.eligible ? `<p class="ai-block">${svg2(I2.x)}${esc(x.blockers[0] || "Not eligible right now")}</p>` : ""}
    <div class="ai-match-f"><span class="${x.days <= 3 ? "urgent" : ""}">${svg2(I2.clock)}${x.days <= 0 ? "Last day" : x.days + " day" + (x.days > 1 ? "s" : "") + " left"}</span><a class="btn ${x.eligible ? "fill" : ""} sm" href="#/job/${j.id}">${x.eligible ? "View and apply" : "View details"}</a></div></article>`;
  }
  function matchList() {
    const only = FV.el === "1";
    const list = matches.filter((x) => !only || x.eligible);
    return list.length ? `<div class="ai-grid">${m(list, matchCard)}</div>` : empty2("No matches to show", only ? 'Turn off "Eligible only" to see jobs you are close to qualifying for.' : "Complete your profile and add skills to get matches.");
  }
  function renderMatches() {
    ui.LF = matchList;
    queueMicrotask(async () => {
      const box = $("#lst");
      if (!box) return;
      try {
        const d = await api("GET", "/student/ai/recommendations?limit=12");
        matches = d.items;
        if ($("#lst")) {
          $("#lst").innerHTML = matchList();
          $("#ai-n") && ($("#ai-n").textContent = String(matches.filter((x) => x.eligible).length));
        }
      } catch (e) {
        if ($("#lst")) $("#lst").innerHTML = fail(e);
      }
    });
    return `<div class="xp-page">${head("AI Job Matches", "Jobs ranked for you by comparing your skills, projects, marks and interests with every open job")}
  <div class="xr-note soft ai-note">${svg2(I2.star)}<span><b><span id="ai-n">-</span> strong matches</b> you can apply to today. Scores combine skills (35%), profile similarity (15%), your preferences (15%), marks (10%), past activity (10%), hiring history for your department (10%) and freshness (5%).</span></div>
  <div class="xp-bar"><div class="xp-seg" role="group" aria-label="Filter"><button class="fl on" data-n="el" data-v="" type="button">All matches</button><button class="fl" data-n="el" data-v="1" type="button">Eligible only</button></div></div>
  <div id="lst">${loading(4)}</div></div>`;
  }
  function renderCareers() {
    queueMicrotask(async () => {
      const box = $("#cr-body");
      if (!box) return;
      try {
        const d = await api("GET", "/student/ai/careers");
        if (!$("#cr-body")) return;
        box.innerHTML = d.items.map((c, i) => `<article class="ai-career ${i === 0 ? "top" : ""}"><div class="ai-career-h">${ring(c.fit, "fit", "sm")}<div><span class="ai-badge">${i === 0 ? "Best fit for you" : esc(c.area)}</span><h3>${esc(c.name)}</h3><p>${esc(c.about)}</p><small>Typical package ${esc(c.pay)}${c.open_jobs ? ` \xB7 <a href="#/jobs">${c.open_jobs} open job${c.open_jobs > 1 ? "s" : ""} now</a>` : ""}</small></div></div>
        <div class="ai-career-b"><div><b>Why it suits you</b><ul>${m(c.why, (w) => `<li>${svg2(I2.check)}${esc(w)}</li>`)}</ul></div>
          <div><b>Skills you have</b><div class="xp-tags">${c.have.length ? m(c.have, (k) => `<span class="ok">${esc(k)}</span>`) : "<span>None yet</span>"}</div><b class="gap">Learn next</b><div class="xp-tags">${c.missing.length ? m(c.missing, (k) => `<span class="no">${esc(k)}</span>`) : '<span class="ok">All core skills covered</span>'}</div></div>
          <div><b>Your roadmap</b><ol>${m(c.steps, (s) => `<li>${esc(s)}</li>`)}</ol>${c.resources.length ? `<b class="gap">Resources</b><div class="ai-res">${m(c.resources, (r) => `<a href="#/resources">${svg2(I2.book)}${esc(r.title)}</a>`)}</div>` : ""}</div></div></article>`).join("");
      } catch (e) {
        if ($("#cr-body")) $("#cr-body").innerHTML = fail(e);
      }
    });
    return `<div class="xp-page">${head("Career Paths", "Roles that suit your skills, department and interests, with a short roadmap for each")}<div id="cr-body" class="ai-careers">${loading(3)}</div></div>`;
  }
  function analysisHtml(a) {
    const tip = (t) => `<li class="t-${t.level}"><i>${svg2(t.level === "high" ? I2.x : t.level === "medium" ? I2.bolt : I2.dot)}</i><span><b>${t.level === "high" ? "Fix this" : t.level === "medium" ? "Improve" : "Tip"}</b>${esc(t.text)}</span></li>`;
    const names = { summary: "Summary", education: "Education", experience: "Experience", projects: "Projects", skills: "Skills", certifications: "Certifications", achievements: "Achievements" };
    const chk = (ok2, t) => `<li class="${ok2 ? "ok" : ""}">${svg2(ok2 ? I2.check : I2.x)}${t}</li>`;
    return `<section class="pn ai-score"><div class="ai-score-r">${ring(a.score, a.band)}</div><div class="ai-score-b"><h2>${a.score >= 80 ? "Your resume is in great shape" : a.score >= 65 ? "A good resume with room to grow" : a.score >= 45 ? "Needs a few important fixes" : "Needs work before you apply"}</h2><p class="mu">Checked <b>${esc(a.file)}</b>: ${a.stats.words} words${a.stats.pages ? `, ${a.stats.pages} page${a.stats.pages > 1 ? "s" : ""}` : ""}, ${a.stats.skills} skills found, ${a.stats.action_verbs} action verbs and ${a.stats.metrics} measurable results.</p>
    <div class="rd-bars">${m(a.breakdown, (b) => `<div class="rd-bar"><div><span>${b.k}</span><b>${b.v}/${b.max}</b></div><i><u style="width:${Math.round(b.v / b.max * 100)}%"></u></i></div>`)}</div></div></section>
  ${a.target ? `<section class="pn ai-target"><div>${ring(a.target.coverage, "keywords", "sm")}</div><div><h3>Match with ${esc(a.target.title)}</h3><p class="mu">${esc(a.target.company)} \xB7 text similarity ${a.target.similarity}%</p>
    ${a.target.skills_missing.length ? `<b>Add these keywords if you have them</b><div class="xp-tags">${m(a.target.skills_missing, (k) => `<span class="no">${esc(k)}</span>`)}</div>` : '<p class="ai-okline">Your resume already covers every required skill for this job.</p>'}${a.target.skills_found.length ? `<b class="gap">Already there</b><div class="xp-tags">${m(a.target.skills_found, (k) => `<span class="ok">${esc(k)}</span>`)}</div>` : ""}</div></section>` : ""}
  <div class="xp-split two"><section class="pn"><h3>What to fix</h3>${a.tips.length ? `<ul class="ai-tips">${m(a.tips, tip)}</ul>` : '<p class="mu">No issues found.</p>'}</section>
    <section class="pn"><h3>Checklist</h3><ul class="ai-chk">${m(Object.keys(names), (k) => chk(a.sections[k], names[k] + " section"))}${chk(a.contact.email, "Email address")}${chk(a.contact.phone, "Phone number")}${chk(a.contact.github, "GitHub link")}${chk(a.contact.linkedin, "LinkedIn link")}</ul></section></div>
  <section class="pn"><h3>Skills found in your resume</h3><div class="xp-tags">${a.skills_found.length ? m(a.skills_found, (k) => `<span class="ok">${esc(k)}</span>`) : "<span>None detected</span>"}</div>
    ${a.profile_gap.length ? `<p class="ai-gap"><b>On your profile but missing in the resume:</b> ${a.profile_gap.map(esc).join(", ")}</p>` : ""}${a.resume_gap.length ? `<p class="ai-gap"><b>In the resume but missing on your profile:</b> ${a.resume_gap.map(esc).join(", ")}</p>` : ""}</section>`;
  }
  async function runAnalysis(jobId = "") {
    const box = $("#ra-out");
    if (!box) return;
    box.innerHTML = loading(2);
    try {
      const a = await api("POST", "/student/ai/resume-analysis", jobId ? { job_id: jobId } : {});
      if ($("#ra-out")) $("#ra-out").innerHTML = analysisHtml(a);
    } catch (e) {
      if ($("#ra-out")) $("#ra-out").innerHTML = `<div class="xp-empty">${svg2(I2.doc)}<b>${esc(e?.error || "Could not analyse the resume")}</b><p>You can fix this in My Profile or create a new resume in the Resume Builder.</p><a class="btn fill sm" href="#/profile">Open My Profile</a></div>`;
    }
  }
  var raJobId = "";
  function setRaJobDropdown(open3, focusOption = false) {
    const root = $("#ra-job-select");
    if (!root) return;
    const trigger = $("#ra-job-trigger", root);
    const options = $$("[data-ra-job-option]", root);
    root.classList.toggle("open", open3);
    trigger.setAttribute("aria-expanded", String(open3));
    $("#ra-job-options", root)?.setAttribute("aria-hidden", String(!open3));
    options.forEach((option) => option.tabIndex = open3 ? 0 : -1);
    if (open3 && focusOption) {
      (options.find((option) => option.getAttribute("aria-selected") === "true") || options[0])?.focus();
    }
  }
  document.addEventListener("click", (event) => {
    const target = event.target;
    const root = $("#ra-job-select");
    const trigger = target.closest("#ra-job-trigger");
    const option = target.closest("[data-ra-job-option]");
    if (!root) return;
    if (trigger) {
      setRaJobDropdown(!root.classList.contains("open"));
      return;
    }
    if (option && root.contains(option)) {
      raJobId = option.dataset.jobId || "";
      $(".application-select-value", root).textContent = $("span", option).textContent || "";
      $$("[data-ra-job-option]", root).forEach((item2) => {
        const selected = item2 === option;
        item2.setAttribute("aria-selected", String(selected));
        $("i", item2).textContent = selected ? "\u2713" : "";
      });
      setRaJobDropdown(false);
      runAnalysis(raJobId);
      return;
    }
    if (!root.contains(target)) setRaJobDropdown(false);
  });
  document.addEventListener("keydown", (event) => {
    const target = event.target;
    const trigger = target.closest("#ra-job-trigger");
    const option = target.closest("[data-ra-job-option]");
    const root = $("#ra-job-select");
    if (!root) return;
    if (trigger) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        setRaJobDropdown(true, true);
      } else if (event.key === "Escape" && root.classList.contains("open")) {
        event.preventDefault();
        setRaJobDropdown(false);
      }
      return;
    }
    if (!option || !root.contains(option)) return;
    if (event.key === "Tab") {
      setRaJobDropdown(false);
      return;
    }
    const options = $$("[data-ra-job-option]", root);
    const index = options.indexOf(option);
    if (event.key === "Escape") {
      event.preventDefault();
      setRaJobDropdown(false);
      $("#ra-job-trigger", root).focus();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      options[(index + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length]?.focus();
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      options[event.key === "Home" ? 0 : options.length - 1]?.focus();
    }
  });
  function renderResumeAI() {
    const s = db.st[0], open3 = db.jobs.filter((j) => left(j.dl) >= 0);
    raJobId = "";
    if (!s.rs) queueMicrotask(() => void 0);
    else queueMicrotask(() => runAnalysis());
    return `<div class="xp-page">${head("Resume Analyzer", "Checks your uploaded resume the way recruiter software does, and tells you what to fix")}
  ${s.rs ? `<div class="xp-bar"><div class="ai-sel"><span>Compare with a job</span><div class="application-select ra-job-select" id="ra-job-select"><button type="button" class="application-select-trigger" id="ra-job-trigger" aria-haspopup="listbox" aria-expanded="false" aria-controls="ra-job-options" aria-label="Compare with a job"><span class="application-select-icon" aria-hidden="true">\u25A3</span><span class="application-select-value">No specific job</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></button><div class="application-select-menu" id="ra-job-options" role="listbox" aria-label="Available jobs" aria-hidden="true"><button type="button" class="application-select-option" role="option" aria-selected="true" tabindex="-1" data-ra-job-option data-job-id=""><span>No specific job</span><i aria-hidden="true">\u2713</i></button>${m(open3, (j) => `<button type="button" class="application-select-option" role="option" aria-selected="false" tabindex="-1" data-ra-job-option data-job-id="${j.id}"><span>${esc(j.t)} \xB7 ${esc(co(j.c)?.n || "")}</span><i aria-hidden="true"></i></button>`)}</div></div></div><button class="btn" data-a="raRun">Analyse again</button></div><div id="ra-out">${loading(2)}</div>` : empty2("No resume uploaded yet", "Upload your resume in My Profile, or build one in the Resume Builder, then come back for a detailed check.", I2.doc) + '<div class="ai-cta"><a class="btn fill" href="#/profile">Upload resume</a><a class="btn" href="#/builder">Build a resume</a></div>'}</div>`;
  }
  A.raRun = () => runAnalysis(raJobId);
  async function loadPrediction() {
    const box = $("#rd-pred");
    if (!box) return;
    try {
      const p = await api("GET", "/student/ai/prediction");
      if (!$("#rd-pred")) return;
      box.innerHTML = `<div class="ai-pred"><div class="ai-pred-r">${ring(p.probability, "chance")}<span class="rd-band ${pcTone(p.probability)}">${p.placed ? "Already placed" : p.band + " outlook"}</span></div>
      <div class="ai-pred-b"><h3>Placement outlook</h3><p class="mu">${p.placed ? "You already have an offer. This estimate shows how strong your profile is." : "The chance that a student with your profile gets placed this season."}</p>
      <div class="ai-cols"><div><b>What helps you</b>${p.strengths.length ? `<ul class="ai-chk">${m(p.strengths, (s) => `<li class="ok">${svg2(I2.check)}${esc(s.label)}</li>`)}</ul>` : '<p class="mu">Build up your profile to see strengths.</p>'}</div>
        <div><b>What holds you back</b>${p.weaknesses.length ? `<ul class="ai-chk">${m(p.weaknesses, (s) => `<li>${svg2(I2.x)}${esc(s.advice || s.label)}</li>`)}</ul>` : '<p class="mu">Nothing major.</p>'}</div></div>
      ${p.ideas.length ? `<b class="gap">What if you...</b><div class="ai-ideas">${m(p.ideas, (i) => `<span>${esc(i.label)} <em>+${i.gain}%</em></span>`)}</div>` : ""}
      <small class="mu ai-fine">${p.model.kind === "trained" ? `Learned from ${p.model.students} students (${p.model.placed} placed).` : `Based on a standard scoring formula. It will learn from real results as more students are placed.`} This is an estimate, not a promise.</small></div></div>`;
    } catch (e) {
      if ($("#rd-pred")) $("#rd-pred").innerHTML = fail(e);
    }
  }
  async function loadMarket(role = "") {
    const box = $("#rd-market");
    if (!box) return;
    try {
      const d = await api("GET", "/student/ai/skill-market" + (role ? `?role=${encodeURIComponent(role)}` : ""));
      if (!$("#rd-market")) return;
      const max = Math.max(1, ...d.top.map((x) => x.jobs));
      box.innerHTML = `<div class="ai-market"><div><h3>Skills the market asks for</h3><p class="mu">Across ${d.jobs_considered} open jobs for your department. You cover <b>${d.coverage}%</b> of that demand.</p>
      <div class="ai-bars">${m(d.top.slice(0, 8), (x) => `<div class="${x.have ? "have" : ""}"><span>${esc(x.skill)}</span><i><u style="width:${Math.round(x.jobs / max * 100)}%"></u></i><b>${x.jobs}</b><em>${x.have ? "You have it" : "Missing"}</em></div>`)}</div></div>
      <div><h3>Gap for a target role</h3><div class="ai-sel"><span>Choose a role</span><div class="application-select custom-select rd-role-select" data-label="Target role" data-custom-select-action="rdRole">
       <button type="button" class="application-select-trigger" data-custom-select-toggle aria-label="Target role: ${esc(d.role?.name || "Select a role")}" aria-haspopup="listbox" aria-controls="rd-role-options" aria-expanded="false"><span class="application-select-value">${esc(d.role?.name || "Select a role")}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
       <div class="application-select-menu" id="rd-role-options" data-custom-select-menu role="listbox" aria-label="Target role" aria-hidden="true">
         <button type="button" class="application-select-option" role="option" aria-selected="${!d.role}" tabindex="-1" data-custom-select-option data-value="" data-label="Select a role"><span class="application-select-option-label">Select a role</span><i>${d.role ? "" : "\u2713"}</i></button>
         ${m(d.roles, (r) => `<button type="button" class="application-select-option" role="option" aria-selected="${d.role?.id === r.id}" tabindex="-1" data-custom-select-option data-value="${esc(r.id)}" data-label="${esc(r.name)}"><span class="application-select-option-label">${esc(r.name)}</span><i>${d.role?.id === r.id ? "\u2713" : ""}</i></button>`)}
       </div></div></div>
      ${d.role ? `<b>You have</b><div class="xp-tags">${d.role.have.length ? m(d.role.have, (k) => `<span class="ok">${esc(k)}</span>`) : "<span>None of the core skills yet</span>"}</div><b class="gap">Learn next</b><div class="xp-tags">${d.role.missing.length ? m(d.role.missing, (k) => `<span class="no">${esc(k)}</span>`) : '<span class="ok">All core skills covered</span>'}</div><b class="gap">Roadmap</b><ol class="ai-ol">${m(d.role.steps, (s) => `<li>${esc(s)}</li>`)}</ol>` : '<p class="mu">Pick a role to see exactly which skills to learn and in what order.</p>'}</div></div>`;
    } catch (e) {
      if ($("#rd-market")) $("#rd-market").innerHTML = fail(e);
    }
  }
  A.rdRole = (role) => loadMarket(role);
  var when = (t) => new Date(t).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  function testCard(t) {
    const done = t.attempts.filter((a) => a.done);
    const action2 = t.run ? `<a class="btn fill" href="#/test/${t.id}">Resume test</a>` : t.win === "upcoming" ? `<span class="b applied">Opens ${when(t.opens)}</span>` : t.win === "closed" ? '<span class="b closed">Closed</span>' : t.left > 0 ? `<a class="btn fill" href="#/test/${t.id}">${done.length ? "Retake test" : "Start test"}</a>` : '<span class="b closed">No attempts left</span>';
    return `<article class="ai-test"><div class="ai-test-h"><span class="ai-badge">${esc(t.cat)}</span>${t.best !== null ? `<span class="ai-best ${t.best >= t.pass ? "ok" : ""}">Best ${t.best}%</span>` : ""}</div><h3>${esc(t.title)}</h3><p>${esc(t.ds)}</p>
    <div class="ai-test-m"><span>${svg2(I2.clock)}${t.dur} min</span><span>${svg2(I2.doc)}${t.nq} questions</span><span>${svg2(I2.check)}Pass ${t.pass}%</span>${t.neg ? `<span>${svg2(I2.x)}-${t.neg} per wrong</span>` : ""}</div>
    <div class="xp-tags">${m(t.sections, (s) => `<span>${esc(s)}</span>`)}</div>
    ${t.closes && t.win === "open" ? `<small class="mu">Closes ${when(t.closes)}</small>` : ""}
    ${done.length ? `<div class="ai-hist">${m(done.slice(0, 3), (a) => `<a href="#/result/${a.id}"><span>${when(a.at)}</span><b class="${a.passed ? "ok" : "no"}">${a.pc}% ${a.passed ? "Passed" : "Not passed"}</b></a>`)}</div>` : ""}
    <div class="ai-test-f"><small class="mu">${t.left} of ${t.max} attempt${t.max > 1 ? "s" : ""} left</small>${action2}</div></article>`;
  }
  function renderTests() {
    queueMicrotask(async () => {
      const box = $("#ts-body");
      if (!box) return;
      try {
        const d = await api("GET", "/student/tests");
        if (!$("#ts-body")) return;
        const taken = d.items.flatMap((t) => t.attempts.filter((a) => a.done));
        const avg = taken.length ? Math.round(taken.reduce((s, a) => s + a.pc, 0) / taken.length) : null;
        box.innerHTML = `<div class="xp-stats three"><div class="xp-stat p"><span>${svg2(I2.doc)}</span><div><b>${d.items.length}</b><small>Tests available</small></div></div><div class="xp-stat g"><span>${svg2(I2.check)}</span><div><b>${taken.length}</b><small>Attempts finished</small></div></div><div class="xp-stat o"><span>${svg2(I2.star)}</span><div><b>${avg === null ? "-" : avg + "%"}</b><small>Average score</small></div></div></div>
        ${d.items.length ? `<div class="ai-tests">${m(d.items, testCard)}</div>` : empty2("No tests yet", "Tests published by the placement cell will appear here.", I2.doc)}`;
      } catch (e) {
        if ($("#ts-body")) $("#ts-body").innerHTML = fail(e);
      }
    });
    return `<div class="xp-page ts-page">${head("Aptitude Tests", "Practise quantitative, logical, verbal and technical tests like the ones companies use")}<div id="ts-body">${loading(2)}</div></div>`;
  }
  var run = null;
  var tick = 0;
  var saver = 0;
  var saveT = 0;
  var stopRun = () => {
    clearInterval(tick);
    clearInterval(saver);
    clearTimeout(saveT);
    tick = saver = saveT = 0;
  };
  var mmss = (s) => `${pad22(Math.floor(s / 3600)) !== "00" ? pad22(Math.floor(s / 3600)) + ":" : ""}${pad22(Math.floor(s % 3600 / 60))}:${pad22(s % 60)}`;
  var pad22 = (n) => String(n).padStart(2, "0");
  var secsLeft = () => run ? Math.max(0, Math.round((run.end - Date.now()) / 1e3)) : 0;
  async function saveNow() {
    if (!run || !run.dirty) return;
    const r = run;
    r.dirty = false;
    try {
      await api("POST", `/student/attempts/${r.attempt}/save`, { answers: r.answers, tabs: r.tabs });
    } catch {
      r.dirty = true;
    }
  }
  var queueSave = () => {
    if (run) {
      run.dirty = true;
      clearTimeout(saveT);
      saveT = window.setTimeout(saveNow, 700);
    }
  };
  function drawExam() {
    const r = run, root = $("#ex-root");
    if (!r || !root) return;
    const q = r.qs[r.idx], chosen = r.answers[String(q.id)], answered = Object.keys(r.answers).length, marked = r.marked.has(q.id);
    const left2 = secsLeft();
    root.innerHTML = `<div class="ex">
    <header class="ex-bar"><div><b>${esc(r.test.title)}</b><small>Question ${r.idx + 1} of ${r.qs.length} \xB7 ${answered} answered</small></div><div class="ex-time ${left2 < 300 ? "low" : ""}" id="ex-time" role="timer" aria-live="off">${svg2(I2.clock)}${mmss(left2)}</div></header>
    <div class="ex-prog"><u style="width:${Math.round(answered / r.qs.length * 100)}%"></u></div>
    <div class="ex-main"><section class="ex-q"><div class="ex-q-h"><span class="ai-badge">${esc(q.sec)}</span><span class="mu">${q.m} mark${q.m > 1 ? "s" : ""}${r.test.neg ? ` \xB7 -${(r.test.neg * q.m).toFixed(2).replace(/\.?0+$/, "")} for a wrong answer` : ""}</span></div>
      <h2>${esc(q.q)}</h2><div class="ex-opts" role="radiogroup" aria-label="Answer options">${m(q.o, (o, i) => `<button type="button" role="radio" aria-checked="${chosen === i}" class="${chosen === i ? "on" : ""}" data-a="exOpt" data-i="${i}"><i>${String.fromCharCode(65 + i)}</i><span>${esc(o)}</span></button>`)}</div>
      <div class="ex-nav"><button class="btn" data-a="exPrev" ${r.idx === 0 ? "disabled" : ""}>Previous</button><button class="btn ${marked ? "on" : ""}" data-a="exMark">${marked ? "Marked for review" : "Mark for review"}</button><button class="btn" data-a="exClear" ${chosen === void 0 ? "disabled" : ""}>Clear</button>
        ${r.idx < r.qs.length - 1 ? '<button class="btn fill" data-a="exNext">Save and next</button>' : '<button class="btn fill" data-a="exSubmit">Finish test</button>'}</div></section>
    <aside class="ex-pal"><b>Questions</b><div class="ex-grid">${m(r.qs, (x, i) => `<button type="button" class="${i === r.idx ? "cur" : ""} ${r.answers[String(x.id)] !== void 0 ? "ans" : ""} ${r.marked.has(x.id) ? "mk" : ""}" data-a="exGo" data-n="${i}" aria-label="Question ${i + 1}">${i + 1}</button>`)}</div>
      <div class="ex-key"><span><i class="ans"></i>Answered</span><span><i class="mk"></i>Marked</span><span><i></i>Not answered</span></div><button class="btn fill full" data-a="exSubmit">Submit test</button></aside></div></div>`;
  }
  function updateTimer() {
    const left2 = secsLeft(), el = $("#ex-time");
    if (el) {
      el.innerHTML = `${svg2(I2.clock)}${mmss(left2)}`;
      el.classList.toggle("low", left2 < 300);
    }
    if (left2 <= 0 && run && !run.busy) {
      toast("Time is up. Submitting your test.");
      finish(true);
    }
  }
  async function finish(auto = false) {
    const r = run;
    if (!r || r.busy) return;
    r.busy = true;
    stopRun();
    try {
      await api("POST", `/student/attempts/${r.attempt}/submit`, { answers: r.answers, tabs: r.tabs });
      run = null;
      removeEventListener("beforeunload", warn);
      location.hash = `#/result/${r.attempt}`;
    } catch (e) {
      r.busy = false;
      toast(e?.error || "Could not submit. Check your internet and try again.");
      if (!auto) tick = window.setInterval(updateTimer, 1e3);
    }
  }
  var warn = (e) => {
    if (run) {
      e.preventDefault();
      e.returnValue = "";
    }
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && run && !run.busy) {
      run.tabs++;
      queueSave();
      toast(`Tab switch recorded (${run.tabs}). Stay on this page during the test.`);
    }
  });
  addEventListener("hashchange", () => {
    if (run && !location.hash.startsWith("#/test/")) {
      stopRun();
      saveNow();
      run = null;
      removeEventListener("beforeunload", warn);
    }
  });
  function renderExam(id) {
    stopRun();
    run = null;
    queueMicrotask(async () => {
      const root = $("#ex-root");
      if (!root) return;
      try {
        const d = await api("POST", `/student/tests/${id}/start`);
        if (!$("#ex-root")) return;
        run = { attempt: d.attempt, test: d.test, qs: d.questions, answers: d.answers || {}, marked: /* @__PURE__ */ new Set(), idx: 0, end: Date.now() + d.left * 1e3, tabs: d.tabs, dirty: false, busy: false };
        addEventListener("beforeunload", warn);
        drawExam();
        tick = window.setInterval(updateTimer, 1e3);
        saver = window.setInterval(saveNow, 2e4);
      } catch (e) {
        root.innerHTML = `<div class="xp-empty"><b>${esc(e?.error || "Could not start the test")}</b><p>Go back to the tests list and try again.</p><a class="btn fill sm" href="#/tests">Back to tests</a></div>`;
      }
    });
    return `<div class="xp-page ex-page"><div id="ex-root">${loading(2)}</div></div>`;
  }
  A.exOpt = (d) => {
    if (!run) return;
    const q = run.qs[run.idx];
    run.answers[String(q.id)] = +d.i;
    queueSave();
    navigator.vibrate?.(6);
    drawExam();
  };
  A.exClear = () => {
    if (!run) return;
    delete run.answers[String(run.qs[run.idx].id)];
    queueSave();
    drawExam();
  };
  A.exMark = () => {
    if (!run) return;
    const id = run.qs[run.idx].id;
    run.marked.has(id) ? run.marked.delete(id) : run.marked.add(id);
    drawExam();
  };
  A.exNext = () => {
    if (run && run.idx < run.qs.length - 1) {
      run.idx++;
      drawExam();
      scrollTo({ top: 0 });
    }
  };
  A.exPrev = () => {
    if (run && run.idx > 0) {
      run.idx--;
      drawExam();
      scrollTo({ top: 0 });
    }
  };
  A.exGo = (d) => {
    if (run) {
      run.idx = +d.n;
      drawExam();
      scrollTo({ top: 0 });
    }
  };
  A.exSubmit = () => {
    if (!run) return;
    const un = run.qs.length - Object.keys(run.answers).length, mk = run.marked.size;
    ask(`${un ? `You have ${un} unanswered question${un > 1 ? "s" : ""}. ` : "You answered every question. "}${mk ? `${mk} marked for review. ` : ""}Submit the test now? You cannot change answers afterwards.`, () => finish());
  };
  var review = [];
  function reviewList() {
    const f = FV.rv || "";
    const list = review.filter((q) => f === "wrong" ? q.you !== null && q.you !== q.ans : f === "skipped" ? q.you === null : true);
    return list.length ? m(list, (q) => {
      const i = review.indexOf(q), state = q.you === null ? "sk" : q.you === q.ans ? "ok" : "no";
      return `<article class="ai-rv ${state}"><div class="ai-rv-h"><b>Q${i + 1}</b><span class="ai-badge">${esc(q.sec)}</span><em>${state === "ok" ? "Correct" : state === "no" ? "Wrong" : "Skipped"}</em></div><h4>${esc(q.q)}</h4>
      <ul>${m(q.o, (o, k) => `<li class="${k === q.ans ? "right" : ""} ${k === q.you && k !== q.ans ? "bad" : ""}"><i>${String.fromCharCode(65 + k)}</i>${esc(o)}${k === q.ans ? "<small>Correct answer</small>" : k === q.you ? "<small>Your answer</small>" : ""}</li>`)}</ul>${q.ex ? `<p class="ai-ex"><b>Explanation:</b> ${esc(q.ex)}</p>` : ""}</article>`;
    }) : empty2("Nothing to show", "No questions in this group.", I2.check);
  }
  function renderResult(id) {
    ui.LF = reviewList;
    queueMicrotask(async () => {
      const box = $("#rs-body");
      if (!box) return;
      try {
        const d = await api("GET", `/student/attempts/${id}/result`);
        if (!$("#rs-body")) return;
        review = d.review;
        const a = d.attempt, mins = Math.floor(d.time / 60), secs = d.time % 60;
        box.innerHTML = `<section class="pn ai-res-hero ${a.passed ? "pass" : "fail"}"><div>${ring(a.pc, a.passed ? "passed" : "not passed")}</div><div><span class="ai-badge">${esc(d.test.title)}</span><h2>${a.passed ? "Well done, you passed." : `You scored ${a.pc}%. The pass mark is ${d.test.pass}%.`}</h2>
        <p class="mu">${a.sc} out of ${a.tt} marks${d.better_than !== null ? ` \xB7 better than <b>${d.better_than}%</b> of ${d.taken_by - 1} other attempt${d.taken_by - 1 === 1 ? "" : "s"}` : ""} \xB7 finished in ${mins} min ${secs} s</p>
        <div class="ai-pills"><span class="ok">${a.ok} correct</span><span class="no">${a.no} wrong</span><span>${a.sk} skipped</span></div>${d.tabs ? `<p class="ai-warnline">${d.tabs} tab switch${d.tabs > 1 ? "es were" : " was"} recorded during this attempt.</p>` : ""}
        <div class="ai-cta"><a class="btn fill" href="#/tests">Back to tests</a></div></div></section>
        <section class="pn"><h3>Section-wise performance</h3><div class="rd-bars">${m(d.sections, (s) => `<div class="rd-bar"><div><span>${esc(s.n)}</span><b>${s.pc}%</b></div><i><u style="width:${s.pc}%"></u></i></div>`)}</div></section>
        <div class="xp-bar"><h3 class="ai-rv-t">Review your answers</h3><div class="xp-seg" role="group" aria-label="Filter"><button class="fl on" data-n="rv" data-v="" type="button">All</button><button class="fl" data-n="rv" data-v="wrong" type="button">Wrong</button><button class="fl" data-n="rv" data-v="skipped" type="button">Skipped</button></div></div><div id="lst" class="ai-rvs">${reviewList()}</div>`;
      } catch (e) {
        if ($("#rs-body")) $("#rs-body").innerHTML = `<div class="xp-empty"><b>${esc(e?.error || "Could not load the result")}</b><a class="btn fill sm" href="#/tests">Back to tests</a></div>`;
      }
    });
    return `<div class="xp-page">${head("Test Result", "See where you lost marks and learn from the explanations")}<div id="rs-body">${loading(2)}</div></div>`;
  }
  function notifyCard() {
    const np = db.np || { email: true, sms: false }, ch = db.nch || { email: "console", sms: "console" };
    const note = (k) => ch[k] === "console" ? `<small class="mu">${k === "email" ? "Email server not connected yet, so messages are only shown in the server log." : "SMS service not connected yet, so messages are only logged."}</small>` : "";
    return `<section class="pn ai-notify"><h3>${svg2(I2.bell)} Email and SMS alerts</h3><p class="mu">In-app notifications always stay on. Choose where else you want to hear about interviews, new jobs, deadlines and results.</p>
    <form data-f="notify" class="ai-nf"><label class="rb-tg"><input type="checkbox" name="email" ${np.email ? "checked" : ""}><span></span><div><b>Email</b><small class="mu">Every notification, sent to ${esc(db.st[0].e)}</small>${note("email")}</div></label>
    <label class="rb-tg"><input type="checkbox" name="sms" ${np.sms ? "checked" : ""}><span></span><div><b>SMS</b><small class="mu">Only important updates (interviews, selection, drives, deadlines) to ${esc(db.st[0].ph || "your mobile")}</small>${note("sms")}</div></label>
    <button class="btn fill" type="submit">Save alert settings</button></form></section>`;
  }
  F.notify = async (v, f) => {
    const body = { email: !!f.querySelector("[name=email]").checked, sms: !!f.querySelector("[name=sms]").checked };
    try {
      const r = await api("PUT", "/student/notify-settings", body);
      db.np = r.np;
      db.nch = r.nch;
      toast("Alert settings saved");
    } catch (e) {
      toast(e?.error || "Could not save settings");
    }
  };

  // src/tools.ts
  var me2 = () => db.st[0];
  var svg3 = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  var open2 = () => db.jobs.filter((j) => left(j.dl) >= 0);
  var ACCENTS = ["#6d4aff", "#0e9f6e", "#2563eb", "#e5484d", "#f59e0b", "#111827"];
  var rbState = () => ({
    tpl: "modern",
    accent: ACCENTS[0],
    summary: "",
    show: { summary: true, education: true, skills: true, projects: true, certs: true, photo: false },
    ...S.get("resume-builder", {})
  });
  var rb = rbState();
  var saveRb = () => S.set("resume-builder", rb);
  var GROUPS = [["tech", "Technical"], ["lang", "Languages"], ["fw", "Frameworks & Tools"], ["soft", "Soft skills"]];
  function autoSummary(s) {
    const top = s.skills.filter((k) => k.c !== "soft").slice(0, 4).map((k) => k.n);
    const role = s.pref.roles[0] || "software";
    return `${s.deg || "B.E."} ${s.d} student at ${s.col || "my college"}${s.py ? `, graduating in ${s.py}` : ""}, with hands-on skills in ${top.length ? top.join(", ") : "programming and problem solving"}. Looking for an entry-level ${role} role where I can build real products and keep learning.`;
  }
  function sheetHtml() {
    const s = me2(), sum = (rb.summary || "").trim() || autoSummary(s);
    const contact = [s.e, s.ph, s.loc].filter(Boolean).map(esc);
    const skills = GROUPS.map(([k, label]) => ({ label, list: s.skills.filter((x) => x.c === k) })).filter((g) => g.list.length);
    const proj = s.pr.filter((p) => p.st !== "Draft");
    const score = s.sty === "CGPA" ? `CGPA ${s.sc}` : `${s.sc}%`;
    const edu = `<div class="rb-item"><div class="rb-row"><b>${esc(s.deg || "B.E.")} in ${esc(s.d)}</b><span>${s.py ? "Graduating " + s.py : esc(s.yr)}</span></div><div class="rb-sub">${esc(s.col)}</div>
    <div class="rb-sub">${esc(score)}${s.pct ? ` (${s.pct}% equivalent)` : ""}${s.p12 ? ` \xB7 12th / Diploma: ${s.p12}%` : ""}${s.p10 ? ` \xB7 10th: ${s.p10}%` : ""}${s.bk ? ` \xB7 Backlogs: ${s.bk}` : " \xB7 No backlogs"}</div></div>`;
    const section = (t, body) => `<section class="rb-sec"><h2>${t}</h2>${body}</section>`;
    const head2 = `<header class="rb-head">${rb.show.photo && s.photo ? `<img class="rb-ph" src="${esc(media(s.photo))}" alt="">` : ""}<div><h1>${esc(s.n)}</h1>${s.pref.roles[0] ? `<p class="rb-role">${esc(s.pref.roles[0])}</p>` : ""}<p class="rb-contact">${contact.join("<i>\u2022</i>")}</p></div></header>`;
    const sumSec = rb.show.summary ? section("Profile", `<p>${esc(sum)}</p>`) : "";
    const eduSec = rb.show.education ? section("Education", edu) : "";
    const projSec = rb.show.projects && proj.length ? section("Projects", m(proj, (p) => `<div class="rb-item"><div class="rb-row"><b>${esc(p.n)}</b>${p.tk ? `<span>${esc(p.tk)}</span>` : ""}</div>${p.ds ? `<div class="rb-sub">${esc(p.ds)}</div>` : ""}${p.lk ? `<div class="rb-link">${esc(p.lk)}</div>` : ""}</div>`)) : "";
    const certSec = rb.show.certs && s.ce.length ? section("Certifications", m(s.ce, (c) => `<div class="rb-item"><div class="rb-row"><b>${esc(c.n)}</b><span>${esc(c.y || "")}</span></div>${c.o ? `<div class="rb-sub">${esc(c.o)}</div>` : ""}</div>`)) : "";
    const skillSec = rb.show.skills && skills.length ? section("Skills", m(skills, (g) => `<div class="rb-sk"><b>${g.label}</b><span>${g.list.map((x) => esc(x.n)).join(", ")}</span></div>`)) : "";
    const wrap = (inner2) => `<div class="rb-sheet t-${rb.tpl}" style="--ac:${rb.accent}">${inner2}</div>`;
    return rb.tpl === "compact" ? wrap(`${head2}<div class="rb-cols"><aside>${skillSec}${certSec}</aside><div>${sumSec}${eduSec}${projSec}</div></div>`) : wrap(`${head2}${sumSec}${eduSec}${projSec}${certSec}${skillSec}`);
  }
  function resumeChecks() {
    const s = me2(), ok2 = (c, t) => ({ c, t });
    const list = [
      ok2(!!(s.e && s.ph && s.loc), "Email, phone and city are on the resume"),
      ok2(s.skills.length >= 6, "At least 6 skills listed"),
      ok2(s.skills.some((k) => k.c === "tech") && s.skills.some((k) => k.c === "fw"), "Both core technical skills and tools/frameworks"),
      ok2(s.pr.length >= 1, "At least one project"),
      ok2(s.pr.some((p) => p.lk), "A project has a GitHub or demo link"),
      ok2(s.ce.length >= 1, "At least one certification"),
      ok2(!!(rb.summary || "").trim(), "You wrote your own profile summary")
    ];
    return { list, pct: Math.round(list.filter((x) => x.c).length / list.length * 100) };
  }
  function fitResume() {
    const stage = $(".rb-stage"), sheet = $(".rb-sheet");
    if (!stage || !sheet) return;
    const k = Math.min(1, stage.clientWidth / 794);
    sheet.style.transform = `scale(${k})`;
    stage.style.height = sheet.offsetHeight * k + "px";
  }
  addEventListener("resize", fitResume);
  function drawResume() {
    const st = $(".rb-stage");
    if (!st) return;
    st.innerHTML = sheetHtml();
    const c = resumeChecks();
    $("#rb-score").innerHTML = `<b>${c.pct}%</b><small>resume strength</small>`;
    $("#rb-checks").innerHTML = m(c.list, (x) => `<li class="${x.c ? "ok" : ""}">${svg3(x.c ? '<path d="m5 12 5 5 9-10"/>' : '<circle cx="12" cy="12" r="8"/>')}${esc(x.t)}</li>`);
    $$("[data-rb-tpl]").forEach((b) => b.classList.toggle("on", b.dataset.rbTpl === rb.tpl));
    $$("[data-rb-ac]").forEach((b) => b.classList.toggle("on", b.dataset.rbAc === rb.accent));
    fitResume();
  }
  function renderBuilder() {
    rb = rbState();
    const s = me2();
    const tog = (k, l) => `<label class="rb-tg"><input type="checkbox" data-rb-show="${k}" ${rb.show[k] ? "checked" : ""}><span></span>${l}</label>`;
    queueMicrotask(drawResume);
    return `<div class="xp-page rb-page">${head(
      "Resume Builder",
      "Build a clean, ATS-friendly resume from your profile and download it as a PDF",
      `<div class="rb-actions"><button class="btn" data-a="rbCopy">Copy as text</button><button class="btn fill" data-a="rbPrint">${svg3('<path d="M12 3v12m-5-5 5 5 5-5M5 21h14"/>')}Download PDF</button></div>`
    )}
  <div class="rb-layout">
    <aside class="rb-side">
      <section class="pn"><h3>Template</h3><div class="rb-tpls">${["modern", "classic", "compact"].map((t) => `<button type="button" data-a="rbTpl" data-rb-tpl="${t}" data-v="${t}"><i class="t-${t}"></i><span>${t[0].toUpperCase() + t.slice(1)}</span></button>`).join("")}</div>
        <h3>Accent colour</h3><div class="rb-acs">${ACCENTS.map((a) => `<button type="button" data-a="rbAc" data-rb-ac="${a}" data-v="${a}" style="--c:${a}" aria-label="Accent ${a}"></button>`).join("")}</div></section>
      <section class="pn"><h3>Sections</h3><div class="rb-togs">${tog("summary", "Profile summary")}${tog("education", "Education")}${tog("skills", "Skills")}${tog("projects", "Projects")}${tog("certs", "Certifications")}${s.photo ? tog("photo", "Profile photo") : ""}</div></section>
      <section class="pn"><h3>Profile summary</h3><textarea id="rb-sum" rows="5" maxlength="420" placeholder="Leave empty to use an auto-written summary">${esc(rb.summary)}</textarea><small class="mu">Short and specific works best. 2 to 3 lines.</small></section>
      <section class="pn rb-str"><div class="rb-sc" id="rb-score"></div><ul class="rb-ck" id="rb-checks"></ul><p class="mu rb-fixit">Fix the gaps in <a href="#/profile">My Profile</a>, <a href="#/projects">Projects</a> and <a href="#/certificates">Certificates</a>. The resume updates automatically.</p></section>
    </aside>
    <div class="rb-stagewrap"><div class="rb-stage" aria-label="Resume preview"></div><p class="mu rb-hint">In the print window choose <b>Save as PDF</b>, paper size <b>A4</b> and turn <b>Headers and footers</b> off.</p></div>
  </div></div>`;
  }
  A.rbTpl = (d) => {
    rb.tpl = d.v;
    saveRb();
    drawResume();
  };
  A.rbAc = (d) => {
    rb.accent = d.v;
    saveRb();
    drawResume();
  };
  A.rbPrint = () => {
    drawResume();
    setTimeout(() => print(), 60);
  };
  A.rbCopy = async () => {
    const el = $(".rb-sheet");
    if (!el) return;
    const text = el.innerText.replace(/\n{3,}/g, "\n\n").trim();
    try {
      await navigator.clipboard.writeText(text);
      toast("Resume text copied");
    } catch {
      toast("Could not copy. Select the text manually.");
    }
  };
  document.addEventListener("change", (e) => {
    const t = e.target, k = t.dataset?.rbShow;
    if (k) {
      rb.show[k] = t.checked;
      saveRb();
      drawResume();
    }
  });
  var sumTimer = 0;
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.id !== "rb-sum") return;
    rb.summary = t.value;
    clearTimeout(sumTimer);
    sumTimer = window.setTimeout(() => {
      saveRb();
      drawResume();
    }, 250);
  });
  function readiness() {
    const s = me2(), jobs = open2(), eligible = jobs.filter((j) => elig(s, j).ok).length;
    const apps = db.apps.length, projects = s.pr.length, certs = s.ce.length;
    const f = [
      { k: "profile", l: "Profile completeness", w: 25, v: s.pp, href: "#/profile", tip: "Complete every section of My Profile" },
      { k: "skills", l: "Skills", w: 20, v: Math.min(100, s.skills.filter((x) => x.c !== "soft").length * 17), href: "#/skills", tip: "Add more technical skills (6 or more)" },
      { k: "reach", l: "Job eligibility", w: 20, v: jobs.length ? Math.round(eligible / jobs.length * 100) : 0, href: "#/jobs", tip: "Raise your skill match to qualify for more jobs" },
      { k: "portfolio", l: "Projects & certificates", w: 15, v: Math.min(100, projects * 40 + certs * 30), href: "#/projects", tip: "Add projects and certifications" },
      { k: "resume", l: "Resume", w: 10, v: s.rs ? 100 : 0, href: "#/builder", tip: "Upload or build your resume" },
      { k: "activity", l: "Application activity", w: 10, v: Math.min(100, apps * 34), href: "#/jobs", tip: "Apply to jobs you are eligible for" }
    ];
    const score = Math.round(f.reduce((t, x) => t + x.v * x.w / 100, 0));
    return { f, score, eligible, total: jobs.length };
  }
  var band = (n) => n >= 80 ? ["Placement ready", "g"] : n >= 60 ? ["Strong profile", "b"] : n >= 40 ? ["Getting there", "o"] : ["Just starting", "r"];
  function ring2(score) {
    const r = 52, c = 2 * Math.PI * r;
    return `<svg class="rd-ring" viewBox="0 0 130 130" role="img" aria-label="Readiness score ${score} out of 100"><circle cx="65" cy="65" r="${r}" class="bg"/><circle cx="65" cy="65" r="${r}" class="fg" stroke-dasharray="${(c * score / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 65 65)"/><text x="65" y="63" text-anchor="middle" class="n">${score}</text><text x="65" y="82" text-anchor="middle" class="u">out of 100</text></svg>`;
  }
  function bestFit() {
    const s = me2();
    return open2().filter((j) => !db.apps.some((a) => a.j == j.id)).map((j) => ({ j, e: elig(s, j) })).sort((a, b) => Number(b.e.ok) - Number(a.e.ok) || b.e.m - a.e.m).slice(0, 4);
  }
  function strengths() {
    const s = me2(), have = new Set(s.sk.map((x) => x.toLowerCase())), jobs = open2(), counts = /* @__PURE__ */ new Map();
    jobs.forEach((j) => j.sk.forEach((k) => {
      if (have.has(k.toLowerCase())) counts.set(k, (counts.get(k) || 0) + 1);
    }));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }
  function renderReadiness() {
    const r = readiness(), [label, tone] = band(r.score), s = me2();
    const todo = r.f.filter((x) => x.v < 100).sort((a, b) => b.w * (100 - b.v) - a.w * (100 - a.v)).slice(0, 4);
    const fit = bestFit(), str = strengths();
    queueMicrotask(loadGap);
    queueMicrotask(() => {
      loadPrediction();
      loadMarket();
    });
    return `<div class="xp-page rd-page">${head("Skill Gap & Readiness", "See how ready you are for placements and what to improve next")}
  <section class="pn rd-hero"><div class="rd-ringbox">${ring2(r.score)}<span class="rd-band ${tone}">${label}</span></div>
    <div class="rd-hero-b"><h2>Hi ${esc(s.n.split(" ")[0])}, you are ${r.score >= 80 ? "ready to apply widely" : r.score >= 60 ? "close to placement ready" : "building your base"}.</h2>
    <p class="mu">You are eligible for <b>${r.eligible}</b> of <b>${r.total}</b> open jobs. Work on the items below to unlock more.</p>
    <div class="rd-bars">${m(r.f, (x) => `<div class="rd-bar"><div><span>${x.l}</span><b>${x.v}%</b></div><i><u style="width:${x.v}%"></u></i></div>`)}</div></div></section>
  <div class="rd-insights">
    <section class="pn" id="rd-pred"><div class="xp-skel tall"></div></section>
    <section class="pn" id="rd-market"><div class="xp-skel tall"></div></section>
  </div>
  <div class="rd-board">
    <div class="rd-board-col">
      <section class="pn"><h3>Your next best actions</h3>${todo.length ? `<ol class="rd-todo">${m(todo, (x) => `<li><div><b>${x.tip}</b><small>${x.l} \xB7 ${x.v}% done \xB7 worth ${x.w}% of your score</small></div><a class="btn sm" href="${x.href}">Go</a></li>`)}</ol>` : '<p class="mu">Everything is in great shape. Keep applying and check the calendar for drives.</p>'}</section>
      <section class="pn"><h3>Best-fit open jobs</h3>${fit.length ? `<div class="rd-fit">${m(fit, ({ j, e }) => `<a href="#/job/${j.id}">${logo2(co(j.c))}<div><b>${esc(j.t)}</b><small>${esc(co(j.c)?.n || "")} \xB7 ${esc(j.pk)}</small>${e.miss.length ? `<small class="rd-miss">Missing: ${e.miss.slice(0, 3).map(esc).join(", ")}</small>` : '<small class="rd-ok">You have every listed skill</small>'}</div><span class="rd-pct ${e.ok ? "ok" : ""}">${e.m}%</span></a>`)}</div>` : '<p class="mu">No open jobs to compare right now.</p>'}</section>
    </div>
    <div class="rd-board-col">
      <section class="pn"><h3>Skills the market wants from you</h3><div id="rd-gap" class="rd-gap"><div class="xp-skel"></div><div class="xp-skel"></div><div class="xp-skel"></div></div></section>
      <section class="pn"><h3>Your in-demand skills</h3>${str.length ? `<div class="rd-str">${m(str, ([k, n]) => `<span><b>${esc(k)}</b>${n} job${n > 1 ? "s" : ""}</span>`)}</div>` : '<p class="mu">Add skills to your profile to see how many open jobs ask for them.</p>'}</section>
    </div>
  </div></div>`;
  }
  async function loadGap() {
    const box = $("#rd-gap");
    if (!box) return;
    try {
      const d = await api("GET", "/student/skill-gap");
      if (!$("#rd-gap")) return;
      box.innerHTML = d.skills.length ? d.skills.slice(0, 8).map((x) => `<div class="rd-g"><div><b>${esc(x.skill)}</b><small>${esc(x.job_titles.slice(0, 2).join(", "))}${x.more_jobs ? ` +${x.more_jobs} more` : ""}</small></div><span>${x.job_count} job${x.job_count > 1 ? "s" : ""}</span></div>`).join("") : '<p class="mu">No gaps found. Your skills already cover the jobs open for your department.</p>';
    } catch (e) {
      if ($("#rd-gap")) box.innerHTML = `<p class="mu">${esc(e.error || "Could not load skill gaps.")}</p>`;
    }
  }
  function renderStats() {
    queueMicrotask(loadStats);
    return `<div class="xp-page st-page">${head("Placement Statistics", "How your campus is performing this season. Figures are anonymous.")}<div id="st-body"><div class="xp-stats"><div class="xp-skel tall"></div><div class="xp-skel tall"></div><div class="xp-skel tall"></div><div class="xp-skel tall"></div></div></div></div>`;
  }
  async function loadStats() {
    const box = $("#st-body");
    if (!box) return;
    let d;
    try {
      d = await api("GET", "/student/stats");
    } catch (e) {
      if ($("#st-body")) box.innerHTML = `<div class="xp-empty"><b>${esc(e.error || "Could not load statistics")}</b><p>Please try again in a moment.</p></div>`;
      return;
    }
    if (!$("#st-body")) return;
    const mine2 = d.depts.find((x) => x.d === me2().d), maxO = Math.max(1, ...d.top.map((x) => x.o));
    const kpi = (n, l, c, sub = "") => `<div class="xp-stat ${c} st-k"><div><b>${n}</b><small>${l}</small>${sub ? `<em>${sub}</em>` : ""}</div></div>`;
    const maxM = Math.max(1, ...d.monthly.map((x) => x.n)), COL = ["#6d4aff", "#18b26b", "#f59e0b", "#2563eb"];
    const bars2 = `<div class="st-bars" role="img" aria-label="Offers per month">${m(d.monthly, (x) => `<div><div class="bar"><u style="height:${Math.max(x.n ? 8 : 2, Math.round(x.n / maxM * 100))}%"><b>${x.n}</b></u></div><span>${x.m}</span></div>`)}</div>`;
    let acc = 0;
    const stops = d.dist.map((x, i) => {
      const from = acc;
      acc += d.placed ? x.n / d.placed * 100 : 0;
      return `${COL[i]} ${from.toFixed(1)}% ${acc.toFixed(1)}%`;
    }).join(",");
    const donut2 = `<div class="st-donut"><div class="ring" style="background:conic-gradient(${stops})" role="img" aria-label="Students by package band"><div><b>${d.placed}</b><small>placed</small></div></div><ul>${m(d.dist, (x, i) => `<li><i style="background:${COL[i]}"></i><span>${esc(x.l)}</span><b>${x.n}</b></li>`)}</ul></div>`;
    box.innerHTML = d.total ? `
  <div class="xp-stats six">${kpi(d.rate + "%", "Placement rate", "g", `${d.placed} of ${d.total} students`)}${kpi(d.hi ? d.hi + " LPA" : "-", "Highest package", "p")}${kpi(d.avg ? d.avg + " LPA" : "-", "Average package", "b")}${kpi(d.median ? d.median + " LPA" : "-", "Median package", "o")}${kpi(String(d.offers), "Offers made", "p")}${kpi(String(d.recruiters), "Recruiters hired", "g", `${d.open_jobs} jobs still open`)}</div>
  <div class="xp-split two">
    <section class="pn"><h3>Offers by month</h3>${bars2}</section>
    <section class="pn ${d.placed ? "" : "st-dist-empty"}"><h3>Package distribution</h3>${d.placed ? donut2 : '<p class="mu">No placements recorded yet.</p>'}</section>
  </div>
  <div class="xp-split two">
    <section class="pn"><h3>Department-wise placement</h3>${mine2 ? `<p class="mu st-you">Your department (${esc(mine2.d)}) is at <b>${mine2.r}%</b>, campus average is <b>${d.rate}%</b>.</p>` : ""}<div class="st-dep">${m(d.depts, (x) => `<div class="${x.d === me2().d ? "me" : ""}"><div><span>${esc(x.d)}${x.d === me2().d ? " <em>You</em>" : ""}</span><b>${x.r}%</b></div><i><u style="width:${x.r}%"></u></i><small>${x.p} of ${x.n} placed</small></div>`)}</div></section>
    <section class="pn"><h3>Top recruiters</h3>${d.top.length ? `<div class="st-top">${m(d.top, (x) => `<div>${logo2({ lg: x.lg, n: x.n })}<span>${esc(x.n)}</span><i><u style="width:${Math.round(x.o / maxO * 100)}%"></u></i><b>${x.o}</b></div>`)}</div>` : '<p class="mu">Recruiters will appear here once offers are made.</p>'}</section>
  </div>` : `<div class="xp-empty"><b>No placement data yet</b><p>Statistics appear after students complete their profiles.</p></div>`;
  }
  var faqs = () => {
    const pol = db.pol;
    return [
      ["Getting started", "How do I complete my profile?", 'Open <a href="#/profile">My Profile</a> and fill each tab: Personal Info, Academic Details, Skills &amp; Interests and Resume &amp; Documents. A complete profile unlocks job eligibility and raises your <a href="#/readiness">readiness score</a>.'],
      ["Getting started", "Which resume formats can I upload?", 'PDF, DOC or DOCX up to 5 MB. No resume yet? Create one in the <a href="#/builder">Resume Builder</a>, download it as a PDF and upload it in My Profile.'],
      ["Applications", "Why can I not apply to a job?", "Not meeting the listed department, marks, backlog or skill criteria does not block your application; the recruiter and placement cell review it. Apply before the deadline and upload your resume. You cannot apply twice to the same job" + (pol.one ? ", and the campus one-offer policy may restrict some applications" : "") + "."],
      ["Applications", "What do the application stages mean?", 'Applied, then In Review, then Shortlisted, then Interview, then Selected. Rejected and Closed are final outcomes. Open <a href="#/applications">My Applications</a> and tap Track to see the full timeline.'],
      ["Applications", "Can I withdraw an application?", "Yes. Open My Applications and choose Withdraw. You can apply again before the deadline."],
      ["Eligibility & policy", "How is the skill match calculated?", "It is the share of the job&rsquo;s required skills that you have listed. You need at least 60% to be eligible, so keep your skills updated."],
      ["Eligibility & policy", "What is the one-offer policy?", pol.one ? `Once you are selected by a company you can only apply to jobs that pay at least <b>${pol.dream}&times;</b> your best offer. This keeps seats open for other students.` : "Your placement cell currently allows students to apply to any job even after receiving an offer."],
      ["Interviews & drives", "How do I know when my interview is?", 'You get a notification the moment an interview is scheduled. Everything is also on the <a href="#/interviews">Interviews &amp; Calendar</a> page, where you can add events to your phone calendar.'],
      ["Interviews & drives", "How do I register for a campus drive?", "Open Interviews &amp; Calendar, find the drive under Placement drives and tap Register. You can cancel until the registration deadline."],
      ["Account", "I forgot my password", 'On the login page choose Forgot password, enter your email and use the code you receive to set a new one. If you are logged in, change it in <a href="#/settings">Settings</a>.'],
      ["Account", "How do I switch to dark mode?", "Tap the moon icon at the top, or open More &rarr; Appearance on your phone. Auto follows your device setting."]
    ];
  };
  var FAQ_CATS = ["Getting started", "Applications", "Eligibility & policy", "Interviews & drives", "Account"];
  var HELP_TOPICS = ["Profile or resume", "Applications", "Interviews or drives", "Technical problem", "Something else"];
  function faqList() {
    const q = (FV.q || "").toLowerCase().trim(), cat = FV.cat || "";
    const rows2 = faqs().filter(([c, t, a]) => (!cat || c === cat) && (!q || `${t} ${a}`.toLowerCase().includes(q)));
    return rows2.length ? m(rows2, ([c, t, a]) => `<details class="hp-q"><summary><span>${t}</span><i>${svg3('<path d="m6 9 6 6 6-6"/>')}</i></summary><div>${a}</div></details>`) : `<div class="xp-empty"><b>No answers found</b><p>Try different words, or send us a message below.</p></div>`;
  }
  function renderHelp() {
    ui.LF = faqList;
    const s = me2(), pol = db.pol;
    return `<div class="xp-page hp-page">${head("Help & FAQ", "Quick answers about applications, eligibility, interviews and your account")}
  <div class="hp-tiles"><a href="#/jobs"><b>Find jobs</b><span>Browse openings you are eligible for</span></a><a href="#/builder"><b>Build resume</b><span>Create a PDF in minutes</span></a><a href="#/readiness"><b>Check readiness</b><span>See what to improve</span></a><a href="#/interviews"><b>Calendar</b><span>Interviews and drives</span></a></div>
  <div class="xp-bar"><div class="xp-search">${svg3('<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>')}<input class="fl" name="q" type="search" placeholder="Search help, for example resume or eligibility" value="${esc(FV.q)}" aria-label="Search help"></div></div>
  <div class="xp-seg wrap" role="group" aria-label="Topics"><button class="fl on" data-n="cat" data-v="" type="button">All</button>${m(FAQ_CATS, (c) => `<button class="fl" data-n="cat" data-v="${esc(c)}" type="button">${esc(c)}</button>`)}</div>
  <div class="xp-split two hp-main"><section id="lst" class="hp-list">${faqList()}</section>
  <aside class="hp-side"><section class="pn hp-pol"><h3>Placement policy</h3><ul><li><span>One-offer policy</span><b>${pol.one ? "On" : "Off"}</b></li>${pol.one ? `<li><span>Dream offer multiplier</span><b>${pol.dream}&times;</b></li>` : ""}<li><span>Skill match needed</span><b>60%</b></li><li><span>Resume to apply</span><b>Required</b></li></ul></section>
  <section class="pn"><h3>Still stuck? Message the placement cell</h3><form data-f="help" class="hp-form" novalidate><div class="hp-topic-field"><span class="hp-topic-label" id="help-topic-label">Topic</span><div class="application-select custom-select hp-topic-select" data-label="Topic"><button type="button" class="application-select-trigger" data-custom-select-toggle aria-label="Topic: ${esc(HELP_TOPICS[0])}" aria-haspopup="listbox" aria-controls="help-topic-options" aria-expanded="false"><span class="application-select-value">${esc(HELP_TOPICS[0])}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><div class="application-select-menu" id="help-topic-options" data-custom-select-menu role="listbox" aria-labelledby="help-topic-label" aria-hidden="true">${m(HELP_TOPICS, (topic, i) => `<button type="button" class="application-select-option" role="option" aria-selected="${i === 0}" tabindex="-1" data-custom-select-option data-value="${esc(topic)}" data-label="${esc(topic)}"><span class="application-select-option-label">${esc(topic)}</span><i>${i === 0 ? "\u2713" : ""}</i></button>`)}</div><input type="hidden" name="topic" value="${esc(HELP_TOPICS[0])}" data-custom-select-value data-custom-select-initial-value="${esc(HELP_TOPICS[0])}"></div></div><label>Your message<textarea name="message" rows="4" maxlength="1500" required placeholder="Tell us what happened and what you expected"></textarea></label><button class="btn fill full" type="submit">Send message</button><small class="mu">We will reply on ${esc(s.e)}.</small></form></section></aside></div></div>`;
  }
  F.help = async (v, f) => {
    const s = me2(), msg = String(v.message || "").trim();
    if (!msg) return toast("Please write your message first.");
    const btn = f.querySelector("button[type=submit]");
    btn.disabled = true;
    try {
      await api("POST", "/student/contact", { topic: v.topic, message: msg });
      f.reset();
      toast("Message sent. The placement cell will get back to you.");
    } catch (e) {
      toast(e.error || "Could not send your message.");
    }
    btn.disabled = false;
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
  var svg4 = (paths) => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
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
      `<button class="ib m-back" id="m-back" type="button" aria-label="Go back">${svg4(ICON.back)}</button><div class="m-title" id="m-title" aria-live="polite"></div>`
    );
    const bell = $(".bell");
    bell.insertAdjacentHTML(
      "beforebegin",
      `<button class="ib theme-btn" id="theme-btn" type="button" aria-label="Switch light and dark theme" title="Switch theme"><span class="i-sun">${svg4(ICON.sun)}</span><span class="i-moon">${svg4(ICON.moon)}</span></button>`
    );
    const bn = document.createElement("nav");
    bn.id = "mobile-nav";
    bn.className = "bn";
    bn.setAttribute("aria-label", "Quick navigation");
    bn.innerHTML = cfg.bottom.map((id) => {
      const n = byId(id);
      return n ? `<a href="#/${id}" data-id="${id}"><i>${navIcon(id)}</i><span>${esc(label(n))}</span></a>` : "";
    }).join("") + `<button type="button" data-more aria-haspopup="dialog"><i>${svg4(ICON.more)}</i><span>More</span></button>`;
    $("#root").append(bn);
    const route = () => {
      const [path] = (location.hash.slice(2) || c.nav[0][0]).split("?");
      const [id, arg] = path.split("/");
      return { id, arg, group: alias[id] || id };
    };
    const sync2 = () => {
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
    addEventListener("hashchange", sync2);
    sync2();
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
    function openMore() {
      const rest = c.nav.filter((n) => !cfg.bottom.includes(n[0]));
      const groups = [];
      rest.forEach((n) => {
        const g = n[3] || "More";
        const last2 = groups[groups.length - 1];
        if (last2 && last2[0] === g) last2[1].push(n);
        else groups.push([g, [n]]);
      });
      const u = c.user();
      const email = ROLE !== "student" ? db.admin?.e || "" : db.st[0]?.e || "";
      const av = u.photo ? `<img class="av" src="${esc(media(u.photo))}" alt="">` : `<span class="av">${ini(u.n)}</span>`;
      const pref = getTheme();
      const seg = (k, name, icon) => `<button type="button" data-set-theme="${k}" aria-pressed="${pref === k}">${svg4(icon)}<span>${name}</span></button>`;
      openSheet(`
      <a class="sh-user" href="#/${c.pf}">${av}<span><b>${esc(u.n)}</b><small>${esc(email || c.role)}</small></span><em aria-hidden="true">\u203A</em></a>
      ${groups.map(([g, items]) => `<p class="sh-grp">${esc(g)}</p><div class="sh-tiles">${items.map((n) => `<a class="sh-tile ${location.hash.startsWith("#/" + n[0]) ? "on" : ""}" href="#/${n[0]}"><i>${navIcon(n[0])}</i><span>${esc(n[2])}</span></a>`).join("")}</div>`).join("")}
      <p class="sh-grp">Appearance</p>
      <div class="sh-seg" role="group" aria-label="Theme">${seg("light", "Light", ICON.sun)}${seg("dark", "Dark", ICON.moon)}${seg("auto", "Auto", ICON.auto)}</div>
      <div class="sh-foot">
        ${c.home ? `<a class="sh-link" href="${c.home}">${svg4(ICON.globe)}Website</a>` : ""}
        <a class="sh-link out" href="#" data-a="out" data-to="${c.to}" data-sheet-close>${svg4(ICON.out)}Log out</a>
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
  var svg5 = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  var AWARD = '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>';
  function renderOffers() {
    const apps = db.apps.filter((a) => a.st === "Selected");
    const body = apps.length ? apps.map((a) => {
      const j = job(a.j), c = co(j.c), of = a.of;
      return `<article class="of-card ${of?.rs === "Accepted" ? "ok" : of?.rs === "Declined" ? "no" : ""}"><div class="of-head">${logo2(c, "xp-logo lg")}<div><h3>${esc(j.t)}</h3><p>${esc(c?.n || "")} \xB7 ${esc(j.l)} \xB7 ${esc(j.pk)}</p></div>${of?.rs ? `<span class="b ${of.rs === "Accepted" ? "selected" : "rejected"}">You ${of.rs.toLowerCase()}</span>` : of ? '<span class="b applied">Action needed</span>' : '<span class="b inactive">Letter pending</span>'}</div>
      ${of ? `<div class="of-body"><div class="of-file">${svg5('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8m-8 4h5"/>')}<span><b>${esc(of.name)}</b><small>Added by ${esc(of.by)} on ${fd(new Date(of.at).toISOString().slice(0, 10))}</small></span><button class="btn sm fill" data-a="ofGet" data-id="${a.id}">Download</button></div>
        ${of.jn ? `<p class="of-line"><b>Joining date:</b> ${fd(of.jn)}</p>` : ""}${of.nt ? `<p class="of-line"><b>Note from the company:</b> ${esc(of.nt)}</p>` : ""}
        ${of.rs ? `<p class="of-done">You ${of.rs.toLowerCase()} this offer on ${fd(new Date(of.rt).toISOString().slice(0, 10))}.</p>` : `<div class="of-acts"><button class="btn fill" data-a="ofResp" data-id="${a.id}" data-r="Accepted">Accept offer</button><button class="btn dn" data-a="ofResp" data-id="${a.id}" data-r="Declined">Decline offer</button></div><small class="mu">Read the letter first. Your answer cannot be changed later.</small>`}</div>` : '<p class="mu of-wait">Congratulations! The company or the placement cell will upload your offer letter here. You will get a notification.</p>'}
      <a class="of-link" href="#/track/${a.id}">View application timeline</a></article>`;
    }).join("") : `<div class="xp-empty">${svg5(AWARD)}<b>No offers yet</b><p>When you are selected, your offer letter will appear here.</p><a class="btn fill sm" href="#/matches">Find jobs to apply to</a></div>`;
    return `<div class="xp-page">${head("My Offers", "Your offer letters, joining details and your response")}${body}</div>`;
  }
  A.ofGet = (d) => {
    const a = db.apps.find((x) => x.id == d.id);
    downloadAuth(`/student/offers/${d.id}/file`, a?.of?.name || "offer-letter.pdf");
  };
  A.ofResp = (d) => ask(
    d.r === "Accepted" ? "Accept this offer? You cannot change your answer later." : "Decline this offer? You cannot change your answer later.",
    () => call("POST", `/student/offers/${d.id}/respond`, { response: d.r }, d.r === "Accepted" ? "Offer accepted. Congratulations!" : "Offer declined")
  );

  // src/chat.ts
  var KEY = "ct_chat_v1";
  var msgs = [];
  var ctx = {};
  var busy = false;
  var svg6 = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  var ICON2 = {
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    send: '<path d="m22 2-11 11M22 2l-7 20-4-9-9-4z"/>',
    trash: '<path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'
  };
  function load() {
    try {
      const d = JSON.parse(sessionStorage.getItem(KEY) || "null");
      if (d) {
        msgs = d.msgs || [];
        ctx = d.ctx || {};
      }
    } catch {
    }
  }
  var save2 = () => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ msgs: msgs.slice(-40), ctx }));
    } catch {
    }
  };
  var md = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[\s(])\*([^*\n]+)\*/g, "$1<em>$2</em>").replace(/\n/g, "<br>");
  function welcome() {
    const first = (db.st[0]?.n || "").split(" ")[0] || "there";
    return {
      r: "b",
      t: `Hi ${first}! I am **CareerBot**, your free placement assistant. I know your applications, interviews and open jobs, and I can practise interviews with you.`,
      chips: ["My applications", "Next interview", "Recommend jobs for me", "Mock interview", "Resume tips"]
    };
  }
  function bubble(m2, last2) {
    if (m2.r === "u") return `<div class="cb-m u"><p>${esc(m2.t)}</p></div>`;
    return `<div class="cb-m b"><span class="cb-av">${svg6(ICON2.chat)}</span><div class="cb-body"><p>${md(m2.t)}</p>${(m2.cards || []).length ? `<div class="cb-cards">${m2.cards.map((c) => `<a class="cb-card" href="${esc(c.h || "#")}" ${c.h ? "" : 'tabindex="-1"'}><span><b>${esc(c.t)}</b>${c.s ? `<small>${esc(c.s)}</small>` : ""}</span>${c.b ? `<em>${esc(c.b)}</em>` : ""}</a>`).join("")}</div>` : ""}${last2 && (m2.chips || []).length ? `<div class="cb-chips">${m2.chips.map((c) => `<button type="button" data-cb-chip="${esc(c)}">${esc(c)}</button>`).join("")}</div>` : ""}</div></div>`;
  }
  function draw2() {
    const box = $("#cb-log");
    if (!box) return;
    box.innerHTML = msgs.map((m2, i) => bubble(m2, i === msgs.length - 1 && !busy)).join("") + (busy ? '<div class="cb-m b"><span class="cb-av">' + svg6(ICON2.chat) + '</span><div class="cb-body"><p class="cb-typing"><i></i><i></i><i></i></p></div></div>' : "");
    box.scrollTop = box.scrollHeight;
  }
  async function send(text) {
    text = text.trim();
    if (!text || busy) return;
    msgs.push({ r: "u", t: text });
    busy = true;
    draw2();
    save2();
    try {
      const r = await api("POST", "/student/chat", { message: text, ctx });
      ctx = r.ctx || {};
      msgs.push({ r: "b", t: r.text, cards: r.cards, chips: r.chips });
    } catch (e) {
      msgs.push({ r: "b", t: e?.error || "I could not reach the server. Please check your connection and try again.", chips: ["My applications"] });
    }
    busy = false;
    draw2();
    save2();
  }
  var isOpen = () => document.body.classList.contains("cb-open");
  function toggle(open3 = !isOpen()) {
    document.body.classList.toggle("cb-open", open3);
    $("#cb-fab").setAttribute("aria-expanded", String(open3));
    if (open3) {
      if (!msgs.length) {
        msgs = [welcome()];
        save2();
      }
      draw2();
      setTimeout(() => $("#cb-in")?.focus({ preventScroll: true }), 250);
    }
  }
  function initChat() {
    if (!$(".app") || $("#cb-fab")) return;
    load();
    const root = document.createElement("div");
    root.innerHTML = `<button id="cb-fab" class="cb-fab" type="button" aria-label="Open CareerBot assistant" aria-expanded="false"><span class="o">${svg6(ICON2.chat)}</span><span class="c">${svg6(ICON2.x)}</span></button>
  <section id="cb-panel" class="cb-panel" role="dialog" aria-label="CareerBot assistant">
    <header><span class="cb-av big">${svg6(ICON2.chat)}</span><div><b>CareerBot</b><small>Free placement assistant</small></div><button type="button" id="cb-clear" aria-label="Clear chat" title="Clear chat">${svg6(ICON2.trash)}</button><button type="button" id="cb-close" aria-label="Close chat">${svg6(ICON2.x)}</button></header>
    <div id="cb-log" class="cb-log" aria-live="polite"></div>
    <form id="cb-form" class="cb-form"><input id="cb-in" type="text" autocomplete="off" maxlength="400" placeholder="Ask about jobs, interviews, resume..." aria-label="Message"><button type="submit" aria-label="Send">${svg6(ICON2.send)}</button></form>
  </section>`;
    while (root.firstChild) $("#root").append(root.firstChild);
    $("#cb-fab").onclick = () => toggle();
    $("#cb-close").onclick = () => toggle(false);
    $("#cb-clear").onclick = () => {
      msgs = [welcome()];
      ctx = {};
      busy = false;
      save2();
      draw2();
    };
    $("#cb-form").onsubmit = (e) => {
      e.preventDefault();
      const i = $("#cb-in");
      const t = i.value;
      i.value = "";
      send(t);
    };
    $("#cb-log").addEventListener("click", (e) => {
      const t = e.target, chip = t.closest("[data-cb-chip]"), card2 = t.closest("a.cb-card");
      if (chip) send(chip.dataset.cbChip || "");
      else if (card2 && matchMedia("(max-width:760px)").matches) toggle(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen()) toggle(false);
    });
  }

  // src/live.ts
  var REFRESH = ["notifications", "applications", "offers", "interviews", "dashboard"];
  var es = null;
  var poll = 0;
  var last = 0;
  var started = false;
  function badge2() {
    const n = db.nt.filter((x) => !x.rd).length, el = $("#bc");
    if (el) {
      el.textContent = String(n);
      el.hidden = !n;
    }
  }
  async function handle(n) {
    if (n.id <= last || db.nt.some((x) => x.id === n.id)) return;
    last = Math.max(last, n.id);
    db.nt.unshift({ id: n.id, t: n.t, tm: n.tm, rd: 0 });
    badge2();
    toast("\u{1F514} " + n.t);
    navigator.vibrate?.(12);
    await boot().catch(() => void 0);
    badge2();
    const route = (location.hash.slice(2) || "dashboard").split(/[/?]/)[0];
    if (REFRESH.includes(route)) rr();
  }
  async function pollOnce() {
    try {
      const d = await api("GET", `/student/notifications/poll?after=${last}`);
      for (const n of d.items) await handle(n);
    } catch {
    }
  }
  function startPolling() {
    if (poll) return;
    poll = window.setInterval(() => {
      if (!document.hidden) pollOnce();
    }, 2e4);
  }
  async function connect() {
    try {
      const t = await api("POST", "/student/stream-token");
      last = Math.max(last, t.last);
      es?.close();
      es = new EventSource(`${API}/stream?t=${encodeURIComponent(t.token)}&after=${last}`);
      es.addEventListener("notify", (e) => handle(JSON.parse(e.data)));
      es.addEventListener("bye", () => {
        es?.close();
        setTimeout(connect, 500);
      });
      es.onopen = () => {
        if (poll) {
          clearInterval(poll);
          poll = 0;
        }
      };
      es.onerror = () => {
        es?.close();
        startPolling();
        setTimeout(connect, 3e4);
      };
    } catch {
      startPolling();
      setTimeout(connect, 3e4);
    }
  }
  function initLive() {
    if (started || !$(".app")) return;
    started = true;
    last = Math.max(0, ...db.nt.map((n) => n.id));
    connect();
  }

  // src/app.ts
  if (!S.get("studenttok")) {
    location.replace("/portal.html?role=student");
    throw 0;
  }
  var mine = () => db.apps.filter((a) => a.s == ME().id);
  var has = (s, k) => s.sk.some((x) => x.toLowerCase() == k.toLowerCase());
  var interviewsFor = (a) => db.iv.filter((i) => i.a == a.id).sort((x, y) => x.at - y.at);
  var hasInterview = (a) => interviewsFor(a).length > 0;
  var CK = (s) => [["Personal information", s.sec.personal, "profile"], ["Education details", s.sec.education, "education"], ["Skills (3 or more technical)", s.sec.skills, "skills"], ["Projects or certifications", s.sec.projects, "projects"], ["Resume", s.sec.resume, "resume"], ["Career preferences", s.sec.prefs, "prefs"]];
  var hit = (s, j) => {
    const p = s.pref;
    return { loc: p.locs.some((l) => l.toLowerCase() == j.l.toLowerCase()), cat: p.cats.includes(j.cat), role: p.roles.some((r) => r.toLowerCase().split(" ").some((w) => w.length > 3 && j.t.toLowerCase().includes(w))), sal: p.sal && pkmax(j.pk) >= p.sal };
  };
  var rank = (s, j) => {
    const h = hit(s, j);
    return elig(s, j).m + (h.loc ? 10 : 0) + (h.cat ? 10 : 0) + (h.role ? 10 : 0) + (h.sal ? 5 : 0);
  };
  var dlt = (j) => {
    const r = left(j.dl);
    return r < 0 ? '<span class="b rejected">Closed</span>' : r <= 7 ? `<span class="b shortlisted">${r == 0 ? "Last day" : r + " day" + (r > 1 ? "s" : "") + " left"}</span>` : `<span>\u23F0 ${fd(j.dl)}</span>`;
  };
  var V = {
    dashboard: () => renderDashboard({ CK, dlt }),
    resources: renderCareerResources,
    interviews: renderInterviews,
    offers: renderOffers,
    matches: renderMatches,
    careers: renderCareers,
    resumeai: renderResumeAI,
    tests: renderTests,
    test: renderExam,
    result: renderResult,
    companies: renderCompanies,
    builder: renderBuilder,
    readiness: renderReadiness,
    stats: renderStats,
    help: renderHelp,
    profile: (a) => renderProfile(a),
    education: () => renderProfile("academic"),
    skills: () => renderProfile("skills"),
    projects: () => renderPortfolioPage("projects"),
    certificates: () => renderPortfolioPage("certificates"),
    resume: () => renderProfile("docs"),
    prefs: () => renderProfile("skills"),
    jobs: () => renderJobs({ rank, has, hit }),
    job: (id) => renderJob(id, { rank, has, hit }),
    applications() {
      const apps = mine(), tabs = [
        { value: "", label: "All Applications", count: apps.length, icon: "\u25A6" },
        { value: "Applied", label: "Applied", count: apps.filter((a) => a.st == "Applied").length, icon: "\u27A4" },
        { value: "In Review", label: "In Review", count: apps.filter((a) => a.st == "In Review").length, icon: "\u25F7" },
        { value: "Shortlisted", label: "Shortlisted", count: apps.filter((a) => a.st == "Shortlisted").length, icon: "\u2713" },
        { value: "Interview", label: "Interview", count: apps.filter((a) => a.st == "Interview" || hasInterview(a)).length, icon: "\u265F" },
        { value: "Selected", label: "Selected", count: apps.filter((a) => a.st == "Selected").length, icon: "\u2605" },
        { value: "Rejected", label: "Rejected", count: apps.filter((a) => a.st == "Rejected").length, icon: "\xD7" },
        { value: "Closed", label: "Application closed", count: apps.filter((a) => a.st == "Closed").length, icon: "\u2212" }
      ];
      const status = (a) => a.st == "Selected" ? { label: "Selected", cls: "offer" } : a.st == "Rejected" ? { label: "Rejected", cls: "rejected" } : a.st == "Closed" ? { label: "Application closed", cls: "rejected" } : a.st == "Interview" || hasInterview(a) ? { label: "Interview scheduled", cls: "interview" } : a.st == "In Review" ? { label: "In review", cls: "review" } : a.st == "Shortlisted" ? { label: "Shortlisted", cls: "review" } : { label: "Applied", cls: "review" };
      ui.LF = () => {
        const period = FV.period === void 0 ? "6" : FV.period, cutoff = period ? Date.now() - Number(period) * 30.4375 * DAY : 0;
        const filtered = apps.filter((a) => {
          const hasStatus = !FV.st || a.st == FV.st || FV.st == "Interview" && hasInterview(a);
          const hasJob = !FV.appJob || String(a.j) == FV.appJob;
          const hasDate = !cutoff || new Date(a.dt).getTime() >= cutoff;
          return hasStatus && hasJob && hasDate;
        }).sort((a, b) => b.dt.localeCompare(a.dt));
        if (!filtered.length) return `<div class="app-empty">${empty("No applications match these filters. Try changing your selection or browse available jobs.")}</div>`;
        return `<div class="application-list">${m(filtered, (a) => {
          const j = job(a.j), company = co(j.c), last2 = a.h[a.h.length - 1] || { dt: a.dt }, state = status(a);
          return `<article class="application-card">
<div class="application-company-mark" aria-hidden="true">${esc(company.n.slice(0, 1).toUpperCase())}</div>
<div class="application-main"><div class="application-title-row"><div><h2>${esc(j.t)}</h2><p>${esc(company.n)} <span>\xB7</span> ${esc(j.l)}</p></div><span class="application-state ${state.cls}"><i></i>${state.label}</span></div>
<div class="application-skills">${m(j.sk.slice(0, 3), (skill) => `<span>${esc(skill)}</span>`)}</div>
<div class="application-meta"><span><i>\u25A3</i> Applied on ${fd(a.dt)}</span><span><i>\u21BB</i> Updated ${fd(last2.dt)}</span></div></div>
<div class="application-actions"><a class="btn sm" href="#/track/${a.id}">Track application</a><a class="application-job-link" href="#/job/${j.id}">View job details <span>\u2197</span></a>${a.st == "Applied" ? `<button class="application-withdraw" data-a="wd" data-id="${a.id}">Withdraw</button>` : ""}</div>
</article>`;
        })}</div><p class="application-results" aria-live="polite">Showing ${filtered.length} of ${apps.length} applications</p>`;
      };
      const jobs = [...new Map(apps.map((a) => {
        const j = job(a.j);
        return [j.id, j.t];
      }).entries())];
      const filterDropdown = (id, name, label, selected, options) => `<div class="application-select app-filter-dropdown" id="${id}"><span class="sr-only">${label}</span><button type="button" class="application-select-trigger" data-app-filter-toggle aria-haspopup="listbox" aria-expanded="false" aria-label="${label}: ${esc(selected.label)}" aria-controls="${id}-options"><span class="application-select-icon">${id.endsWith("job") ? "\u25A3" : "\u25F7"}</span><span class="application-select-value">${esc(selected.label)}</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></button><div class="application-select-menu" id="${id}-options" role="listbox" aria-label="${label}" aria-hidden="true">${m(options, (o) => `<button type="button" class="application-select-option" role="option" aria-selected="${o.value === selected.value}" tabindex="-1" data-app-filter-option data-name="${name}" data-value="${esc(o.value)}" data-label="${esc(o.label)}"><span>${esc(o.label)}</span><i aria-hidden="true">${o.value === selected.value ? "\u2713" : ""}</i></button>`)}</div></div>`;
      return `<div class="applications-page">${head("My Applications", "Track and manage all your job applications in one place.", '<button class="btn application-refresh" data-a="refreshApps"><span>\u21BB</span> Refresh</button>')}
<nav class="application-tabs" aria-label="Filter applications by status">${m(tabs, (t) => `<button class="application-tab fl ${(FV.st || "") == t.value ? "on" : ""}" data-n="st" data-v="${t.value}" aria-pressed="${(FV.st || "") == t.value}"><span class="application-tab-icon">${t.icon}</span><span>${t.label}</span><b>${t.count}</b></button>`)}</nav>
<div class="application-filters">${filterDropdown("app-filter-job", "appJob", "Filter by job", { value: FV.appJob || "", label: FV.appJob ? jobs.find(([id]) => String(id) === FV.appJob)?.[1] || "All jobs" : "All jobs" }, [{ value: "", label: "All jobs" }, ...jobs.map(([id, title]) => ({ value: String(id), label: title }))])}
${filterDropdown("app-filter-date", "period", "Filter by date", { value: FV.period === void 0 ? "6" : FV.period, label: (FV.period === void 0 ? "6" : FV.period) === "6" ? "Last 6 months" : FV.period === "12" ? "Last 12 months" : "Any time" }, [{ value: "6", label: "Last 6 months" }, { value: "12", label: "Last 12 months" }, { value: "", label: "Any time" }])}
<span class="application-filter-note">Use the tabs above to filter by status</span></div><div id="lst">${ui.LF()}</div></div>`;
    },
    track(id) {
      const a = db.apps.find((x) => x.id == id && x.s == ME().id);
      if (!a) return V404();
      const j = job(a.j), history2 = a.h || [], rounds = interviewsFor(a), terminal = ["Rejected", "Closed"].includes(a.st), stages = ["Applied", "In Review", "Shortlisted", "Interview", "Selected"], idx = terminal ? Math.max(0, ...history2.map((h) => stages.indexOf(h.st)).filter((i) => i >= 0)) : Math.max(0, stages.indexOf(a.st)), eventFor = (key) => history2.filter((h) => h.st == key).slice(-1)[0], when2 = (key) => {
        const h = eventFor(key);
        if (key == "Interview" && rounds.length) return `Scheduled ${new Date(rounds[0].at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`;
        return h ? fd(h.dt) : "Completed";
      }, message = a.st == "Rejected" ? "This application was rejected. Check the timeline for the last completed stage." : a.st == "Closed" ? "This application has been closed by the placement team." : a.st == "Selected" ? "Congratulations! You have been selected." : a.st == "Interview" ? "An interview has been scheduled. Review the round details below." : a.st == "Shortlisted" ? "Your application has been shortlisted." : a.st == "In Review" ? "Your application is being reviewed." : "Your application has been received. We will update you here.", outcome = a.st == "Closed" ? "Application closed" : a.st == "Rejected" ? "Rejected" : "";
      return `<a class="mu" href="#/applications">\u2190 My applications</a><h1 class="ttl" style="margin-top:10px">Application Tracking</h1><p class="sub">${esc(j.t)} at ${esc(co(j.c).n)}</p><section class="pn"><ol class="tr">${m(stages, (stage, i) => {
        const done = terminal ? i <= idx : i < idx, active = i == idx && !terminal, actual = stage == "Applied" ? { dt: a.dt } : eventFor(stage);
        return `<li class="${done ? "dc" : active ? "cur" : ""}"><i>${done ? "\u2713" : i + 1}</i>${stage}<small>${actual ? fd(actual.dt) : stage == "Interview" && rounds.length ? when2(stage) : done ? "Completed" : "Pending"}</small></li>`;
      })}${outcome ? `<li class="bad cur"><i>${a.st == "Rejected" ? "\xD7" : "\u2212"}</i>${outcome}<small>${eventFor(a.st) ? fd(eventFor(a.st).dt) : "Updated by placement team"}</small></li>` : ""}</ol><div class="res ${terminal ? "no" : "ok"}">${message}</div>${rounds.length ? `<section class="application-interviews"><h3>Interview rounds</h3>${m(rounds, (i) => `<div class="application-interview"><b>${esc(i.r)}</b><span>${new Date(i.at).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span><small>${esc(i.md)}${i.lc ? " \xB7 " + esc(i.lc) : ""}</small></div>`)}</section>` : ""}<div class="acts"><a class="btn" href="#/job/${j.id}">View job</a>${a.st == "Applied" ? `<button class="btn dn" data-a="wd" data-id="${a.id}">Withdraw application</button>` : ""}</div></section>`;
    },
    notifications() {
      const n = db.nt.slice().sort((a, b) => b.tm - a.tm);
      return head("Notifications", "Stay updated with latest activities", '<button class="btn nt-read-all" data-a="readAll">Mark all as read</button>') + (m(n, (x) => `<button type="button" class="pn row nt ${x.rd ? "" : "un"}" data-a="readNote" data-id="${x.id}"><span class="ic" aria-hidden="true">\u{1F514}</span><span class="grow">${esc(x.t)}</span><small class="mu nt-state ${x.rd ? "" : "new"}">${x.rd ? "Seen" : "New"} \xB7 ${ago(x.tm)}</small></button>`) || empty("You are all caught up."));
    },
    settings() {
      const s = ME();
      return head("Settings", "Manage your account") + `<section class="pn"><h3>Account</h3><p><b>${esc(s.n)}</b><br><span class="mu">${esc(s.e)} \xB7 ${esc(s.ph)}</span></p><p class="mu" style="margin-top:8px">To change your name or mobile number, edit your <a href="#/profile" style="color:var(--p)"><b>profile</b></a>.</p></section><section class="pn"><h3>Change password</h3><form data-f="pw" class="fg2"><label>Current password<input name="o" type="password" autocomplete="current-password" required></label><label>New password<input name="n" type="password" autocomplete="new-password" minlength="8" required></label><div class="full"><button class="btn fill">Update password</button></div></form></section>`;
    }
  };
  F.pw = async (d, f) => {
    if (await call("POST", "/student/password", { old: d.o, new: d.n }, "Password updated", false)) f.reset();
  };
  A.readAll = () => call("POST", "/student/notifications/read", {}, "All marked as read");
  A.readNote = (d) => {
    const note = db.nt.find((x) => x.id === Number(d.id));
    if (note && !note.rd) return call("POST", "/student/notifications/read", { id: note.id });
  };
  A.refreshApps = () => call("GET", "/student/bootstrap", void 0, "Applications refreshed");
  A.apply = (d) => {
    const s = ME(), j = job(d.id), c = canApply(s, j), e = elig(s, j);
    if (!c.ok) return toast(c.m);
    modal("Submit application", `<p>You are applying for <b>${esc(j.t)}</b> at <b>${esc(co(j.c).n)}</b>.</p>${e.ok ? "" : `<p class="mu" style="margin-top:8px">Your profile does not currently meet all listed job criteria. You can still apply; the recruiter and placement cell will review your application.</p>`}<p class="mu" style="margin-top:8px">Your profile and resume (${esc(s.rs)}) will be shared with the placement cell. You can withdraw until you are shortlisted.</p>`, async () => ok(await call("POST", "/student/applications", { job: j.id }, "Application submitted")), "Submit application");
  };
  A.wd = (d) => ask("Withdraw this application? You can apply again before the deadline.", async () => {
    if (await call("DELETE", "/student/applications/" + d.id, void 0, "Application withdrawn", false)) {
      location.hash == "#/applications" ? rr() : location.hash = "#/applications";
    }
  });
  {
    const base = V.settings;
    V.settings = () => base() + notifyCard();
  }
  var CFG = { role: "Student Portal", home: "index.html", guard: () => {
    if (!ME().ob) {
      location.replace("onboarding.html");
      return false;
    }
  }, nav: [["dashboard", "\u25A6", "Dashboard", "Overview"], ["profile", "\u{1F464}", "My Profile", "Profile"], ["projects", "\u{1F9E9}", "Projects", "Profile"], ["certificates", "\u{1F3C5}", "Certificates", "Profile"], ["builder", "\u{1F4C4}", "Resume Builder", "Profile"], ["resumeai", "\u{1F50D}", "Resume Analyzer", "Profile"], ["jobs", "\u{1F4BC}", "Job Opportunities", "Career & Placement"], ["matches", "\u2B50", "AI Job Matches", "Career & Placement"], ["companies", "\u{1F3E2}", "Companies", "Career & Placement"], ["applications", "\u{1F4E8}", "My Applications", "Career & Placement"], ["offers", "\u{1F389}", "My Offers", "Career & Placement"], ["interviews", "\u{1F4C5}", "Interviews & Calendar", "Career & Placement"], ["readiness", "\u{1F3AF}", "Skill Gap & Readiness", "Growth"], ["careers", "\u{1F9ED}", "Career Paths", "Growth"], ["tests", "\u{1F4DD}", "Aptitude Tests", "Growth"], ["stats", "\u{1F4CA}", "Placement Stats", "Growth"], ["resources", "\u{1F4DA}", "Career Resources", "Growth"], ["notifications", "\u{1F514}", "Notifications", "Account"], ["help", "\u2753", "Help & FAQ", "Account"], ["settings", "\u2699\uFE0F", "Settings", "Account"]], al: { job: "jobs", track: "applications", test: "tests", result: "tests" }, views: V, to: "/portal.html?role=student", sp: "Search jobs", sv: "jobs", pf: "profile", user: ME, unread: () => db.nt.filter((x) => !x.rd).length };
  start(CFG).then(() => {
    initShell(CFG);
    initChat();
    initLive();
  });
})();
