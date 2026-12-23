"use strict";
(() => {
  const API = "https://lotasaffpyueuuniotjm.supabase.co",
    KEY = "sb_publishable_kqv_9O21VaRIYM9BpwK_NQ_Xbvpofg-";
  const $ = (q) => document.querySelector(q),
    root = $("#root"),
    popup = $("#dialog");
  const admin = document.body.dataset.area === "admin";
  const params = new URLSearchParams(location.search);
  const safe = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const trimTime = (s) => (s || "").slice(0, 5);
  const uid = () => crypto.randomUUID();
  const quantity = (n, one, many) => n + " " + (n === 1 ? one : many);
  const seatsText = (n) => quantity(n, "loc liber", "locuri libere");
  const countWaiting = (n) => quantity(n, "persoană", "persoane");
  const todayFormat = new Intl.DateTimeFormat("ro-RO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Bucharest",
  });
  const dateText = (e) =>
    e?.starts_at
      ? todayFormat.format(new Date(e.starts_at))
      : "Data urmează să fie stabilită";
  const asLocal = (s) => {
    if (!s) return "";
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("sv-SE", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        timeZone: "Europe/Bucharest",
      })
        .formatToParts(new Date(s))
        .map((p) => [p.type, p.value]),
    );
    return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
  };
  const icons = {
    left: '<path d="m15 5-7 7 7 7"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    user: '<circle cx="12" cy="7" r="4"/><path d="M3.5 21v-2c0-7.5 17-7.5 17 0v2Z"/>',
    users:
      '<circle cx="12" cy="7" r="3.5"/><path d="M5.5 20v-1.6c0-6.7 13-6.7 13 0V20ZM4.5 6a2.8 2.8 0 0 0 0 5.5M19.5 6a2.8 2.8 0 0 1 0 5.5M1 18v-1q0-3 3.8-3M23 18v-1q0-3-3.8-3"/>',
    pin: '<path d="M12 22c1-1 8-8 8-13a8 8 0 0 0-16 0c0 5 7 12 8 13Z"/><circle cx="12" cy="9" r="2.6"/>',
    calendar:
      '<rect x="3" y="4.5" width="18" height="17" rx="2.5"/><path d="M7.5 2v5M16.5 2v5M3 10h18"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    plus: '<path d="M12 4v16M4 12h16"/>',
    time: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
    car: '<path d="M4 10l2-5h12l2 5 2 2v7h-3v-2H5v2H2v-7l2-2Zm0 0h16M6 13h2m8 0h2"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M7 10V7a5 5 0 1 1 10 0v3M12 14v3"/>',
    edit: '<path d="m15 5 4 4M4 20l5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L5 15Z"/>',
    close: '<path d="M5 5l14 14M19 5 5 19"/>',
    share: '<path d="M8 7l4-4 4 4M12 3v12M7 10H4v11h16V10h-3"/>',
    reload: '<path d="M20 5v6h-6m6 0a8.6 8.6 0 1 0-1.6 6"/>',
  };
  const icon = (k, size = 21) =>
    `<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[k]}</svg>`;
  const familyCar = (
    driver,
  ) => `<svg class="roleicon" viewBox="0 0 56 52" fill="currentColor" aria-hidden="true">${driver ? '<circle cx="17" cy="9" r="4.2"/><circle cx="28" cy="8" r="4.6"/><circle cx="39" cy="9" r="4.2"/>' : ""}
  <g transform="translate(0 ${driver ? 6 : 1})"><path fill-rule="evenodd" d="M7 21l4-9q1-4 6-4h22q5 0 6 4l4 9q5 2 5 9v12q0 3-3 3h-5q-3 0-3-3v-2H13v2q0 3-3 3H5q-3 0-3-3V30q0-7 5-9Zm5 0h32l-3.3-7.2Q40 12 38 12H18q-2 0-2.7 1.8ZM7 28q0-2 3-2l5 1q3 1 3 4v1H9q-2 0-2-2Zm42 0q0-2-3-2l-5 1q-3 1-3 4v1h9q2 0 2-2ZM20 33q0 3 3 3h10q3 0 3-3Z"/></g></svg>`;
  const brand = () =>
    `<div class="brand"><img src="v8/mark.svg" alt=""><b>NEEMIA</b><span>TRANSPORT</span></div>`;
  const innerBrand = `<div class="innerbrand"><svg viewBox="0 0 160 65" aria-hidden="true"><path d="M2 62Q20 46 72 37M66 49 103 25l49 30M103 25V4M96 11h14" fill="none" stroke="#af853c" stroke-width="2.8" stroke-linecap="round"/><path fill="#13243a" d="M78 34Q30 46 28 64h32Q33 49 78 34"/><path d="M41 63Q36 49 76 35" fill="none" stroke="white" stroke-dasharray="3 2"/></svg><b>NEEMIA</b><span>TRANSPORT</span></div>`;
  const btn = (action, body, className = "primary", attrs = "") =>
    `<button type="button" class="${className}" data-action="${action}" ${attrs}>${body}</button>`;
  const go = (route, body, c = "plain") =>
    btn("go", body, c, `data-to="${route}"`);
  const chip = (label, tone = "") =>
    `<span class="chip ${tone}">${safe(label)}</span>`;
  const eventId = (e) => `data-event="${e.id}"`;
  const keyFor = (id) => "neemia:v8:ticket:" + id;
  const tokenValid = (t) =>
    /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(t || "");
  const get = (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  };
  function keep(k, val) {
    try {
      if (val) localStorage.setItem(k, val);
      else localStorage.removeItem(k);
      return true;
    } catch {
      return false;
    }
  }
  let legacy = admin ? null : get("transportToken");
  if (!tokenValid(legacy)) legacy = null;
  let eid =
    Number(params.get("eveniment")) ||
    (!admin && !legacy ? Number(get("neemia:last")) : 0) ||
    null;
  let ticket = admin ? null : eid ? get(keyFor(eid)) : legacy;
  if (!tokenValid(ticket)) ticket = null;
  let data,
    session = null,
    route = location.hash.slice(1) || "acasa",
    writing = false,
    serial = 0,
    requesting = false,
    queued = false,
    toastTimer,
    refreshTimer,
    ws,
    heartbeat,
    backoff = 1000,
    connected = false,
    lastRead = 0;
  let focusedStop = null,
    view = "pasageri",
    draft = {},
    usingOld = false;
  const me = () => data?.me;
  const current = () => data?.events.find((e) => e.id === data.event);
  const station = (id) => data?.stations.find((s) => s.id === Number(id));
  const short = (s) =>
    s?.locality === "Mediaș" ? s.pickup : s?.locality || "Stație";
  const detail = (s) =>
    s?.locality === "Mediaș" ? s.locality : s?.pickup || "";
  const stopName = (s) =>
    s ? s.locality + " · " + s.pickup : "Stație indisponibilă";
  const driver = () => me()?.role === "driver";
  const record = (id) => data?.entries?.find((p) => p.id === id);
  const relation = (p) =>
    p.finished
      ? "Finalizat"
      : p.picked
        ? "Preluat"
        : !p.assigned_driver && !p.seat_no
          ? "Fără șofer"
          : !p.driver_ok
            ? "Așteaptă șoferul"
            : !p.confirmed
              ? "Așteaptă pasagerul"
              : "Confirmat";
  const badge = (p) =>
    chip(
      !admin && p === me() && p.assigned_driver && !p.confirmed
        ? "Așteaptă confirmarea ta"
        : relation(p),
      p.picked || (p.confirmed && p.driver_ok)
        ? "green"
        : p.assigned_driver || p.seat_no
          ? "gold"
          : "",
    );
  function showNote(message, fail = false) {
    const el = $("#notice");
    el.textContent = message;
    el.hidden = false;
    el.className = fail ? "warn" : "";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(
      () => {
        el.hidden = true;
      },
      fail ? 6500 : 3800,
    );
  }
  function report(err) {
    if (popup.open) {
      $("#dialogError").textContent = err.message;
      return;
    }
    showNote(err.message, true);
  }
  function network(msg = "") {
    const e = $("#network");
    e.hidden = !msg;
    e.textContent = msg;
    if (msg)
      e.append(
        " ",
        Object.assign(document.createElement("button"), {
          type: "button",
          textContent: "Reîncearcă",
          onclick: () => sync(),
        }),
      );
  }
  async function request(path, body, bearer) {
    const ctr = new AbortController(),
      timeout = setTimeout(() => ctr.abort(), 14000);
    try {
      const r = await fetch(API + path, {
        method: "POST",
        signal: ctr.signal,
        cache: "no-store",
        headers: {
          apikey: KEY,
          "Content-Type": "application/json",
          ...(bearer ? { Authorization: "Bearer " + bearer } : {}),
        },
        body: JSON.stringify(body),
      });
      const raw = await r.text();
      let value = null;
      if (raw.trim())
        try {
          value = JSON.parse(raw);
        } catch {
          throw Error("Răspuns neașteptat. Reîncearcă în câteva secunde.");
        }
      if (!r.ok) {
        if (path.includes("/token?grant_type=password"))
          throw Error(
            r.status === 429
              ? "Prea multe încercări. Revino în câteva minute."
              : "Verifică adresa de e-mail și parola.",
          );
        if (
          r.status === 401 ||
          r.status === 403 ||
          path.includes("refresh_token")
        ) {
          if (admin) endSession();
          throw Error(
            "Acces refuzat sau sesiune expirată. Conectează-te din nou.",
          );
        }
        if (value?.code === "P0001") throw Error(value.message);
        if (value?.code === "23505")
          throw Error(
            "Înregistrarea există deja sau locul a fost ocupat. Verifică lista actualizată.",
          );
        throw Error(
          "Nu am putut salva sau citi datele (" + r.status + "). Reîncearcă.",
        );
      }
      return value;
    } catch (e) {
      if (e.name === "AbortError" || e instanceof TypeError)
        throw Error("Conexiune întreruptă. Verifică internetul și reîncearcă.");
      throw e;
    } finally {
      clearTimeout(timeout);
    }
  }
  let renewing = null;
  function rememberSession(o) {
    session = {
      access: o.access_token,
      refresh: o.refresh_token,
      until: Date.now() + o.expires_in * 1000,
    };
    try {
      sessionStorage.setItem("nt-session", JSON.stringify(session));
    } catch {}
  }
  function endSession() {
    serial++;
    session = null;
    data = null;
    disconnect();
    try {
      sessionStorage.removeItem("nt-session");
    } catch {}
    popup.close();
    network();
    render();
  }
  async function rpc(method, args) {
    if (admin) {
      if (!session) throw Error("Conectează-te pentru a continua.");
      if (Date.now() > session.until - 60000) {
        const old = session;
        renewing ??= request("/auth/v1/token?grant_type=refresh_token", {
          refresh_token: old.refresh,
        })
          .then((o) => {
            if (session === old) rememberSession(o);
          })
          .finally(() => {
            renewing = null;
          });
        await renewing;
        if (!session) throw Error("Conectează-te din nou.");
      }
    }
    const value = await request(
      "/rest/v1/rpc/nt_" + method,
      { input: { ...args, admin } },
      admin ? session.access : null,
    );
    if (
      !value ||
      (method === "read" && !Array.isArray(value.events)) ||
      (method === "write" && !value.ok)
    )
      throw Error(
        "Nu am primit confirmarea. Verifică actualizarea înainte de a reîncerca.",
      );
    return value;
  }
  function disconnect() {
    clearTimeout(refreshTimer);
    clearInterval(heartbeat);
    if (ws) {
      ws.onclose = null;
      ws.close();
      ws = null;
    }
    connected = false;
  }
  function listen() {
    if (ws || document.hidden || (admin && !session)) return;
    const topic = "realtime:neemia-v8";
    let seq = 1,
      sock;
    try {
      sock = new WebSocket(
        API.replace("https:", "wss:") +
          "/realtime/v1/websocket?apikey=" +
          encodeURIComponent(KEY) +
          "&vsn=1.0.0",
      );
      ws = sock;
    } catch {
      return;
    }
    sock.onopen = () => {
      sock.send(
        JSON.stringify({
          topic,
          event: "phx_join",
          payload: {
            config: {
              broadcast: { self: false, ack: false },
              presence: { enabled: false },
              private: false,
              postgres_changes: [
                { event: "UPDATE", schema: "public", table: "nt_signal" },
              ],
            },
          },
          ref: "1",
          join_ref: "1",
        }),
      );
      heartbeat = setInterval(() => {
        if (sock.readyState === 1)
          sock.send(
            JSON.stringify({
              topic: "phoenix",
              event: "heartbeat",
              payload: {},
              ref: String(++seq),
            }),
          );
      }, 24000);
    };
    sock.onmessage = (e) => {
      let x;
      try {
        x = JSON.parse(e.data);
      } catch {
        return;
      }
      if (x.event === "phx_reply" && x.ref === "1") {
        if (x.payload.status === "ok") {
          backoff = 1000;
          connected = true;
          soon();
        } else sock.close();
      }
      if (x.event === "postgres_changes") soon();
      if (
        x.event === "phx_error" ||
        (x.event === "system" && x.payload.status === "error")
      )
        sock.close();
    };
    sock.onerror = () => sock.close();
    sock.onclose = () => {
      clearInterval(heartbeat);
      if (ws === sock) ws = null;
      connected = false;
      setTimeout(listen, backoff);
      backoff = Math.min(backoff * 2, 30000);
    };
  }
  function soon() {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(sync, 130);
  }
  async function sync(force = false) {
    if (admin && !session) return;
    if (requesting || writing) {
      queued = true;
      return;
    }
    requesting = true;
    const version = serial;
    try {
      if (legacy && eid && legacy !== ticket) {
        const old = await rpc("read", { token: legacy });
        if (version !== serial) return;
        if (old.me && !get(keyFor(old.event))) keep(keyFor(old.event), legacy);
        if (!old.me || get(keyFor(old.event)) === legacy)
          keep("transportToken", null);
        if (old.me && old.event === eid && !ticket) ticket = legacy;
        legacy = null;
      }
      const state = await rpc("read", {
        event: eid,
        token: ticket,
        preview: draft.station || null,
      });
      if (version !== serial) return;
      if (!state.event && state.events.length) {
        if (!admin && eid) {
          showNote(
            "Evenimentul ales nu mai este deschis. Verifică evenimentul înainte de înscriere.",
          );
          route = "evenimente";
          draft = {};
          history.replaceState(null, "", location.pathname + "#evenimente");
        }
        eid = state.events[0].id;
        ticket = admin ? null : get(keyFor(eid));
        queued = true;
        return;
      }
      if (!admin && ticket && !state.me) {
        if (eid && get(keyFor(eid)) === ticket) keep(keyFor(eid), null);
        if (ticket === legacy) keep("transportToken", null);
        ticket = null;
        legacy = null;
        if (route === "cursa" || route === "editeaza") {
          route = "acasa";
          draft = {};
          showNote("Această înscriere nu mai este activă.");
        }
      }
      if (!admin && state.me && ticket && legacy === ticket) {
        keep(keyFor(state.event), ticket);
        keep("transportToken", null);
        legacy = null;
        usingOld = true;
      }
      if (
        !admin &&
        !ticket &&
        state.event &&
        state.event !== eid &&
        tokenValid(get(keyFor(state.event)))
      ) {
        eid = state.event;
        ticket = get(keyFor(eid));
        queued = true;
        return;
      }
      const ready = draft.station && draft.previewReady === false;
      if (ready) draft.previewReady = true;
      const changed =
        force === true ||
        ready ||
        JSON.stringify({ ...data, rev: 0 }) !==
          JSON.stringify({ ...state, rev: 0 });
      data = state;
      eid = state.event;
      lastRead = Date.now();
      network();
      if (admin && !data.admin) {
        endSession();
        return;
      }
      if (!admin && eid) keep("neemia:last", String(eid));
      if (
        !admin &&
        me() &&
        (["sofer", "pasager"].includes(route) ||
          (usingOld && route === "acasa"))
      ) {
        route = "cursa";
        usingOld = false;
      }
      if (changed) render();
      if (ready) {
        const el = $("#preview");
        if (el && el.getBoundingClientRect().bottom > window.innerHeight - 98)
          el.scrollIntoView({ block: "center" });
      }
      listen();
    } catch (e) {
      if (version !== serial) return;
      network(
        data ? "Datele nu sunt la zi. Se reîncearcă automat." : e.message,
      );
      if (!data) render();
    } finally {
      requesting = false;
      if (queued && !writing) {
        queued = false;
        soon();
      }
    }
  }
  function navigate(to) {
    if (admin) return;
    if (to === "acasa" && !data) {
      location.href = "./";
      return;
    }
    route = to;
    draft = {};
    focusedStop = null;
    history.pushState(null, "", "#" + to);
    render();
    window.scrollTo(0, 0);
  }
  function selectEvent(id, to = "acasa") {
    serial++;
    eid = id;
    ticket = admin ? null : get(keyFor(id));
    if (!tokenValid(ticket)) ticket = null;
    draft = {};
    data = null;
    focusedStop = null;
    route = to;
    popup.close();
    if (!admin)
      history.replaceState(
        null,
        "",
        location.pathname +
          "?eveniment=" +
          id +
          (to !== "acasa" ? "#" + to : ""),
      );
    render();
    window.scrollTo(0, 0);
    sync(true);
  }
  async function save(args, msg, to) {
    if (writing) return;
    serial++;
    writing = true;
    root.inert = true;
    popup.querySelectorAll("button").forEach((b) => (b.disabled = true));
    try {
      const result = await rpc("write", { token: ticket, event: eid, ...args });
      if (args.op === "join") {
        if (!tokenValid(result.token))
          throw Error("Nu am primit codul înscrierii. Reîncearcă.");
        ticket = result.token;
        keep(keyFor(eid), ticket);
        keep("neemia:attempt:" + eid, null);
      }
      if (args.op === "cancel" && !admin) {
        keep(keyFor(eid), null);
        ticket = null;
      }
      if (admin && result.event) eid = result.event;
      if (args.op === "stop") focusedStop = args.station;

      if (args.op === "unstop") focusedStop = null;
      popup.close();
      if (to) {
        route = to;
        draft = {};
        history.replaceState(null, "", "#" + route);
        window.scrollTo(0, 0);
      }
      showNote(msg);
      if (to || (admin && result.event)) {
        data = null;
        render();
      }
    } finally {
      writing = false;
      root.inert = false;
      popup.querySelectorAll("button").forEach((b) => (b.disabled = false));
      await sync(true);
    }
  }

  function field(
    name,
    title,
    value = "",
    type = "text",
    opts = "",
    symbol = "",
  ) {
    return `<label class="field"><span>${symbol ? icon(symbol) : ""}${safe(title)}</span><input type="${type}" name="${name}" value="${safe(value)}" ${opts}></label>`;
  }
  const submit = (text, sym = "check") =>
    `<button class="primary" type="submit">${icon(sym)}${safe(text)}</button>`;
  const fullname = (value) =>
    field(
      "name",
      "Nume și prenume",
      value,
      "text",
      'required minlength="2" maxlength="100" autocomplete="name" placeholder="Ex. Andrei Popescu"',
      "user",
    );
  const info = (title, text, k = "users") =>
    `<section class="intro"><span class="disc">${icon(k, 27)}</span><div><h1>${safe(title)}</h1><p>${safe(text)}</p><i></i></div></section>`;
  const eventBar = () =>
    current()
      ? btn(
          "go",
          `${icon("calendar", 19)}<span>${safe(current().title)} · ${safe(current().starts_at ? dateText(current()) : "Fără dată")}</span>${icon("right", 16)}`,
          "eventbar",
          'data-to="evenimente"',
        )
      : "";
  const alertEmpty = (message) => `<p class="empty">${safe(message)}</p>`;
  function home() {
    const r = me();
    return `<div class="welcome">${brand()}<h1>Transport pentru evenimente</h1><p>Împreună ajungem la biserică!</p><i></i></div>
 <div class="choices">${
   r
     ? `${go("cursa", `${familyCar(driver())}<span>${driver() ? "Cursa mea" : "Transportul meu"}<small>${safe(current()?.title)} · ${driver() ? seatsText(r.seats - r.passengers.length) : relation(r)}</small></span>${icon("right", 28)}`, "choice")}
 ${go("evenimente", icon("calendar") + " Alege alt eveniment", "secondary")}`
     : `${go("pasager", familyCar(false) + "<span>Am nevoie<br>de transport</span>" + icon("right", 29), "choice")}
 ${go("sofer", familyCar(true) + "<span>Pot ajuta<br>cu transportul</span>" + icon("right", 29), "choice cream")}`
 }
 </div>
 <nav class="tiles">
 ${go("evenimente", icon("calendar", 26) + "Următorul<br>eveniment")}
 ${go("statii", icon("pin", 26) + "Stații<br>disponibile")}
 ${go("situatie", icon("users", 28) + "Participanți<br>înscriși")}</nav>
 ${!current() ? alertEmpty("Momentan nu sunt evenimente deschise.") : ""}
 <div class="scene"></div>`;
  }
  function eventList() {
    return (
      info(
        "Evenimente",
        "Alege evenimentul pentru care organizezi transportul.",
        "calendar",
      ) +
      (data.events
        .map((e) =>
          btn(
            "selectEvent",
            `<span><b>${safe(e.title)}</b><small>${safe(dateText(e))}${!e.active ? " · Închis" : ""}</small></span>${e.id === eid ? icon("check") : icon("right")}`,
            "rowbutton " + (e.id === eid ? "selected" : ""),
            eventId(e),
          ),
        )
        .join("") || alertEmpty("Niciun eveniment deschis.")) +
      (current()
        ? btn(
            "share",
            icon("share") + " Distribuie evenimentul ales",
            "secondary",
          )
        : "")
    );
  }
  function totals() {
    const t = data.totals;
    return `<div class="stats">${[
      [t.passengers, "Pasageri"],
      [t.drivers, "Șoferi"],
      [t.offered, "Locuri oferite"],
      [t.waiting, "Fără șofer"],
      [t.confirmed, "Confirmați"],
      [t.offered - t.taken, "Locuri libere"],
    ]
      .map(([n, l]) => `<div><b>${n}</b><small>${l}</small></div>`)
      .join("")}</div>`;
  }
  function stationSummary() {
    const t = data.totals;
    return `<section class="card summary"><div class="between"><b>Stație</b><span>În așteptare / total</span></div>${data.stations
      .filter((s) => s.active || s.total)
      .map(
        (s) =>
          `<div class="between"><div><b>${safe(short(s))}</b><small>${safe(detail(s))}</small></div>${chip(s.waiting + " / " + s.total, s.waiting ? "gold" : s.total ? "green" : "")}</div>`,
      )
      .join(
        "",
      )}<div class="between"><b>Total pasageri</b><strong>${t.waiting} / ${t.passengers}</strong></div></section>`;
  }
  function summaryPage() {
    return (
      (route === "situatie"
        ? info(
            "Situația transportului",
            "O mașină care oprește în mai multe stații se numără o singură dată.",
          ) +
          eventBar() +
          totals()
        : info(
            "Stații de preluare",
            "Vezi câte persoane mai au nevoie de șofer.",
            "pin",
          ) + eventBar()) +
      stationSummary() +
      (!me() && current()?.active
        ? go("pasager", "Am nevoie de șofer", "primary")
        : "") +
      go("propune", icon("plus") + " Propune o localitate", "secondary")
    );
  }
  function proposals() {
    return (
      info(
        "Propune o localitate",
        "Alege un loc public ușor de găsit, unde vă puteți aduna cu toții.",
        "pin",
      ) +
      `<form id="propose">${fullname(draft.name ?? me()?.name)}${field("locality", "Localitate", draft.locality, "text", 'required minlength="2" maxlength="100"')}
 ${field("pickup", "Punct de întâlnire", draft.pickup, "text", 'placeholder="De exemplu, în fața primăriei" required minlength="2" maxlength="150"')}
 <p class="helper">Administratorul verifică propunerea înainte să apară în listă. Evită adresele personale.</p>${submit("Trimite propunerea")}</form>`
    );
  }
  function offers(s) {
    if (!s) return "";
    const usable = s.drivers.filter((d) => d.free > 0);
    return `<div class="offerbox" role="status">${
      !usable.length
        ? `<b>Momentan nu sunt șoferi disponibili.</b><p>${s.drivers.length ? "Toate locurile sunt rezervate. " : ""}${me() && route === "cursa" ? "Cererea ta rămâne activă. Poți verifica aici când apare o mașină." : "Poți trimite cererea acum. Va rămâne activă până când găsești transport."}</p>`
        : `<b>Șoferi la ${safe(short(s))}</b>${usable.map((d) => `<div class="between"><div>${safe(d.name)}<small>${safe(d.vehicle)} · ${seatsText(d.free)}</small></div>${chip(d.at, "green")}</div>`).join("")}<p>Locul se rezervă când te selectează un șofer sau te repartizează organizatorul.</p>`
    }</div>`;
  }
  function stationsForm() {
    const active = data.stations.filter((s) => s.active);
    return `<fieldset><legend>${icon("pin")} Alege stația de preluare</legend>
 ${["Mediaș", "Alte localități"]
   .map((title, i) => {
     const items = active.filter(
       (s) => (s.locality === "Mediaș") === (i === 0),
     );
     return items.length
       ? `<h3 class="eyebrow">${title}</h3>${items.map((s) => `<label class="radio ${s.id === draft.station ? "selected" : ""}"><span>${safe(short(s))}${i ? `<small>${safe(s.pickup)}</small>` : ""}</span><input type="radio" name="station" required value="${s.id}" ${s.id === draft.station ? "checked" : ""}></label>${draft.station === s.id ? `<div id="preview">${draft.previewReady ? offers(s) : "<small>Verific șoferii…</small>"}</div>` : ""}`).join("")}`
       : "";
   })
   .join("")}</fieldset>
 ${go("propune", icon("plus", 17) + " Propune o localitate", "subtle")}`;
  }
  const legend = (expanded) =>
    `<div class="legend"><span>Libere</span><span>Indisponibile</span>${expanded ? "<span>Rezervate</span><span>Confirmate</span><span>Preluate</span>" : ""}</div>`;
  function setupCar() {
    const seats = draft.seats;
    return `${field("vehicle", "Mașina", draft.vehicle, "text", 'required minlength="2" maxlength="80" placeholder="Ex. Audi A4 gri"', "car")}
 ${field("time", "Ora plecării", draft.time, "time", "required", "time")}
 <div class="switch">${["car", "van"].map((k, i) => btn("kind", i ? "Microbuz · 8+1" : "Autoturism · 4+1", draft.kind === k ? "active" : "", `data-kind="${k}" aria-pressed="${k === draft.kind}"`)).join("")}</div>
 <div class="card seat-picker"><div class="between"><b>Locuri oferite</b>${chip(seats.length + " / " + (draft.kind === "van" ? 8 : 4), "green")}</div>
 <p class="helper">Apasă pe scaune ca să păstrezi verzi doar locurile pe care le oferi. Ș este locul șoferului.</p>
 ${vehiclePlan(draft.kind, seats, me()?.passengers || [], true)}
 ${legend(!!me()?.passengers?.length)}
 <div class="numbers">${Array.from(
   { length: draft.kind === "van" ? 8 : 4 },
   (_, i) => i + 1,
 )
   .map((n) => {
     const busy = me()?.passengers?.some((p) => p.seat_no === n);
     return btn(
       "toggle",
       n +
         (busy
           ? icon("lock", 15)
           : icon(seats.includes(n) ? "check" : "close", 17)),
       seats.includes(n) ? "on" : "",
       `data-n="${n}" aria-pressed="${seats.includes(n)}" aria-label="Locul ${n}" ${busy ? "disabled" : ""}`,
     );
   })
   .join("")}</div>
 ${!seats.length ? alertEmpty("Selectează cel puțin un loc.") : ""}</div>`;
  }
  function registration() {
    const edit = route === "editeaza",
      r = me(),
      isDriver = edit ? driver() : route === "sofer";
    if (!current()?.active)
      return (
        alertEmpty("Nu există înscrieri deschise pentru acest eveniment.") +
        go("evenimente", "Vezi evenimentele", "secondary")
      );
    if (!edit && r) return ridePage();
    if (edit && !r) return home();
    if (!draft.role)
      draft = {
        role: isDriver ? "driver" : "passenger",
        name: r?.name || "",
        station: r?.station_id,
        previewReady: !!r,
        kind: r?.kind || "car",
        seats: r?.offered?.slice() || [1, 2, 3, 4],
        vehicle: r?.vehicle || "",
        time: trimTime(r?.pickup_time),
      };
    return (
      info(
        edit
          ? "Modifică înscrierea"
          : isDriver
            ? "Pot ajuta cu transportul"
            : "Am nevoie de transport",
        isDriver
          ? edit
            ? "Locurile rezervate sunt protejate. Schimbarea mașinii cere o nouă confirmare."
            : "Salvează mașina și ora. În pasul următor alegi stațiile și pasagerii."
          : edit && r?.assigned_driver
            ? "Dacă schimbi stația, locul actual se eliberează."
            : "Alege de unde vrei să fii preluat și verifică cine trece pe acolo.",
        isDriver ? "car" : "users",
      ) +
      (edit ? `<p class="helper">${safe(current().title)}</p>` : eventBar()) +
      `<form id="register" class="${!isDriver && draft.station ? "ready" : ""}">${fullname(draft.name)}
 ${isDriver ? setupCar() : stationsForm()}
 <p class="helper privacy">${icon("lock", 16)}<span>${isDriver ? "La stațiile alese se văd numele prescurtat, mașina și ora." : "Șoferii care opresc aici văd numele prescurtat. După confirmare, șoferul tău vede numele complet."} Revino în același browser pentru a gestiona înscrierea.</span></p>
 ${submit(edit ? "Salvează modificările" : isDriver ? "Salvează și alege stațiile" : "Confirmă înscrierea")}</form>`
    );
  }
  function passengerPage(p) {
    const s = station(p.station_id),
      r = p.ride;
    return `<section class="card ticket"><div class="between">${chip("Pasager")}${badge(p)}</div>
 <h1>${safe(p.name)}</h1><p>${safe(current()?.title)} · ${safe(dateText(current()))}</p><div class="routepoint">${icon("pin", 25)}<div><b>${safe(stopName(s))}</b><small>Preluare</small></div>${r ? `<strong>${safe(r.at || "—")}</strong>` : ""}</div>
 ${r ? `<div class="routepoint">${icon("car", 25)}<div><b>${safe(r.name)}</b><small>${safe(r.vehicle)} · Locul ${p.seat_no}</small></div></div>` : ""}
 <div class="routepoint">${icon("pin", 25)}<div><b>Neemia · Brateiu</b><small>Destinație</small></div></div>
 ${
   !current()?.active
     ? alertEmpty("Înscrierile sunt închise.")
     : p.finished
       ? alertEmpty("Cursă finalizată. Mulțumim!")
       : p.picked
         ? alertEmpty("Șoferul a marcat preluarea ta.")
         : r
           ? `${!p.confirmed ? btn("confirm", icon("check") + " Confirm că voi fi în stație") : ""}${!p.driver_ok ? alertEmpty("Așteptăm și confirmarea șoferului.") : p.confirmed ? '<p class="success">Ați confirmat amândoi. Te rugăm să fii la timp.</p>' : ""}${btn("release", "Caut alt șofer", "subtle", `data-id="${p.id}"`)}`
           : `<p>Cererea a fost salvată.</p>${offers(s)}`
 }</section>
 ${!p.picked && !p.finished && current()?.active ? go("editeaza", icon("edit") + " Modifică numele sau stația", "secondary") + btn("cancel", "Am găsit alt transport", "subtle danger") + btn("cancel", "Anulează înscrierea mea", "textdanger") : ""}`;
  }

  function stopPicker(d, open) {
    return `<section class="drive-grid card"><div class="mycar"><h2>Mașina mea</h2>${vehiclePlan(d.kind, d.offered, d.passengers)}${legend(true)}</div>
 <div class="stationpanel"><h2>Stații</h2><small>Persoane în așteptare</small>
 ${data.stations
   .filter((s) => s.active || d.stops.some((x) => x.station === s.id))
   .map((s) => {
     const stop = d.stops.find((x) => x.station === s.id);
     return btn(
       "station",
       `<span>${safe(short(s))}<small>${safe(detail(s))}${stop ? " · " + (stop.at || "Setează ora") : ""}</small></span><b>${s.waiting}</b>`,
       "stationpick " + (stop ? "served " : ""),
       `data-sid="${s.id}" aria-label="${safe(stopName(s))}, ${s.waiting} în așteptare${stop ? ", pe traseu" : ""}" ${open ? "" : "disabled"}`,
     );
   })
   .join("")}
 <div class="between"><b>Total</b><strong>${data.totals.waiting}</strong></div></div></section>`;
  }
  const personButton = (op, text, p, c = "secondary") =>
    btn(op, text, c, `data-id="${p.id}" data-pair="${p.pair || ""}"`);
  function driverPage(d) {
    const avail = d.seats - d.passengers.length,
      open = current()?.active && !d.finished;
    return `<section class="topdrive"><div class="between">${chip(d.kind === "van" ? "Microbuz" : "Autoturism")}${chip(d.finished ? "Cursă finalizată" : !current().active ? "Eveniment închis" : avail ? seatsText(avail) : "Mașină plină", avail ? "green" : "gold")}</div>
 <h1>${safe(d.vehicle || "Mașina mea")}</h1><p>${safe(d.name)} · Plecare ${safe(trimTime(d.pickup_time) || "nesetată")}</p><small>${safe(current().title)} · ${safe(dateText(current()))}</small>
 ${open ? go("editeaza", icon("edit", 17) + " Modifică mașina, locurile sau ora", "glass") : ""}</section>
 ${open ? `<p class="helper">Apasă pe o stație ca să o adaugi pe traseu, apoi alege pasagerii de mai jos.</p>` : ""}
 ${stopPicker(d, open)}
 <div class="between blocktitle"><h2>Traseul meu</h2>${chip(d.passengers.length + " / " + d.seats + " rezervate")}</div>
 ${
   d.stops
     .map((x) => {
       const s = station(x.station),
         assigned = d.passengers.filter((p) => p.station_id === x.station),
         candidates = d.candidates.filter((p) => p.station_id === x.station);
       return `<section id="stop-${x.station}" class="card routecard ${focusedStop === x.station ? "chosen" : ""}">
    <div class="between"><div><h2>${safe(short(s))}</h2><small>${safe(detail(s))}</small></div>${btn("station", icon("time", 17) + (x.at || "Ora"), "compact", `data-sid="${x.station}" ${open ? "" : "disabled"}`)}</div>
    ${assigned
      .map(
        (
          p,
        ) => `<article class="person"><div class="between"><b>${safe(p.name)} · Loc ${p.seat_no}</b>${badge(p)}</div>
    ${
      open
        ? `<div class="rowactions">${!p.driver_ok ? personButton("accept", "Accept pasagerul", p, "mini") : p.confirmed ? personButton(p.picked ? "undo" : "pickup", p.picked ? "Anulează preluarea" : "Am preluat pasagerul", p, "mini") : ""}
    ${!p.picked ? personButton("release", "Eliberează locul", p, "simple danger") : ""}</div>`
        : ""
    }</article>`,
      )
      .join("")}
    ${
      open
        ? `<h3 class="eyebrow">În așteptare · ${candidates.length}</h3>
      ${candidates.map((p) => `<div class="between candidate"><b>${safe(p.name)}</b>${btn("take", avail ? "Oferă loc" : "Plin", "mini", `data-id="${p.id}" data-sid="${x.station}" ${avail ? "" : "disabled"}`)}</div>`).join("") || "<small>Nicio cerere în așteptare.</small>"}`
        : ""
    }
  </section>`;
     })
     .join("") ||
   alertEmpty("Nu ai ales încă o stație. Selectează una din listă.")
 }
 <div class="destination">${icon("pin")} Neemia · Brateiu</div>
 ${open ? btn("finish", icon("check") + " Finalizează cursa", "secondary") + btn("cancel", "Anulează întreaga cursă", "subtle danger") : ""}`;
  }
  function ridePage() {
    return !me()
      ? alertEmpty("Nu ai nicio înscriere pe acest dispozitiv.") +
          go("acasa", "Alege rolul", "primary")
      : driver()
        ? driverPage(me())
        : passengerPage(me());
  }
  function adminLogin() {
    return `<div class="signin">${brand()}<section class="card"><h1>Administrare</h1><p>Folosește contul de organizator.</p>
 <form id="login">${field("email", "E-mail", "", "email", 'required autocomplete="username"')}${field("password", "Parolă", "", "password", 'required autocomplete="current-password"')}
 ${submit("Conectare", "lock")}</form><a class="subtle" href="./">Înapoi la aplicație</a></section></div>`;
  }
  function adminPeople() {
    const drivers = data.entries.filter((x) => x.role === "driver"),
      people = data.entries
        .filter((x) => x.role === "passenger")
        .sort(
          (a, b) => Number(!!a.assigned_driver) - Number(!!b.assigned_driver),
        );
    return `<div class="admincols"><div><h2>Pasageri · ${people.length}</h2>${
      people
        .map((p) => {
          const d = record(p.assigned_driver);
          return `<section class="card"><div class="between"><b>${safe(p.name)}</b>${badge(p)}</div><p>${safe(stopName(station(p.station_id)))}</p>
 ${d ? `<p>${safe(d.name)} · ${safe(d.vehicle)} · ${safe(d.stops.find((x) => x.station === p.station_id)?.at)} · Loc ${p.seat_no}</p>` : ""}
 <div class="rowactions">${current()?.active && !p.finished && !p.picked ? personButton("chooseDriver", d ? "Schimbă șoferul" : "Repartizează", p, "mini") + (d ? personButton("release", "Eliberează", p, "simple") : "") : ""}
 ${!p.finished && !p.picked ? personButton("remove", "Elimină", p, "simple danger") : ""}</div></section>`;
        })
        .join("") || alertEmpty("Nu există cereri pentru acest eveniment.")
    }</div>
 <div><h2>Șoferi · ${drivers.length}</h2>${
   drivers
     .map((d) => {
       const riders = people.filter((p) => p.assigned_driver === d.id);
       return `<section class="card"><div class="between"><b>${safe(d.name)}</b>${chip(d.finished ? "Finalizat" : riders.length + "/" + d.seats + " rezervate", "green")}</div>
 <p>${safe(d.vehicle)} · ${safe(trimTime(d.pickup_time) || "Oră nesetată")}</p>
 ${d.stops.map((s) => `<div class="between"><span>${safe(stopName(station(s.station)))}</span><b>${safe(s.at || "—")}</b></div>`).join("") || "<small>Traseu neales</small>"}
 ${riders.map((p) => `<div class="between"><span>${p.seat_no} · ${safe(p.name)}</span>${badge(p)}</div>`).join("")}
 ${!d.finished && !riders.some((p) => p.picked) ? personButton("remove", "Elimină cursa", d, "simple danger") : ""}</section>`;
     })
     .join("") || alertEmpty("Nu s-a înscris niciun șofer.")
 }</div></div>${stationSummary()}`;
  }
  function adminPanel() {
    return `<header class="adminhead"><div class="between"><a href="./" class="lockup"><img src="v8/mark.svg" width="36" alt="">NEEMIA</a>${btn("logout", "Deconectare", "compact")}</div>
 <h1>Administrare transport</h1>
 <div class="between">${data.events.length ? `<select aria-label="Eveniment administrat" id="adminEvent">${data.events.map((e) => `<option value="${e.id}" ${e.id === eid ? "selected" : ""}>${safe(e.title)}${e.active ? "" : " · închis"}</option>`).join("")}</select>` : "<b>Fără evenimente</b>"}${btn("refresh", icon("reload"), "compact", 'aria-label="Actualizează"')}</div>
 ${current() ? `<div class="between"><span>${safe(dateText(current()))}</span>${current().active ? btn("share", icon("share", 16) + " Link", "compact") : ""}</div>` : ""}
 ${totals()}</header>
 <nav class="tabs">${[
   ["pasageri", "Transport"],
   ["evenimente", "Evenimente"],
   ["statii", "Stații"],
   ["propuneri", "Propuneri (" + data.proposals.length + ")"],
 ]
   .map(([id, label]) =>
     btn(
       "tab",
       label,
       id === view ? "active" : "",
       `data-tab="${id}" aria-pressed="${id === view}"`,
     ),
   )
   .join("")}</nav>
 ${
   view === "pasageri"
     ? adminPeople()
     : view === "evenimente"
       ? btn("event", icon("plus") + " Adaugă eveniment", "primary") +
         data.events
           .map(
             (e) =>
               `<section class="card"><div class="between"><b>${safe(e.title)}</b>${chip(e.active ? "Deschis" : "Închis", e.active ? "green" : "")}</div><p>${safe(dateText(e))}</p><div class="rowactions">${btn("event", "Modifică", "mini", eventId(e))}${btn("enableEvent", e.active ? "Închide" : "Redeschide", "simple", eventId(e))}${btn("selectEvent", "Vezi transportul", "simple", eventId(e))}</div></section>`,
           )
           .join("")
       : view === "statii"
         ? btn("manageStation", icon("plus") + " Adaugă stație", "primary") +
           data.stations
             .map(
               (s) =>
                 `<section class="card"><div class="between"><b>${safe(stopName(s))}</b>${chip(s.active ? "Activă" : "Inactivă", s.active ? "green" : "")}</div><div class="rowactions">${btn("manageStation", "Modifică", "mini", `data-sid="${s.id}"`)}${btn("enableStation", s.active ? "Dezactivează" : "Activează", "simple", `data-sid="${s.id}"`)}</div></section>`,
             )
             .join("")
         : data.proposals
             .map(
               (p) =>
                 `<section class="card"><b>${safe(p.locality)}</b><p>${safe(p.pickup)}</p><small>Propusă de ${safe(p.proposed_by)}</small><div class="rowactions">${btn("approve", "Aprobă", "mini", `data-id="${p.id}"`)}${btn("reject", "Respinge", "simple danger", `data-id="${p.id}"`)}</div></section>`,
             )
             .join("") || alertEmpty("Nu ai propuneri în așteptare.")
 }`;
  }
  function render() {
    const old = document.activeElement,
      wasInput = old && root.contains(old) && old.name;
    const position =
      wasInput && old.selectionStart != null
        ? [old.selectionStart, old.selectionEnd]
        : null;
    if (admin && !session) {
      root.className = "page";
      root.innerHTML = adminLogin();
      return;
    }
    if (!data) {
      root.className = "page";
      root.innerHTML = `<div class="loading"><img src="v8/mark.svg" width="70" alt="">Neemia Transport<small>Se încarcă…</small>${btn("refresh", "Actualizează", "compact")}</div>`;
      return;
    }
    if (admin) {
      root.className = "admin";
      root.innerHTML = adminPanel();
      return;
    }
    const start = route === "acasa";
    const isCourse = route === "cursa" && driver();
    root.className = start ? "start" : isCourse ? "page driver" : "page";
    const back = route === "editeaza" ? "cursa" : "acasa";
    const pages = {
      acasa: home,
      pasager: registration,
      sofer: registration,
      editeaza: registration,
      statii: summaryPage,
      situatie: summaryPage,
      propune: proposals,
      evenimente: eventList,
      cursa: ridePage,
    };
    const body = Object.hasOwn(pages, route) ? pages[route]() : home();
    root.innerHTML = `<div class="frame">${start ? "" : `<header class="bar ${isCourse ? "short" : ""}">${btn("go", icon("left"), "back", `data-to="${back}" aria-label="Înapoi"`)}${innerBrand}${btn("refresh", icon("reload", 18), "refresh", 'aria-label="Actualizează"')}</header>`}${body}</div>
 <footer><p>„Slujiți-vă unii altora în dragoste.” <span>Galateni 5:13</span></p>
 <div>${go("propune", "Propune o localitate")}<a href="admin.html?v=8">${icon("lock", 14)} Administrare</a></div>
 <small>Neemia Transport · v8 · Împreună pentru Isus</small></footer>`;
    if (wasInput) {
      const next = [...root.querySelectorAll("input,select")].find(
        (e) =>
          e.name === old.name &&
          (old.type !== "radio" || old.value === e.value),
      );
      if (next) {
        next.focus({ preventScroll: true });
        if (position) next.setSelectionRange(...position);
      }
    }
  }

  let runDialog;
  function modal(title, message, body, ok, fn, destructive = false) {
    runDialog = fn;
    popup.innerHTML = `<form id="modalForm"><div class="between"><h2 id="question">${safe(title)}</h2>${btn("close", icon("close"), "compact", 'aria-label="Închide"')}</div>
 ${message ? `<p>${safe(message)}</p>` : ""}${body}<p id="dialogError" role="alert"></p>
 <button class="primary ${destructive ? "red" : ""}" type="submit">${safe(ok)}</button>${btn("close", "Înapoi", "subtle")}</form>`;
    if (!popup.open) popup.showModal();
  }
  function verify(title, explain, label, args, msg, to, red = true) {
    modal(title, explain, "", label, () => save(args, msg, to), red);
  }
  function seatFlip(n) {
    if (me()?.passengers?.some((p) => p.seat_no === n)) {
      showNote("Loc rezervat. Eliberează-l mai întâi din traseu.");
      return;
    }
    if (draft.seats.includes(n))
      draft.seats = draft.seats.filter((s) => s !== n);
    else draft.seats.push(n);
    render();
  }
  function chooseStation(id) {
    const s = station(id),
      d = me(),
      stop = d.stops.find((x) => x.station === id),
      has = d.passengers.some((p) => p.station_id === id);
    const min = trimTime(d.pickup_time);
    modal(
      stopName(s),
      countWaiting(s.waiting) +
        " în așteptare. Pleci la " +
        (min || "ora aleasă") +
        ".",
      field(
        "time",
        "Ora de preluare",
        stop?.at || min,
        "time",
        `required min="${safe(min)}"`,
        "time",
      ) +
        (stop
          ? btn("seeStop", "Vezi pasagerii", "secondary", `data-sid="${id}"`) +
            (has
              ? "<small>Poți elimina oprirea după ce eliberezi locurile rezervate aici.</small>"
              : btn(
                  "unstop",
                  "Elimină oprirea",
                  "subtle danger",
                  `data-sid="${id}"`,
                ))
          : "") +
        (has
          ? "<p>La schimbarea orei, pasagerii vor confirma din nou.</p>"
          : ""),
      stop ? "Salvează ora" : "Adaugă pe traseu",
      async (values) => {
        await save(
          { op: "stop", station: id, time: values.time },
          "Traseu actualizat.",
        );
        $("#stop-" + id)?.scrollIntoView({ block: "center" });
      },
    );
  }
  async function action(el) {
    if (writing) return;
    const { action: a, to, id, pair } = el.dataset,
      sid = +el.dataset.sid,
      ev = +el.dataset.event;
    const r = me(),
      p = admin
        ? record(id)
        : driver()
          ? r.passengers.find((x) => x.id === id)
          : r;
    const s = station(sid),
      e = data?.events.find((v) => v.id === ev);
    if (a === "go") {
      navigate(to);
      return;
    }
    if (a === "close") {
      popup.close();
      return;
    }
    if (a === "refresh") {
      await sync(true);
      return;
    }
    if (a === "selectEvent") {
      view = "pasageri";
      selectEvent(ev);
      return;
    }
    if (a === "tab") {
      view = el.dataset.tab;
      render();
      return;
    }
    if (a === "logout") {
      const old = session?.access;
      endSession();
      if (old) await request("/auth/v1/logout?scope=local", {}, old);
      return;
    }
    if (a === "share") {
      const url = new URL("./", location.href);
      url.searchParams.set("eveniment", eid);
      url.searchParams.set("v", "8");
      if (navigator.share) {
        try {
          await navigator.share({
            title: "Neemia Transport",
            url: url.href,
            text: current().title + " · Înscrieri pentru transport",
          });
        } catch (err) {
          if (err.name !== "AbortError") throw err;
        }
      } else {
        try {
          await navigator.clipboard.writeText(url.href);
          showNote("Linkul a fost copiat.");
        } catch {
          modal(
            "Linkul evenimentului",
            "Copiază adresa pentru grup.",
            field("url", "Adresă", url.href, "text", "readonly"),
            "Gata",
            () => popup.close(),
          );
        }
      }
      return;
    }
    if (a === "kind") {
      const k = el.dataset.kind;
      if (k === draft.kind) return;
      if (k === "car" && r?.passengers.some((p) => p.seat_no > 4))
        throw Error(
          "Există pasageri pe locurile 5–8. Eliberează acele locuri mai întâi.",
        );
      draft.kind = k;
      draft.seats = Array.from(
        { length: k === "van" ? 8 : 4 },
        (_, i) => i + 1,
      );
      render();
      return;
    }
    if (a === "toggle") {
      seatFlip(+el.dataset.n);
      return;
    }
    if (a === "station") {
      chooseStation(sid);
      return;
    }
    if (a === "seeStop") {
      popup.close();
      $("#stop-" + sid)?.scrollIntoView({ block: "center" });
      return;
    }
    if (a === "unstop") {
      verify(
        "Elimini oprirea?",
        stopName(s),
        "Elimină oprirea",
        { op: "unstop", station: sid },
        "Oprire eliminată.",
      );
      return;
    }
    if (a === "take") {
      const q = r.candidates.find((x) => x.id === id);
      if (!q) throw Error("Pasagerul nu mai așteaptă.");
      const free = r.offered.filter(
        (n) => !r.passengers.some((x) => x.seat_no === n),
      );
      const options = free
        .map((n) => `<option value="${n}">Locul ${n}</option>`)
        .join("");
      modal(
        "Oferă un loc",
        q.name +
          " · " +
          stopName(s) +
          " · " +
          r.stops.find((x) => x.station === sid).at,
        `<label class="field"><span>Scaun disponibil</span><select name="seat" required>${options}</select></label><p>Confirmi preluarea. Pasagerul trebuie să confirme și el.</p>`,
        "Confirmă preluarea",
        (v) =>
          save(
            { op: "take", station: sid, person: id, seat: +v.seat },
            "Loc rezervat. Aștepți confirmarea pasagerului.",
          ),
      );
      return;
    }
    if (a === "confirm") {
      await save(
        { op: "confirm", pair: r.pair },
        "Ai confirmat prezența în stație.",
      );
      return;
    }
    if (a === "release") {
      const passenger = !admin && !driver();
      verify(
        "Eliberezi locul?",
        passenger
          ? "Cererea ta rămâne activă în această stație."
          : (p?.name || "Pasagerul") + " va reveni în lista de așteptare.",
        "Eliberează locul",
        { op: "release", person: id, pair: pair || p?.pair },
        "Loc eliberat. Cererea rămâne activă.",
      );
      return;
    }
    if (a === "accept" || a === "pickup" || a === "undo") {
      await save(
        { op: a, person: id, pair },
        a === "accept"
          ? "Ai acceptat pasagerul."
          : a === "pickup"
            ? "Pasager preluat."
            : "Preluare anulată.",
      );
      return;
    }
    if (a === "cancel" || a === "remove") {
      const target = admin ? p : r,
        isDriver = target.role === "driver";
      verify(
        isDriver ? "Anulezi întreaga cursă?" : "Anulezi cererea de transport?",
        (admin ? target.name + " · " : "") +
          (isDriver
            ? "Pasagerii revin în așteptare. Opririle acestei curse vor fi eliminate."
            : "Cererea dispare din lista stației, iar locul rezervat se eliberează."),
        isDriver ? "Da, anulează cursa" : "Da, anulează cererea",
        { op: "cancel", person: id },
        isDriver ? "Cursa a fost anulată." : "Cererea a fost anulată.",
        admin ? null : "acasa",
      );
      return;
    }
    if (a === "finish") {
      verify(
        "Finalizezi cursa?",
        "Confirmă doar după ce ați ajuns la destinație. Nu se mai pot face rezervări la această mașină.",
        "Finalizează cursa",
        { op: "finish" },
        "Cursă finalizată.",
        null,
        false,
      );
      return;
    }
    if (a === "chooseDriver") {
      const choices = data.entries.filter(
        (x) =>
          x.role === "driver" &&
          !x.finished &&
          x.id !== p.assigned_driver &&
          x.stops.some((st) => st.station === p.station_id && st.at),
      );
      const opts = choices
        .map((x) => {
          const f =
            x.seats -
            data.entries.filter((y) => y.assigned_driver === x.id).length;
          return `<option value="${x.id}" ${!f ? "disabled" : ""}>${safe(x.name)} · ${safe(x.vehicle)} · ${x.stops.find((st) => st.station === p.station_id).at} · ${seatsText(f)}</option>`;
        })
        .join("");
      if (!choices.length) {
        showNote("Niciun alt șofer nu a ales această stație.");
        return;
      }
      modal(
        "Repartizează pasagerul",
        p.name + " · " + stopName(station(p.station_id)),
        `<label class="field"><span>Șofer</span><select name="driver" required><option value="">Alege șoferul</option>${opts}</select></label><p>Șoferul și pasagerul vor confirma în aplicație.</p>`,
        "Salvează repartizarea",
        (v) =>
          save(
            { op: "assign", person: id, driver: v.driver, pair: p.pair },
            "Pasager repartizat.",
          ),
      );
      return;
    }
    if (a === "event") {
      modal(
        e ? "Modifică evenimentul" : "Eveniment nou",
        "Orele sunt în fusul orar al României.",
        field(
          "name",
          "Denumire",
          e?.title,
          "text",
          'required minlength="2" maxlength="100"',
        ) +
          field("date", "Data și ora", asLocal(e?.starts_at), "datetime-local"),
        "Salvează evenimentul",
        (v) =>
          save(
            { op: "event", event: e?.id || null, ...v },
            "Eveniment salvat.",
          ),
      );
      return;
    }
    if (a === "enableEvent") {
      verify(
        e.active ? "Închizi înscrierile?" : "Redeschizi înscrierile?",
        e.title + " · Înscrierile existente se păstrează.",
        e.active ? "Închide" : "Redeschide",
        { op: "enable_event", event: ev, enabled: !e.active },
        "Eveniment actualizat.",
        null,
        e.active,
      );
      return;
    }
    if (a === "manageStation") {
      modal(
        s ? "Modifică stația" : "Stație nouă",
        s
          ? "Modificarea punctului de întâlnire va cere o nouă confirmare de la pasageri."
          : "Alege un punct accesibil tuturor.",
        field(
          "locality",
          "Localitate",
          s?.locality,
          "text",
          'required minlength="2" maxlength="100"',
        ) +
          field(
            "pickup",
            "Punct de preluare",
            s?.pickup,
            "text",
            'required minlength="2" maxlength="150"',
          ),
        "Salvează stația",
        (v) =>
          save(
            { op: "save_station", station: s?.id || null, ...v },
            "Stație salvată.",
          ),
      );
      return;
    }
    if (a === "enableStation") {
      verify(
        s.active ? "Dezactivezi stația?" : "Activezi stația?",
        stopName(s),
        s.active ? "Dezactivează" : "Activează",
        { op: "enable_station", station: sid, enabled: !s.active },
        "Stație actualizată.",
        null,
        s.active,
      );
      return;
    }
    if (a === "approve" || a === "reject") {
      const q = data.proposals.find((x) => x.id === id);
      verify(
        a === "approve" ? "Adaugi această stație?" : "Respingi propunerea?",
        stopName(q),
        a === "approve" ? "Adaugă stația" : "Respinge",
        { op: "proposal_decision", proposal: id, approve: a === "approve" },
        a === "approve" ? "Stație adăugată." : "Propunere respinsă.",
        null,
        a === "reject",
      );
    }
  }
  function attemptFor(args) {
    const k = "neemia:attempt:" + eid;
    const fingerprint = JSON.stringify([args.role, args.name]);
    let saved;
    try {
      saved = JSON.parse(get(k));
    } catch {}
    if (saved?.fingerprint === fingerprint) return saved.nonce;
    const nonce = uid();
    if (!keep(k, JSON.stringify({ nonce, fingerprint })))
      throw Error(
        "Permite salvarea datelor în browser ca să poți gestiona înscrierea.",
      );
    return nonce;
  }
  async function onForm(form) {
    if (writing) return;
    const v = Object.fromEntries(new FormData(form));
    if (form.id === "modalForm") {
      await runDialog(v);
      return;
    }
    if (form.id === "login") {
      const b = form.querySelector("button");
      b.disabled = true;
      try {
        const o = await request("/auth/v1/token?grant_type=password", {
          email: v.email.trim(),
          password: v.password,
        });
        form.reset();
        rememberSession(o);
        await sync(true);
      } finally {
        b.disabled = false;
      }
      return;
    }
    if (form.id === "propose") {
      await save(
        { op: "propose", ...v },
        "Propunerea a ajuns la administrator.",
        "acasa",
      );
      return;
    }
    if (form.id === "register") {
      const edit = route === "editeaza";
      if (draft.role === "driver" && !draft.seats.length)
        throw Error("Selectează cel puțin un loc.");
      const args = {
        op: edit ? "edit" : "join",
        role: draft.role,
        name: v.name.trim(),
      };
      if (args.role === "driver")
        Object.assign(args, {
          time: v.time,
          vehicle: v.vehicle.trim(),
          seats: draft.seats,
          kind: draft.kind,
        });
      else args.station = +v.station;
      if (!edit) {
        const existing = get(keyFor(eid));
        if (tokenValid(existing)) {
          ticket = existing;
          navigate("cursa");
          await sync(true);
          return;
        }
        args.attempt = attemptFor(args);
      }
      if (edit && me().assigned_driver && args.station !== me().station_id) {
        verify(
          "Schimbi stația?",
          "Vei elibera locul rezervat și vei aștepta un șofer la noua stație.",
          "Schimbă stația",
          args,
          "Stație actualizată.",
          "cursa",
        );
        return;
      }
      await save(
        args,
        edit
          ? "Modificări salvate."
          : args.role === "driver"
            ? "Mașina a fost salvată. Alege stațiile."
            : "Cererea ta a fost salvată.",
        "cursa",
      );
    }
  }
  document.addEventListener("submit", (e) => {
    e.preventDefault();
    onForm(e.target).catch(report);
  });
  document.addEventListener("click", (e) => {
    const button = e.target.closest("button[data-action]");
    if (button) {
      action(button).catch(report);
      return;
    }
    const seat = e.target.closest("[data-seat]");
    if (seat) seatFlip(+seat.dataset.seat);
  });
  root.addEventListener("keydown", (e) => {
    if (["Enter", " "].includes(e.key) && e.target.dataset.seat) {
      e.preventDefault();
      seatFlip(+e.target.dataset.seat);
    }
  });
  root.addEventListener("input", (e) => {
    const el = e.target;
    if (el.name && el.name !== "station" && !admin) draft[el.name] = el.value;
  });
  root.addEventListener("change", (e) => {
    const el = e.target;
    if (el.id === "adminEvent") {
      selectEvent(+el.value);
      return;
    }
    if (el.name === "station") {
      draft.station = +el.value;
      draft.previewReady = false;
      serial++;
      render();
      sync(true);
    }
  });
  window.addEventListener("popstate", () => {
    if (admin) return;
    const id = +new URLSearchParams(location.search).get("eveniment");
    route = location.hash.slice(1) || "acasa";
    draft = {};
    if (id && id !== eid) {
      selectEvent(id, route);
      return;
    }
    if (me() && ["pasager", "sofer"].includes(route)) route = "cursa";
    render();
  });
  window.addEventListener("online", () => {
    network();
    sync();
    listen();
  });
  window.addEventListener("offline", () =>
    network("Fără internet. Datele pot fi vechi."),
  );
  window.addEventListener("storage", (e) => {
    if (!admin && eid && e.key === keyFor(eid)) {
      ticket = get(keyFor(eid));
      serial++;
      sync(true);
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) disconnect();
    else {
      sync();
      listen();
    }
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) sync(true);
  });
  setInterval(() => {
    if (!document.hidden && Date.now() - lastRead > (connected ? 18000 : 4200))
      sync();
  }, 1500);
  if (admin)
    try {
      session = JSON.parse(sessionStorage.getItem("nt-session"));
    } catch {}
  if (admin && !session) render();
  else sync(true);
})();
