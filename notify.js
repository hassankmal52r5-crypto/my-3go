/* notify.js — الإشعارات توصل على طول لو اتأخر.
 *
 * What existed before this file: the Android app already carries a real reminder bridge
 * (My3goNotify -> AlarmManager exact alarms, reboot re-arm, permission prompt), and rival.js
 * arms rival slots on it — but only while closing, only eight hours ahead, and on the web
 * there was no bridge at all, so a browser/PWA user got nothing, ever. Nothing armed a
 * "you are late today" reminder, a streak-at-risk reminder, or an exam countdown.
 *
 * This file is the one scheduler for those three, on whichever transport the device has:
 *   1. Android app  -> My3goNotify exact alarms (fires with the app closed, survives reboot).
 *   2. Web/PWA      -> Notification permission + service-worker showNotification. Where the
 *                      browser supports Notification Triggers (TimestampTrigger, Chrome on
 *                      Android for installed PWAs) the reminder is handed to the system and
 *                      fires with the app closed. Where it does not, the reminder is kept in
 *                      localStorage, fired by a timer while the app is open, and caught up
 *                      the moment the app is opened again. There is no server and no push
 *                      subscription anywhere in this app, so nothing here pretends otherwise:
 *                      a closed browser tab on a browser without triggers cannot be woken.
 *
 * Arming runs on open, on close/hide, every half hour while open, and whenever the exam
 * list or the settings here change. It arms seven days ahead, so staying away for days
 * still earns the daily late reminder; opening the app re-arms from the facts of that
 * moment (studied today -> today's late reminder is taken back). Future days carry
 * conditional wording ("لو لسه ما ذاكرتش النهاردة") because the only way to falsify them
 * is to open the app and study, and opening re-arms.
 *
 * Exam mode quiet (window.__examQuiet) silences these too, same as the rival's: the mode
 * is his promise of silence, and this file does not break it. The exam countdown arms
 * again the moment the mode is turned off. */
