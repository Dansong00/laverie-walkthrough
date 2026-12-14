/* Laverie Transfer — self-contained staff walkthrough.
   Fake data only. State lives in localStorage.
   Screens follow the shipped board, batch, and order UI. */
(function () {
  const KEY = "laverie-demo-v3";
  const WM = "img/laverie-wordmark-orange.png";
  const DEMO_PHONE = "2125550142";
  const DEMO_CODE = "482910";
  const STAFF_FULL = "Nia Mensah";
  const ROLE = "Staff";
  const REASON_LIMIT = 1000;
  const REASON_JOIN = " — ";
  const NBH = "\u2011";
  const NBS = "\u00A0";

  const CHEVRON =
    '<svg class="acc-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  const DOTS =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>';
  const LOCK =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>';
  const FILTER_ICON =
    '<svg class="filter-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16l-6.2 7.5V18l-3.6 2v-7.5L4 5z"/></svg>';

  const SOHO_ORDERS = [
    { id: "2417", first: "Dana", last: "Whitfield", bags: 2, due: "Due today" },
    { id: "2423", first: "Tomas", last: "Marchetti", bags: 1, due: "Due today" },
    { id: "2431", first: "Ife", last: "Okonkwo-Hargreaves", bags: 3, due: "Due Wed" },
    { id: "2438", first: "Karin", last: "Lindqvist", bags: 2, due: "Due Wed" },
    { id: "2445", first: "Sarah", last: "", initial: "S", bags: 1, due: "Due Thu" },
    { id: "2450", first: "Kofi", last: "Adeyemi", bags: 2, due: "Due Thu" },
    { id: "2451", first: "Elena", last: "Novak", bags: 1, due: "Due Fri" },
    { id: "2452", first: "Maya", last: "Castillo-Reyes", bags: 2, due: "Due Fri", detergent: true }
  ];
  const EV_ORDERS = [
    { id: "2408", first: "Ben", last: "Okafor", bags: 2, due: "Due today" },
    { id: "2412", first: "Priya", last: "Shah", bags: 1, due: "Due today" },
    { id: "2419", first: "Luca", last: "Romano", bags: 2, due: "Due Wed" },
    { id: "2460", first: "Jonah", last: "Berg", bags: 1, due: "Due Thu" },
    { id: "2466", first: "Amara", last: "Diallo", bags: 2, due: "Due Thu" },
    { id: "2471", first: "Noah", last: "Klein", bags: 3, due: "Due Fri" }
  ];

  const PHASES = ["planned", "sent", "received", "processing", "ready", "return-sent", "returned"];
  const PHASE_LABEL = {
    planned: "Planned",
    sent: "Sent",
    received: "Received",
    processing: "Processing",
    ready: "Ready for return",
    "return-sent": "Return sent",
    returned: "Returned"
  };
  const DEST_PHASES = { received: 1, processing: 1, ready: 1, "return-sent": 1 };
  const RAIL = {
    planned: "planned",
    sent: "sent",
    received: "received",
    processing: "processing",
    ready: "ready-for-return",
    "return-sent": "return-sent",
    returned: "returned"
  };
  const SECTIONS = [
    { key: "planned", label: "Planned" },
    { key: "arriving", label: "Arriving" },
    { key: "received", label: "Received" },
    { key: "processing", label: "Processing" },
    { key: "ready", label: "Ready for return" },
    { key: "returning", label: "Returning" },
    { key: "returned", label: "Recently returned" }
  ];

  function defaultOtherBatches() {
    return [
      { id: "EV-B009", origin: "ev", dest: "soho", phase: "sent", orders: 3, bags: 5, actor: "Chris Mensah", time: "7:55 AM ET" },
      { id: "EV-B008", origin: "ev", dest: "soho", phase: "processing", orders: 2, bags: 3, ready: 1, actor: "Chris Mensah", time: "8:40 AM ET" },
      { id: "EV-B007", origin: "ev", dest: "soho", phase: "processing", orders: 4, bags: 7, ready: 2, actor: "Chris Mensah", time: "9:10 AM ET" },
      { id: "EV-B006", origin: "ev", dest: "soho", phase: "ready", orders: 4, bags: 7, actor: "Chris Mensah", time: "11:05 AM ET" },
      { id: "SOHO-B013", origin: "soho", dest: "ev", phase: "return-sent", orders: 3, bags: 6, actor: "Nia Mensah", time: "2:10 PM ET" },
      { id: "SOHO-B012", origin: "soho", dest: "ev", phase: "returned", orders: 6, bags: 11, actor: "Nia Mensah", time: "11:40 AM ET" },
      { id: "EV-B010", origin: "ev", dest: "soho", phase: "planned", orders: 2, bags: 4, actor: "Chris Mensah", time: "7:12 AM ET" },
      { id: "SOHO-B015", origin: "soho", dest: "ev", phase: "planned", orders: 2, bags: 3, actor: "Nia Mensah", time: "8:05 AM ET" },
      { id: "SOHO-B011", origin: "soho", dest: "ev", phase: "ready", orders: 3, bags: 5, actor: "Chris Mensah", time: "1:15 PM ET" },
      { id: "EV-B005", origin: "ev", dest: "soho", phase: "returned", orders: 5, bags: 8, actor: "Chris Mensah", time: "10:18 AM ET" }
    ];
  }

  function defaultState() {
    return {
      signedIn: false,
      store: "soho",
      phone: "",
      selected: ["2417", "2423", "2431", "2438"],
      batch: null,
      otherBatches: defaultOtherBatches(),
      hiddenSections: [],
      savedHidden: [],
      sheet: null,
      sheetId: null,
      removeId: null,
      stepbackId: null,
      stepbackTo: null,
      stepbackChip: "",
      stepbackNote: "",
      stepbackAlert: "",
      orderMenu: false,
      confirm: null,
      pendingStore: null,
      codeError: "",
      menuOpen: false,
      filterOpen: false,
      toast: null
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaultState();
      const next = Object.assign(defaultState(), JSON.parse(raw));
      next.menuOpen = false;
      next.filterOpen = false;
      next.toast = null;
      next.orderMenu = false;
      next.stepbackAlert = "";
      return next;
    } catch (e) {
      return defaultState();
    }
  }
  function save() {
    const rest = Object.assign({}, state);
    delete rest.menuOpen;
    delete rest.filterOpen;
    delete rest.toast;
    delete rest.orderMenu;
    delete rest.stepbackAlert;
    localStorage.setItem(KEY, JSON.stringify(rest));
  }
  function resetDemo() {
    localStorage.removeItem(KEY);
    state = defaultState();
    go("phone", true);
  }

  let state = load();
  let toastTimer = null;

  function nowET() {
    return (
      new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York",
        hour: "numeric",
        minute: "2-digit",
        hour12: true
      }).format(new Date()) + " ET"
    );
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function digits(s) {
    return String(s || "").replace(/\D/g, "");
  }
  function formatPhone(s) {
    const d = digits(s).slice(0, 10);
    if (d.length < 4) return d;
    if (d.length < 7) return "(" + d.slice(0, 3) + ") " + d.slice(3);
    return "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6);
  }
  function storeName(id) {
    return id === "ev" ? "East Village" : "SoHo";
  }
  function routeLabel(origin) {
    return storeName(origin) + " → " + storeName(origin === "ev" ? "soho" : "ev");
  }
  function ordersFor(store) {
    return store === "ev" ? EV_ORDERS : SOHO_ORDERS;
  }
  function staffLabel(name) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "";
    if (parts.length === 1) return parts[0];
    const initial = Array.from(parts[parts.length - 1])[0];
    return initial ? parts[0] + " " + initial + "." : parts[0];
  }
  function displayName(o) {
    const first = String((o && o.first) || "").trim();
    const last = String((o && o.last) || "").trim();
    const initial = String((o && (o.initial || (last ? Array.from(last)[0] : ""))) || "").trim();
    if (last) return { primary: last.replace(/-/g, NBH), secondary: first };
    if (first && initial) return { primary: first + NBS + initial + ".", secondary: "" };
    if (first) return { primary: first, secondary: "" };
    if (initial) return { primary: initial + ".", secondary: "" };
    if (o && o.name) return { primary: o.name, secondary: "" };
    return { primary: "", secondary: "" };
  }
  function personLabel(o) {
    const name = displayName(o);
    const primary = name.primary.replaceAll(NBS, " ").replaceAll(NBH, "-");
    return [primary, name.secondary].filter(Boolean).join(", ");
  }
  function accessLabel(o) {
    return ["#" + o.id, personLabel(o)].filter(Boolean).join(" ");
  }
  function nameBlock(o, numClass, nameClass, firstClass) {
    const name = displayName(o);
    return (
      '<span class="' + numClass + '">#' + esc(o.id) + "</span>" +
      '<span class="' + (numClass === "ord-num" ? "ord-who" : "ocard-who") + '">' +
        (name.primary ? '<span class="' + nameClass + '">' + esc(name.primary) + "</span>" : "") +
        (name.secondary ? '<span class="' + firstClass + '">' + esc(name.secondary) + "</span>" : "") +
      "</span>"
    );
  }
  function phaseLabel(key) {
    return PHASE_LABEL[key] || key || "";
  }
  function badgeSlug(phase) {
    if (phase === "ready") return "ready";
    return phase || "planned";
  }
  function stepOf(phase) {
    const index = PHASES.indexOf(phase);
    return index < 0 ? 0 : index + 1;
  }
  function stepText(phase) {
    return "Step " + stepOf(phase) + " of 7";
  }
  function countText(n, one, many) {
    return n + " " + (n === 1 ? one : many);
  }

  function hashRoute() {
    const h = (location.hash || "#/phone").replace(/^#\/?/, "");
    return h.split("?")[0] || "phone";
  }
  function go(route, replace) {
    const url = "#/" + route;
    if (replace) history.replaceState(null, "", url);
    else if (location.hash !== url) location.hash = "/" + route;
    render();
  }

  const AUTH = new Set(["phone", "code-sent", "code"]);

  function route() {
    let r = hashRoute();
    if (r === "reset") {
      resetDemo();
      return "phone";
    }
    if (r.indexOf("store/") === 0) r = "board";
    if (r.indexOf("order/") === 0) r = "batch";
    if (r.indexOf("remove/") === 0) r = "planned";
    if (!state.signedIn && !AUTH.has(r)) {
      history.replaceState(null, "", "#/phone");
      r = "phone";
    }
    if (state.signedIn && AUTH.has(r)) {
      history.replaceState(null, "", "#/board");
      r = "board";
    }
    if (r === "code") {
      history.replaceState(null, "", "#/code-sent");
      r = "code-sent";
    }
    if (r === "planned" && !state.batch) r = "build";
    if (r === "batch" && !state.batch) r = "board";
    if (r === "batch" && state.batch && derivedPhase(state.batch) === "planned") r = "planned";
    if (r === "send") {
      sendBatchFromRoute();
      r = state.batch && state.batch.phase !== "planned" ? "batch" : "planned";
      history.replaceState(null, "", "#/" + r);
    }
    return r;
  }

  function readyCount(b) {
    if (!b || !b.orders) return 0;
    if (!Array.isArray(b.orders)) return b.ready || 0;
    return b.orders.filter((o) => o.phase === "ready").length;
  }
  function orderTotal(b) {
    if (!b) return 0;
    return Array.isArray(b.orders) ? b.orders.length : Number(b.orders) || 0;
  }
  function processingCount(b) {
    if (!b || !Array.isArray(b.orders)) return 0;
    return b.orders.filter((o) => o.phase === "processing").length;
  }
  function receivedCount(b) {
    if (!b || !Array.isArray(b.orders)) return 0;
    return b.orders.filter((o) => o.phase === "received").length;
  }
  function allReady(b) {
    return b && Array.isArray(b.orders) && b.orders.length > 0 && readyCount(b) === b.orders.length;
  }
  function derivedPhase(b) {
    if (!b) return null;
    if (!Array.isArray(b.orders)) return b.phase;
    if (b.phase === "planned" || b.phase === "sent" || b.phase === "return-sent" || b.phase === "returned") return b.phase;
    if (allReady(b)) return "ready";
    if (b.orders.some((o) => o.phase === "processing" || o.phase === "ready")) return "processing";
    return "received";
  }
  function isMoveBack(entry) {
    if (!entry) return false;
    if (entry.action === "stepBackOrder") return true;
    if (!entry.from) return false;
    return PHASES.indexOf(entry.phase) < PHASES.indexOf(entry.from);
  }
  function verb(entry) {
    if (isMoveBack(entry)) {
      const phase = phaseLabel(entry.phase);
      return entry.reason ? "moved back to " + phase + " · " + entry.reason : "moved back to " + phase;
    }
    const map = {
      startProcessing: "started processing",
      markReady: "marked it ready",
      receive: "received the batch",
      send: "sent the batch",
      sendReturn: "sent the return",
      acknowledgeReturn: "marked it returned",
      create: "planned the batch"
    };
    return map[entry.action] || phaseLabel(entry.phase);
  }
  function actingStore(origin, dest, phase) {
    return DEST_PHASES[phase] ? dest : origin;
  }
  function latestEvent(entry, origin, dest) {
    const store = storeName(actingStore(origin, dest, entry.phase));
    const who = staffLabel(entry.who);
    return {
      who: who,
      store: store,
      time: entry.time,
      line: who + " · " + store + " " + verb(entry)
    };
  }
  function describe(entry) {
    if (isMoveBack(entry)) return "Moved back to " + phaseLabel(entry.phase);
    if (entry.reason && entry.from) return phaseLabel(entry.from) + " → " + phaseLabel(entry.phase);
    return phaseLabel(entry.phase);
  }
  function stampOrder(order, phase, extra) {
    const entry = Object.assign({ phase: phase, action: extra && extra.action, who: STAFF_FULL, time: nowET() }, extra || {});
    order.history = (order.history || []).concat([entry]);
    order.phase = phase;
  }
  function stampBatch(b, phase, extra) {
    const entry = Object.assign(
      { phase: phase, action: extra && extra.action, who: STAFF_FULL, time: nowET(), key: phase },
      extra || {}
    );
    b.history = (b.history || []).concat([entry]);
    b.phase = phase;
  }
  function findOrder(id) {
    return state.batch && state.batch.orders.find((o) => o.id === id);
  }
  function historyPhase(b) {
    if (!b) return "planned";
    // Return sent and Returned are batch steps. Orders stay at ready.
    if (b.phase === "return-sent" || b.phase === "returned") return b.phase;
    if (!Array.isArray(b.orders) || !b.orders.length) return b.phase || "planned";
    let best = -1;
    let phase = "planned";
    b.orders.forEach((o) => {
      const index = PHASES.indexOf(o.phase);
      if (index > best) {
        best = index;
        phase = o.phase;
      }
    });
    return phase;
  }

  function banner() {
    return (
      '<div class="brand-bar"></div>' +
      '<section class="sample-banner" aria-label="Sample data">Sample data, prototype only · <a href="#/reset" data-reset>Reset demo</a></section>'
    );
  }
  function header() {
    const open = state.menuOpen;
    const menuBtn =
      '<button type="button" class="menu-btn' + (open ? " is-open" : "") + '" data-action="menu" aria-label="' +
      (open ? "Close menu" : "Open menu") + '" aria-haspopup="menu" aria-expanded="' + (open ? "true" : "false") + '">' +
      '<span class="hamburger" aria-hidden="true"><span></span><span></span><span></span></span></button>';
    const panel = open
      ? '<div class="menu-backdrop" data-action="menu-close"></div>' +
        '<div class="account-menu" role="menu" aria-label="Account">' +
        '<a href="#/profile" role="menuitem">Profile</a>' +
        '<button type="button" class="is-danger" data-signout role="menuitem">Sign out</button>' +
        "</div>"
      : "";
    return (
      '<header class="e2e-header">' +
        '<a href="#/board" aria-label="Transfer board"><img class="wordmark" src="' + WM + '" alt="Laverie" /></a>' +
        '<div class="who-menu">' +
          '<div class="who"><strong>' + esc(staffLabel(STAFF_FULL)) + " · " + esc(ROLE) + "</strong></div>" +
          menuBtn +
          panel +
        "</div>" +
      "</header>"
    );
  }
  function backRow(href, label) {
    return (
      '<p class="back-row"><a class="back-btn" href="' + href + '">' +
        '<span class="back-arrow" aria-hidden="true">←</span> ' + esc(label) +
      "</a></p>"
    );
  }
  function chrome(withStore) {
    return '<div class="chrome-sticky">' + banner() + header() + (withStore ? storeBar() : "") + "</div>";
  }
  function storeBar() {
    const evOn = state.store === "ev";
    const hidden = (state.hiddenSections || []).length;
    const badge = hidden
      ? '<span class="filter-badge" role="img" aria-label="' + hidden + ' sections hidden">' + hidden + "</span>"
      : "";
    const filterOpen = state.filterOpen;
    const filterBtn =
      '<button type="button" class="filter-btn' + (filterOpen ? " is-open" : "") + '" data-action="filter" aria-label="' +
      (filterOpen ? "Close section filter" : "Board sections") +
      '" aria-haspopup="dialog" aria-expanded="' + (filterOpen ? "true" : "false") + '">' +
      '<span class="sr-only">Board sections</span>' + FILTER_ICON + badge + "</button>";
    const checks = SECTIONS.map((s) => {
      const on = state.hiddenSections.indexOf(s.key) === -1;
      return (
        '<label class="view-option"><input type="checkbox" data-section="' + s.key + '"' +
        (on ? " checked" : "") + " /> " + s.label + "</label>"
      );
    }).join("");
    const panel = filterOpen
      ? '<div class="view-panel view-panel-drop" role="group" aria-label="Board sections">' +
        '<p class="view-default-note">Uncheck a section to hide it. Save a selection as your default.</p>' +
        checks +
        '<div class="view-panel-actions">' +
          '<button type="button" class="btn" data-action="save-default">Save as my default</button>' +
          '<button type="button" class="btn btn-outline" data-action="filter-done">Done</button>' +
        "</div></div>"
      : "";
    return (
      '<div class="store-bar" aria-label="Current store">' +
        '<div class="store-band"></div>' +
        '<div class="store-bar-inner">' +
          '<div class="store-bar-row store-bar-title">' +
            '<h2 class="store-name">' + esc(storeName(state.store)) + "</h2>" +
            '<span class="updated">Updated just now</span>' +
          "</div>" +
          '<div class="store-bar-row store-bar-controls">' +
            '<nav class="switch store-switch" aria-label="Store">' +
              '<a href="#/store/soho" data-switch="soho"' + (evOn ? "" : ' class="is-on" aria-current="page"') + ">SoHo</a>" +
              '<a href="#/store/ev" data-switch="ev"' + (evOn ? ' class="is-on" aria-current="page"' : "") + ">East Village</a>" +
            "</nav>" +
            filterBtn +
          "</div>" +
        "</div>" +
        panel +
      "</div>"
    );
  }
  function toastHtml() {
    if (!state.toast) return "";
    return '<div class="toast" role="status">' + esc(state.toast.text) + "</div>";
  }
  function showToast(text) {
    const id = Date.now();
    state.toast = { text: text, id: id };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      if (state.toast && state.toast.id === id) {
        state.toast = null;
        const el = document.querySelector(".toast");
        if (el) el.remove();
      }
    }, 4000);
  }
  function sheetWrap(title, body, labelledBy) {
    return (
      '<div class="sheet-backdrop">' +
        '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="' + (labelledBy || "sheet-title") + '">' +
          '<h2 id="sheet-title">' + title + "</h2>" +
          body +
        "</div>" +
      "</div>"
    );
  }

  function viewPhone() {
    return (
      banner() +
      '<main class="e2e auth">' +
        '<img class="wordmark" src="' + WM + '" alt="Laverie" />' +
        "<h1>Sign in</h1>" +
        '<form data-form="phone">' +
          '<label class="field-label" for="phone">Mobile number</label>' +
          '<input class="tel-input" id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(212) 555-0142" value="' +
            esc(formatPhone(state.phone)) + '" required />' +
          '<button class="btn" type="submit">Send code</button>' +
        "</form>" +
        '<p class="demo-hint">Staff walkthrough · use <strong>(212) 555-0142</strong>. The one-time code is <strong>482910</strong>.</p>' +
      "</main>"
    );
  }
  function viewCodeSent() {
    const err = state.codeError ? '<p class="field-error" id="sign-in-error" role="status">' + esc(state.codeError) + "</p>" : "";
    return (
      banner() +
      '<main class="e2e auth">' +
        '<img class="wordmark" src="' + WM + '" alt="Laverie" />' +
        "<h1>Check your texts</h1>" +
        '<form data-form="code">' +
          '<label class="field-label" for="otp">One-time code</label>' +
          '<div class="otp-wrap">' +
            '<input id="otp" class="otp-real" name="otp" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]*" minlength="6" maxlength="6" autocapitalize="off" autocorrect="off" spellcheck="false"' +
              (state.codeError ? ' aria-describedby="sign-in-error"' : "") + " />" +
            '<div class="otp-slots" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span></div>' +
          "</div>" +
          err +
          '<button class="btn" type="submit">Continue</button>' +
        "</form>" +
        '<p class="link-row">Didn’t get it? <button type="button" class="resend" data-action="resend">Resend code</button></p>' +
        '<p class="link-row"><a href="#/phone">Use a different number</a></p>' +
        '<p class="demo-hint">The demo code is <strong>482910</strong>.</p>' +
      "</main>"
    );
  }

  function sectionOf(item, store) {
    const phase = Array.isArray(item.orders) ? derivedPhase(item) : item.phase;
    const originHere = item.origin === store;
    const destHere = item.dest === store;
    if (phase === "planned" && originHere) return "planned";
    if (phase === "sent" && destHere) return "arriving";
    if (phase === "received" && destHere) return "received";
    if (phase === "processing" && destHere) return "processing";
    if (phase === "ready" && destHere) return "ready";
    if (phase === "return-sent" && (originHere || destHere)) return "returning";
    if (phase === "returned" && originHere) return "returned";
    return null;
  }
  function progressHtml(ready, total, label) {
    if (!(ready > 0 && ready < total)) return "";
    const cells = [];
    for (let i = 0; i < total; i++) cells.push("<i" + (i < ready ? ' class="on"' : "") + "></i>");
    const text = label || ready + " of " + total + " ready";
    return (
      '<div class="prog" role="img" aria-label="' + esc(text) + '">' +
        '<div class="prog-top"><span>' + esc(text) + "</span></div>" +
        '<div class="prog-bar" aria-hidden="true">' + cells.join("") + "</div>" +
      "</div>"
    );
  }
  function cardAction(item, store, live) {
    const phase = live ? derivedPhase(item) : item.phase;
    const section = sectionOf(item, store);
    if (!live) return "";
    if (section === "planned" && item.origin === store) {
      return '<a class="btn btn-outline bt-act" href="#/planned">Review &amp; send<span aria-hidden="true">›</span></a>';
    }
    if (section === "arriving" && item.dest === store) {
      return '<button type="button" class="btn btn-outline bt-act" data-action="ask-receive">Mark received</button>';
    }
    if (section === "ready" && item.dest === store) {
      return '<button type="button" class="btn btn-outline bt-act" data-action="ask-return">Mark return sent</button>';
    }
    if (section === "returning" && item.origin === store) {
      return '<button type="button" class="btn btn-outline bt-act" data-action="ask-ack">Acknowledge return</button>';
    }
    return phase ? "" : "";
  }
  function batchCard(item, store, live) {
    const phase = live ? derivedPhase(item) : item.phase;
    const total = orderTotal(item);
    const ready = readyCount(item);
    const last = live && item.history && item.history.length ? item.history[item.history.length - 1] : null;
    const actor = staffLabel(live ? (last ? last.who : STAFF_FULL) : item.actor);
    const when = live ? (last ? last.time : "") : item.time;
    const href = phase === "planned" ? "#/planned" : "#/batch";
    const bodyInner =
      '<div class="bt-top"><span class="bt-id">' + esc(item.id) + '</span><span class="bt-chev" aria-hidden="true">›</span></div>' +
      '<p class="bt-line bt-status"><span><i class="sdot" aria-hidden="true"></i><b>' + esc(phaseLabel(phase)) + "</b></span>" +
        (actor ? "<span>by " + esc(actor) + " · " + esc(when) + "</span>" : "") +
      "</p>" +
      '<p class="bt-line"><span>' + esc(routeLabel(item.origin)) + "</span><span>" + esc(countText(total, "order", "orders")) + "</span></p>" +
      (phase === "planned" && !total ? '<p class="bt-line bt-extra"><span>Planned (empty)</span></p>' : "") +
      (phase === "returned" ? '<p class="bt-line bt-extra"><span>' + total + " of " + total + " returned</span></p>" : "");
    const body = live
      ? '<a class="bt-body" href="' + href + '" aria-label="' + esc(item.id) + '">' + bodyInner + "</a>"
      : '<div class="bt-body">' + bodyInner + "</div>";
    return (
      '<li class="bt s-' + (RAIL[phase] || "planned") + (live ? " is-hero" : "") + '">' +
        body +
        progressHtml(ready, total) +
        cardAction(item, store, live) +
      "</li>"
    );
  }
  function viewBoard() {
    const store = state.store;
    const hiddenAll = state.hiddenSections.length === SECTIONS.length;
    const groups = SECTIONS.map((s) => {
      if (state.hiddenSections.indexOf(s.key) !== -1) return "";
      const cards = [];
      if (state.batch && sectionOf(state.batch, store) === s.key) cards.push(batchCard(state.batch, store, true));
      state.otherBatches.forEach((b) => {
        if (sectionOf(b, store) === s.key) cards.push(batchCard(b, store, false));
      });
      const body = cards.length
        ? '<ul class="bt-grid">' + cards.join("") + "</ul>"
        : '<p class="empty-group">No batches</p>';
      return '<section class="board-group" aria-label="' + esc(s.label) + '"><h2 class="group-label">' + esc(s.label) + "</h2>" + body + "</section>";
    }).join("");
    return (
      chrome(true) +
      '<main class="board-list">' +
        '<h1 class="sr-only">Transfer board</h1>' +
        '<div class="e2e-body">' +
          '<div class="cta-row"><a class="btn" href="#/build">Create Transfer</a></div>' +
          (hiddenAll ? "<p>All sections are hidden. Choose sections to show above.</p>" : "") +
          groups +
        "</div>" +
      "</main>" +
      confirmHtml() +
      toastHtml()
    );
  }

  function eligibleList() {
    const store = state.store;
    const taken = new Set();
    if (state.batch && state.batch.origin === store && state.batch.phase !== "returned") {
      state.batch.orders.forEach((o) => taken.add(o.id));
    }
    return ordersFor(store).filter((o) => !taken.has(o.id));
  }
  function selectionSummary() {
    const store = storeName(state.store);
    const list = eligibleList();
    const n = list.filter((o) => state.selected.indexOf(o.id) !== -1).length;
    if (!n) return "No " + store + " orders selected";
    if (n === 1) return "1 " + store + " order selected";
    return n + " " + store + " orders selected";
  }
  function pickRow(o) {
    const on = state.selected.indexOf(o.id) !== -1;
    const name = displayName(o);
    return (
      "<li><label class=\"order-row selectable\">" +
        '<input class="check" type="checkbox" name="add" value="' + o.id + '" data-order="' + o.id + '" aria-label="#' + o.id + '"' + (on ? " checked" : "") + " />" +
        '<strong class="onum">#' + o.id + "</strong>" +
        '<span class="customer-name">' +
          (name.primary ? '<span class="name-primary">' + esc(name.primary) + "</span>" : "") +
          (name.secondary ? '<span class="name-secondary">' + esc(name.secondary) + "</span>" : "") +
        "</span>" +
        '<small class="due">' + esc(o.detergent ? "Personal detergent" : (o.due || "No due date")) + "</small>" +
      "</label></li>"
    );
  }
  function viewBuild() {
    const store = state.store;
    const list = eligibleList();
    const editing = state.batch && state.batch.phase === "planned" && state.batch.origin === store;
    const blocked = state.batch && !editing && state.batch.phase !== "returned";
    const blockedNote = blocked
      ? '<p class="banner banner-warn">A batch is already in progress (' + esc(state.batch.id) + "). Open it from the board to continue.</p>"
      : "";
    const title = editing ? state.batch.id : "Create Transfer";
    const sub = editing
      ? routeLabel(store) + " · " + countText(state.batch.orders.length, "order", "orders") + " · Planned"
      : routeLabel(store);
    return (
      chrome(false) +
      '<div class="store-band"></div>' +
      '<main class="e2e-body orders-screen">' +
        backRow("#/board", storeName(store) + " board") +
        '<h1 class="flow-title">' + esc(title) + "</h1>" +
        '<p class="flow-sub">' + esc(sub) + "</p>" +
        blockedNote +
        '<section class="card orders-card">' +
          '<h2 class="group-label">Eligible at ' + esc(storeName(store)) + "</h2>" +
          (list.length
            ? "<ul>" + list.map(pickRow).join("") + "</ul>"
            : '<p class="empty-group">No eligible orders at ' + esc(storeName(store)) + ".</p>") +
        "</section>" +
        '<form data-form="create"><div class="dock-pin">' +
          '<p class="orders-summary dock-sum" data-selection-summary>' + esc(selectionSummary()) + "</p>" +
          '<button class="btn" type="submit"' + (blocked ? " disabled" : "") + ">" + (editing ? "Save changes" : "Create planned batch") + "</button>" +
        "</div></form>" +
      "</main>" +
      confirmHtml() +
      switchSheet()
    );
  }

  function memberRow(o) {
    return (
      '<li><div class="order-row member-row">' +
        '<span class="ord-main">' + nameBlock(o, "ord-num", "ord-name", "ord-first") + "</span>" +
        '<button type="button" class="remove-toggle" data-remove="' + o.id + '">Remove</button>' +
      "</div></li>"
    );
  }
  function viewPlanned() {
    const b = state.batch;
    const empty = !b.orders.length;
    const list = empty
      ? '<p class="empty-group">Planned (empty)</p>'
      : "<ul>" + b.orders.map(memberRow).join("") + "</ul>";
    return (
      chrome(false) +
      '<div class="store-band"></div>' +
      '<main class="e2e-body orders-screen">' +
        backRow("#/board", storeName(state.store) + " board") +
        '<h1 class="flow-title">' + esc(b.id) + "</h1>" +
        '<p class="flow-sub">' + esc(routeLabel(b.origin)) + " · " +
          (empty ? "Planned (empty)" : esc(countText(b.orders.length, "order", "orders"))) +
          " · Planned</p>" +
        (empty
          ? '<p class="orders-summary">No ' + esc(storeName(b.origin)) + " orders in this batch yet. A Planned (empty) batch can’t be sent until at least one order is added.</p>"
          : "") +
        '<section class="card orders-card"><h2 class="group-label">Orders</h2>' + list + "</section>" +
        '<div class="btn-row">' +
          '<button type="button" class="btn" data-action="ask-send"' + (empty ? " disabled" : "") + ">Mark sent</button>" +
          '<a class="btn btn-outline" href="#/build">Add orders</a>' +
          '<button type="button" class="btn btn-outline btn-danger" data-action="ask-cancel">Cancel batch</button>' +
        "</div>" +
      "</main>" +
      removeSheet() +
      confirmHtml()
    );
  }

  function accordion(kind, title, entries, origin, dest, phaseForStep) {
    if (!entries.length) {
      return (
        '<div class="acc acc-empty"><h2 class="acc-kicker">' + esc(title) + "</h2><span>No handoffs yet.</span></div>"
      );
    }
    const latest = entries[entries.length - 1];
    const event = latestEvent(latest, origin, dest);
    const count = stepText(phaseForStep);
    const full = kind === "order"
      ? '<span class="acc-kicker"><h2>' + esc(title) + "</h2></span>" +
        '<span class="acc-latest"><span class="al1">' + esc(event.line) + '</span><span class="al3">' + esc(event.time) + "</span></span>" +
        '<span class="acc-right"><span class="acc-count">' + esc(count) + "</span>" + CHEVRON + "</span>"
      : '<span class="acc-kicker"><h2>' + esc(title) + "</h2></span>" +
        '<span class="dot" aria-hidden="true"></span>' +
        '<span class="acc-latest"><span class="al1">' + esc(describe(latest)) + "</span>" +
          '<span class="al2"><b>' + esc(event.who) + "</b> · " + esc(event.store) + "</span>" +
          '<span class="al3">' + esc(event.time) + "</span></span>" +
        '<span class="acc-right"><span class="acc-count">' + esc(count) + "</span>" + CHEVRON + "</span>";
    const slim = '<span class="acc-right"><span class="acc-count">' + esc(count) + "</span>" + CHEVRON + "</span>";
    return (
      '<details class="acc' + (kind === "order" ? " acc-order" : "") + '">' +
        '<summary aria-label="' + esc(title + ", " + count) + '">' +
          '<span class="acc-full">' + full + "</span>" +
          '<span class="acc-slim">' + slim + "</span>" +
        "</summary>" +
        '<ol class="tl' + (kind === "order" ? " order-history" : "") + '">' +
          entries.map(function (entry) { return timelineRow(entry, origin, dest); }).join("") +
        "</ol>" +
      "</details>"
    );
  }
  function timelineRow(entry, origin, dest) {
    const place = storeName(actingStore(origin || entry.origin, dest || entry.dest, entry.phase));
    const back = isMoveBack(entry);
    const cls = entry.pending ? "todo" : entry.current ? "cur" : back ? "exc" : "done";
    const reason = entry.reason && !entry.pending
      ? '<div class="exc-note">Reason: ' + esc(entry.reason) + "</div>"
      : "";
    const who = entry.pending
      ? ""
      : '<div class="by"><b>' + esc(staffLabel(entry.who)) + "</b> · " + esc(place) + "</div>";
    const time = entry.pending ? "" : '<time class="at">' + esc(entry.time) + "</time>";
    const tag = back ? '<span class="exc-tag">Exception</span>' : "";
    return (
      '<li class="' + cls + '"><span class="d" aria-hidden="true"></span><div>' +
        '<div class="ph">' + esc(entry.pending ? phaseLabel(entry.phase) : describe(entry)) + tag + "</div>" +
        who + reason +
      "</div>" + time + "</li>"
    );
  }
  function orderHistory(order, origin, dest) {
    const entries = (order.history || []).map((h) => Object.assign({ origin: origin, dest: dest }, h));
    return accordion("order", "Order history", entries, origin, dest, order.phase);
  }
  function batchHistory(b) {
    const phase = historyPhase(b);
    const currentIdx = PHASES.indexOf(phase);
    const recorded = {};
    (b.history || []).forEach((h) => {
      const key = h.key || h.phase;
      if (!isMoveBack(h)) recorded[key] = h;
    });
    let reached = currentIdx;
    Object.keys(recorded).forEach((key) => {
      const index = PHASES.indexOf(key);
      if (index > reached) reached = index;
    });
    const rows = [];
    PHASES.forEach((key) => {
      const rec = recorded[key];
      const index = PHASES.indexOf(key);
      if (!rec || index > reached) return;
      rows.push(Object.assign({}, rec, { phase: key, origin: b.origin, dest: b.dest, current: key === phase }));
    });
    b.orders.forEach((o) => {
      (o.history || []).forEach((h) => {
        if (h.action === "stepBackOrder") {
          rows.push(Object.assign({ origin: b.origin, dest: b.dest, orderId: o.id }, h));
        }
      });
    });
    PHASES.forEach((key, i) => {
      if (i <= reached) return;
      rows.push({ phase: key, pending: true, origin: b.origin, dest: b.dest });
    });
    if (!b.history || !b.history.length) {
      return '<div class="acc acc-empty"><h2 class="acc-kicker">Handoff history</h2><span>No handoffs yet.</span></div>';
    }
    const match = (b.history || []).filter(function (h) {
      return !isMoveBack(h) && (h.key || h.phase) === phase;
    }).pop();
    const summaryEntry = match || { phase: phase, who: STAFF_FULL, time: "", action: "" };
    const event = latestEvent(summaryEntry, b.origin, b.dest);
    const count = stepText(phase);
    const status = phaseLabel(phase);
    const items = rows.map((entry) => timelineRow(entry, b.origin, b.dest)).join("");
    return (
      '<details class="acc">' +
        '<summary aria-label="Handoff history, ' + esc(status + ", " + event.who + " · " + event.store + ", " + event.time + ", " + count) + '">' +
          '<span class="acc-full">' +
            '<span class="acc-kicker"><h2>Handoff history</h2></span>' +
            '<span class="dot" aria-hidden="true"></span>' +
            '<span class="acc-latest"><span class="al1">' + esc(status) + "</span>" +
              '<span class="al2"><b>' + esc(event.who) + "</b> · " + esc(event.store) + "</span>" +
              '<span class="al3">' + esc(event.time) + "</span></span>" +
            '<span class="acc-right"><span class="acc-count">' + esc(count) + "</span>" + CHEVRON + "</span>" +
          "</span>" +
          '<span class="acc-slim"><span class="acc-right"><span class="acc-count">' + esc(count) + "</span>" + CHEVRON + "</span></span>" +
        "</summary>" +
        '<ol class="tl">' + items + "</ol>" +
      "</details>"
    );
  }

  function orderRow(o) {
    const badge = '<span class="badge badge-' + badgeSlug(o.phase) + '">' + esc(phaseLabel(o.phase)) + "</span>";
    const detergent = o.detergent ? '<span class="badge badge-hold">Personal detergent</span>' : "";
    return (
      '<button type="button" class="ord order-row" data-order-open="' + o.id + '" aria-label="' + esc(accessLabel(o) + ", " + phaseLabel(o.phase)) + '">' +
        '<span class="ord-main">' + nameBlock(o, "ord-num", "ord-name", "ord-first") + "</span>" +
        '<span class="ord-sub">' + badge + detergent + "</span>" +
        '<span class="chev" aria-hidden="true">›</span>' +
      "</button>"
    );
  }
  function dockFor(b) {
    const dest = state.store === b.dest;
    const origin = state.store === b.origin;
    const phase = derivedPhase(b);
    const n = b.orders.length;
    const processing = processingCount(b);
    const waiting = receivedCount(b);
    let button = "";
    let hint = "";
    if (phase === "sent" && dest) {
      button = '<button type="button" class="btn dock-btn" data-action="ask-receive">Mark batch received</button>';
    } else if (dest && processing > 0) {
      button = '<button type="button" class="btn dock-btn" data-action="ask-mark-remaining">Mark ' + processing + " processing ready</button>";
    } else if (dest && waiting > 1 && phase === "received") {
      button = '<button type="button" class="btn dock-btn" data-action="ask-start-all">Start processing ' + waiting + " received orders</button>";
    } else if (phase === "ready" && dest) {
      button = '<button type="button" class="btn dock-btn" data-action="ask-return">Mark return sent</button>';
    } else if (phase === "return-sent" && origin) {
      button = '<button type="button" class="btn dock-btn" data-action="ask-ack">Acknowledge return</button>';
    }
    if (dest && n && (phase === "received" || phase === "processing")) {
      hint = '<p class="btn-hint">Send return unlocks when all ' + n + " are ready</p>";
    }
    if (!button && !hint) return "";
    return '<div class="dock-pin">' + button + hint + "</div>";
  }
  function viewBatch() {
    const b = state.batch;
    const phase = derivedPhase(b);
    const total = b.orders.length;
    const ready = readyCount(b);
    const showCount = phase === "received" || phase === "processing" || phase === "ready" || phase === "planned" || phase === "return-sent" || phase === "returned";
    const progressLabel = phase === "returned"
      ? total + " of " + total + " returned"
      : phase === "return-sent"
        ? total + " returning"
        : ready + " of " + total + " ready";
    const cells = [];
    for (let i = 0; i < total; i++) cells.push("<i" + (i < ready ? ' class="on"' : "") + "></i>");
    const progress = showCount
      ? '<div class="prog" role="img" aria-label="' + esc(progressLabel) + '"><div class="prog-top"><span>' + esc(progressLabel) + "</span></div>" +
        (total ? '<div class="prog-bar" aria-hidden="true">' + cells.join("") + "</div>" : "") + "</div>"
      : "";
    const lock = phase !== "planned"
      ? '<p class="lock-line"><span class="lock-lbl">' + LOCK + "Locked</span><span class=\"lock-why\">No more orders after sending.</span></p>"
      : "";
    const dock = dockFor(b);
    return (
      chrome(false) +
      '<main class="e2e-page batch-screen" data-screen="batch-detail">' +
        '<div class="store-band"></div>' +
        '<div class="e2e-body' + (dock ? " has-dock" : "") + '">' +
          backRow("#/board", storeName(state.store) + " board") +
          '<div class="bd-head"><h1 class="flow-title">' + esc(b.id) + "</h1>" +
            '<span class="badge badge-' + badgeSlug(phase) + '">' + esc(phaseLabel(phase)) + "</span></div>" +
          '<p class="meta-line"><span class="route">' + esc(storeName(b.origin)) + ' <span class="arrow">→</span> ' + esc(storeName(b.dest)) + "</span>" +
            "<span>" + esc(countText(total, "order", "orders")) + "</span></p>" +
          lock +
          progress +
          '<div class="card ords"><h2 class="group-label">Orders</h2>' +
            (b.orders.length ? b.orders.map(orderRow).join("") : '<p class="empty-group">No remaining orders.</p>') +
          "</div>" +
          batchHistory(b) +
        "</div>" +
        dock +
      "</main>" +
      orderSheetHtml() +
      stepbackSheetHtml() +
      confirmHtml() +
      toastHtml()
    );
  }

  function viewProfile() {
    return (
      chrome(false) +
      '<main class="e2e-body profile-page">' +
        backRow("#/board", storeName(state.store) + " board") +
        '<h1 class="flow-title">Profile</h1>' +
        '<p class="flow-sub">This is the account that will be recorded on handoffs.</p>' +
        '<div class="card profile-card"><dl>' +
          "<dt>Name</dt><dd>" + esc(staffLabel(STAFF_FULL)) + "</dd>" +
          "<dt>Role</dt><dd>" + esc(ROLE) + "</dd>" +
          "<dt>Registered number</dt><dd>" + esc(formatPhone(state.phone || DEMO_PHONE)) + "</dd>" +
          "<dt>Store</dt><dd>Not tied to a store. Switch boards to work SoHo or East Village.</dd>" +
        "</dl></div>" +
        '<p class="profile-signout"><button type="button" class="btn btn-outline btn-danger" data-signout>Sign out</button></p>' +
      "</main>"
    );
  }

  function orderCard(order) {
    const b = state.batch;
    const dest = state.store === b.dest;
    const phase = order.phase;
    const editable = dest && phase !== "sent" && phase !== "planned" && phase !== "return-sent" && phase !== "returned";
    const advance = editable && (phase === "received" || phase === "processing");
    const back = editable && (phase === "processing" || phase === "ready");
    const forwardLabel = phase === "received" ? "Start processing" : "Mark ready";
    const backLabel = phase === "processing" ? "Move order back to Received" : "Move order back to Processing";
    const backTo = phase === "processing" ? "received" : "processing";
    const firstReady = b.orders.filter((o) => o.phase === "ready")[0];
    const showHint = firstReady && firstReady.id === order.id;
    const last = (order.history || []).slice().reverse().find((h) => h.action !== "correctSentMembership");
    const event = last ? latestEvent(last, b.origin, b.dest) : null;
    const menu = state.orderMenu && back
      ? '<div class="more-menu" role="menu"><button type="button" role="menuitem" data-action="stepback" data-id="' + order.id + '" data-to="' + backTo + '">' + esc(backLabel) + "</button></div>"
      : "";
    let actions = "";
    if (showHint) {
      actions += '<div class="info-band">Ready for return<small>Send return unlocks once all ' + b.orders.length + " are ready (" + readyCount(b) + " of " + b.orders.length + " now)</small></div>";
    }
    if (advance || back) {
      actions += '<div class="act-row">';
      if (advance) {
        actions += '<button type="button" class="btn btn-order" data-action="' + (phase === "received" ? "ask-order-process" : "ask-mark-ready") + '" data-id="' + order.id + '">' + esc(forwardLabel) + "</button>";
      }
      if (back) {
        actions += '<button type="button" class="more-btn" aria-haspopup="menu" aria-expanded="' + (state.orderMenu ? "true" : "false") + '" aria-label="More actions for this order" data-action="order-menu"><span class="sr-only">More actions for this order</span>' + DOTS + "</button>";
      }
      actions += "</div>" + menu;
    }
    const name = displayName(order);
    return (
      '<article class="ocard">' +
        '<div class="ocard-id">' +
          '<span class="ocard-num">#' + esc(order.id) + "</span>" +
          '<div class="ocard-who">' +
            (name.primary ? '<h3 class="ocard-name">' + esc(name.primary) + "</h3>" : "") +
            (name.secondary ? '<span class="ocard-first">' + esc(name.secondary) + "</span>" : "") +
          "</div>" +
        "</div>" +
        '<div class="ocard-status"><span class="badge badge-' + badgeSlug(phase) + '">' + esc(phaseLabel(phase)) + "</span>" +
          (stepOf(phase) ? '<span class="step-text">' + esc(stepText(phase)) + "</span>" : "") +
        "</div>" +
        '<dl class="ocard-facts"><div class="fact"><dt>Route</dt><dd>' + esc(routeLabel(b.origin)) + "</dd></div></dl>" +
        (event ? '<div class="ocard-last"><span class="av" aria-hidden="true">' + esc(event.line.slice(0, 1)) + "</span><div><b>" + esc(event.line) + "</b><small>" + esc(event.time) + "</small></div></div>" : "") +
        (actions ? '<div class="ocard-next">' + actions + "</div>" : "") +
      "</article>"
    );
  }
  function orderSheetHtml() {
    if (state.sheet !== "order") return "";
    const order = findOrder(state.sheetId);
    if (!order || !state.batch) return "";
    const b = state.batch;
    return (
      '<div class="sheet-backdrop">' +
        '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(accessLabel(order)) + '">' +
          '<h2 class="sr-only">' + esc(accessLabel(order)) + "</h2>" +
          '<p class="back-row sheet-back"><button type="button" class="back-btn" data-action="cancel-sheet">' +
            '<span class="back-arrow" aria-hidden="true">←</span> ' + esc(b.id) +
          "</button></p>" +
          orderCard(order) +
          orderHistory(order, b.origin, b.dest) +
          '<button type="button" class="sheet-cancel" data-action="cancel-sheet">Close</button>' +
        "</div>" +
      "</div>"
    );
  }

  function noteMax() {
    const chip = state.stepbackChip;
    if (!chip || chip === "other") return REASON_LIMIT;
    const label = chip === "wrong" ? "Wrong order" : "Mislabeled";
    return Math.max(0, REASON_LIMIT - (label + REASON_JOIN).length);
  }
  function savedReason() {
    const chip = state.stepbackChip;
    const note = String(state.stepbackNote || "").trim().slice(0, noteMax());
    if (chip === "other") return note;
    if (chip === "mislabeled" || chip === "wrong") {
      const label = chip === "wrong" ? "Wrong order" : "Mislabeled";
      return note ? label + REASON_JOIN + note : label;
    }
    return "";
  }
  function chipReady() {
    const saved = savedReason();
    const chip = state.stepbackChip;
    const note = String(state.stepbackNote || "").trim();
    return saved.length > 0 && saved.length <= REASON_LIMIT &&
      (chip === "mislabeled" || chip === "wrong" || (chip === "other" && note.length > 0));
  }
  function stepbackSheetHtml() {
    if (state.sheet !== "stepback") return "";
    const order = findOrder(state.stepbackId);
    if (!order) return "";
    const to = state.stepbackTo;
    const other = state.stepbackChip === "other";
    const noteLabel = other ? "Add a note (required)" : "Add a note (optional)";
    const ready = chipReady() && !state.stepbackAlert;
    const chips = [
      ["mislabeled", "Mislabeled"],
      ["wrong", "Wrong order"],
      ["other", "Other"]
    ].map((pair) => {
      const on = state.stepbackChip === pair[0];
      return '<button type="button" class="rchip' + (on ? " is-on" : "") + '" aria-pressed="' + (on ? "true" : "false") + '" data-action="chip" data-chip="' + pair[0] + '">' + pair[1] + "</button>";
    }).join("");
    const alert = state.stepbackAlert
      ? '<div class="banner banner-warn" role="alert"><p>' + esc(state.stepbackAlert) + '</p><button type="button" class="btn btn-outline" data-action="refresh-batch">Refresh batch</button></div>'
      : "";
    return sheetWrap(
      "Move back to " + esc(phaseLabel(to)) + "?",
      alert +
      "<p>" + esc(phaseLabel(order.phase)) + " → " + esc(phaseLabel(to)) + ". A reason is required and is saved in the order history.</p>" +
      '<form data-form="stepback">' +
        '<span class="field-label" id="reason-label">Reason for correction</span>' +
        '<div class="rchips" role="group" aria-labelledby="reason-label">' + chips + "</div>" +
        '<label class="field-label" for="move-note">' + esc(noteLabel) + "</label>" +
        '<input id="move-note" class="input note-input" maxlength="' + noteMax() + '" value="' + esc(state.stepbackNote || "") + '"' +
          (other ? " required" : "") + ' aria-label="' + esc(noteLabel) + '" placeholder="' + esc(noteLabel) + '" />' +
        '<button class="btn btn-ink" id="confirm-stepback" type="submit"' + (ready ? "" : " disabled") + ">Move back</button>" +
      "</form>" +
      '<button type="button" class="sheet-cancel" data-action="cancel-stepback">Cancel</button>'
    );
  }

  function confirmOrders(orders) {
    return '<ul class="cf-list">' + orders.map((o) => {
      const name = displayName(o);
      const plain = name.primary.replaceAll(NBH, "-").replaceAll(NBS, NBS);
      const html = esc(plain).replace(/-/g, "-<wbr>");
      return '<li><span class="cf-num">#' + esc(o.id) + '</span><span class="cf-nm"><b>' + html + '</b></span><span class="badge badge-' + badgeSlug(o.phase) + '">' + esc(phaseLabel(o.phase)) + "</span></li>";
    }).join("") + "</ul>";
  }
  let focusStack = [];
  let focusMode = "auto";
  let pendingFocus = null;
  let lastSheetKey = "";
  function sheetKey() {
    if (!state.sheet) return "";
    return [state.sheet, state.sheetId || "", state.stepbackId || "", (state.confirm && state.confirm.yes) || "", state.removeId || ""].join(":");
  }
  function focusSelector(el) {
    if (!el || !el.getAttribute) return null;
    if (el.id) return "#" + el.id;
    const order = el.getAttribute("data-order-open");
    if (order) return 'button.ord[data-order-open="' + CSS.escape(order) + '"]';
    const remove = el.getAttribute("data-remove");
    if (remove) return '[data-remove="' + CSS.escape(remove) + '"]';
    const switched = el.getAttribute("data-switch");
    if (switched) return '[data-switch="' + switched + '"]';
    const action = el.getAttribute("data-action");
    const id = el.getAttribute("data-id");
    if (action && id) return '[data-action="' + action + '"][data-id="' + CSS.escape(id) + '"]';
    if (el.classList && el.classList.contains("dock-btn")) return ".dock-pin .dock-btn";
    if (action) return '[data-action="' + action + '"]';
    return null;
  }
  function rememberFocus(el) {
    const sel = focusSelector(el);
    if (sel) focusStack.push(sel);
  }
  function takeFocusTarget() {
    while (focusStack.length) {
      const el = document.querySelector(focusStack.pop());
      if (el) return el;
    }
    return null;
  }
  function focusableIn(root) {
    return Array.prototype.filter.call(root.querySelectorAll("a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), summary"), function (el) {
      if (el.closest("[inert]")) return false;
      const details = el.closest("details");
      if (details && !details.open && el.tagName !== "SUMMARY") return false;
      return el.getClientRects().length > 0;
    });
  }
  function focusSheet(sheet) {
    const items = focusableIn(sheet);
    (items[0] || sheet).focus();
  }
  function trapSheetTab(e) {
    if (e.key !== "Tab" || !state.sheet) return;
    const sheet = document.querySelector(".sheet");
    if (!sheet) return;
    const items = focusableIn(sheet);
    if (!items.length) {
      e.preventDefault();
      sheet.focus();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || !sheet.contains(active))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !sheet.contains(active))) {
      e.preventDefault();
      first.focus();
    }
  }
  function openConfirm(spec) {
    rememberFocus(document.activeElement);
    focusMode = "auto";
    state.confirm = spec;
    state.sheet = "confirm";
    state.orderMenu = false;
    save();
    render();
  }
  function confirmHtml() {
    if (state.sheet !== "confirm" || !state.confirm) return "";
    const c = state.confirm;
    return sheetWrap(
      esc(c.title),
      "<p>" + esc(c.prompt) + "</p>" +
      (c.orders ? confirmOrders(c.orders) : "") +
      '<button type="button" class="btn" data-action="confirm-yes">' + esc(c.label || c.title) + "</button>" +
      '<button type="button" class="sheet-cancel" data-action="cancel-confirm">Cancel</button>'
    );
  }
  function switchSheet() {
    if (state.sheet !== "switch") return "";
    const other = state.store === "soho" ? "East Village" : "SoHo";
    const n = state.selected.length;
    const msg = "Switching to " + other + " clears " + n + " selected " + storeName(state.store) + " " + (n === 1 ? "order" : "orders") + ".";
    return sheetWrap(
      "Switch store",
      "<p>" + esc(msg) + "</p>" +
      '<button type="button" class="btn" data-action="confirm-switch">Switch store</button>' +
      '<button type="button" class="sheet-cancel" data-action="cancel-sheet">Cancel</button>'
    );
  }
  function removeSheet() {
    if (state.sheet !== "remove") return "";
    const order = state.removeId && state.batch ? state.batch.orders.find((o) => o.id === state.removeId) : null;
    if (!order) return "";
    return sheetWrap(
      "Remove order",
      "<p>Remove " + esc(accessLabel(order)) + " from " + esc(state.batch.id) + "? This undoes adding it. A note is required.</p>" +
      '<label class="field-label" for="remove-note">Reason for removing #' + esc(order.id) + "</label>" +
      '<textarea id="remove-note" required placeholder="Why is this order coming out of the batch?">Customer asked to hold this bag until tomorrow’s move.</textarea>' +
      '<button type="button" class="btn" data-action="confirm-remove">Remove</button>' +
      '<button type="button" class="sheet-cancel" data-action="cancel-sheet">Cancel</button>'
    );
  }

  function nextHeroId(store) {
    return store === "soho" ? "SOHO-B014" : "EV-B011";
  }
  function seedOrder(src) {
    const t = nowET();
    return {
      id: src.id,
      first: src.first,
      last: src.last,
      initial: src.initial || "",
      bags: src.bags,
      due: src.due,
      detergent: !!src.detergent,
      phase: "planned",
      history: [{ phase: "planned", action: "create", who: STAFF_FULL, time: t }]
    };
  }
  function createBatch(empty) {
    if (state.batch && state.batch.phase !== "returned") return;
    const store = state.store;
    const catalog = ordersFor(store);
    const chosen = empty ? [] : catalog.filter((o) => state.selected.indexOf(o.id) !== -1);
    const t = nowET();
    state.batch = {
      id: nextHeroId(store),
      origin: store,
      dest: store === "soho" ? "ev" : "soho",
      phase: "planned",
      orders: chosen.map(seedOrder),
      history: [{ phase: "planned", action: "create", who: STAFF_FULL, time: t, key: "planned" }]
    };
    state.selected = [];
    state.sheet = null;
    state.confirm = null;
    save();
    go("planned");
  }
  function addSelectedToBatch() {
    const catalog = ordersFor(state.store);
    catalog.filter((o) => state.selected.indexOf(o.id) !== -1).forEach((src) => {
      if (!state.batch.orders.some((o) => o.id === src.id)) state.batch.orders.push(seedOrder(src));
    });
    state.selected = [];
    state.sheet = null;
    state.confirm = null;
    save();
    go("planned");
  }
  function applySend() {
    const b = state.batch;
    if (!b || !b.orders.length || b.phase !== "planned") return false;
    const t = nowET();
    stampBatch(b, "sent", { action: "send", time: t });
    b.orders.forEach((o) => {
      o.phase = "sent";
      o.history = (o.history || []).concat([{ phase: "sent", action: "send", who: STAFF_FULL, time: t }]);
    });
    state.store = b.dest;
    state.sheet = null;
    state.confirm = null;
    save();
    showToast("Marked " + b.id + " sent.");
    return true;
  }
  function sendBatch() {
    if (applySend()) go("batch", true);
  }
  function sendBatchFromRoute() {
    applySend();
  }
  function confirmRemove() {
    const ta = document.getElementById("remove-note");
    const note = ta ? ta.value.trim() : "";
    if (!note || !state.batch || !state.removeId) return;
    const id = state.removeId;
    state.batch.orders = state.batch.orders.filter((o) => o.id !== id);
    const planned = state.batch.history.find((h) => h.key === "planned");
    if (planned) planned.reason = note;
    state.sheet = null;
    state.removeId = null;
    save();
    go("planned");
  }
  function markReceived() {
    const b = state.batch;
    if (!b || derivedPhase(b) !== "sent" || state.store !== b.dest) return;
    const t = nowET();
    stampBatch(b, "received", { action: "receive", time: t });
    b.orders.forEach((o) => {
      o.phase = "received";
      o.history = (o.history || []).concat([{ phase: "received", action: "receive", who: STAFF_FULL, time: t }]);
    });
    state.sheet = null;
    state.confirm = null;
    save();
    go("batch");
  }
  function startProcessing() {
    const b = state.batch;
    if (!b || state.store !== b.dest) return;
    const t = nowET();
    let any = false;
    b.orders.forEach((o) => {
      if (o.phase === "received") {
        o.phase = "processing";
        o.history = (o.history || []).concat([{ phase: "processing", action: "startProcessing", who: STAFF_FULL, time: t }]);
        any = true;
      }
    });
    if (!any) return;
    if (b.phase === "received" || b.phase === "sent") stampBatch(b, "processing", { action: "startProcessing", time: t });
    state.sheet = null;
    state.confirm = null;
    save();
    go("batch");
  }
  function markOrderReady(id) {
    const b = state.batch;
    const order = findOrder(id);
    if (!b || !order || order.phase !== "processing") return;
    stampOrder(order, "ready", { action: "markReady" });
    if (allReady(b) && b.phase !== "ready" && b.phase !== "return-sent" && b.phase !== "returned") stampBatch(b, "ready", { action: "markReady" });
    showToast(staffLabel(STAFF_FULL) + " marked #" + order.id + " " + displayName(order).primary.replaceAll(NBH, "-") + " ready · " + readyCount(b) + " of " + b.orders.length + " ready.");
    state.sheet = null;
    state.sheetId = null;
    state.confirm = null;
    save();
    go("batch");
  }
  function startOrderProcessing(id) {
    const order = findOrder(id);
    const b = state.batch;
    if (!order || order.phase !== "received" || !b) return;
    stampOrder(order, "processing", { action: "startProcessing" });
    if (derivedPhase(b) === "processing" && (b.phase === "received" || b.phase === "sent")) {
      stampBatch(b, "processing", { action: "startProcessing" });
    }
    state.sheet = null;
    state.confirm = null;
    state.sheetId = null;
    save();
    go("batch");
  }
  function confirmStepback() {
    const order = findOrder(state.stepbackId);
    const to = state.stepbackTo;
    if (!chipReady() || !order || !to || state.stepbackAlert) return;
    try {
      // Sample only. There is no second writer here; this flag shows the
      // in-sheet rejection the app uses when the batch changed underneath a save.
      if (sessionStorage.getItem("laverie-demo-conflict") === "1") {
        sessionStorage.removeItem("laverie-demo-conflict");
        state.stepbackAlert = "This batch changed, refresh.";
        save();
        render();
        return;
      }
    } catch (e) { /* sessionStorage is optional */ }
    const from = order.phase;
    if (!(from === "ready" && to === "processing") && !(from === "processing" && to === "received")) return;
    const reason = savedReason();
    focusMode = "restore";
    stampOrder(order, to, { action: "stepBackOrder", from: from, reason: reason });
    if (state.batch && state.batch.phase === "ready" && !allReady(state.batch)) state.batch.phase = "processing";
    state.sheet = "order";
    state.sheetId = order.id;
    state.stepbackId = null;
    state.stepbackTo = null;
    state.stepbackChip = "";
    state.stepbackNote = "";
    state.stepbackAlert = "";
    state.orderMenu = false;
    save();
    go("batch");
  }
  function confirmMarkRemaining() {
    const b = state.batch;
    if (!b) return;
    const left = b.orders.filter((o) => o.phase === "processing");
    if (!left.length) return;
    const t = nowET();
    left.forEach((o) => {
      o.phase = "ready";
      o.history = (o.history || []).concat([{ phase: "ready", action: "markReady", who: STAFF_FULL, time: t }]);
    });
    if (allReady(b)) stampBatch(b, "ready", { action: "markReady", time: t });
    showToast("Marked " + left.length + " processing ready · " + readyCount(b) + " of " + b.orders.length + " ready.");
    state.sheet = null;
    state.confirm = null;
    save();
    go("batch");
  }
  function sendReturn() {
    const b = state.batch;
    if (!b || !allReady(b) || state.store !== b.dest) return;
    stampBatch(b, "return-sent", { action: "sendReturn" });
    state.store = b.origin;
    state.sheet = null;
    state.confirm = null;
    save();
    go("batch");
  }
  function acknowledgeReturned() {
    const b = state.batch;
    if (!b || derivedPhase(b) !== "return-sent" || state.store !== b.origin) return;
    stampBatch(b, "returned", { action: "acknowledgeReturn" });
    state.sheet = null;
    state.confirm = null;
    save();
    go("batch");
  }
  function cancelBatch() {
    state.batch = null;
    state.sheet = null;
    state.confirm = null;
    save();
    go("board");
  }
  function signOut() {
    state.signedIn = false;
    state.menuOpen = false;
    state.filterOpen = false;
    state.sheet = null;
    state.codeError = "";
    save();
    go("phone");
  }
  function switchStore(id, force) {
    if (id !== "soho" && id !== "ev") return;
    if (id === state.store) return;
    const onBuild = route() === "build" && state.selected.length && !force;
    if (onBuild) {
      rememberFocus(document.activeElement);
      focusMode = "auto";
      state.sheet = "switch";
      state.pendingStore = id;
      save();
      render();
      return;
    }
    state.store = id;
    state.selected = id === "soho" ? ["2417", "2423", "2431", "2438"] : ["2408", "2412", "2419", "2460"];
    state.pendingStore = null;
    state.sheet = null;
    state.menuOpen = false;
    state.filterOpen = false;
    save();
    go("board");
  }
  function askReceive() {
    const b = state.batch;
    if (!b) return;
    openConfirm({
      title: "Mark batch received",
      label: "Mark batch received",
      prompt: "This marks all " + b.orders.length + " orders in " + b.id + " as received at " + storeName(state.store) + ".",
      orders: b.orders,
      yes: "receive",
      back: "batch"
    });
  }

  function onClick(e) {
    const reset = e.target.closest("[data-reset]");
    if (reset) {
      e.preventDefault();
      resetDemo();
      return;
    }
    const signout = e.target.closest("[data-signout]");
    if (signout) {
      e.preventDefault();
      signOut();
      return;
    }
    const sw = e.target.closest("[data-switch]");
    if (sw) {
      e.preventDefault();
      switchStore(sw.getAttribute("data-switch"));
      return;
    }
    const open = e.target.closest("[data-order-open]");
    if (open) {
      e.preventDefault();
      rememberFocus(open);
      focusMode = "auto";
      state.sheet = "order";
      state.sheetId = open.getAttribute("data-order-open");
      state.orderMenu = false;
      save();
      go("batch");
      return;
    }
    const rm = e.target.closest("[data-remove]");
    if (rm) {
      e.preventDefault();
      rememberFocus(rm);
      focusMode = "auto";
      state.sheet = "remove";
      state.removeId = rm.getAttribute("data-remove");
      save();
      render();
      return;
    }
    const actEl = e.target.closest("[data-action]");
    if (!actEl) {
      if (state.menuOpen && !e.target.closest(".who-menu")) {
        state.menuOpen = false;
        render();
      }
      if (state.orderMenu && !e.target.closest(".more-btn") && !e.target.closest(".more-menu")) {
        state.orderMenu = false;
        render();
      }
      return;
    }
    if (actEl.disabled || actEl.getAttribute("aria-disabled") === "true") {
      e.preventDefault();
      return;
    }
    const act = actEl.getAttribute("data-action");
    if (act === "menu") {
      e.preventDefault();
      state.menuOpen = !state.menuOpen;
      state.filterOpen = false;
      render();
      return;
    }
    if (act === "menu-close") {
      e.preventDefault();
      state.menuOpen = false;
      render();
      return;
    }
    if (act === "filter") {
      e.preventDefault();
      state.filterOpen = !state.filterOpen;
      state.menuOpen = false;
      render();
      return;
    }
    if (act === "filter-done") {
      e.preventDefault();
      state.filterOpen = false;
      save();
      render();
      return;
    }
    if (act === "save-default") {
      e.preventDefault();
      state.savedHidden = state.hiddenSections.slice();
      state.filterOpen = false;
      save();
      showToast("Sections saved.");
      render();
      return;
    }
    if (act === "resend") {
      e.preventDefault();
      showToast("Code resent.");
      render();
      return;
    }
    if (act === "ask-send") {
      e.preventDefault();
      const b = state.batch;
      const many = b.orders.length !== 1;
      openConfirm({
        title: "Mark sent",
        prompt: many
          ? "Mark " + b.id + " and all " + b.orders.length + " orders as sent?"
          : "Mark " + b.id + " and its order as sent?",
        yes: "send",
        back: "planned"
      });
      return;
    }
    if (act === "ask-cancel") {
      e.preventDefault();
      openConfirm({
        title: "Cancel batch",
        prompt: "Cancel " + state.batch.id + " and release its orders?",
        yes: "cancel-batch",
        back: "planned"
      });
      return;
    }
    if (act === "ask-receive") {
      e.preventDefault();
      askReceive();
      return;
    }
    if (act === "ask-start-all") {
      e.preventDefault();
      const n = receivedCount(state.batch);
      openConfirm({
        title: "Start processing " + n + " received orders",
        prompt: "Start processing " + n + " received orders for " + state.batch.id + "?",
        yes: "start-all",
        back: "batch"
      });
      return;
    }
    if (act === "ask-mark-remaining") {
      e.preventDefault();
      const left = state.batch.orders.filter((o) => o.phase === "processing");
      openConfirm({
        title: "Mark " + left.length + " processing ready",
        prompt: "Mark " + left.length + " processing ready for " + state.batch.id + "?",
        orders: left,
        yes: "mark-remaining",
        back: "batch"
      });
      return;
    }
    if (act === "ask-return") {
      e.preventDefault();
      openConfirm({
        title: "Mark return sent",
        prompt: "Mark return sent for " + state.batch.id + "?",
        yes: "return",
        back: route() === "board" ? "board" : "batch"
      });
      return;
    }
    if (act === "ask-ack") {
      e.preventDefault();
      openConfirm({
        title: "Acknowledge return",
        prompt: "Acknowledge return for " + state.batch.id + "?",
        yes: "ack",
        back: route() === "board" ? "board" : "batch"
      });
      return;
    }
    if (act === "ask-order-process" || act === "ask-mark-ready") {
      e.preventDefault();
      const id = actEl.getAttribute("data-id");
      const order = findOrder(id);
      const label = act === "ask-order-process" ? "Start processing" : "Mark ready";
      openConfirm({
        title: label,
        prompt: label + " for " + state.batch.id + "?",
        orders: order ? [order] : null,
        yes: act === "ask-order-process" ? "order-process" : "mark-ready",
        id: id,
        back: "order"
      });
      return;
    }
    if (act === "confirm-yes") {
      e.preventDefault();
      focusMode = "restore";
      const yes = state.confirm && state.confirm.yes;
      const id = state.confirm && state.confirm.id;
      if (yes === "send") sendBatch();
      else if (yes === "receive") markReceived();
      else if (yes === "start-all") startProcessing();
      else if (yes === "mark-remaining") confirmMarkRemaining();
      else if (yes === "return") sendReturn();
      else if (yes === "ack") acknowledgeReturned();
      else if (yes === "mark-ready") markOrderReady(id);
      else if (yes === "order-process") startOrderProcessing(id);
      else if (yes === "cancel-batch") cancelBatch();
      else if (yes === "empty") createBatch(true);
      return;
    }
    if (act === "cancel-confirm") {
      e.preventDefault();
      focusMode = "restore";
      const back = state.confirm && state.confirm.back;
      state.confirm = null;
      if (back === "order") state.sheet = "order";
      else state.sheet = null;
      save();
      render();
      return;
    }
    if (act === "cancel-sheet") {
      e.preventDefault();
      focusMode = "restore";
      state.sheet = null;
      state.removeId = null;
      state.sheetId = null;
      state.pendingStore = null;
      state.orderMenu = false;
      state.confirm = null;
      save();
      render();
      return;
    }
    if (act === "confirm-switch") {
      e.preventDefault();
      focusMode = "restore";
      const to = state.pendingStore;
      state.sheet = null;
      switchStore(to, true);
      return;
    }
    if (act === "order-menu") {
      e.preventDefault();
      state.orderMenu = !state.orderMenu;
      focusMode = "keep";
      pendingFocus = ".more-btn";
      render();
      return;
    }
    if (act === "stepback") {
      e.preventDefault();
      state.stepbackId = actEl.getAttribute("data-id");
      state.stepbackTo = actEl.getAttribute("data-to");
      state.stepbackChip = "";
      state.stepbackNote = "";
      state.stepbackAlert = "";
      rememberFocus(document.querySelector(".more-btn") || actEl);
      focusMode = "auto";
      state.orderMenu = false;
      state.sheet = "stepback";
      save();
      render();
      return;
    }
    if (act === "chip") {
      e.preventDefault();
      state.stepbackChip = actEl.getAttribute("data-chip");
      state.stepbackNote = String(state.stepbackNote || "").slice(0, noteMax());
      focusMode = "keep";
      pendingFocus = "#move-note";
      render();
      const input = document.getElementById("move-note");
      if (input) input.focus();
      return;
    }
    if (act === "cancel-stepback") {
      e.preventDefault();
      focusMode = "restore";
      state.sheet = "order";
      state.sheetId = state.stepbackId;
      state.stepbackAlert = "";
      save();
      render();
      return;
    }
    if (act === "confirm-remove") {
      e.preventDefault();
      confirmRemove();
      return;
    }
    if (act === "refresh-batch") {
      e.preventDefault();
      focusMode = "restore";
      state.stepbackAlert = "";
      state.sheet = null;
      state.stepbackId = null;
      state.stepbackTo = null;
      state.stepbackChip = "";
      state.stepbackNote = "";
      save();
      render();
    }
  }

  function onChange(e) {
    const input = e.target;
    if (input.matches && input.matches("[data-order]")) {
      const id = input.getAttribute("data-order");
      const i = state.selected.indexOf(id);
      if (input.checked && i === -1) state.selected.push(id);
      if (!input.checked && i !== -1) state.selected.splice(i, 1);
      save();
      const sum = document.querySelector("[data-selection-summary]");
      if (sum) sum.textContent = selectionSummary();
      return;
    }
    if (input.matches && input.matches("[data-section]")) {
      const key = input.getAttribute("data-section");
      const hidden = state.hiddenSections.slice();
      const i = hidden.indexOf(key);
      if (input.checked) {
        if (i !== -1) hidden.splice(i, 1);
      } else if (i === -1) hidden.push(key);
      state.hiddenSections = hidden;
      save();
      render();
    }
  }

  function onSubmit(e) {
    const form = e.target.closest("form");
    if (!form) return;
    e.preventDefault();
    const kind = form.getAttribute("data-form");
    if (kind === "phone") {
      const input = form.querySelector("#phone");
      const d = digits(input && input.value);
      if (d.length !== 10) return;
      state.phone = d;
      state.codeError = "";
      save();
      go("code-sent");
      return;
    }
    if (kind === "code") {
      const input = form.querySelector(".otp-real");
      const code = digits(input && input.value);
      if (code !== DEMO_CODE) {
        state.codeError = "That code doesn’t match. Try 482910.";
        render();
        return;
      }
      state.signedIn = true;
      state.codeError = "";
      state.store = "soho";
      save();
      go("board");
      return;
    }
    if (kind === "create") {
      const editing = state.batch && state.batch.phase === "planned" && state.batch.origin === state.store;
      if (state.batch && !editing && state.batch.phase !== "returned") return;
      const n = eligibleList().filter((o) => state.selected.indexOf(o.id) !== -1).length;
      if (editing) {
        if (!n) {
          showToast("Choose orders to add or remove.");
          render();
          return;
        }
        addSelectedToBatch();
        return;
      }
      if (!n) {
        openConfirm({
          title: "Create planned batch",
          prompt: "Create an empty planned batch?",
          yes: "empty",
          back: "build"
        });
        return;
      }
      createBatch(false);
      return;
    }
    if (kind === "stepback") {
      confirmStepback();
    }
  }

  function bindMoveNote() {
    const input = document.getElementById("move-note");
    const btn = document.getElementById("confirm-stepback");
    if (!input || !btn) return;
    input.addEventListener("input", function () {
      const max = noteMax();
      if (input.value.length > max) input.value = input.value.slice(0, max);
      state.stepbackNote = input.value;
      const ready = chipReady() && !state.stepbackAlert;
      btn.disabled = !ready;
    });
  }
  function bindRemoveNote() {
    const ta = document.getElementById("remove-note");
    const btn = document.querySelector("[data-action=confirm-remove]");
    if (!ta || !btn) return;
    function sync() {
      btn.disabled = !ta.value.trim();
    }
    ta.addEventListener("input", sync);
    sync();
  }

  function applyBody(r) {
    const body = document.body;
    body.setAttribute("data-screen", r);
    body.classList.toggle("menu-open", !!state.menuOpen);
    body.classList.toggle("store-soho", state.signedIn && state.store === "soho");
    body.classList.toggle("store-ev", state.signedIn && state.store === "ev");
    body.classList.add("page", "e2e-page");
  }

  function render() {
    const app = document.getElementById("app");
    if (!app) return;
    const r = route();
    if (r !== "board") {
      state.menuOpen = false;
      state.filterOpen = false;
    }
    applyBody(r);
    const views = {
      phone: viewPhone,
      "code-sent": viewCodeSent,
      board: viewBoard,
      build: viewBuild,
      planned: viewPlanned,
      batch: viewBatch,
      profile: viewProfile
    };
    app.innerHTML = (views[r] || viewPhone)();
    if (!state.sheet && r !== "board") window.scrollTo(0, 0);
    if (r === "code-sent" && typeof bindLaverieOtp === "function") bindLaverieOtp(app);
    if (r === "phone") {
      const input = document.getElementById("phone");
      if (input) input.addEventListener("input", function () { input.value = formatPhone(input.value); });
    }
    if (state.sheet === "stepback") bindMoveNote();
    if (state.sheet === "remove") bindRemoveNote();
    bindSheetFocus();
    if (r === "board" && state.batch && !state.filterOpen && !state.menuOpen && !state.sheet) {
      requestAnimationFrame(function () {
        const hero = document.querySelector(".bt.is-hero");
        if (hero) hero.scrollIntoView({ block: "center", behavior: "instant" });
      });
    }
  }

  document.addEventListener("click", onClick);
  document.addEventListener("change", onChange);
  document.addEventListener("submit", onSubmit);
  window.addEventListener("hashchange", render);
  function bindSheetFocus() {
    const app = document.getElementById("app");
    const backdrop = app && app.querySelector(".sheet-backdrop");
    const key = sheetKey();
    const changed = key !== lastSheetKey;
    if (backdrop) {
      Array.prototype.forEach.call(app.children, function (child) {
        child.inert = child !== backdrop;
      });
      const sheet = backdrop.querySelector(".sheet");
      if (sheet && !sheet.hasAttribute("tabindex")) sheet.tabIndex = -1;
      if (focusMode === "keep" && pendingFocus) {
        const el = document.querySelector(pendingFocus);
        pendingFocus = null;
        if (el) el.focus();
        else if (sheet) focusSheet(sheet);
      } else if (focusMode === "restore") {
        const el = takeFocusTarget();
        if (el && backdrop.contains(el)) el.focus();
        else if (sheet) focusSheet(sheet);
      } else if (changed && sheet) focusSheet(sheet);
    } else if (focusMode === "restore" || (lastSheetKey && !key)) {
      const el = takeFocusTarget();
      if (el) el.focus();
    }
    focusMode = "auto";
    pendingFocus = null;
    lastSheetKey = key;
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Tab") trapSheetTab(e);
    if (e.key === "Escape" && state.sheet) {
      focusMode = "restore";
      if (state.sheet === "stepback") {
        state.sheet = "order";
        state.sheetId = state.stepbackId;
      } else if (state.sheet === "confirm" && state.confirm && state.confirm.back === "order") {
        state.sheet = "order";
        state.confirm = null;
      } else {
        state.sheet = null;
        state.confirm = null;
        state.sheetId = null;
        state.removeId = null;
        state.pendingStore = null;
      }
      state.orderMenu = false;
      render();
    }
  });

  document.addEventListener("pointerdown", function (e) {
    const el = document.createElement("span");
    el.className = "tap-ripple";
    el.style.left = e.clientX + "px";
    el.style.top = e.clientY + "px";
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 450);
  }, { passive: true });

  if (new URLSearchParams(location.search).get("reset") === "1") {
    localStorage.removeItem(KEY);
    state = defaultState();
    history.replaceState(null, "", location.pathname + "#/phone");
  }

  render();
})();
