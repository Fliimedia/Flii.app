(function () {
  "use strict";
  var AGENT = "agent_4501mb16axf0efn8wp3rnxmwzvnp";
  var GROET = "Hoi, ik ben Flynn, de virtuele medewerker van Flii Media. Waar kan ik je mee helpen?";
  var $ = function (s) { return document.getElementById(s); };
  var app = document.querySelector(".app"), log = $("log"), veld = $("t"), stand = $("stand");
  var gesprek = null, soort = null, starten = null, bezig = null, gedempt = false, wacht = 0;
  var regels = [], uil = null;
  try { uil = window.Flynn.uil($("uil"), { klein: 400 }); } catch (e) { console.warn("flynn", e); document.querySelector(".uil").hidden = true; }

  function onder() { log.scrollTop = log.scrollHeight; }
  function toon(wie, tekst) {
    var d = document.createElement("div");
    d.className = "m " + wie;
    tekst.split(/(info@flii\.nl)/).forEach(function (s) {
      if (s === "info@flii.nl") { var a = document.createElement("a"); a.href = "mailto:" + s; a.textContent = s; d.append(a); }
      else d.append(s);
    });
    if (bezig) log.insertBefore(d, bezig); else log.append(d);
    if (wie !== "fout") regels.push((wie === "f" ? "Flynn: " : "Bezoeker: ") + tekst);
    onder();
  }
  function denk(aan) {
    clearTimeout(wacht);
    if (uil && soort !== "stem" && (aan || bezig)) uil.denk(aan);
    if (aan && !bezig) {
      bezig = document.createElement("div"); bezig.className = "m f bezig"; bezig.setAttribute("aria-label", "Flynn typt");
      bezig.innerHTML = "<i></i><i></i><i></i>"; log.append(bezig); onder();
    }
    if (aan) wacht = setTimeout(function () { denk(false); mis(); sluit(); }, 30000);
    if (!aan && bezig) { bezig.remove(); bezig = null; }
  }
  function mis(tekst) { toon("fout", tekst || "Het lukt nu niet om Flynn te bereiken. Probeer het zo nog eens of mail info@flii.nl"); }
  function stem(s) { app.dataset.stem = s; if (s === "uit" && uil) uil.luister(null); }

  var lib = null;
  function laad() {
    return lib || (lib = new Promise(function (ok, nee) {
      var s = document.createElement("script"); s.src = "/chat/el-client.v1450.js";
      s.onload = function () { ok(window.ElevenLabsClient); };
      s.onerror = function () { lib = null; nee(new Error("script")); };
      document.head.append(s);
    }));
  }

  function sluit() {
    var g = gesprek; gesprek = null; soort = null; stem("uit");
    return g ? Promise.resolve(g.endSession()).catch(function () {}) : Promise.resolve();
  }

  function start(met) {
    if (gesprek && soort === met) return Promise.resolve(gesprek);
    if (starten) return starten;
    var eerder = regels.slice(-12).join("\n");
    var zelf = null;
    starten = sluit().then(laad).then(function (L) {
      var opties = {
        agentId: AGENT,
        textOnly: met === "tekst",
        connectionType: met === "tekst" ? "websocket" : "webrtc",
        onMessage: function (m) {
          var tekst = (m.message || "").trim(), ai = m.source === "ai" || m.role === "agent";
          if (!/[a-z0-9]/i.test(tekst)) return;
          tekst = tekst.replace(/\s+apenstaartje\s+flii\s+punt\s+nl/gi, "@flii.nl");
          if (ai) { if (tekst === GROET) return; denk(false); toon("f", tekst); if (uil && soort !== "stem") uil.zeg(tekst); }
          else if (soort === "stem" && regels[regels.length - 1] !== "Bezoeker: " + tekst) toon("u", tekst);
        },
        onModeChange: function (m) { if (app.dataset.stem === "aan") stand.textContent = m.mode === "speaking" ? "Flynn praat" : gedempt ? "Microfoon uit" : "Flynn luistert"; },
        onDisconnect: function (d) {
          if (zelf && gesprek !== zelf) return;
          gesprek = null; soort = null; stem("uit");
          if (bezig) { denk(false); mis(); }
        },
        onError: function (e) { console.error("flynn", e); }
      };
      return L.Conversation.startSession(opties).catch(function (e) {
        // Achter sommige bedrijfsnetwerken lukt webrtc niet: dan via websocket.
        if (met !== "stem" || app.dataset.stem === "uit") throw e;
        opties.connectionType = "websocket";
        return L.Conversation.startSession(opties);
      });
    }).then(function (g) {
      zelf = gesprek = g; soort = met; starten = null;
      if (eerder) g.sendContextualUpdate("Eerder in dit gesprek:\n" + eerder);
      return g;
    }, function (e) { starten = null; throw e; });
    return starten;
  }

  $("f").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var tekst = veld.value.trim();
    if (!tekst || bezig || (starten && app.dataset.stem === "start")) return;
    veld.value = ""; hoogte();
    var klaar = start(soort === "stem" ? "stem" : "tekst");
    toon("u", tekst); denk(true);
    klaar.then(function (g) { g.sendUserMessage(tekst); }).catch(function (e) { console.error("flynn", e); denk(false); mis(); });
  });
  veld.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("f").requestSubmit(); } });
  function hoogte() { veld.style.height = "52px"; veld.style.height = Math.min(140, veld.scrollHeight + 2) + "px"; }
  veld.addEventListener("input", function () { hoogte(); if (uil) uil.typt(); });

  $("praat").addEventListener("click", function () {
    if (starten) return;
    denk(false); gedempt = false; $("demp").textContent = "Demp"; $("demp").setAttribute("aria-pressed", "false");
    stand.textContent = "Verbinden"; stem("start");
    var mic = navigator.mediaDevices ? navigator.mediaDevices.getUserMedia({ audio: true }) : Promise.reject(new DOMException("", "NotFoundError"));
    mic.then(function (s) { s.getTracks().forEach(function (t) { t.stop(); }); stem("start"); var p = start("stem"); stem("start"); return p; })
      .then(function (g) {
        if (app.dataset.stem === "uit") return sluit();
        stem("aan"); stand.textContent = "Flynn luistert";
        if (uil) uil.luister(g);
      })
      .catch(function (e) {
        console.error("flynn", e); stem("uit");
        if (e && e.name === "NotAllowedError") mis("Geef je browser toestemming voor de microfoon om met Flynn te praten. Typen kan ook.");
        else if (e && e.name === "NotFoundError") mis("Er is geen microfoon gevonden. Typen kan wel.");
        else mis();
      });
  });
  $("stop").addEventListener("click", function () { stem("uit"); if (!starten) sluit(); });
  $("demp").addEventListener("click", function () {
    if (!gesprek || soort !== "stem") return;
    gedempt = !gedempt; gesprek.setMicMuted(gedempt);
    this.textContent = gedempt ? "Demp uit" : "Demp"; this.setAttribute("aria-pressed", String(gedempt));
    stand.textContent = gedempt ? "Microfoon uit" : "Flynn luistert";
  });
  addEventListener("pagehide", function () { sluit(); });

  toon("f", GROET);
})();