(function () {
  if (window.__notify) return;
  var KEY = "my3go.notify";
  var timers = {};

  function cfg() {
    var c = null;
    try { c = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    if (!c || typeof c !== "object") c = {};
    if (typeof c.on !== "boolean") c.on = true;
    if (typeof c.hour !== "number" || c.hour < 6 || c.hour > 23) c.hour = 20;
    if (!Array.isArray(c.armed)) c.armed = [];
    if (!Array.isArray(c.pending)) c.pending = [];
    return c;
  }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }
  function bridge() {
    return (window.My3goNotify && typeof window.My3goNotify === "object") ? window.My3goNotify : null;
  }
  function quiet() {
    try { return !!(window.__examQuiet && window.__examQuiet()); } catch (e) { return false; }
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function dkey(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function at(dayOffset, hour, min) {
    var d = new Date(); d.setHours(hour, min || 0, 0, 0);
    return d.getTime() + dayOffset * 864e5;
  }
  function studiedToday() {
    try { return !!(typeof S !== "undefined" && S && S.act && S.act[dkey(new Date())]); }
    catch (e) { return false; }
  }
  function streak() {
    try { return window.__streak ? (window.__streak() || 0) : 0; } catch (e) { return 0; }
  }

  /* ---------- permission ---------- */
  function permission() {
    var b = bridge();
    if (b && typeof b.permission === "function") {
      try { return b.permission(); } catch (e) {}
    }
    if (!("Notification" in window)) return "unsupported";
    return Notification.permission === "default" ? "askable" : Notification.permission;
  }
  function requestPermission() {
    var b = bridge();
    if (b && typeof b.requestPermission === "function") {
      try { b.requestPermission(); } catch (e) {}
      setTimeout(arm, 1500);
      return;
    }
    if (!("Notification" in window)) return;
    try {
      var p = Notification.requestPermission(function () { arm(); });
      if (p && p.then) p.then(function () { arm(); }).catch(function () {});
    } catch (e) {}
  }

  /* ---------- transports ---------- */
  function swReg() {
    if (!("serviceWorker" in navigator)) return Promise.resolve(null);
    return navigator.serviceWorker.getRegistration().catch(function () { return null; });
  }
  function showNow(id, title, body) {
    if (permission() !== "granted") return;
    swReg().then(function (reg) {
      var opts = { body: body, tag: id, icon: "icon-192.png", badge: "icon-192.png",
                   dir: "rtl", lang: "ar", renotify: true, data: { url: "./" } };
      if (reg && reg.showNotification) return reg.showNotification(title, opts);
      if ("Notification" in window) new Notification(title, opts);
    }).catch(function () {});
  }
  function scheduleOne(id, title, body, when) {
    var b = bridge();
    if (b && typeof b.schedule === "function") {
      try { return b.schedule(id, title, body, String(when)) === "ok"; } catch (e) { return false; }
    }
    /* web: keep it on disk first, so a closed tab still catches up on the next open */
    var c = cfg();
    c.pending = c.pending.filter(function (p) { return p.id !== id; });
    c.pending.push({ id: id, title: title, body: body, when: when });
    save(c);
    if (permission() !== "granted") return false;
    /* Notification Triggers: the system fires it with the app closed, where supported */
    if ("Notification" in window && "showTrigger" in Notification.prototype &&
        typeof window.TimestampTrigger === "function") {
      swReg().then(function (reg) {
        if (!reg || !reg.showNotification) return;
        reg.showNotification(title, { body: body, tag: id, icon: "icon-192.png",
          badge: "icon-192.png", dir: "rtl", lang: "ar",
          showTrigger: new window.TimestampTrigger(when), data: { url: "./" } })
          .catch(function () {});
      });
      return true;
    }
    /* no triggers: a timer while the app lives; the disk copy covers the rest */
    var delay = when - Date.now();
    if (delay > 0 && delay < 2147483647) {
      clearTimeout(timers[id]);
      timers[id] = setTimeout(function () { firePending(id); }, delay);
    }
    return true;
  }
  function firePending(id) {
    var c = cfg(), hit = null;
    c.pending = c.pending.filter(function (p) {
      if (p.id === id) { hit = p; return false; } return true;
    });
    save(c);
    if (hit && cfg().on && !quiet()) showNow(hit.id, hit.title, hit.body);
  }
  function cancelOne(id) {
    var b = bridge();
    if (b && typeof b.cancel === "function") { try { b.cancel(id); } catch (e) {} }
    clearTimeout(timers[id]); delete timers[id];
    var c = cfg();
    c.pending = c.pending.filter(function (p) { return p.id !== id; });
    save(c);
    swReg().then(function (reg) {
      if (reg && reg.getNotifications) {
        reg.getNotifications({ tag: id, includeTriggered: true }).then(function (ns) {
          ns.forEach(function (n) { try { n.close(); } catch (e) {} });
        }).catch(function () {});
      }
    });
  }

  /* ---------- what gets armed ---------- */
  function wanted() {
    var c = cfg(), now = Date.now(), out = [], d, when, key;
    var studied = studiedToday(), stk = streak();
    for (d = 0; d < 7; d++) {
      key = dkey(new Date(now + d * 864e5));
      when = at(d, c.hour, 0);
      if (when > now && !(d === 0 && studied)) {
        out.push({ id: "nt-delay-" + key, when: when, title: "My 3go · متأخر النهاردة",
          body: d === 0
            ? "لسه ما ذاكرتش النهاردة يا دكتور جينو، جلسة صغيرة دلوقتي أحسن من الندم بليل 🥀"
            : "لو لسه ما ذاكرتش النهاردة، دي فرصتك تلحق اليوم قبل ما يخلص 🥀" });
      }
      when = at(d, 21, 30);
      if (when > now && stk > 0 && !(d === 0 && studied)) {
        out.push({ id: "nt-streak-" + key, when: when, title: "My 3go · الستريك في خطر",
          body: "ستريك " + stk + " يوم هيضيع لو اليوم خلص من غير مذاكرة، حتى سؤال واحد ينقذه 🔥" });
      }
    }
    /* exam countdown: three days out, the night before, and the morning itself */
    var list = [];
    try { list = window.__examList ? (window.__examList() || []) : []; } catch (e) {}
    list.forEach(function (e) {
      if (!e || !e.d) return;
      var exam = new Date(e.d + "T00:00:00");
      if (isNaN(exam.getTime())) return;
      var nm = (typeof SUBJECTS !== "undefined" && SUBJECTS[e.s] && SUBJECTS[e.s].name) || e.s;
      [[3, 20, "فاضل 3 أيام على امتحان " + nm + "، راجع أهم النقط من دلوقتي"],
       [1, 20, "بكرة امتحان " + nm + "، ليلة المراجعة الأخيرة يا دكتور جينو"],
       [0, 7, "النهاردة امتحان " + nm + "، ربنا معاك يا دكتور جينو 🔥"]].forEach(function (r) {
        var t = new Date(exam.getTime() - r[0] * 864e5); t.setHours(r[1], 0, 0, 0);
        if (t.getTime() > now) {
          out.push({ id: "nt-exam-" + e.s + "-" + r[0], when: t.getTime(),
                     title: "My 3go · عدّاد الامتحان", body: r[2] });
        }
      });
    });
    return out;
  }

  function arm() {
    var c = cfg();
    if (!c.on || quiet()) {
      c.armed.slice().forEach(cancelOne);
      c = cfg(); c.armed = []; save(c);
      return;
    }
    var list = wanted(), ids = list.map(function (x) { return x.id; });
    c.armed.filter(function (id) { return ids.indexOf(id) < 0; }).forEach(cancelOne);
    list.forEach(function (x) { scheduleOne(x.id, x.title, x.body, x.when); });
    c = cfg(); c.armed = ids; save(c);
  }

  /* ---------- catch-up: opened late, told at once ---------- */
  function catchUp() {
    var c = cfg();
    if (!c.on || quiet()) return;
    var now = new Date(), today = dkey(now);
    /* web reminders whose moment passed while the tab was closed fire now, once */
    if (!bridge()) {
      c.pending.filter(function (p) { return p.when <= Date.now(); })
        .forEach(function (p) { firePending(p.id); });
    }
    if (c.lastCatch === today) return;
    var late = !studiedToday() && now.getHours() >= c.hour;
    var examSoon = "";
    try {
      (window.__examList ? window.__examList() || [] : []).forEach(function (e) {
        if (!e || !e.d) return;
        var days = Math.round((new Date(e.d + "T00:00:00") -
          new Date(today + "T00:00:00")) / 864e5);
        var nm = (typeof SUBJECTS !== "undefined" && SUBJECTS[e.s] && SUBJECTS[e.s].name) || e.s;
        if (days === 1) examSoon = "بكرة امتحان " + nm;
        if (days === 0) examSoon = "النهاردة امتحان " + nm;
      });
    } catch (e) {}
    if (!late && !examSoon) return;
    c.lastCatch = today; save(c);
    var msg = examSoon ? ("⏳ " + examSoon + " يا دكتور جينو")
                       : "🥀 إنت متأخر النهاردة يا دكتور جينو، لسه ما ذاكرتش";
    try { if (window.__lkt) window.__lkt(msg); } catch (e) {}
    showNow("nt-catchup-" + today, "My 3go", msg.replace(/^[^\u0600-\u06FF]+/, ""));
  }

  /* ---------- settings ---------- */
  function statusText() {
    var p = permission();
    if (p === "granted") return bridge() ? "شغّالة · بتوصل والتطبيق مقفول"
                                         : "شغّالة على الجهاز ده";
    if (p === "denied") return "الإذن مرفوض · فعّله من إعدادات الجهاز";
    if (p === "unsupported") return "المتصفح ده مش بيدعم الإشعارات";
    return "لسه محتاجة إذنك";
  }
  window.__notifySettingsRow = function () {
    var c = cfg();
    return '<div class="setrow settap" onclick="window.__notifyScreen()"><div>'
      + '<div class="sl">الإشعارات</div><div class="sd">'
      + (c.on ? ("تنبيه التأخير الساعة " + c.hour + ":00 · " + statusText()) : "مقفولة")
      + '</div></div><div class="sv"><span class="setplus">›</span></div></div>';
  };
  window.__notifyScreen = function () {
    var c = cfg(), p = permission();
    var sw = function (v, fn) {
      return '<button class="fsw' + (v ? ' on' : '') + '" type="button" role="switch" aria-checked="'
        + v + '" onclick="event.stopPropagation();' + fn + '" aria-label="مفتاح"><span class="k"></span></button>';
    };
    var hours = [18, 19, 20, 21, 22].map(function (h) {
      return '<option value="' + h + '"' + (c.hour === h ? " selected" : "") + '>' + h + ':00</option>';
    }).join("");
    var h = '<h3>🔔 الإشعارات</h3>'
      + '<div class="setrow"><div><div class="sl">تنبيهات التأخير</div>'
      + '<div class="sd">لو اليوم عدّى من غير مذاكرة، والستريك، وعدّاد الامتحان</div></div>'
      + '<div class="sv">' + sw(c.on, "window.__notifySet(" + (!c.on) + ")") + '</div></div>'
      + '<div class="setrow"><div><div class="sl">حالة الإذن</div><div class="sd">' + statusText()
      + '</div></div><div class="sv">'
      + (p === "askable" ? '<button class="fb" onclick="window.__notifyAsk()">فعّل الإذن</button>' : "")
      + '</div></div>'
      + '<div class="setrow"><div><div class="sl">ساعة تنبيه التأخير</div></div>'
      + '<div class="sv"><select onchange="window.__notifyHour(this.value)" '
      + 'style="font:700 13px/1 inherit;padding:7px 8px;border-radius:10px;'
      + 'border:1px solid rgba(124,58,237,.35);background:transparent;color:inherit">'
      + hours + '</select></div></div>'
      + '<div class="setrow settap" onclick="window.__notifyTest()"><div>'
      + '<div class="sl">تجربة الإشعار</div><div class="sd">هيوصلك بعد 5 ثواني</div></div>'
      + '<div class="sv"><span class="setplus">›</span></div></div>'
      + '<div class="setrow" style="border-bottom:0"><div><div class="sd">'
      + (bridge()
          ? "في التطبيق الإشعار بيوصل في معاده حتى والتطبيق مقفول، وبيفضل متظبط أسبوع لقدام."
          : "في المتصفح الإشعار بيوصل والتطبيق مفتوح، ولو قفلته بيوصلك أول ما تفتح تاني. "
            + "مفيش سيرفر بيبعت إشعارات، فمفيش حاجة توقّظ متصفح مقفول خالص.")
      + '</div></div></div>'
      + '<div class="fbar"><button class="fback" onclick="window.__settingsOpen()" aria-label="رجوع">'
      + (window.ic ? ic('back') : '›') + '</button></div>';
    if (window.ovOpen) ovOpen("ntov", h);
  };
  window.__notifySet = function (on) {
    var c = cfg(); c.on = !!on; save(c);
    if (on && permission() === "askable") requestPermission();
    arm(); window.__notifyScreen();
  };
  window.__notifyHour = function (v) {
    var c = cfg(); c.hour = parseInt(v, 10) || 20; save(c); arm();
  };
  window.__notifyAsk = function () {
    requestPermission();
    setTimeout(function () { window.__notifyScreen(); }, 1200);
  };
  window.__notifyTest = function () {
    if (permission() === "askable") { requestPermission(); return; }
    scheduleOne("nt-probe", "My 3go", "الإشعارات شغّالة يا دكتور جينو 🥀", Date.now() + 5000);
    try { if (window.__lkt) window.__lkt("هيوصلك إشعار تجربة بعد 5 ثواني"); } catch (e) {}
  };

  window.__notify = { arm: arm, catchUp: catchUp, permission: permission,
                      wanted: wanted, cfg: cfg };

  /* ---------- wiring ---------- */
  function boot() { arm(); catchUp(); }
  setTimeout(boot, 2500);
  setInterval(arm, 30 * 6e4);
  try {
    addEventListener("pagehide", arm);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") arm();
      else { arm(); catchUp(); }
    });
    addEventListener("exam:change", function () { setTimeout(arm, 300); });
  } catch (e) {}
})();
