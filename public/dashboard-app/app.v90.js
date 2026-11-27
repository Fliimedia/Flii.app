(function () {
  "use strict";

  var API = "https://zuhxlabepqkjnyprdeub.supabase.co/functions/v1/dash";
  var STORE = "flii-dash-session";
  var LANGKEY = "flii-dash-lang";
  // Paden: /client/<klant>/ voor klanten, /admin/ voor ons eigen dashboard, /demo/dashboard/ voor de demo.
  var parts = location.pathname.split("/").filter(Boolean).map(function (x) { return x.toLowerCase(); });
  // Klanten waarvan de URL afwijkt van de interne naam (slug) in de hub.
  var URL_NAME = { ronreizen: "club-rondreizen" };
  var FROM_URL = {};
  Object.keys(URL_NAME).forEach(function (k) { FROM_URL[URL_NAME[k]] = k; });
  var seg = parts[0] === "client" ? (parts[1] || "") : parts[0] === "admin" ? "flii" : (parts[0] || "");
  var slug = FROM_URL[seg] || seg;
  function urlFor(s) { return s === "flii" ? "/admin/" : "/client/" + (URL_NAME[s] || s) + "/"; }

  var T = {
    nl: {
      title: "Dashboard", sub: "Log in met je gebruikersnaam en pincode.", user: "Gebruikersnaam", pin: "Pincode", login: "Inloggen",
      bad: "Gebruikersnaam of pincode klopt niet.", fail: "Inloggen lukt nu niet. Probeer het zo opnieuw.", logout: "Uitloggen",
      d7: "7 dagen", d28: "28 dagen", d90: "90 dagen", mtd: "Deze maand", lm: "Vorige maand",
      live: "actief nu", vs: "t.o.v. vorige periode", updated: "bijgewerkt", navClients: "Klanten", geo: "ChatGPT-zichtbaarheid", geoMentioned: "Genoemd", geoRecommended: "Aanbevolen", geoCited: "Website geciteerd", geoCorrect: "Correct omschreven", geoVs: "Genoemd in de antwoorden:", geoQuestions: "Vragen aan ChatGPT", geoType: "Soort vermelding", geoPos: "Plek", geoOthers: "Andere aanbieders", geoSources: "Bronnen", geoAnswers: "antwoorden", geoPts: "procentpunt", geoLastWeek: "vorige meting", geoMentionedS: "Genoemd", geoRecommendedS: "Aanbevolen", geoCitedS: "Geciteerd", geoCorrectS: "Correct", geoPending: "volgt", geoFailed: "mislukt", navOverview: "Overzicht alle klanten", catOverview: "Overzicht", catSocial: "Social", catWeb: "Web", catSearch: "Search", catCampaigns: "Campagnes", navShow: "Tonen op de pagina", navMenu: "Menu", navClose: "Menu sluiten", loading: "Gegevens laden",
      website: "Website", ads: "Advertenties", search: "Zoeken in Google", youtube: "YouTube", facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", shares: "Gedeeld",
      fbViews: "Weergaven", fbEng: "Interacties", pageViews: "Paginabezoeken", newFollowers: "Nieuwe volgers", followers: "Volgers", profileViews: "Profielbezoeken",
      sessions: "Sessies", users: "Gebruikers", keyEvents: "Conversies (key events)", engagement: "Betrokkenheid",
      cost: "Kosten", clicks: "Klikken", conversions: "Conversies", cpa: "Kosten per conversie", impressions: "Vertoningen",
      ctr: "CTR", cpc: "Kosten per klik", position: "Gem. positie", views: "Weergaven", watch: "Kijkminuten", subs: "Abonnees netto", likes: "Likes",
      platform: "Platform", campaign: "Campagne", channel: "Kanaal", query: "Zoekterm", none: "Geen gegevens in deze periode.",
      perDay: "per dag", noData: "Er zijn nog geen bronnen gekoppeld aan dit dashboard.", notFound: "Dit dashboard bestaat niet.",
      platforms: "Per platform", campaigns: "Campagnes", channels: "Verkeer per kanaal", queries: "Belangrijkste zoektermen",
      prelim: "Cijfers van de laatste 2 dagen zijn voorlopig.",
      channelsLbl: "Gekoppelde kanalen", toggleHint: "Tik op een kanaal om erop te filteren", connected: "gekoppeld", hiddenLbl: "gefilterd", allOf: "Alle", otherGrp: "Overig",
      custom: "Periode kiezen", from: "Van", to: "Tot en met", apply: "Toepassen", badRange: "Kies een geldige periode van maximaal 400 dagen.",
      mode: "Weergave", mLight: "Licht", mDark: "Donker", themeDark: "Donkere modus", themeLight: "Lichte modus", season: "Seizoensthema", sAuto: "Automatisch", sOff: "Standaard", sHalloween: "Halloween", sChristmas: "Kerst", sTheater: "Theater",
      video: "Videocampagne", total: "Totaal", cpv: "Kosten per weergave", reach: "Bereik", budget: "Advertentiebudget", perChannel: "Per kanaal", social: "Social", moveUp: "Omhoog", moveDown: "Omlaag", fold: "Inklappen", unfold: "Uitklappen",
      posts: "Berichten", videos: "Video's", post: "Bericht", story: "Story", timeline: "Tijdlijn", ptype: "Type", content: "Uitingen", results: "Totaal", perPost: "Organisch", perAd: "Geadverteerd", video1: "Video", inter: "Interacties", adsets: "Advertentiegroepen", adset: "Advertentiegroep", adList: "Advertenties", ad: "Advertentie", videoViews: "Videoweergaven", showAll: "Toon alle", showLess: "Toon minder",
      allHidden: "Alle kanalen zijn verborgen. Tik hierboven op een kanaal om het te tonen.", chartHint: "Tik op een cijfer om de grafiek te wisselen",
      tabResults: "Resultaten", tabProjects: "Projecten", tabBilling: "Diensten & facturen", tabFiles: "Bestanden",
      assistant: "Assistent", askPh: "Stel je vraag", send: "Versturen", newChat: "Nieuw gesprek", chatHello: "Waar kunnen we je mee helpen?", chatClose: "Sluiten",
      chatOff: "De assistent staat nog even uit. Mail gerust naar hello@flii.nl.", chatBusy: "Het is nu even druk. Probeer het over een minuut opnieuw.",
      chatErr: "Er ging iets mis. Probeer het zo nog een keer.", chatNoMatch: "Daar weet ik niets over. Neem contact op via hello@flii.nl of 06 40 88 11 69.",
      wsFail: "Dit onderdeel laadt nu niet. Probeer het zo opnieuw.", projectsEmpty: "Nog geen projecten.", servicesH: "Diensten", invoicesH: "Facturen",
      servicesEmpty: "Nog geen diensten.", invoicesEmpty: "Nog geen facturen.", filesEmpty: "Nog geen bestanden opgeleverd.",
      milestones: "Mijlpalen", team: "Team Flii", periodLbl: "Looptijd", service: "Dienst", typeLbl: "Soort", statusLbl: "Status",
      st_active: "Lopend", st_planned: "Gepland", st_done: "Afgerond", st_paused: "Gepauzeerd", st_ended: "Beëindigd",
      ty_retainer: "Doorlopend", ty_project: "Project", ty_once: "Eenmalig",
      inv_open: "Open", inv_paid: "Betaald", inv_overdue: "Vervallen", inv_credited: "Gecrediteerd",
      invNo: "Factuur", dateLbl: "Datum", due: "Vervalt", amount: "Bedrag", openAmt: "Openstaand", openLnk: "Openen", fileLbl: "Bestand", projectLbl: "Project",
      k_video: "Video", k_pdf: "PDF", k_image: "Beeld", k_folder: "Map", k_doc: "Document", k_other: "Bestand",
    },
    en: {
      title: "Dashboard", sub: "Sign in with your username and PIN.", user: "Username", pin: "PIN", login: "Sign in",
      bad: "Username or PIN is incorrect.", fail: "Sign in is not available right now. Please try again shortly.", logout: "Sign out",
      d7: "7 days", d28: "28 days", d90: "90 days", mtd: "This month", lm: "Last month",
      live: "active now", vs: "vs previous period", updated: "updated", navClients: "Clients", geo: "ChatGPT visibility", geoMentioned: "Mentioned", geoRecommended: "Recommended", geoCited: "Website cited", geoCorrect: "Described correctly", geoVs: "Mentioned in the answers:", geoQuestions: "Questions asked to ChatGPT", geoType: "Type of mention", geoPos: "Position", geoOthers: "Other providers", geoSources: "Sources", geoAnswers: "answers", geoPts: "pts", geoLastWeek: "previous run", geoMentionedS: "Mentioned", geoRecommendedS: "Recomm.", geoCitedS: "Cited", geoCorrectS: "Correct", geoPending: "pending", geoFailed: "failed", navOverview: "All clients overview", catOverview: "Overview", catSocial: "Social", catWeb: "Web", catSearch: "Search", catCampaigns: "Campaigns", navShow: "Show on the page", navMenu: "Menu", navClose: "Close menu", loading: "Loading data",
      website: "Website", ads: "Advertising", search: "Google Search", youtube: "YouTube", facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", shares: "Shares",
      fbViews: "Views", fbEng: "Interactions", pageViews: "Page visits", newFollowers: "New followers", followers: "Followers", profileViews: "Profile visits",
      sessions: "Sessions", users: "Users", keyEvents: "Conversions (key events)", engagement: "Engagement rate",
      cost: "Spend", clicks: "Clicks", conversions: "Conversions", cpa: "Cost per conversion", impressions: "Impressions",
      ctr: "CTR", cpc: "Cost per click", position: "Avg. position", views: "Views", watch: "Watch minutes", subs: "Net subscribers", likes: "Likes",
      platform: "Platform", campaign: "Campaign", channel: "Channel", query: "Query", none: "No data in this period.",
      perDay: "per day", noData: "No sources are connected to this dashboard yet.", notFound: "This dashboard does not exist.",
      platforms: "By platform", campaigns: "Campaigns", channels: "Traffic by channel", queries: "Top search queries",
      prelim: "Figures for the last 2 days are preliminary.",
      channelsLbl: "Connected channels", toggleHint: "Tap a channel to filter on it", connected: "connected", hiddenLbl: "filtered", allOf: "All", otherGrp: "Other",
      custom: "Pick dates", from: "From", to: "To", apply: "Apply", badRange: "Pick a valid range of up to 400 days.",
      mode: "Display", mLight: "Light", mDark: "Dark", themeDark: "Dark mode", themeLight: "Light mode", season: "Seasonal theme", sAuto: "Automatic", sOff: "Standard", sHalloween: "Halloween", sChristmas: "Christmas", sTheater: "Theatre",
      video: "Video campaign", total: "Total", cpv: "Cost per view", reach: "Reach", budget: "Ad budget", perChannel: "By channel", social: "Social", moveUp: "Move up", moveDown: "Move down", fold: "Collapse", unfold: "Expand",
      posts: "Posts", videos: "Videos", post: "Post", story: "Story", timeline: "Timeline", ptype: "Type", content: "Content", results: "Total", perPost: "Organic", perAd: "Paid", video1: "Video", inter: "Interactions", adsets: "Ad sets", adset: "Ad set", adList: "Ads", ad: "Ad", videoViews: "Video views", showAll: "Show all", showLess: "Show less",
      allHidden: "All channels are hidden. Tap a channel above to show it.", chartHint: "Tap a figure to switch the chart",
      tabResults: "Results", tabProjects: "Projects", tabBilling: "Services & invoices", tabFiles: "Files",
      assistant: "Assistant", askPh: "Ask a question", send: "Send", newChat: "New conversation", chatHello: "How can we help?", chatClose: "Close",
      chatOff: "The assistant is switched off for now. Email hello@flii.nl.", chatBusy: "It is busy right now. Try again in a minute.",
      chatErr: "Something went wrong. Try again in a moment.", chatNoMatch: "I do not know about that. Get in touch at hello@flii.nl or +31 6 40 88 11 69.",
      wsFail: "This part is not loading right now. Please try again shortly.", projectsEmpty: "No projects yet.", servicesH: "Services", invoicesH: "Invoices",
      servicesEmpty: "No services yet.", invoicesEmpty: "No invoices yet.", filesEmpty: "No files delivered yet.",
      milestones: "Milestones", team: "Flii team", periodLbl: "Period", service: "Service", typeLbl: "Type", statusLbl: "Status",
      st_active: "Active", st_planned: "Planned", st_done: "Completed", st_paused: "Paused", st_ended: "Ended",
      ty_retainer: "Ongoing", ty_project: "Project", ty_once: "One-off",
      inv_open: "Open", inv_paid: "Paid", inv_overdue: "Overdue", inv_credited: "Credited",
      invNo: "Invoice", dateLbl: "Date", due: "Due", amount: "Amount", openAmt: "Outstanding", openLnk: "Open", fileLbl: "File", projectLbl: "Project",
      k_video: "Video", k_pdf: "PDF", k_image: "Image", k_folder: "Folder", k_doc: "Document", k_other: "File",
    },
  };
  var PLATFORM = { google_ads: "Google Ads", microsoft_ads: "Microsoft Ads", chatgpt_ads: "ChatGPT Ads", meta_ads: "Meta Ads", linkedin_ads: "LinkedIn Ads", spotify_ads: "Spotify Ads", tiktok_ads: "TikTok Ads" };
  var SOURCE_NAME = { ga4: "Google Analytics", gsc: "Search Console", youtube: "YouTube", facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", google_ads: "Google Ads", microsoft_ads: "Microsoft Ads", chatgpt_ads: "ChatGPT Ads", meta_ads: "Meta Ads", linkedin_ads: "LinkedIn Ads", spotify_ads: "Spotify Ads", tiktok_ads: "TikTok Ads" };
  var SOURCE_ORDER = ["ga4", "google_ads", "microsoft_ads", "chatgpt_ads", "meta_ads", "linkedin_ads", "spotify_ads", "tiktok_ads", "gsc", "facebook", "instagram", "tiktok", "youtube"];
  var ADS = ["google_ads", "microsoft_ads", "chatgpt_ads", "meta_ads", "linkedin_ads", "spotify_ads", "tiktok_ads"];

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  var lang = store(LANGKEY) || ((navigator.language || "nl").toLowerCase().indexOf("nl") === 0 ? "nl" : "en");
  function t(k) { return (T[lang] && T[lang][k]) || T.nl[k] || k; }
  var loc = function () { return lang === "nl" ? "nl-NL" : "en-GB"; };

  // ---------- theme: light/dark plus seasonal colours ----------
  var THEMEKEY = "flii-dash-theme", SEASONKEY = "flii-dash-season";
  // One display mode: light, dark, christmas (light background), halloween or theater (Theatertijd house style).
  // Christmas is switched off until December: its code stays, add "christmas" back to MODES to bring it back.
  // Theater mode belongs to Theatertijd only: there it is the default and has its own remembered choice.
  var THEATER = slug === "theatertijd" || slug === "medialane";
  var MODEKEY = THEATER ? "flii-dash-mode-theatertijd" : "flii-dash-mode", SEASONS = ["christmas", "halloween", "theater"];
  var MODES = THEATER ? ["theater", "light", "dark", "christmas"] : ["light", "dark", "christmas"];
  var mode = store(MODEKEY);
  if (MODES.indexOf(mode) < 0) mode = THEATER ? "theater" : store(THEMEKEY) === "dark" || (!store(THEMEKEY) && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
  var theme = mode === "dark" ? "dark" : "light";
  var seasonPick = SEASONS.indexOf(mode) >= 0 ? mode : "off";
  function autoSeason() {
    var d = new Date(), m = d.getMonth() + 1, day = d.getDate();
    if ((m === 10 && day >= 10) || (m === 11 && day === 1)) return "halloween";
    if (m === 12 && day <= 26) return "christmas";
    return "off";
  }
  function applyTheme() {
    var root = document.documentElement;
    theme = mode === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", theme);
    seasonPick = SEASONS.indexOf(mode) >= 0 ? mode : "off";
    var season = seasonPick;
    if (season === "off") root.removeAttribute("data-season"); else root.setAttribute("data-season", season);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (season === "theater") theaterFont();
    if (meta) meta.setAttribute("content", season === "theater" ? "#0A0606" : getComputedStyle(root).getPropertyValue("--paper").trim() || "#ffffff");
    startSeasonFx(season);
    curtainSync();
  }
  // Theater mode uses the poster face of the Theatertijd site; it only loads when the mode is picked.
  function theaterFont() {
    if (document.getElementById("theater-font")) return;
    var l = document.createElement("link");
    l.id = "theater-font"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap";
    document.head.appendChild(l);
  }
  // ---------- seasonal touches: snow and a tree at Christmas, pumpkins at Halloween ----------
  var fxTimer = null, fxSeason = "off";
  var TREE = '<svg viewBox="0 0 24 28" width="18" height="21" aria-hidden="true"><path d="M12 1l1 2.2 2.4.3-1.8 1.6.5 2.4L12 6.3 9.9 7.5l.5-2.4L8.6 3.5 11 3.2z" fill="#e8b923"/><path d="M12 6l6 7h-3l5 6h-3.5l5 6H2.5l5-6H4l5-6H6z" fill="#2E5D3A" stroke="#ffffff" stroke-width=".6"/><rect x="10.5" y="25" width="3" height="3" rx=".5" fill="#6b4226"/><circle cx="10" cy="14" r="1" fill="var(--mag)"/><circle cx="14.5" cy="18" r="1" fill="#e8b923"/><circle cx="9" cy="21.5" r="1" fill="var(--mag)"/><circle cx="16" cy="22.5" r="1" fill="#fff"/></svg>';
  var PUMPKIN = '<svg viewBox="0 0 32 30" width="30" height="28" aria-hidden="true"><path d="M16 6c0-2 1-4 3.5-4.5" stroke="#4a6b1f" stroke-width="2.2" fill="none" stroke-linecap="round"/><ellipse cx="9.5" cy="18" rx="8" ry="10" fill="#d9590b"/><ellipse cx="22.5" cy="18" rx="8" ry="10" fill="#d9590b"/><ellipse cx="16" cy="18" rx="8.5" ry="11" fill="#f07a1a"/><path d="M9 15l3 3H6zM23 15l3 3h-6z" fill="#2a1a0f"/><path d="M9 22c2 2.5 4 2 5 1l2 2 2-2c1 1 3 1.5 5-1-2 4.5-12 4.5-14 0z" fill="#2a1a0f"/></svg>';
  function reduced() { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; }
  // Room between the header and the first tiles or tables: snow and leaves fade out by the time they get there.
  function fxRoom(top, max) {
    var tops = Array.prototype.map.call(document.querySelectorAll(".kpis,.card,.tbl-wrap,table"), function (n) { return n.getBoundingClientRect().top; })
      .filter(function (t) { return t > top + 10; });
    var stop = tops.length ? Math.min.apply(null, tops) : top + max;
    return Math.max(60, Math.min(max, stop - top));
  }
  function snowBurst() {
    if (document.hidden) return;
    // Snow starts at the header's bottom edge and falls into the page.
    var hdr = document.querySelector(".top");
    var box = el("div", { class: "fx-snow", "aria-hidden": "true" });
    var top = hdr ? Math.max(0, hdr.getBoundingClientRect().bottom) : 0, room = fxRoom(top, 340), pace = Math.max(.45, room / 340);
    box.style.top = top + "px"; box.style.height = room + "px"; box.style.setProperty("--fall", room + "px");
    for (var i = 0; i < 34; i++) {
      var f = el("i");
      var size = 9 + Math.random() * 9;
      f.style.cssText = "left:" + (Math.random() * 100) + "%;width:" + size + "px;height:" + size + "px;animation-delay:" + (Math.random() * 3).toFixed(2) + "s;animation-duration:" + ((4 + Math.random() * 3) * pace).toFixed(2) + "s;--drift:" + Math.round(Math.random() * 40 - 20) + "px";
      box.appendChild(f);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 11000);
  }
  // Halloween: autumn leaves fall from the header's bottom edge, like the snow at Christmas.
  var LEAVES = [
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l1.7 3.9 2.4-1.2-.5 4 3.6-1.5-1 3.3 3.3.5-2.6 2.6 1.4 1.3-4.3 1.1.5 2.4-3.8-1.3L12.4 21h-.8l-.3-3.9-3.8 1.3.5-2.4-4.3-1.1 1.4-1.3-2.6-2.6 3.3-.5-1-3.3 3.6 1.5-.5-4 2.4 1.2z"/><path d="M12 17v6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><path d="M12 17V7M12 13L7.5 9.5M12 13l4.5-3.5" stroke="rgba(0,0,0,.28)" stroke-width=".8" fill="none" stroke-linecap="round"/></svg>',
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.8C6.4 5.6 4.3 11.4 6.2 16.8c1.3 3.6 3.6 5 5.8 5s4.5-1.4 5.8-5C19.7 11.4 17.6 5.6 12 1.8z"/><path d="M12 4.5V23M12 10L9 7.8M12 14l-3.6-2.4M12 10l3-2.2M12 14l3.6-2.4M12 18l-2.6-1.8M12 18l2.6-1.8" stroke="rgba(0,0,0,.28)" stroke-width=".8" fill="none" stroke-linecap="round"/></svg>'
  ];
  var LEAF_COLORS = ["#ff7b1c", "#e8630c", "#f3b73a", "#c2410c", "#b5651d", "#ffa94d", "#a3361a"];
  function leafFall() {
    if (document.hidden || fxSeason !== "halloween") return;
    var hdr = document.querySelector(".top");
    var box = el("div", { class: "fx-leaves", "aria-hidden": "true" });
    var top = hdr ? Math.max(0, hdr.getBoundingClientRect().bottom) : 0, room = fxRoom(top, 380), pace = Math.max(.45, room / 380);
    box.style.top = top + "px"; box.style.height = room + "px"; box.style.setProperty("--fall", room + "px");
    for (var i = 0; i < 26; i++) {
      var f = el("i"), g = el("b"), size = 13 + Math.random() * 11;
      g.innerHTML = LEAVES[i % LEAVES.length];
      f.style.cssText = "left:" + (Math.random() * 100) + "%;width:" + size + "px;height:" + size + "px;animation-delay:" + (Math.random() * 3.5).toFixed(2) + "s;animation-duration:" + ((6 + Math.random() * 3) * pace).toFixed(2) + "s;--drift:" + Math.round(Math.random() * 120 - 60) + "px";
      g.style.cssText = "color:" + LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)] + ";animation-duration:" + (1.4 + Math.random() * 1.2).toFixed(2) + "s;animation-delay:-" + (Math.random() * 2).toFixed(2) + "s;--r:" + Math.round(Math.random() * 360) + "deg";
      f.appendChild(g); box.appendChild(f);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 14000);
  }
  function pumpkinPop() {
    if (document.hidden) return;
    var hdr = document.querySelector(".top");
    if (!hdr) return;
    var top = hdr.querySelector(".fx-layer");
    if (!top) { top = el("div", { class: "fx-layer", "aria-hidden": "true" }); hdr.insertBefore(top, hdr.firstChild); }
    // One pumpkin on the header's bottom edge, right next to the client name.
    var name = hdr.querySelector(".cm-btn") || hdr.querySelector("#client-name");
    var hb = hdr.getBoundingClientRect();
    var x = name ? name.getBoundingClientRect().right - hb.left + 14 : hb.width / 2;
    var pk = el("span", { class: "fx-pumpkin", "aria-hidden": "true" });
    pk.innerHTML = PUMPKIN;
    pk.style.left = Math.min(hb.width - 36, x) + "px";
    top.appendChild(pk);
    setTimeout(function () { pk.remove(); }, 5200);
  }
  var WEB = "<svg viewBox='0 0 140 116' width='140' height='116' aria-hidden='true'><g class='web'><path class='sp' style='animation-delay:1.10s' pathLength='1' d='M70 58L70.0 4.0'/><path class='sp' style='animation-delay:1.22s' pathLength='1' d='M70 58L105.4 22.6'/><path class='sp' style='animation-delay:1.34s' pathLength='1' d='M70 58L126.0 58.0'/><path class='sp' style='animation-delay:1.46s' pathLength='1' d='M70 58L103.9 91.9'/><path class='sp' style='animation-delay:1.58s' pathLength='1' d='M70 58L70.0 110.0'/><path class='sp' style='animation-delay:1.70s' pathLength='1' d='M70 58L34.6 93.4'/><path class='sp' style='animation-delay:1.82s' pathLength='1' d='M70 58L16.0 58.0'/><path class='sp' style='animation-delay:1.94s' pathLength='1' d='M70 58L36.1 24.1'/><path class='rg' style='animation-delay:2.20s' pathLength='1' d='M70.0 46.1 77.8 50.2 82.3 58.0 77.5 65.5 70.0 69.4 62.2 65.8 58.1 58.0 62.5 50.5Z'/><path class='rg' style='animation-delay:2.65s' pathLength='1' d='M70.0 35.3 84.8 43.2 93.5 58.0 84.3 72.3 70.0 79.8 55.2 72.8 47.3 58.0 55.7 43.7Z'/><path class='rg' style='animation-delay:3.10s' pathLength='1' d='M70.0 24.5 91.9 36.1 104.7 58.0 91.0 79.0 70.0 90.2 48.1 79.9 36.5 58.0 49.0 37.0Z'/><path class='rg' style='animation-delay:3.55s' pathLength='1' d='M70.0 13.7 99.0 29.0 115.9 58.0 97.8 85.8 70.0 100.6 41.0 87.0 25.7 58.0 42.2 30.2Z'/></g><line class='thread' x1='70' y1='0' x2='70' y2='58' pathLength='1'/><g class='spider'><circle class='hitzone' cx='0' cy='1' r='14'/><g class='sp-wig'><g transform='scale(.78)'><g class='legs'><path d='M-1.8 -3.4L-5.2 -7.8L-9.6 -5.2M-2.2 -2.2L-6.6 -4.6L-10.6 -.8M-2.3 -1L-6.4 -1.2L-9.8 4.2M-2 .2L-5.4 2.6L-7.6 8.6M1.8 -3.4L5.2 -7.8L9.6 -5.2M2.2 -2.2L6.6 -4.6L10.6 -.8M2.3 -1L6.4 -1.2L9.8 4.2M2 .2L5.4 2.6L7.6 8.6'/></g><ellipse cx='0' cy='4.2' rx='4.1' ry='4.9'/><ellipse class='shine' cx='-1.4' cy='2.6' rx='1' ry='1.7'/><path class='mark' d='M-1.1 3h2.2L0 4.6zM-1.1 6.3h2.2L0 4.7z'/><ellipse cx='0' cy='-2.4' rx='2.7' ry='2.4'/><circle class='eye' cx='-.95' cy='-3' r='.62'/><circle class='eye' cx='.95' cy='-3' r='.62'/><path class='fang' d='M-.7 -.4l.2 .9M.7 -.4l-.2 .9'/></g></g></g></svg>";
  // A spider lowers itself just under the header and spins a web, then climbs away.
  function spiderWeb() {
    if (document.hidden) return;
    var hdr = document.querySelector(".top");
    if (!hdr) return;
    var w = el("div", { class: "fx-spider", "aria-hidden": "true" });
    w.innerHTML = WEB;
    spiderOn = w;
    var taps = 0;
    w.querySelector(".spider").addEventListener("click", function (ev) { ev.stopPropagation(); if (broomOn) return; if (++taps >= 2) broomUp(w, ev.clientX, ev.clientY); });
    var hw = hdr.getBoundingClientRect().width;
    w.style.left = Math.round(Math.max(8, Math.min(hw - 148, hw * (0.55 + Math.random() * 0.3)))) + "px";
    hdr.appendChild(w);
    setTimeout(function () { if (!w.classList.contains("swept") && !w.classList.contains("held")) { w.remove(); if (spiderOn === w) spiderOn = null; } }, 12600);
  }
  var spiderOn = null, spiderTimer = null;
  // Clicking the spider twice puts a broom under the pointer; click or tap to whack the spider with it.
  var BROOM = '<svg viewBox="0 0 40 128" width="30" height="96" aria-hidden="true"><defs><linearGradient id="flbw" x1="0" x2="1"><stop offset="0" stop-color="#4a2c14"/><stop offset=".45" stop-color="#8a5a2e"/><stop offset="1" stop-color="#3a2210"/></linearGradient><linearGradient id="flbs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98a2c"/><stop offset=".55" stop-color="#e8b65a"/><stop offset="1" stop-color="#b8782a"/></linearGradient></defs><path d="M19.6 2.5c-.9 9-.2 18.5.6 27.5.8 9.8.3 20-.6 30-.5 6.2-.4 12.2.2 18" fill="none" stroke="url(#flbw)" stroke-width="4.4" stroke-linecap="round"/><path d="M19 9c-.4 6 0 12 .5 18M20.6 40c.3 7 .1 14-.5 21" fill="none" stroke="#b07a44" stroke-width=".8" stroke-linecap="round" opacity=".7"/><ellipse cx="20.2" cy="34" rx="2.9" ry="1.6" fill="#5a3618"/><path d="M14 82c-2.4 13-7 27-11.5 41 5.6 3 11 4 17.5 4s12-1 17.5-4C33 109 28.4 95 26 82z" fill="url(#flbs)"/><g stroke-width=".75" stroke-linecap="round" fill="none"><path d="M16 86c-2.6 11-6 23-10 35M18 86c-1.5 12-3.5 25-6 38M20 86v40M22 86c1.5 12 3.5 25 6 38M24 86c2.6 11 6 23 10 35" stroke="#9a6420"/><path d="M17 87c-2 11-4.6 23-8 35M21 87c.6 13 1.3 26 2.2 38M23 87c2 11 4.8 23 8.4 34" stroke="#f5d488"/></g><path d="M3.5 122.5c5.4 2.6 10.6 3.4 16.5 3.4s11.1-.8 16.5-3.4" fill="none" stroke="#8f5a1c" stroke-width="1.1" stroke-linecap="round"/><rect x="13.2" y="76.5" width="13.6" height="7.5" rx="2.2" fill="#3b2412"/><path d="M13.6 79h12.8M13.6 81.6h12.8" stroke="#6b4426" stroke-width=".7"/><path d="M14.2 95.5q5.8 2.4 11.6 0" fill="none" stroke="#5a3a16" stroke-width="1.6" stroke-linecap="round"/></svg>';
  var broomOn = null;
  function freezeSpider(w) {
    var sp = w.querySelector(".spider"), th = w.querySelector(".thread");
    var cs = getComputedStyle(sp).transform;
    sp.style.transform = cs === "none" ? "" : cs;
    th.style.strokeDashoffset = getComputedStyle(th).strokeDashoffset;
    w.classList.add("held");
  }
  function placeBroom(b) { b.el.style.transform = "translate(" + b.x + "px," + b.y + "px)"; }
  function broomUp(w, x, y) {
    freezeSpider(w);
    var br = el("div", { class: "fx-broom", "aria-hidden": "true" });
    br.innerHTML = '<div class="bm-in"><div class="bm-sw">' + BROOM + '</div></div>';
    document.body.appendChild(br);
    document.documentElement.classList.add("broom-on");
    var b = broomOn = { w: w, el: br, x: x, y: y, done: false };
    placeBroom(b);
    // Nobody swings within 20 seconds: broom goes, spider fades out.
    b.timer = setTimeout(function () { broomDown(b, true); }, 20000);
  }
  function broomDown(b, release) {
    if (b.done) return;
    b.done = true; clearTimeout(b.timer);
    if (broomOn === b) broomOn = null;
    document.documentElement.classList.remove("broom-on");
    b.el.classList.add("gone");
    setTimeout(function () { b.el.remove(); }, 400);
    if (release) { b.w.classList.add("fade"); setTimeout(function () { b.w.remove(); if (spiderOn === b.w) spiderOn = null; }, 600); }
  }
  function whack(b) {
    var sw = b.el.querySelector(".bm-sw");
    sw.classList.remove("swing"); void sw.offsetWidth; sw.classList.add("swing");
    if (b.w.classList.contains("flying")) return;
    var r = b.w.querySelector(".hitzone").getBoundingClientRect();
    var dx = b.x - (r.left + r.width / 2), dy = b.y - (r.top + r.height / 2);
    if (dx * dx + dy * dy > 34 * 34) return;
    setTimeout(function () {
      b.w.classList.add("swept", "flying");
      setTimeout(function () { b.w.remove(); if (spiderOn === b.w) spiderOn = null; }, 1150);
      setTimeout(function () { broomDown(b, false); }, 650);
    }, 140);
  }
  document.addEventListener("pointermove", function (e) { if (!broomOn) return; broomOn.x = e.clientX; broomOn.y = e.clientY; placeBroom(broomOn); }, { passive: true });
  document.addEventListener("pointerdown", function (e) { if (!broomOn) return; e.preventDefault(); broomOn.x = e.clientX; broomOn.y = e.clientY; placeBroom(broomOn); whack(broomOn); }, true);
  // While the broom is out, clicks only swing it; nothing else on the page reacts.
  document.addEventListener("click", function (e) { if (broomOn) { e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener("keydown", function (e) { if (broomOn && e.key === "Escape") broomDown(broomOn, true); });
  // Christmas: tapping an empty spot throws a snowball at the screen.
  var SPLAT = '<svg viewBox="0 0 120 120" aria-hidden="true"><path fill="#fff" d="M60 24c7 0 9 9 15 9s10-6 16-2 1 11 5 16 13 4 13 11-9 8-10 14 6 12 1 17-12-1-17 3-5 13-13 13-8-9-14-10-11 7-16 2 0-11-4-15-14-3-15-10 8-8 9-14-7-10-3-16 11 0 15-4 1-12 7-15 9 5 14 4 4-13 12-13z"/><circle cx="18" cy="38" r="5" fill="#fff"/><circle cx="104" cy="30" r="4" fill="#fff"/><circle cx="108" cy="92" r="6" fill="#fff"/><circle cx="22" cy="96" r="4" fill="#fff"/><circle cx="62" cy="110" r="3.5" fill="#fff"/><circle cx="58" cy="8" r="3" fill="#fff"/><circle cx="48" cy="52" r="7" fill="#eef4f8"/><circle cx="72" cy="66" r="5" fill="#eef4f8"/></svg>';
  // Snowballs and the elf only work after tapping the Christmas tree by the logo; off by default.
  var elfClicks = 0, elfOn = null, snowGame = false, elfKills = 0;
  // Three difficulty levels: every elf you knock out makes the next one faster (max level 3).
  function elfSpeed(out) { var lvl = Math.min(elfKills, 2); return (out ? [320, 420, 540] : [230, 340, 460])[lvl]; }
  function toggleSnowGame() {
    snowGame = !snowGame;
    elfClicks = 0;
    if (!snowGame && elfOn) { elfOn.dead = true; elfOn.el.remove(); elfOn = null; }
    var b = document.querySelector(".season-badge");
    if (b) { b.classList.toggle("on", snowGame); b.setAttribute("aria-pressed", String(snowGame)); }
  }
  // Elf: runs in, hangs around for 5 seconds as a target, then runs off.
  var ELF = '<svg viewBox="0 0 44 60" width="44" height="60" aria-hidden="true"><g class="leg l1"><path d="M18 42v10" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M18 42v10" stroke="#B22222" stroke-width="4" stroke-dasharray="2 2" stroke-linecap="butt"/><path d="M15 53h6.5c2 0 3-1.5 4-3" stroke="#2b1a10" stroke-width="3" fill="none" stroke-linecap="round"/></g><g class="leg l2"><path d="M26 42v10" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M26 42v10" stroke="#B22222" stroke-width="4" stroke-dasharray="2 2" stroke-linecap="butt"/><path d="M23 53h6.5c2 0 3-1.5 4-3" stroke="#2b1a10" stroke-width="3" fill="none" stroke-linecap="round"/></g><path d="M13 27h18l3 16H10z" fill="#2E5D3A"/><path d="M10 43l3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3z" fill="#2E5D3A"/><rect x="12" y="33" width="20" height="3" fill="#2b1a10"/><rect x="20" y="33" width="4" height="3" fill="#e8b923"/><path d="M13 28l-5 9M31 28l5 9" stroke="#2E5D3A" stroke-width="3.4" stroke-linecap="round"/><circle cx="8" cy="37.5" r="2" fill="#f5cfb4"/><circle cx="36" cy="37.5" r="2" fill="#f5cfb4"/><path d="M12.5 17l-5-3 5.6 6zM31.5 17l5-3-5.6 6z" fill="#f5cfb4"/><circle cx="22" cy="19" r="8" fill="#f5cfb4"/><g class="eyes"><circle cx="19" cy="18.5" r="1" fill="#2b1a10"/><circle cx="25" cy="18.5" r="1" fill="#2b1a10"/></g><g class="xeyes" stroke="#2b1a10" stroke-width=".9" stroke-linecap="round"><path d="M17.8 17.3l2.4 2.4M20.2 17.3l-2.4 2.4M23.8 17.3l2.4 2.4M26.2 17.3l-2.4 2.4"/></g><circle cx="17.3" cy="21.5" r="1.3" fill="#ec9c8f" opacity=".7"/><circle cx="26.7" cy="21.5" r="1.3" fill="#ec9c8f" opacity=".7"/><path d="M19.5 22.5q2.5 2 5 0" stroke="#2b1a10" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M13.5 13.5Q16 3 24 2.5q6.5-.3 10 5.5l-3 1.5q-2-3-4.5-2.5L31 13.5z" fill="#2E5D3A"/><rect x="13" y="12" width="18.5" height="3.2" rx="1.6" fill="#fff"/><circle cx="34.5" cy="8.4" r="2.2" fill="#fff"/></svg>';
  // The elf only ever moves through empty space: the page is split into a grid, every cell that
  // would put him over content (scorecards, graphs, tables, chips, headings, header) is blocked,
  // and he follows paths through free cells only.
  var ELF_BLOCK = ".top,.kpi,.card,.chips .chip,.sec-head > *,.channels-head > *,footer > *,.loading,.empty";
  var GC = 16, EHW = 26, EHH = 34;
  function elfGrid() {
    var W = window.innerWidth, H = window.innerHeight;
    var obs = Array.prototype.map.call(document.querySelectorAll(ELF_BLOCK), function (n) { return n.getBoundingClientRect(); })
      .filter(function (r) { return r.width && r.height && r.bottom > -60 && r.top < H + 60; });
    var c0 = -5, c1 = Math.ceil(W / GC) + 5, rows = Math.floor(H / GC);
    var free = {};
    for (var c = c0; c <= c1; c++) for (var r = 0; r < rows; r++) {
      var x = c * GC + GC / 2, y = r * GC + GC / 2, ok = y - EHH > 0 && y + EHH < H;
      for (var i = 0; ok && i < obs.length; i++) { var o = obs[i]; if (x + EHW > o.left && x - EHW < o.right && y + EHH > o.top && y - EHH < o.bottom) ok = false; }
      if (ok) free[c + "," + r] = 1;
    }
    return { free: free, c0: c0, c1: c1, rows: rows, W: W, onCols: [0, Math.floor(W / GC)] };
  }
  function cellOf(x, y) { return [Math.floor(x / GC), Math.floor(y / GC)]; }
  function centerOf(c, r) { return [c * GC + GC / 2, r * GC + GC / 2]; }
  function bfs(g, start) {
    var key = start[0] + "," + start[1], prev = {}, q = [start], seen = {}; seen[key] = 1;
    while (q.length) {
      var cur = q.shift();
      for (var dc = -1; dc <= 1; dc++) for (var dr = -1; dr <= 1; dr++) {
        if (!dc && !dr) continue;
        var n = [cur[0] + dc, cur[1] + dr], k = n[0] + "," + n[1];
        if (seen[k] || !g.free[k]) continue;
        if (dc && dr && (!g.free[(cur[0] + dc) + "," + cur[1]] || !g.free[cur[0] + "," + (cur[1] + dr)])) continue;
        seen[k] = 1; prev[k] = cur; q.push(n);
      }
    }
    return { seen: seen, prev: prev, start: key };
  }
  function pathTo(b, cell) {
    var out = [], k = cell[0] + "," + cell[1];
    if (!b.seen[k]) return null;
    while (k !== b.start) { var p = k.split(",").map(Number); out.unshift(centerOf(p[0], p[1])); var pr = b.prev[k]; if (!pr) break; k = pr[0] + "," + pr[1]; }
    return out;
  }
  function onScreenCells(g, b) {
    return Object.keys(b.seen).map(function (k) { return k.split(",").map(Number); })
      .filter(function (p) { return p[0] >= g.onCols[0] && p[0] <= g.onCols[1] && g.free[p[0] + "," + p[1]]; });
  }
  function elf(x, y) {
    if (elfOn) return;
    var g = elfGrid(), side = x > g.W / 2 ? "right" : "left";
    var row = Math.max(0, Math.min(g.rows - 1, cellOf(x, y)[1]));
    // Enter from off screen on the nearest free row on that side.
    var sc = side === "left" ? g.c0 : g.c1, start = null;
    for (var d = 0; d < g.rows && !start; d++) [row - d, row + d].forEach(function (r) { if (!start && g.free[sc + "," + r]) start = [sc, r]; });
    if (!start) return;
    var b = bfs(g, start), cells = onScreenCells(g, b);
    if (!cells.length) return;
    cells.sort(function (a, c) { var pa = centerOf(a[0], a[1]), pc = centerOf(c[0], c[1]); return Math.hypot(pa[0] - x, pa[1] - y) - Math.hypot(pc[0] - x, pc[1] - y); });
    var e = el("div", { class: "fx-elf running", "aria-hidden": "true" });
    e.innerHTML = '<div class="elf-in">' + ELF + "</div>";
    document.body.appendChild(e);
    var p0 = centerOf(start[0], start[1]);
    var st = { x: p0[0], y: p0[1], path: pathTo(b, cells[0]) || [], phase: "in", born: 0, last: 0, checked: 0, dead: false, el: e, side: side };
    elfOn = st;
    function place() { e.style.transform = "translate(" + (st.x - 22).toFixed(1) + "px," + (st.y - 30).toFixed(1) + "px)"; }
    function replan(goOut) {
      var gg = elfGrid(), here = cellOf(st.x, st.y), bb = bfs(gg, here);
      if (goOut) {
        var ec = st.side === "left" ? gg.c0 : gg.c1, best = null;
        Object.keys(bb.seen).forEach(function (k) { var p = k.split(",").map(Number); if (p[0] === ec && (!best || Math.abs(p[1] - here[1]) < Math.abs(best[1] - here[1]))) best = p; });
        if (!best) { var oc = st.side === "left" ? gg.c1 : gg.c0; Object.keys(bb.seen).forEach(function (k) { var p = k.split(",").map(Number); if (p[0] === oc && !best) best = p; }); }
        st.path = best ? pathTo(bb, best) : null;
        if (!st.path) { e.style.transition = "opacity .3s"; e.style.opacity = "0"; st.path = []; st.vanish = true; }
        return;
      }
      var cs = onScreenCells(gg, bb).filter(function (p) { var c = centerOf(p[0], p[1]); return Math.hypot(c[0] - st.x, c[1] - st.y) > 60; });
      if (!cs.length) cs = onScreenCells(gg, bb);
      st.path = cs.length ? pathTo(bb, cs[Math.floor(Math.random() * cs.length)]) || [] : [];
    }
    function blockedHere() { var gg = elfGrid(), h = cellOf(st.x, st.y); return !gg.free[h[0] + "," + h[1]]; }
    place();
    function tick(t) {
      if (st.dead || !e.isConnected) return;
      if (!st.last) { st.last = t; st.born = t; st.checked = t; }
      var dt = Math.min(0.05, (t - st.last) / 1000); st.last = t;
      if (st.phase !== "out" && t - st.born > 6000) { st.phase = "out"; replan(true); }
      if (st.vanish) { setTimeout(function () { e.remove(); if (elfOn === st) elfOn = null; }, 320); return; }
      // The page can scroll under him: if content now sits where he is, find a new free route.
      if (t - st.checked > 350) { st.checked = t; if (blockedHere()) replan(st.phase === "out"); }
      var wp = st.path && st.path[0];
      if (!wp) {
        if (st.phase === "out") { e.remove(); if (elfOn === st) elfOn = null; return; }
        st.phase = "roam"; replan(false); requestAnimationFrame(tick); return;
      }
      var dx = wp[0] - st.x, dy = wp[1] - st.y, dist = Math.hypot(dx, dy), step = elfSpeed(st.phase === "out") * dt;
      if (dist <= step) { st.x = wp[0]; st.y = wp[1]; st.path.shift(); }
      else { st.x += dx / dist * step; st.y += dy / dist * step; }
      if (Math.abs(dx) > 1) e.classList.toggle("flip", dx < 0);
      place();
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  function hitElf(x, y) {
    var st = elfOn;
    if (!st || st.dead) return false;
    var r = st.el.getBoundingClientRect();
    if (x < r.left - 6 || x > r.right + 6 || y < r.top - 6 || y > r.bottom + 6) return false;
    st.dead = true;
    setTimeout(function () { knockOut(st); }, 230);
    return true;
  }
  function knockOut(st) {
    elfKills++;
    st.el.classList.remove("running");
    st.el.classList.add("dead");
    setTimeout(function () { st.el.remove(); if (elfOn === st) elfOn = null; }, 2200);
  }
  function snowball(e) {
    if (fxSeason !== "christmas" || !snowGame || reduced()) return;
    if (e.target.closest && e.target.closest("button,a,input,select,textarea,label,.kpi,.chip,.chart-box,table,.cal-pop,.cm-pop,.cm,.cal")) return;
    var x = e.clientX, y = e.clientY;
    if (!elfOn && ++elfClicks >= 3) { elfClicks = 0; elf(x, y); }
    hitElf(x, y);
    var ball = el("div", { class: "fx-ball", "aria-hidden": "true" });
    ball.style.left = x + "px"; ball.style.top = y + "px";
    var splat = el("div", { class: "fx-puff", "aria-hidden": "true" });
    splat.appendChild(el("b"));
    for (var q = 0; q < 12; q++) {
      var bit = el("i"), ang = (q / 12) * Math.PI * 2 + Math.random() * .4, dist = 16 + Math.random() * 18, sz = 3 + Math.random() * 3;
      bit.style.cssText = "width:" + sz + "px;height:" + sz + "px;--x:" + Math.round(Math.cos(ang) * dist) + "px;--y:" + Math.round(Math.sin(ang) * dist) + "px";
      splat.appendChild(bit);
    }
    splat.style.left = x + "px"; splat.style.top = y + "px";
    document.body.appendChild(ball);
    setTimeout(function () { ball.remove(); document.body.appendChild(splat); }, 240);
    setTimeout(function () { splat.remove(); }, 1400);
  }
  document.addEventListener("click", snowball);
  function seasonBadge() {
    var b = document.querySelector(".season-badge");
    if (fxSeason === "christmas") {
      if (!b) { var host = document.querySelector(".side .brand-word") || document.querySelector(".top .brand-word"); if (host) { b = el("button", { type: "button", class: "season-badge" + (snowGame ? " on" : ""), "aria-pressed": String(snowGame), "aria-label": "Sneeuwballen", title: "Sneeuwballen", onclick: toggleSnowGame }); b.innerHTML = TREE; host.parentNode.insertBefore(b, host.nextSibling); } }
    } else if (b) b.remove();
    var hdr = document.querySelector(".top"), ice = hdr && hdr.querySelector(".fx-ice");
    if (ice) ice.remove();
  }
  function startSeasonFx(season) {
    fxSeason = season;
    clearInterval(fxTimer); fxTimer = null;
    clearTimeout(spiderTimer); spiderTimer = null;
    if (broomOn) broomDown(broomOn, true);
    seasonBadge();
    if (reduced() || season === "off" || season === "theater") return;
    if (season === "christmas") { setTimeout(snowBurst, 2500); fxTimer = setInterval(snowBurst, 300000); return; }
    // Halloween: leaves now and every 5 minutes, the spider every 5 to 10 minutes.
    setTimeout(leafFall, 2500); fxTimer = setInterval(leafFall, 300000);
    var nextSpider = function (ms) { spiderTimer = setTimeout(function () { if (fxSeason !== "halloween") return; spiderWeb(); nextSpider((5 + Math.random() * 5) * 60000); }, ms); };
    nextSpider(45000);
  }
  applyTheme();
  var SUN = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
  var SEASON_ICON = {
    off: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16v4M17 18h4"/></svg>',
    halloween: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 7c-4.5 0-8 2.7-8 6.5S7.5 20 12 20s8-2.7 8-6.5S16.5 7 12 7z"/><path d="M12 7V4.5c0-.8.6-1.5 1.5-1.5"/><path d="M9 7.6c-1.3 2-1.3 9 0 12M15 7.6c1.3 2 1.3 9 0 12"/></svg>',
    christmas: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l5 6h-3l4 5h-3l4 5H5l4-5H6l4-5H7z"/><path d="M12 19v2.5"/></svg>',
  };

  var state = { session: null, range: "d28", custom: null, data: null, clients: [], timer: null, liveTimer: null, hidden: [], metric: {} };
  // Channel filter: empty means every channel is shown; otherwise only the picked ones.
  var ONLYKEY = "flii-dash-only-" + slug;
  state.only = []; store(ONLYKEY, null); // the channel filter row is gone; sections are switched in the menu

  // ---------- helpers ----------
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === "class") e.className = attrs[k];
      else if (k === "text") e.textContent = attrs[k];
      else if (k.indexOf("on") === 0) e.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== undefined) e.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function num(v, d) { return new Intl.NumberFormat(loc(), { maximumFractionDigits: d == null ? 0 : d, minimumFractionDigits: d || 0 }).format(v || 0); }
  function eur(v) { return new Intl.NumberFormat(loc(), { style: "currency", currency: "EUR", maximumFractionDigits: v >= 1000 ? 0 : 2 }).format(v || 0); }
  function pct(v) { return new Intl.NumberFormat(loc(), { style: "percent", maximumFractionDigits: 1 }).format(v || 0); }
  function iso(d) { return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10); }
  function fmtDate(s, opts) { return new Date(s + "T00:00:00").toLocaleDateString(loc(), opts || { day: "numeric", month: "short" }); }
  function fmtTime(s) { return new Date(s).toLocaleTimeString(loc(), { hour: "2-digit", minute: "2-digit" }); }

  function rangeDates(r) {
    var now = new Date(), to = new Date(now), from = new Date(now);
    if (r === "d7") from.setDate(now.getDate() - 6);
    else if (r === "d28") from.setDate(now.getDate() - 27);
    else if (r === "d90") from.setDate(now.getDate() - 89);
    else if (r === "mtd") from = new Date(now.getFullYear(), now.getMonth(), 1);
    else if (r === "lm") { from = new Date(now.getFullYear(), now.getMonth() - 1, 1); to = new Date(now.getFullYear(), now.getMonth(), 0); }
    else if (r === "custom" && state.custom) return state.custom;
    return { from: iso(from), to: iso(to) };
  }

  function api(path, opts) {
    if (DEMO) return demoApi(path);
    opts = opts || {};
    var headers = { "Content-Type": "application/json" };
    if (state.session) headers.Authorization = "Bearer " + state.session.token;
    return fetch(API + path, { method: opts.method || "GET", headers: headers, body: opts.body ? JSON.stringify(opts.body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.__status = r.status; return j; }); });
  }

  // ---------- login ----------
  function loadSession() {
    try { var s = JSON.parse(store(STORE) || "null"); if (s && s.exp > Date.now()) return s; } catch (e) {}
    return null;
  }
  function logout() { store(STORE, null); state.session = null; clearInterval(state.timer); clearInterval(state.liveTimer); renderGate(); }

  // Inloggen loopt altijd via de portal (/client/); die stuurt na verificatie terug naar deze pagina.
  var LOGIN_NAME = { ronreizen: "Club Rondreizen" };
  function toPortal() { location.replace("/client/?next=" + encodeURIComponent(location.pathname)); }
  function renderGate(message) {
    if (!DEMO && !document.documentElement.classList.contains("embedded")) return toPortal();
    document.title = "flii.app " + t("title");
    var root = document.getElementById("app");
    root.innerHTML = "";
    var user = el("input", { autocomplete: "username", autocapitalize: "none", spellcheck: "false", required: "", value: slug && slug !== "flii" ? (LOGIN_NAME[slug] || slug) : "" });
    var pin = el("input", { class: "pin", type: "password", inputmode: "numeric", pattern: "[0-9]*", maxlength: "8", autocomplete: "current-password", required: "" });
    var err = el("p", { class: "err", role: "alert", text: message || "" });
    var btn = el("button", { class: "btn block", type: "submit", text: t("login") });
    var form = el("form", { onsubmit: function (e) {
      e.preventDefault();
      btn.disabled = true; err.textContent = "";
      api("/login", { method: "POST", body: { username: user.value.trim(), pin: pin.value.trim(), client: slug } }).then(function (j) {
        btn.disabled = false;
        if (j.token) {
          state.session = { token: j.token, role: j.role, client: j.client, exp: Date.now() + 11.5 * 3600000 };
          store(STORE, JSON.stringify(state.session));
          if (j.role === "client" && j.client && j.client !== slug) { location.href = urlFor(j.client); return; }
          start();
        } else { err.textContent = j.__status === 401 ? t("bad") : t("fail"); pin.value = ""; pin.focus(); }
      }).catch(function () { btn.disabled = false; err.textContent = t("fail"); });
    } }, [
      el("label", { class: "field" }, [el("span", { text: t("user") }), user]),
      el("label", { class: "field" }, [el("span", { text: t("pin") }), pin]),
      btn, err,
    ]);
    root.appendChild(el("div", { class: "gate" }, [el("div", { class: "gate-card" }, [
      brand(), el("h1", { text: t("title") }), el("p", { class: "sub", text: t("sub") }), form,
    ])]));
    (user.value ? pin : user).focus();
  }

  function brand() {
    var w = el("span", { class: "brand-word" }, ["flii"]);
    w.insertAdjacentHTML("beforeend", '<svg class="brand-heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.7-9.6-9.2C.9 8.5 2.6 5 6 4.3c2.2-.5 4.4.6 6 2.6 1.6-2 3.8-3.1 6-2.6 3.4.7 5.1 4.2 3.6 7.5C19.5 16.3 12 21 12 21z"/></svg>');
    w.appendChild(el("span", { class: "brand-dot", text: "app" }));
    return w;
  }

  // ---------- dashboard ----------
  function start() {
    if (!slug) { slug = state.session.client || "flii"; history.replaceState(null, "", urlFor(slug)); }
    renderShell();
    if (state.session.role === "admin") api("/clients").then(function (j) { state.clients = j.clients || []; renderShell(); load(); });
    else load();
    clearInterval(state.timer); clearInterval(state.liveTimer);
    state.timer = setInterval(load, 10 * 60000);
  }

  function load() {
    var r = rangeDates(state.range);
    api("/data?client=" + encodeURIComponent(slug) + "&from=" + r.from + "&to=" + r.to).then(function (j) {
      if (j.__status === 401) return logout();
      if (j.__status === 403 || j.__status === 404) { state.data = { error: t("notFound") }; return renderBody(); }
      state.data = j; renderBody();
    }).catch(function () {});
  }

  function loadLive() {
    api("/realtime?client=" + encodeURIComponent(slug)).then(function (j) {
      var p = document.getElementById("live");
      if (!p) return;
      state.live = typeof j.active_users_30m === "number" ? j.active_users_30m : null;
      seasonBadge();
    }).catch(function () {});
  }

  function paintLive() {
    var p = document.getElementById("live");
    if (!p) return;
    if (state.live == null) { p.hidden = true; return; }
    p.hidden = false; p.querySelector("b").textContent = num(state.live);
  }

  // Client logo in the header instead of the name (the Flii dashboard keeps its name).
  var LOGO_BASE = "https://zuhxlabepqkjnyprdeub.supabase.co/storage/v1/object/public/logos/";
  var LOGOS = {
    bikefair: ["/dashboard-app/logos/bikefair.png"], "broadcast-magazine": ["broadcast-magazine.svg", "broadcast-magazine-dark.svg"], "de-buurt": ["/dashboard-app/logos/de-buurt.png"], "fc-klap": ["fc-klap.svg"],
    onelane: ["/dashboard-app/logos/onelane.png", "/dashboard-app/logos/onelane-dark.png"], ronreizen: ["/dashboard-app/logos/club-rondreizen.png"],
    stenbossong: ["stenbossong-sb.png"], theatertijd: ["theatertijd.jpg"], medialane: ["/dashboard-app/logos/medialane.png"], "uitvaart-portret": ["uitvaart-portret.png"], zo: ["zo.png"],
  };
  function clientMark(name) {
    var l = LOGOS[slug];
    if (slug === "flii") return el("span", { class: "client client-flii", title: name }, [el("img", { src: "/dashboard-app/logos/flii.png", alt: name })]);
    if (!l) return el("span", { class: "client", id: "client-name", text: name });
    var box = el("span", { class: "client client-logo logo-" + slug + (l[1] ? " has-dark" : ""), title: name });
    box.appendChild(el("img", { class: "lg-light", src: (l[0].charAt(0) === "/" ? "" : LOGO_BASE) + l[0], alt: name }));
    if (l[1]) box.appendChild(el("img", { class: "lg-dark", src: (l[1].charAt(0) === "/" ? "" : LOGO_BASE) + l[1], alt: "", "aria-hidden": "true" }));
    return box;
  }

  // ---------- shell: sidebar menu + page header ----------
  var IC = {
    total: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    video: '<rect x="3" y="5.5" width="13" height="13" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
    ga4: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.6 3.5 5.4 3.5 8.5s-1.1 5.9-3.5 8.5c-2.4-2.6-3.5-5.4-3.5-8.5S9.6 6.1 12 3.5z"/>',
    gsc: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    ads: '<path d="M4 10v4h3l6 4V6L7 10H4z"/><path d="M16.5 9a4 4 0 0 1 0 6"/>',
    social: '<circle cx="7" cy="12" r="2.5"/><circle cx="17" cy="6.5" r="2.5"/><circle cx="17" cy="17.5" r="2.5"/><path d="M9.2 10.8l5.6-3M9.2 13.2l5.6 3"/>',
    client: '<rect x="4" y="3.5" width="16" height="17" rx="2"/><path d="M8 8h2M14 8h2M8 12h2M14 12h2M10 20.5v-4h4v4"/>',
    out: '<path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14"/><path d="M10 8l-4 4 4 4M6 12h10"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    sub: '<circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/>',
  };
  var NAV_IC = { video: "total", ga4: "ga4", gsc: "gsc", geo: "gsc", ads: "ads", social: "social", facebook: "social", instagram: "social", tiktok: "social", linkedin: "social", youtube: "video" };
  function icon(k) { return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[k] || IC.sub) + "</svg>"; }
  function navItem(cls, ic, label, attrs) {
    var a = el(attrs.href ? "a" : "button", Object.assign({ class: "side-item " + cls }, attrs, attrs.href ? {} : { type: "button" }));
    a.innerHTML = icon(ic); a.appendChild(el("span", { class: "side-lbl", text: label }));
    return a;
  }
  function setDrawer(open) {
    document.body.classList.toggle("nav-open", open);
    var b = document.querySelector(".nav-toggle"); if (b) b.setAttribute("aria-expanded", String(open));
  }

  // ---------- theatre curtain: velvet pleats drawn on a canvas, swaying on scroll and draggable with the mouse ----------
  var curtain = null;
  function mountCurtain(side) {
    if (curtain && curtain.side === side) return curtainSync();
    if (curtain) curtain.stop();
    var cv = document.createElement("canvas");
    cv.className = "curtain"; cv.setAttribute("aria-hidden", "true");
    side.insertBefore(cv, side.firstChild);
    var ctx = cv.getContext("2d");
    if (!ctx) { cv.remove(); return; }
    var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var W = 0, Ws = 0, EXT = 0, fixed = false, H = 0, dpr = 1, raf = 0, last = 0, on = false, drag = null;
    // Pleats with uneven widths: f = position across the curtain (0..1), j = how far it wanders at the hem.
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var P = [], acc = 0, ws = [];
    for (var i = 0; i < 15; i++) { var w = 0.7 + rnd() * 0.65; ws.push(w); acc += w; }
    var run = 0;
    for (i = 0; i <= 15; i++) {
      P.push({ f: run / acc, j: (rnd() - 0.5) * 10, hem: rnd() * 5, tone: 0.86 + rnd() * 0.24, off: 0, v: 0, tgt: null });
      if (i < 15) run += ws[i];
    }
    function sh(t) { return Math.pow(t, 1.6); }
    // Inner edge: the cloth hangs past the menu, bulges softly and fans out over the stage towards the floor.
    function edge(t) { return Math.min(W - 2, Ws + 5 * Math.sin(Math.PI * t * 0.85) + 4 * Math.sin(t * 11 + 0.6) * (0.35 + t) + 2 * Math.sin(t * 27 + 2) * t + EXT * 0.8 * Math.pow(Math.max(0, t - 0.4) / 0.6, 1.8)); }
    // Each pleat ends a little higher towards the inner edge, where the cloth is drawn aside.
    function hemAt(p) { return H - 3 - 14 * Math.pow(p.f, 3) - p.hem * 0.6; }
    function xAt(p, y) {
      var t = y / H, R = edge(t);
      var fan = 1 + 0.07 * t * t;
      var x = -8 + p.f * (R + 8);
      x = (x - R / 2) * fan + R / 2;
      if (p.f >= 1) x = R; else if (p.f <= 0) x = -8;
      return x + p.j * t * t + p.off * sh(t);
    }
    // Velvet rendered per pixel from a height field of folds: soft light from the front left, deep shadow in the creases,
    // a sheen where the cloth turns away, folds that hang straight down.
    var img = null, offX = null;
    function fold(x, y, t) {
      var lam = 27;
      var u = x / lam + 0.12 * Math.sin(x / 80);
      var a = 6.2832 * u;
      return Math.sin(a) + 0.32 * Math.sin(2 * a + 1.3) + 0.45 * Math.sin(a * 0.31 + 0.7);
    }
    function rim(y, t) { return Ws - 1 + 1.2 * fold(Ws, y, t); }
    function draw() {
      if (!on) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); return; }
      if (!img || img.width !== W || img.height !== H) img = ctx.createImageData(W, H);
      if (!offX || offX.length !== W) offX = new Float32Array(W);
      // horizontal offset of the cloth at every column, interpolated between the pleat springs
      for (var x = 0, k = 0; x < W; x++) {
        var fx = x / Ws;
        while (k < P.length - 2 && P[k + 1].f < fx) k++;
        var a = P[k], b = P[k + 1], q = Math.max(0, Math.min(1, (fx - a.f) / ((b.f - a.f) || 1)));
        offX[x] = a.off + (b.off - a.off) * q;
      }
      var d = img.data, lastOff = P[P.length - 1].off;
      for (var y = 0; y < H; y++) {
        var t = y / H, st = sh(t), R = rim(y, t) + lastOff * st;
        var V = 0.72 + 0.38 * Math.exp(-Math.pow((t - 0.3) / 0.42, 2)) - 0.22 * Math.pow(t, 3);
        var row = y * W * 4, hPrev = fold(-1 - offX[0] * st, y, t);
        for (x = 0; x < W; x++) {
          var xe = x - offX[x] * st, h = fold(xe, y, t), hx = (h - hPrev) * 7; hPrev = h;
          var i4 = row + x * 4;
          // hem: folds that come forward hang a little lower, and the cloth lifts towards the inner edge
          var hem = H - 1 - 3 * (1 - (h + 1.8) / 3.6);
          var cover = Math.max(0, Math.min(1, R - x)) * Math.max(0, Math.min(1, hem - y));
          // shadow on the stage beside and under the cloth
          var sd = x > R - 1 ? Math.exp(-Math.max(0, x - R) / 9) : 0, sb = y > hem - 1 ? Math.exp(-Math.max(0, y - hem) / 4) : 0;
          var sa = Math.min(0.5, 0.42 * Math.max(sd, sb));
          if (cover <= 0) { d[i4] = 0; d[i4 + 1] = 0; d[i4 + 2] = 0; d[i4 + 3] = Math.round(sa * 255); continue; }
          var al = cover + (1 - cover) * sa;
          var len = Math.sqrt(1 + hx * hx), nz = 1 / len;
          var diff = Math.max(0, (0.42 * hx + 0.9) / len);
          var ao = 0.5 + 0.5 * Math.min(1, (h + 1.8) / 3.2);
          var sheen = Math.pow(1 - nz, 1.4) * 0.55;
          var turn = Math.max(0, 1 - (R - x) / 16);
          var lum = (0.16 + 0.84 * diff) * ao * V * (1 - 0.55 * turn * turn) * (x < 18 ? 0.6 + 0.4 * x / 18 : 1);
          var r = 168 * lum + 120 * sheen * V, g = 16 * lum + 30 * sheen * V, bl = 32 * lum + 36 * sheen * V;
          var cf = cover / al; d[i4] = Math.min(255, r * cf); d[i4 + 1] = g * cf; d[i4 + 2] = bl * cf; d[i4 + 3] = Math.round(al * 255);
        }
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.putImageData(img, 0, 0);
    }
    function size() {
      // The pelmet ends exactly where the header with its row of lights ends.
      var tp = document.querySelector(".top");
      if (tp) document.documentElement.style.setProperty("--hdr", tp.offsetHeight + 14 + "px");
      var w = side.clientWidth;
      if (!w) return;
      // On wide screens the menu stays put, so the curtain may hang over its edge; in the mobile drawer it stays inside.
      fixed = getComputedStyle(side).position !== "fixed";
      var h = fixed ? window.innerHeight : side.clientHeight;
      EXT = fixed ? 10 : 0;
      if (w + EXT !== W || h !== H || w !== Ws) { Ws = fixed ? w : w - 1; W = w + EXT; H = h; cv.width = W; cv.height = H; cv.style.width = W + "px"; cv.style.height = H + "px"; }
      cv.style.position = fixed ? "fixed" : "absolute";
      side.style.background = fixed && on ? "transparent" : "";
      cv.style.left = fixed ? side.getBoundingClientRect().left + "px" : "0";
      cv.style.transform = fixed ? "" : "translateY(" + side.scrollTop + "px)";
      draw();
    }
    function energy() { var s = 0; P.forEach(function (p) { s += Math.abs(p.off) + Math.abs(p.v) * 0.2; }); return s; }
    function tick(now) {
      raf = 0;
      var dt = Math.min(0.033, (now - (last || now)) / 1000 || 0.016); last = now;
      for (var s = 0; s < 2; s++) {
        var h = dt / 2;
        for (var i = 0; i < P.length; i++) {
          var p = P[i], l = P[i - 1] ? P[i - 1].off : p.off, r = P[i + 1] ? P[i + 1].off : p.off;
          var a = (p.tgt != null ? -160 * (p.off - p.tgt) - 18 * p.v : -26 * p.off - 3.2 * p.v) + 36 * (l + r - 2 * p.off);
          p.v += a * h; p.off += p.v * h;
        }
      }
      draw();
      if (drag || energy() > 0.4) raf = requestAnimationFrame(tick);
      else { P.forEach(function (p) { p.off = 0; p.v = 0; }); last = 0; draw(); }
    }
    function kick() { if (!raf && on && !still) { last = 0; raf = requestAnimationFrame(tick); } }
    var tops = new WeakMap();
    function onScroll(ev) {
      var el = ev.target === document ? document.scrollingElement : ev.target;
      if (el === side) { if (!fixed) cv.style.transform = "translateY(" + side.scrollTop + "px)"; return; }
      if (!on || still || !el || el.scrollTop == null) return;
      var prev = tops.get(el), cur = el.scrollTop; tops.set(el, cur);
      if (prev == null) return;
      var d = Math.max(-50, Math.min(50, cur - prev));
      P.forEach(function (p, i) { p.v += d * 0.55 * (0.65 + 0.35 * Math.sin(i * 1.7 + cur * 0.01)); p.v = Math.max(-60, Math.min(60, p.v)); });
      kick();
    }
    function onDown(ev) {
      if (!on || still || ev.button !== 0 || ev.pointerType === "touch") return;
      if (ev.target.closest && ev.target.closest("a,button,input,select,label,.side-item,.side-cat,.side-ic,.sw,.side-top")) return;
      var r = side.getBoundingClientRect(), y = ev.clientY - r.top, t = Math.max(0.2, y / H);
      drag = { x: ev.clientX, y: y, s: sh(t), w: P.map(function (p) { var dx = xAt(p, y) - (ev.clientX - r.left); return Math.exp(-dx * dx / 2600); }), b: P.map(function (p) { return p.off; }) };
      side.classList.add("dragging");
      try { side.setPointerCapture(ev.pointerId); } catch (e) {}
      ev.preventDefault();
    }
    function onMove(ev) {
      if (!drag) return;
      var dx = Math.max(-80, Math.min(80, ev.clientX - drag.x));
      P.forEach(function (p, i) { p.tgt = drag.b[i] + dx * drag.w[i] / drag.s; });
      kick();
    }
    function onUp() {
      if (!drag) return;
      drag = null; side.classList.remove("dragging");
      P.forEach(function (p) { p.tgt = null; });
      kick();
    }
    var ro = window.ResizeObserver ? new ResizeObserver(size) : null;
    if (ro) ro.observe(side); window.addEventListener("resize", size);
    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    side.addEventListener("pointerdown", onDown);
    side.addEventListener("pointermove", onMove);
    side.addEventListener("pointerup", onUp);
    side.addEventListener("pointercancel", onUp);
    curtain = {
      side: side,
      sync: function () {
        on = document.documentElement.getAttribute("data-season") === "theater";
        side.classList.toggle("has-curtain", on);
        size();
      },
      stop: function () {
        if (raf) cancelAnimationFrame(raf);
        if (ro) ro.disconnect();
        window.removeEventListener("resize", size);
        document.removeEventListener("scroll", onScroll, { capture: true });
        cv.remove();
      }
    };
    curtainSync();
  }
  function curtainSync() { if (curtain) curtain.sync(); }

  function renderShell() {
    var root = document.getElementById("app");
    root.innerHTML = "";
    var name = (state.data && state.data.client && state.data.client.name) || slug;

    var side = el("aside", { class: "side", id: "side", "aria-label": t("navMenu") });
    var sideTop = el("div", { class: "side-top" }, [brand()]);
    var closeBtn = el("button", { type: "button", class: "side-close", "aria-label": t("navClose"), onclick: function () { setDrawer(false); } });
    closeBtn.innerHTML = icon("close"); sideTop.appendChild(closeBtn);
    side.appendChild(sideTop);
    mountCurtain(side);
    side.appendChild(el("nav", { class: "side-nav", id: "side-nav" }));
    if (state.session.role === "admin" && state.clients.length) {
      side.appendChild(el("div", { class: "side-label", text: t("navClients") }));
      side.appendChild(el("nav", { class: "side-nav side-clients" }, [navItem("", "total", t("navOverview"), { href: "/admin/overzicht/" })].concat(state.clients.map(function (c) {
        var cur = c.slug === slug;
        return navItem(cur ? "on" : "", "client", c.name, { href: urlFor(c.slug), "aria-current": cur ? "page" : null });
      }))));
    }
    var langBtn = el("button", { class: "ghost", type: "button", title: lang === "nl" ? "English" : "Nederlands", text: lang === "nl" ? "EN" : "NL", onclick: function () { lang = lang === "nl" ? "en" : "nl"; store(LANGKEY, lang); document.documentElement.lang = lang; renderShell(); renderBody(); } });
    var out = null;
    if (!DEMO) { out = el("button", { class: "ghost icon-btn", type: "button", title: t("logout"), "aria-label": t("logout"), onclick: logout }); out.innerHTML = icon("out"); }

    var toggle = el("button", { type: "button", class: "nav-toggle", "aria-label": t("navMenu"), "aria-expanded": "false", "aria-controls": "side", onclick: function () { setDrawer(!document.body.classList.contains("nav-open")); } });
    toggle.innerHTML = icon("menu");
    var head = el("header", { class: "top" }, [el("div", { class: "top-in" }, [
      toggle,
      el("div", { class: "page-title" }, [clientMark(name)]),
      el("span", { class: "spacer" }),
      el("div", { class: "ctrl" }, [datePicker(), modeMenu(), langBtn, out]),
    ])]);

    var page = el("div", { class: "page" }, [head, el("main", { id: "main" }, [el("div", { class: "loading", text: t("loading") })]), el("div", { class: "page-upd", id: "page-upd" })]);
    var f = el("footer", null, []);
    f.appendChild(el("div", null, [el("div", { class: "built" }, [el("span", { class: "shine", text: "built by" }), brand()])]));
    page.appendChild(f);
    root.appendChild(el("div", { class: "shell" }, [side, el("div", { class: "scrim", onclick: function () { setDrawer(false); } }), page]));
    document.body.setAttribute("data-tab", "results");
    seasonBadge();
    if (state.data && !state.data.error) paintNav(state.data);
  }

  // Menu items follow the sections on the page, grouped by category; each one can be switched off
  // (hidden on the page, remembered per dashboard). The item in view is marked.
  var NAV_CAT = { video: "catOverview", total: "catOverview", social: "catSocial", facebook: "catSocial", instagram: "catSocial", youtube: "catSocial", tiktok: "catSocial", linkedin: "catSocial", ga4: "catWeb", gsc: "catSearch", geo: "catSearch", ads: "catCampaigns" };
  var CAT_ORDER = ["catWeb", "catSocial", "catSearch", "catCampaigns"], navOpen = {};
  function offKey() { return "flii-dash-off:" + slug; }
  function offSet() { try { return JSON.parse(store(offKey()) || "[]"); } catch (e) { return []; } }
  function applyOff() {
    var off = offSet(), main = document.getElementById("main");
    if (!main) return;
    Array.prototype.forEach.call(main.querySelectorAll("[data-sec]"), function (sec) { sec.classList.toggle("sec-off", off.indexOf(sec.getAttribute("data-sec")) >= 0); });
    Array.prototype.forEach.call(main.querySelectorAll(".grp-sec"), function (g) {
      var subs = g.querySelectorAll("section[data-sec]"), on = 0;
      Array.prototype.forEach.call(subs, function (x) { if (!x.classList.contains("sec-off")) on++; });
      if (subs.length && !on) g.classList.add("sec-off");
    });
  }
  function setOff(keys, off) {
    var cur = offSet().filter(function (k) { return keys.indexOf(k) < 0; });
    if (off) cur = cur.concat(keys);
    store(offKey(), cur.length ? JSON.stringify(cur) : null);
    applyOff(); paintNav(state.data); spy();
  }
  function sw(on, keys, label) {
    var b = el("span", { class: "sw" + (on ? " on" : ""), role: "switch", tabindex: "0", "aria-checked": String(on), "aria-label": t("navShow") + ": " + label, title: t("navShow") });
    function flip(e) { e.preventDefault(); e.stopPropagation(); setOff(keys, on); }
    b.addEventListener("click", flip);
    b.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") flip(e); });
    return b;
  }
  function paintNav(d) {
    var nav = document.getElementById("side-nav"), main = document.getElementById("main");
    if (!nav || !main || !d) return;
    nav.innerHTML = "";
    var ups = Object.keys(d.updated || {}).map(function (k) { return d.updated[k]; }).filter(Boolean).sort();
    var upd = document.getElementById("page-upd");
    if (upd) upd.textContent = ups.length ? t("updated") + " " + fmtDate(ups[ups.length - 1].slice(0, 10), { day: "numeric", month: "short" }) + ", " + fmtTime(ups[ups.length - 1]) : "";
    function label(sec) { var h = sec.querySelector(".ttl") || sec.querySelector("h2"); return h ? h.textContent.trim() : sec.getAttribute("data-sec"); }
    // Collect the sections in page order, then group them by category (categories keep the order they first appear in).
    var items = [];
    Array.prototype.forEach.call(main.children, function (sec) {
      var key = sec.getAttribute("data-sec");
      if (!key) return;
      if (sec.classList.contains("grp-sec")) Array.prototype.forEach.call(sec.querySelectorAll("section[data-sec]"), function (sub) { items.push({ key: sub.getAttribute("data-sec"), sec: sub, cat: "catSocial", ic: "social" }); });
      else items.push({ key: key, sec: sec, cat: NAV_CAT[sec.getAttribute("data-src") || key] || NAV_CAT[key] || "catOverview", ic: NAV_IC[key] || "total" });
    });
    var off = offSet(), byCat = {};
    items.forEach(function (it) { (byCat[it.cat] = byCat[it.cat] || []).push(it); });
    function itemEl(it) {
      var on = off.indexOf(it.key) < 0;
      var a = navItem(on ? "" : "off", it.ic, label(it.sec), { "data-go": it.key, onclick: function () { if (on) go(it.sec); } });
      a.appendChild(sw(on, [it.key], label(it.sec)));
      return a;
    }
    (byCat.catOverview || []).forEach(function (it) { nav.appendChild(itemEl(it)); });
    CAT_ORDER.forEach(function (c) {
      var list = byCat[c];
      if (!list) return;
      var keys = list.map(function (it) { return it.key; }), open = !!navOpen[c];
      var anyOn = list.some(function (it) { return off.indexOf(it.key) < 0; });
      var box = el("div", { class: "side-items", hidden: open ? null : "" });
      var head = el("button", { type: "button", class: "side-cat" + (open ? " open" : ""), "aria-expanded": String(open), "data-cat": c, onclick: function () {
        navOpen[c] = !navOpen[c]; box.hidden = !navOpen[c]; head.classList.toggle("open", navOpen[c]); head.setAttribute("aria-expanded", String(navOpen[c])); spy();
      } });
      head.innerHTML = '<svg class="cat-chev" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
      head.appendChild(el("span", { class: "cat-lbl", text: t(c) }));
      head.appendChild(sw(anyOn, keys, t(c)));
      nav.appendChild(head);
      list.forEach(function (it) { box.appendChild(itemEl(it)); });
      nav.appendChild(box);
    });
    spy();
  }
  function go(sec) {
    setDrawer(false);
    var y = sec.getBoundingClientRect().top + window.scrollY - ((document.querySelector(".top") || {}).offsetHeight || 0) - 12;
    window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
  }
  function spy() {
    var items = document.querySelectorAll("#side-nav .side-item"), main = document.getElementById("main");
    if (!items.length || !main) return;
    var line = ((document.querySelector(".top") || {}).offsetHeight || 0) + 40, cur = null;
    Array.prototype.forEach.call(items, function (it) {
      var sec = main.querySelector('[data-sec="' + it.getAttribute("data-go") + '"]');
      if (sec && !it.classList.contains("off") && sec.getBoundingClientRect().top <= line) cur = it;
    });
    var live = Array.prototype.filter.call(items, function (it) { return !it.classList.contains("off"); });
    if (!cur) cur = live[0] || null;
    if (live.length && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = live[live.length - 1];
    Array.prototype.forEach.call(items, function (it) { it.classList.toggle("on", it === cur); });
    // a folded category lights up when the section in view sits inside it
    Array.prototype.forEach.call(document.querySelectorAll("#side-nav .side-cat"), function (h) {
      var box = h.nextElementSibling;
      h.classList.toggle("on", !!(cur && box && box.hidden && box.contains(cur)));
    });
  }
  var spyRaf = 0;
  addEventListener("scroll", function () { if (!spyRaf) spyRaf = requestAnimationFrame(function () { spyRaf = 0; spy(); }); }, { passive: true });
  addEventListener("keydown", function (e) { if (e.key === "Escape" && document.body.classList.contains("nav-open")) setDrawer(false); });

  var CHEVRON = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

  // Client switcher for admins, styled like the rest of the page.
  function clientMenu(name) {
    var wrap = el("div", { class: "cm" });
    var btn = el("button", { type: "button", class: "cm-btn", "aria-haspopup": "listbox", "aria-expanded": "false" }, [clientMark(name)]);
    btn.insertAdjacentHTML("beforeend", CHEVRON);
    var list = el("div", { class: "cm-pop", role: "listbox", "aria-label": "Client", hidden: "" }, state.clients.map(function (c) {
      var cur = c.slug === slug;
      return el("a", { class: "cm-item" + (cur ? " on" : ""), role: "option", "aria-selected": String(cur), href: urlFor(c.slug) }, [el("span", { class: "cm-dot" }), c.name]);
    }));
    function close(e) { if (!e || !wrap.contains(e.target)) { list.hidden = true; btn.setAttribute("aria-expanded", "false"); document.removeEventListener("click", close); document.removeEventListener("keydown", esc); } }
    function esc(e) { if (e.key === "Escape") { close(); btn.focus(); } }
    btn.addEventListener("click", function () {
      var open = list.hidden;
      list.hidden = !open; btn.setAttribute("aria-expanded", String(open));
      if (open) {
        var on = list.querySelector(".on"); if (on) on.scrollIntoView({ block: "nearest" });
        setTimeout(function () { document.addEventListener("click", close); document.addEventListener("keydown", esc); }, 0);
      } else close();
    });
    wrap.appendChild(btn); wrap.appendChild(list);
    return wrap;
  }

  var SANTA = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><ellipse cx="12" cy="13.3" rx="5.7" ry="4.6" fill="#f5cfb4"/><circle cx="8.7" cy="14.4" r="1.1" fill="#ec9c8f" opacity=".6"/><circle cx="15.3" cy="14.4" r="1.1" fill="#ec9c8f" opacity=".6"/><circle cx="10" cy="12.7" r=".75" fill="#3a2a22"/><circle cx="14" cy="12.7" r=".75" fill="#3a2a22"/><path d="M6.1 14Q6.2 22.7 12 23.1q5.8-.4 5.9-9.1-1.9 3-5.9 3t-5.9-3z" fill="#fff"/><path d="M9 16.7q3-2.1 6 0-3 1.4-6 0z" fill="#e9eef2"/><circle cx="12" cy="15.3" r="1" fill="#e58f80"/><path d="M5.6 9Q6.6 2 12.4 2q4.6 0 6.6 3.6l2.4 3.4-2.6.4L17.9 9z" fill="#d42a2a" stroke="#fff" stroke-width=".9" stroke-linejoin="round"/><rect x="4.4" y="8.2" width="15.2" height="3.2" rx="1.6" fill="#fff"/><circle cx="21.2" cy="9.6" r="1.9" fill="#fff"/></svg>';
  var MODE_ICON = { light: SUN, dark: MOON, christmas: '<span class="emoji-ic">\uD83C\uDF85</span>', halloween: '<span class="emoji-ic">\uD83C\uDF83</span>', theater: '<span class="emoji-ic">\uD83C\uDFAD</span>' };
  // One button: each tap moves to the next mode (light, dark, christmas).
  function modeMenu() {
    var next = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
    var names = { light: t("mLight"), dark: t("mDark"), christmas: t("sChristmas"), halloween: t("sHalloween"), theater: t("sTheater") };
    var btn = el("button", { type: "button", class: "ghost icon-btn", "aria-label": t("mode") + ": " + names[mode], title: t("mode") + ": " + names[mode], onclick: function () {
      mode = next; store(MODEKEY, mode); applyTheme(); renderShell(); renderBody();
    } });
    btn.innerHTML = MODE_ICON[mode];
    return btn;
  }


  var CAL_ICON ='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';

  function datePicker() {
    var wrap = el("div", { class: "cal" });
    var active = state.range === "custom" && state.custom;
    var btn = el("button", { type: "button", class: "ghost cal-btn" + (active ? " on" : ""), "aria-haspopup": "dialog", "aria-expanded": "false", "aria-label": t("custom"), title: t("custom") });
    btn.innerHTML = CAL_ICON;
    btn.appendChild(el("span", { text: active ? fmtDate(state.custom.from) + " / " + fmtDate(state.custom.to) : t(state.range) }));
    var r = rangeDates(state.range);
    var today = iso(new Date());
    var sel = { from: r.from, to: r.to };
    var pending = state.range;
    // Quick ranges at the top of the picker; they fill the calendar, Apply confirms.
    var seg = el("div", { class: "seg cal-seg", role: "group" });
    function paintSeg() {
      seg.innerHTML = "";
      ["d7", "d28", "d90", "mtd", "lm"].forEach(function (k) {
        seg.appendChild(el("button", { type: "button", "aria-pressed": String(pending === k), text: t(k), onclick: function () {
          pending = k; var q = rangeDates(k); sel = { from: q.from, to: q.to };
          view = new Date(q.to + "T00:00:00"); view.setDate(1); err.textContent = ""; paintCal();
        } }));
      });
    }
    var f = el("div", { class: "cal-val" });
    var tt = el("div", { class: "cal-val" });
    function show(node, ds, other) { node.textContent = ds ? fmtDate(ds, { day: "numeric", month: "short", year: "numeric" }) : "-"; node.classList.toggle("active", !!other); }
    var err = el("p", { class: "err" });
    // Month view(s): first tap sets the start, second tap the end.
    var view = new Date(r.to + "T00:00:00"); view.setDate(1);
    var months = el("div", { class: "cal-months" });
    function two() { return window.innerWidth >= 720; }
    function monthGrid(y, m) {
      var first = new Date(y, m, 1), lead = (first.getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
      var title = first.toLocaleDateString(loc(), { month: "long", year: "numeric" });
      var wd = []; for (var i = 0; i < 7; i++) wd.push(el("span", { class: "cal-wd", text: new Date(2024, 0, 1 + i).toLocaleDateString(loc(), { weekday: "narrow" }) }));
      var cells = [];
      for (var k = 0; k < lead; k++) cells.push(el("span", { class: "cal-day empty" }));
      for (var dd = 1; dd <= days; dd++) (function (ds) {
        var c = "cal-day";
        if (ds > today) c += " off";
        if (ds === today) c += " today";
        if (sel.from && sel.to && ds > sel.from && ds < sel.to) c += " in";
        if (ds === sel.from) c += " start";
        if (ds === sel.to) c += " end";
        if (sel.from && sel.to && sel.from !== sel.to && (ds === sel.from || ds === sel.to)) c += " edge";
        cells.push(el("button", { type: "button", class: c, text: String(Number(ds.slice(8))), disabled: ds > today ? "" : null, "aria-label": fmtDate(ds, { day: "numeric", month: "long", year: "numeric" }), onclick: function () { pickDay(ds); } }));
      })(iso(new Date(y, m, dd)));
      return el("div", { class: "cal-month" }, [el("div", { class: "cal-title", text: title }), el("div", { class: "cal-grid" }, wd.concat(cells))]);
    }
    function paintCal() {
      paintSeg();
      months.innerHTML = "";
      var base = new Date(view);
      if (two()) { var prev = new Date(base); prev.setMonth(prev.getMonth() - 1); months.appendChild(monthGrid(prev.getFullYear(), prev.getMonth())); }
      months.appendChild(monthGrid(base.getFullYear(), base.getMonth()));
      show(f, sel.from, sel.from && !sel.to); show(tt, sel.to, false);
      nextBtn.disabled = iso(new Date(view.getFullYear(), view.getMonth() + 1, 1)) > today;
    }
    function pickDay(ds) {
      err.textContent = "";
      pending = "custom";
      if (!sel.from || sel.to) { sel = { from: ds, to: null }; }
      else if (ds < sel.from) { sel = { from: ds, to: sel.from }; }
      else sel.to = ds;
      paintCal();
    }
    function shiftMonth(n) { view.setMonth(view.getMonth() + n); paintCal(); }
    var prevBtn = el("button", { type: "button", class: "cal-nav", "aria-label": "<", onclick: function () { shiftMonth(-1); } });
    var nextBtn = el("button", { type: "button", class: "cal-nav", "aria-label": ">", onclick: function () { shiftMonth(1); } });
    prevBtn.innerHTML = CHEVRON; nextBtn.innerHTML = CHEVRON;
    var pop = el("div", { class: "cal-pop", role: "dialog", "aria-label": t("custom"), hidden: "" }, [
      seg,
      el("div", { class: "cal-fields" }, [
        el("div", { class: "field" }, [el("span", { text: t("from") }), f]),
        el("div", { class: "field" }, [el("span", { text: t("to") }), tt]),
      ]),
      el("div", { class: "cal-body" }, [prevBtn, months, nextBtn]),
      el("button", { class: "btn block", type: "button", text: t("apply"), onclick: function () {
        if (pending !== "custom") { state.range = pending; state.custom = null; renderShell(); renderBody(true); load(); return; }
        var a = sel.from, b = sel.to || sel.from;
        var days = (Date.parse(b) - Date.parse(a)) / 86400000;
        if (!a || !b || !(days >= 0) || days > 399 || b > today) { err.textContent = t("badRange"); return; }
        state.custom = { from: a, to: b }; state.range = "custom"; renderShell(); renderBody(true); load();
      } }),
      err,
    ]);
    paintCal();
    function close(e) { if ((e.composedPath ? e.composedPath() : [e.target]).indexOf(wrap) < 0 && !wrap.contains(e.target)) { pop.hidden = true; btn.setAttribute("aria-expanded", "false"); document.removeEventListener("click", close); } }
    btn.addEventListener("click", function () {
      var open = pop.hidden;
      pop.hidden = !open; btn.setAttribute("aria-expanded", String(open));
      if (open) { paintCal(); pop.style.top = window.innerWidth < 720 ? (btn.getBoundingClientRect().bottom + 8) + "px" : ""; }
      if (open) setTimeout(function () { document.addEventListener("click", close); }, 0);
    });
    wrap.appendChild(btn); wrap.appendChild(pop);
    return wrap;
  }

  function delta(cur, prev, good) {
    if (!prev) return el("div", { class: "delta", text: " " });
    var ch = (cur - prev) / prev;
    var cls = "delta";
    if (good && Math.abs(ch) >= 0.005) cls += (ch > 0) === (good === "up") ? " up" : " down";
    var sign = ch > 0 ? "+" : "";
    return el("div", { class: cls, title: t("vs"), text: sign + pct(ch) });
  }
  // Previous period line under each scorecard: its value and dates.
  function prevLine(prevVal) {
    var pv = state.data && state.data.previous;
    if (prevVal == null || !pv) return null;
    return el("div", { class: "cmp" }, ["vs " + prevVal, el("span", { text: fmtDate(pv.from) + " / " + fmtDate(pv.to) })]);
  }
  function kpi(label, value, cur, prev, good, onSelect, selected, color, prevVal) {
    var attrs = { class: "kpi" + (onSelect ? " pick" : "") + (selected ? " on" : "") };
    if (onSelect) { attrs.type = "button"; attrs["aria-pressed"] = String(!!selected); attrs.onclick = onSelect; }
    var node = el(onSelect ? "button" : "div", attrs, [el("div", { class: "lbl" }, [el("i", { class: "sw" }), label]), el("div", { class: "val", text: value }), delta(cur, prev, good), prev ? prevLine(prevVal) : null]);
    if (color) node.style.setProperty("--c", color);
    return node;
  }

  // Fold a category or channel in or out; remembered per viewer and per client.
  var FOLDKEY = "flii-dash-fold-" + slug;
  function folds() { try { return JSON.parse(store(FOLDKEY) || "[]") || []; } catch (e) { return []; } }
  function foldBtn(key, label, box) {
    var on = folds().indexOf(key) >= 0;
    if (on) box.classList.add("folded");
    var b = el("button", { type: "button", class: "fold-btn", "aria-expanded": String(!on), title: t(on ? "unfold" : "fold"), "aria-label": label + ": " + t(on ? "unfold" : "fold") });
    b.innerHTML = CHEVRON;
    b.addEventListener("click", function () {
      var f = folds(), i = f.indexOf(key), now = i < 0;
      if (now) f.push(key); else f.splice(i, 1);
      store(FOLDKEY, JSON.stringify(f));
      box.classList.toggle("folded", now);
      b.setAttribute("aria-expanded", String(!now)); b.title = t(now ? "unfold" : "fold"); b.setAttribute("aria-label", label + ": " + b.title);
    });
    return b;
  }

  // Header: title with its fold chevron on the left, move arrows on the right, update time underneath.
  function foldable(h2, key, label, box) {
    var b = foldBtn(key, label, box);
    h2.appendChild(b);
    h2.classList.add("foldable");
    h2.addEventListener("click", function (e) { if (!b.contains(e.target)) b.click(); });
  }
  function section(title, updated, kids, key, mv, alias) {
    var h2 = el("h2", null, [el("span", { class: "dot" }), el("span", { class: "ttl" }, [title])]);
    var head = el("div", { class: "sec-head" }, [h2]);
    if (mv) head.appendChild(mv);
    if (updated) head.appendChild(el("span", { class: "meta", text: t("updated") + " " + fmtTime(updated) }));
    var sec = el("section", { class: "section", "data-sec": key || null }, [head].concat(kids));
    if (key) foldable(h2, key, typeof title === "string" ? title : key, sec);
    if (alias) sec.setAttribute("data-src", alias);
    return sec;
  }

  // Charts draw at the real container width so text never stretches.
  // One or more series. With several, each line gets its own scale so different units stay readable.
  function chart(dates, series) {
    var box = el("div", { class: "chart-box" });
    var tip = null;
    var multi = series.length > 1;
    function niceTop(vals) { var max = Math.max.apply(null, vals.concat([0])) || 1; var step = Math.pow(10, Math.floor(Math.log10(max))); return Math.ceil(max / step) * step; }
    function draw() {
      var W = Math.max(260, box.clientWidth || 600), H = 180, P = { l: multi ? 8 : 44, r: multi ? 8 : 10, t: 10, b: 22 };
      var x = function (i) { return P.l + (dates.length > 1 ? (i * (W - P.l - P.r)) / (dates.length - 1) : (W - P.l - P.r) / 2); };
      var yAt = function (v, top) { return P.t + (H - P.t - P.b) * (1 - v / top); };
      var tops = series.map(function (s) { return niceTop(s.values); });
      var top = tops[0], format = series[0].fmt;
      var y = function (v) { return yAt(v, top); };
      var svg = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H + '" role="img">';
      [0, 0.5, 1].forEach(function (f) { var yy = y(top * f); svg += '<line class="grid" x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + yy + '" y2="' + yy + '"/>' + (multi ? "" : '<text class="axis" x="' + (P.l - 6) + '" y="' + (yy + 3) + '" text-anchor="end">' + format(top * f, true) + "</text>"); });
      var ticks = Math.min(W < 420 ? 3 : 6, dates.length);
      for (var k = 0; k < ticks; k++) {
        var i = Math.round((k * (dates.length - 1)) / Math.max(1, ticks - 1));
        var anchor = k === 0 ? "start" : k === ticks - 1 ? "end" : "middle";
        svg += '<text class="axis" x="' + x(i) + '" y="' + (H - 6) + '" text-anchor="' + anchor + '">' + fmtDate(dates[i]) + "</text>";
      }
      series.forEach(function (s, n) {
        var pts = s.values.map(function (v, i) { return x(i).toFixed(1) + "," + yAt(v, tops[n]).toFixed(1); }).join(" ");
        if (!multi) svg += '<polygon class="area" points="' + x(0) + "," + y(0) + " " + pts + " " + x(dates.length - 1) + "," + y(0) + '"/>';
        svg += '<polyline class="line' + (s.dash ? " dash" : "") + '" style="stroke:' + s.color + '" points="' + pts + '"/>';
      });
      svg += '<rect class="hit" x="0" y="0" width="' + W + '" height="' + H + '"/></svg>';
      box.innerHTML = svg;
      var node = box.firstChild;
      function move(ev) {
        var p = ev.touches ? ev.touches[0] : ev, b = node.getBoundingClientRect();
        var rel = ((p.clientX - b.left) / b.width) * W;
        var i = Math.max(0, Math.min(dates.length - 1, Math.round(((rel - P.l) / (W - P.l - P.r)) * (dates.length - 1))));
        if (!tip) { tip = el("div", { class: "tip" }); document.body.appendChild(tip); }
        tip.innerHTML = "";
        tip.appendChild(el("div", { class: "tip-d", text: fmtDate(dates[i], { weekday: "short", day: "numeric", month: "short" }) }));
        series.forEach(function (s) { var r = el("div", { class: "tip-r" }, [el("i", { class: "sw" }), (multi ? s.label + "  " : "") + s.fmt(s.values[i])]); r.style.setProperty("--c", s.color); tip.appendChild(r); });
        tip.style.left = Math.min(window.innerWidth - tip.offsetWidth - 8, p.clientX + 12) + "px"; tip.style.top = (p.clientY - tip.offsetHeight - 10) + "px";
      }
      function leave() { if (tip) { tip.remove(); tip = null; } }
      node.addEventListener("mousemove", move); node.addEventListener("touchmove", move, { passive: true });
      node.addEventListener("mouseleave", leave); node.addEventListener("touchend", leave);
    }
    requestAnimationFrame(draw);
    if (window.ResizeObserver) { var last = 0; new ResizeObserver(function () { if (box.clientWidth && Math.abs(box.clientWidth - last) > 4) { last = box.clientWidth; draw(); } }).observe(box); }
    return box;
  }

  function table(cols, rows) {
    if (!rows.length) return el("div", { class: "empty", text: t("none") });
    var thead = el("thead", null, [el("tr", null, cols.map(function (c) { return el("th", { class: c.n ? "n" : "", text: c.label }); }))]);
    var tbody = el("tbody", null, rows.map(function (r) { return el("tr", null, cols.map(function (c) { var v = c.get(r); return el("td", { class: c.n ? "n" : c.name ? "name" : "" }, [v instanceof Node ? v : String(v)]); })); }));
    return el("div", { class: "tbl-wrap" }, [el("table", null, [thead, tbody])]);
  }

  // Long lists show the first rows; the rest opens on request and stays open while the page re-renders.
  function longTable(key, cols, rows, n) {
    n = n || 10;
    state.open = state.open || {};
    if (rows.length <= n) return table(cols, rows);
    var open = !!state.open[key];
    var wrap = el("div", null, [table(cols, open ? rows : rows.slice(0, n))]);
    wrap.appendChild(el("button", { type: "button", class: "more", "aria-expanded": String(open), onclick: function () {
      state.open[key] = !open;
      wrap.replaceWith(longTable(key, cols, rows, n));
    } }, [open ? t("showLess") : t("showAll") + " (" + num(rows.length) + ")"]));
    return wrap;
  }
  function nameCell(name, tag) { return el("div", null, [el("div", { text: name }), tag ? el("span", { class: "tag", text: tag }) : null]); }

  // ---------- results per post ----------
  var POST_COLS = {
    facebook: [["views", "views"], ["reach", "reach"], ["interactions", "inter"], ["clicks", "clicks"]],
    instagram: [["views", "views"], ["reach", "reach"], ["interactions", "inter"], ["shares", "shares"]],
    tiktok: [["views", "views"], ["interactions", "inter"], ["shares", "shares"]],
    youtube: [["views", "views"], ["watch_minutes", "watch"], ["interactions", "inter"]],
  };
  function postCell(p) {
    var th = p.thumb ? el("img", { class: "th", src: p.thumb, alt: "", loading: "lazy", referrerpolicy: "no-referrer", onerror: function () { this.replaceWith(el("span", { class: "th" })); } }) : el("span", { class: "th" });
    var cap = el("span", { class: "cap", text: p.name || t(p.type === "STORY" ? "story" : p.source === "youtube" || p.source === "tiktok" ? "video1" : "post") });
    var when = el("span", { class: "dt", text: fmtDate(p.date, { day: "numeric", month: "short", year: "numeric" }) });
    var body = el("span", { class: "pb" }, [cap, when]);
    var inner = [th, body];
    return p.url ? el("a", { class: "post", href: p.url, target: "_blank", rel: "noopener noreferrer" }, inner) : el("div", { class: "post" }, inner);
  }
  // Below the full results: the organic part per post, and the paid part per ad that promoted those posts.
  var cardOf = function (title, key, cols, rows) { return el("div", { class: "card posts" }, [el("div", { class: "sec-head" }, [el("h2", { text: title })]), longTable(key, cols, rows)]); };
  var fig = function (v) { return v == null ? "-" : num(v); };
  function organicCard(rows, key) {
    return cardOf(t("perPost"), key, [
      { label: t("post"), name: 1, get: postCell },
      { label: t("reach"), n: 1, get: function (r) { return fig(r.organic_reach != null ? r.organic_reach : r.reach); } },
      { label: t("views"), n: 1, get: function (r) { return fig(r.organic_views != null ? r.organic_views : r.views); } },
    ], rows);
  }
  function adsCard(ads, key) {
    return cardOf(t("perAd"), key, [
      { label: t("ad"), name: 1, get: function (a) { return nameCell(a.name || a.id, a.campaign || ""); } },
      { label: t("reach"), n: 1, get: function (a) { return fig(a.paid_reach); } },
      { label: t("views"), n: 1, get: function (a) { return fig(a.paid_views); } },
    ], ads);
  }
  // Ads that promoted these posts (Meta boosts), or for YouTube the Google Ads video ads.
  function adsFor(d, rows, src) {
    if (src === "youtube") return (d.ads || []).filter(function (a) { return a.source === "google_ads" && (a.cost > 0 || a.impressions > 0); })
      .map(function (a) { return { id: a.id, name: adName(a), campaign: a.campaign, paid_reach: null, paid_views: a.video_views }; });
    var ids = {}; rows.forEach(function (r) { ids[String(r.id)] = 1; });
    return mergeAds((d.promo_ads || []).filter(function (a) { return ids[String(a.post)]; }));
  }
  // The same ad runs in several ad sets (prospecting, remarketing); one row per ad name and campaign.
  function mergeAds(list) {
    var by = {}, out = [];
    list.forEach(function (a) {
      var k = (a.name || a.id) + "|" + (a.campaign || "");
      if (!by[k]) { by[k] = { id: a.id, name: a.name, campaign: a.campaign, paid_reach: 0, paid_views: 0 }; out.push(by[k]); }
      by[k].paid_reach += a.paid_reach || 0; by[k].paid_views += a.paid_views || 0;
    });
    return out.sort(function (x, y) { return y.paid_views - x.paid_views; });
  }
  function breakdownCards(d, rows, src, key) {
    var ads = adsFor(d, rows, src);
    return ads.length ? [organicCard(rows, "org-" + key), adsCard(ads, "ads-" + key)] : [];
  }
  function postsCard(d, src) {
    var rows = (d.posts || []).filter(function (p) { return p.source === src; });
    var video = src === "youtube" || src === "tiktok";
    var cols = [{ label: t(video ? "video1" : "post"), name: 1, get: postCell }];
    if (src === "instagram") cols.push({ label: t("ptype"), get: function (r) { return t(r.type === "STORY" ? "story" : "timeline"); } });
    cols = cols.concat((POST_COLS[src] || []).map(function (c) {
      return { label: t(c[1]), n: 1, get: function (r) { return r[c[0]] == null ? "-" : num(r[c[0]]); } };
    }));
    var full = cardOf(t("results"), "posts-" + src, cols, rows);
    var more = breakdownCards(d, rows, src, src);
    return more.length ? el("div", { style: "display:contents" }, [full].concat(more)) : full;
  }

  // ---------- results per ad set and per ad ----------
  // Ads without a name (responsive and dynamic search ads) are named after their type.
  var AD_TYPE = {
    RESPONSIVE_SEARCH_AD: ["Responsieve zoekadvertentie", "Responsive search ad"],
    EXPANDED_DYNAMIC_SEARCH_AD: ["Dynamische zoekadvertentie", "Dynamic search ad"], DYNAMIC_SEARCH_AD: ["Dynamische zoekadvertentie", "Dynamic search ad"],
    EXPANDED_TEXT_AD: ["Tekstadvertentie", "Text ad"], TEXT_AD: ["Tekstadvertentie", "Text ad"],
    VIDEO_RESPONSIVE_AD: ["Responsieve videoadvertentie", "Responsive video ad"], RESPONSIVE_DISPLAY_AD: ["Responsieve displayadvertentie", "Responsive display ad"],
  };
  function adName(r) {
    if (r.name) return r.name;
    var key = String(r.type || "").toUpperCase().replace(/[^A-Z]+/g, "_").replace(/^_|_$/g, "");
    var lbl = AD_TYPE[key];
    if (lbl) return lbl[lang === "en" ? 1 : 0];
    if (key) { var w = key.toLowerCase().replace(/_/g, " "); return w.charAt(0).toUpperCase() + w.slice(1); }
    return t("ad") + " " + r.id;
  }
  function adCols(d, level) {
    var video = !!(((d.client || {}).settings || {}).video);
    var cols = [{ label: t(level === "ad" ? "ad" : "adset"), name: 1, get: function (r) {
      var parent = level === "ad" ? r.adset || r.campaign : r.campaign;
      return nameCell(level === "ad" ? adName(r) : r.name || r.id, (PLATFORM[r.source] || r.source) + (parent ? " · " + parent : ""));
    } }, { label: t("cost"), n: 1, get: function (r) { return eur(r.cost); } }, { label: t("impressions"), n: 1, get: function (r) { return num(r.impressions); } }];
    if (video) cols.push(
      { label: t("reach"), n: 1, get: function (r) { return r.source === "meta_ads" ? num(r.reach) : "-"; } },
      { label: t("videoViews"), n: 1, get: function (r) { return r.source === "meta_ads" ? num(r.video_views) : "-"; } });
    return cols.concat([
      { label: t("clicks"), n: 1, get: function (r) { return num(r.clicks); } },
      { label: t("ctr"), n: 1, get: function (r) { return pct(r.impressions ? r.clicks / r.impressions : 0); } },
      { label: t("conversions"), n: 1, get: function (r) { return num(r.conversions, r.conversions % 1 ? 1 : 0); } },
      { label: t("cpa"), n: 1, get: function (r) { return r.conversions ? eur(r.cost / r.conversions) : "-"; } },
    ]);
  }
  function adLevelCard(d, adSrc, level) {
    var rows = (d[level === "ad" ? "ads" : "adsets"] || []).filter(function (r) { return adSrc.indexOf(r.source) >= 0 && (r.cost > 0 || r.impressions > 0); });
    if (!rows.length) return null;
    return el("div", { class: "card" }, [el("div", { class: "sec-head" }, [el("h2", { text: t(level === "ad" ? "adList" : "adsets") })]), longTable(level + "s", adCols(d, level), rows)]);
  }

  function shortNum(v, axis) { return axis && v >= 1000 ? num(v / 1000, v >= 10000 ? 0 : 1) + "k" : num(v); }
  function shortEur(v, axis) { return axis ? "€" + shortNum(v, true) : eur(v); }

  // ---------- channel filter ----------
  function isShown(src) { return !state.only.length || state.only.indexOf(src) >= 0; }
  function toggleSource(src) {
    var i = state.only.indexOf(src);
    if (i >= 0) state.only.splice(i, 1); else state.only.push(src);
    store(ONLYKEY, JSON.stringify(state.only));
    renderBody();
  }
  // Channels sit in three filters (Web, Social, Search), each a dropdown with its connected channels.
  var GROUPS = [
    { key: "web", name: "Web", list: ["ga4"] },
    { key: "social", name: "Social", list: ["linkedin_ads", "spotify_ads", "tiktok_ads", "meta_ads", "facebook", "instagram", "tiktok", "youtube"] },
    { key: "search", name: "Search", list: ["gsc", "google_ads", "microsoft_ads", "chatgpt_ads"] },
  ];
  function toggleGroup(list, all, key) {
    state.openGroup = key;
    if (all) state.only = state.only.filter(function (s) { return list.indexOf(s) < 0; });
    else list.forEach(function (s) { if (state.only.indexOf(s) < 0) state.only.push(s); });
    store(ONLYKEY, JSON.stringify(state.only));
    renderBody();
  }
  function groupMenu(g, d) {
    var picked = g.list.filter(function (s) { return state.only.indexOf(s) >= 0; });
    var all = picked.length === g.list.length;
    var wrap = el("div", { class: "cm grp" });
    var btn = el("button", { type: "button", class: "chip grp-btn" + (picked.length ? " on" : ""), "aria-haspopup": "true", "aria-expanded": "false" }, [el("span", { class: "chip-dot" }), g.name]);
    btn.insertAdjacentHTML("beforeend", CHEVRON);
    var items = [el("button", { type: "button", class: "cm-item grp-all" + (all ? " on" : ""), role: "menuitemcheckbox", "aria-checked": String(all), onclick: function () { toggleGroup(g.list, all, g.key); } }, [el("span", { class: "cm-dot" }), t("allOf") + " " + g.name])];
    g.list.forEach(function (s) {
      var on = state.only.indexOf(s) >= 0;
      var tip = SOURCE_NAME[s] + ": " + t("connected") + (d.updated[s] ? ", " + t("updated") + " " + fmtTime(d.updated[s]) : "") + (on ? " (" + t("hiddenLbl") + ")" : "");
      items.push(el("button", { type: "button", class: "cm-item" + (on ? " on" : ""), role: "menuitemcheckbox", "aria-checked": String(on), title: tip, onclick: function () { state.openGroup = g.key; toggleSource(s); } }, [el("span", { class: "cm-dot" }), SOURCE_NAME[s]]));
    });
    var pop = el("div", { class: "cm-pop grp-pop", role: "menu", "aria-label": g.name, hidden: "" }, items);
    function listen(on) { document[on ? "addEventListener" : "removeEventListener"]("click", close); document[on ? "addEventListener" : "removeEventListener"]("keydown", esc); }
    function close(e) {
      if (!wrap.isConnected) { listen(false); return; }
      if (e && wrap.contains(e.target)) return;
      pop.hidden = true; btn.setAttribute("aria-expanded", "false"); listen(false);
      if (state.openGroup === g.key) state.openGroup = null;
    }
    function esc(e) { if (e.key === "Escape") { close(); btn.focus(); } }
    function open() { pop.hidden = false; btn.setAttribute("aria-expanded", "true"); state.openGroup = g.key; setTimeout(function () { listen(true); }, 0); }
    btn.addEventListener("click", function () { if (pop.hidden) open(); else close(); });
    wrap.appendChild(btn); wrap.appendChild(pop);
    // Picking a channel re-renders the page; keep its dropdown open so several can be picked in a row.
    if (state.openGroup === g.key) open();
    return wrap;
  }
  function channelBar(d) {
    var con = SOURCE_ORDER.filter(function (s) { return d.sources.indexOf(s) >= 0; });
    var groups = GROUPS.map(function (g) { return { key: g.key, name: g.name, list: g.list.filter(function (s) { return con.indexOf(s) >= 0; }) }; })
      .filter(function (g) { return g.list.length; });
    var rest = con.filter(function (s) { return !GROUPS.some(function (g) { return g.list.indexOf(s) >= 0; }); });
    if (rest.length) groups.push({ key: "other", name: t("otherGrp"), list: rest });
    var filtering = con.some(function (s) { return state.only.indexOf(s) >= 0; });
    return el("div", { class: "channels" }, [
      el("div", { class: "channels-head" }, [el("span", { class: "channels-lbl", text: t("channelsLbl") }), el("span", { class: "channels-hint", text: t("toggleHint") })]),
      el("div", { class: "chips groups" + (filtering ? " filtering" : "") }, groups.map(function (g) { return groupMenu(g, d); })),
    ]);
  }

  // ---------- metrics per section ----------
  function zeros(n) { var a = []; for (var i = 0; i < n; i++) a.push(0); return a; }
  function pick(S, src, k, n) { return (S[src] && S[src][k]) || zeros(n); }
  function sumSeries(S, srcs, k, n) {
    var out = zeros(n);
    srcs.forEach(function (s) { var a = pick(S, s, k, n); for (var i = 0; i < n; i++) out[i] += a[i] || 0; });
    return out.map(function (v) { return Math.round(v * 100) / 100; });
  }
  function ratio(a, b) { return a.map(function (v, i) { return b[i] ? v / b[i] : 0; }); }
  function sumTotals(T, srcs, k) { return srcs.reduce(function (a, s) { return a + (((T[s] || {})[k]) || 0); }, 0); }
  function axisPct(v, axis) { return axis ? num(v * 100) + "%" : pct(v); }
  function axisNum1(v) { return num(v, 1); }

  // Scorecards with the metric they chart. "good" says which direction is better.
  function metricsFor(sec, d, adSrc) {
    if (sec === "video") return videoMetrics(d, adSrc);
    if (sec.indexOf("ch_") === 0) return chMetrics(sec.slice(3), d, adSrc);
    var T = d.totals || {}, P = d.previous_totals || {}, S = (d.series && d.series.values) || {}, n = (d.series && d.series.dates.length) || 0;
    if (sec === "ga4") {
      var g = T.ga4 || {}, gp = P.ga4 || {};
      return [
        { key: "sessions", label: t("sessions"), cur: g.sessions, prev: gp.sessions, good: "up", val: num(g.sessions), series: pick(S, "ga4", "sessions", n), fmt: shortNum },
        { key: "users", label: t("users"), cur: g.users, prev: gp.users, good: "up", val: num(g.users), series: pick(S, "ga4", "users", n), fmt: shortNum },
        { key: "key_events", label: kevLabel(), cur: g.key_events, prev: gp.key_events, good: "up", val: num(g.key_events), series: pick(S, "ga4", "key_events", n), fmt: shortNum },
        { key: "engagement", label: t("engagement"), cur: g.engagement_rate, prev: gp.engagement_rate, good: "up", val: pct(g.engagement_rate), series: ratio(pick(S, "ga4", "engaged_sessions", n), pick(S, "ga4", "sessions", n)), fmt: axisPct },
      ];
    }
    if (sec === "ads") {
      var cost = sumTotals(T, adSrc, "cost"), pcost = sumTotals(P, adSrc, "cost");
      var clicks = sumTotals(T, adSrc, "clicks"), pclicks = sumTotals(P, adSrc, "clicks");
      var conv = sumTotals(T, adSrc, "conversions"), pconv = sumTotals(P, adSrc, "conversions");
      var sCost = sumSeries(S, adSrc, "cost", n), sConv = sumSeries(S, adSrc, "conversions", n);
      return [
        { key: "cost", label: t("cost"), cur: cost, prev: pcost, good: null, val: eur(cost), series: sCost, fmt: shortEur },
        { key: "clicks", label: t("clicks"), cur: clicks, prev: pclicks, good: "up", val: num(clicks), series: sumSeries(S, adSrc, "clicks", n), fmt: shortNum },
        { key: "conversions", label: t("conversions"), cur: conv, prev: pconv, good: "up", val: num(conv, conv % 1 ? 1 : 0), series: sConv, fmt: axisNum1 },
        { key: "cpa", label: t("cpa"), cur: conv ? cost / conv : 0, prev: pconv ? pcost / pconv : 0, good: "down", val: conv ? eur(cost / conv) : "-", series: ratio(sCost, sConv), fmt: shortEur },
      ];
    }
    if (sec === "gsc") {
      var s = T.gsc || {}, sp = P.gsc || {}, cl = pick(S, "gsc", "clicks", n), im = pick(S, "gsc", "impressions", n);
      return [
        { key: "clicks", label: t("clicks"), cur: s.clicks, prev: sp.clicks, good: "up", val: num(s.clicks), series: cl, fmt: shortNum },
        { key: "impressions", label: t("impressions"), cur: s.impressions, prev: sp.impressions, good: "up", val: num(s.impressions), series: im, fmt: shortNum },
        { key: "ctr", label: t("ctr"), cur: s.ctr, prev: sp.ctr, good: "up", val: pct(s.ctr), series: ratio(cl, im), fmt: axisPct },
        { key: "position", label: t("position"), cur: s.position, prev: sp.position, good: "down", val: num(s.position, 1), series: ratio(pick(S, "gsc", "pos_w", n), im), fmt: axisNum1 },
      ];
    }
    if (sec === "facebook") {
      var f = T.facebook || {}, fp = P.facebook || {};
      return [
        { key: "views", label: t("fbViews"), cur: f.views, prev: fp.views, good: "up", val: num(f.views), series: pick(S, "facebook", "views", n), fmt: shortNum },
        { key: "engagements", label: t("fbEng"), cur: f.engagements, prev: fp.engagements, good: "up", val: num(f.engagements), series: pick(S, "facebook", "engagements", n), fmt: shortNum },
        { key: "page_views", label: t("pageViews"), cur: f.page_views, prev: fp.page_views, good: "up", val: num(f.page_views), series: pick(S, "facebook", "page_views", n), fmt: shortNum },
        { key: "new_followers", label: t("newFollowers"), cur: f.new_followers, prev: fp.new_followers, good: "up", val: num(f.new_followers), series: pick(S, "facebook", "new_followers", n), fmt: shortNum },
      ];
    }
    if (sec === "instagram") {
      var g2 = T.instagram || {}, gp2 = P.instagram || {};
      return [
        { key: "views", label: t("fbViews"), cur: g2.views, prev: gp2.views, good: "up", val: num(g2.views), series: pick(S, "instagram", "views", n), fmt: shortNum },
        { key: "total_interactions", label: t("fbEng"), cur: g2.total_interactions, prev: gp2.total_interactions, good: "up", val: num(g2.total_interactions), series: pick(S, "instagram", "total_interactions", n), fmt: shortNum },
        { key: "profile_views", label: t("profileViews"), cur: g2.profile_views, prev: gp2.profile_views, good: "up", val: num(g2.profile_views), series: pick(S, "instagram", "profile_views", n), fmt: shortNum },
        { key: "new_followers", label: t("newFollowers"), cur: g2.new_followers, prev: gp2.new_followers, good: "up", val: num(g2.new_followers), series: pick(S, "instagram", "new_followers", n), fmt: shortNum },
      ];
    }
    if (sec === "tiktok") {
      var k = T.tiktok || {}, kp = P.tiktok || {};
      var inter = (k.likes || 0) + (k.comments || 0) + (k.shares || 0), pinter = (kp.likes || 0) + (kp.comments || 0) + (kp.shares || 0);
      var sInter = sumSeries(S, ["tiktok"], "likes", n).map(function (v, i) { return v + (pick(S, "tiktok", "comments", n)[i] || 0) + (pick(S, "tiktok", "shares", n)[i] || 0); });
      return [
        { key: "views", label: t("views"), cur: k.views, prev: kp.views, good: "up", val: num(k.views), series: pick(S, "tiktok", "views", n), fmt: shortNum },
        { key: "interactions", label: t("fbEng"), cur: inter, prev: pinter, good: "up", val: num(inter), series: sInter, fmt: shortNum },
        { key: "shares", label: t("shares"), cur: k.shares, prev: kp.shares, good: "up", val: num(k.shares), series: pick(S, "tiktok", "shares", n), fmt: shortNum },
        { key: "new_followers", label: t("newFollowers"), cur: k.new_followers, prev: kp.new_followers, good: "up", val: num(k.new_followers), series: pick(S, "tiktok", "new_followers", n), fmt: shortNum },
      ];
    }
    if (sec === "youtube") {
      var y = T.youtube || {}, yp = P.youtube || {};
      var net = (y.subscribers_gained || 0) - (y.subscribers_lost || 0), pnet = (yp.subscribers_gained || 0) - (yp.subscribers_lost || 0);
      var gained = pick(S, "youtube", "subscribers_gained", n), lost = pick(S, "youtube", "subscribers_lost", n);
      return [
        { key: "views", label: t("views"), cur: y.views, prev: yp.views, good: "up", val: num(y.views), series: pick(S, "youtube", "views", n), fmt: shortNum },
        { key: "watch", label: t("watch"), cur: y.watch_minutes, prev: yp.watch_minutes, good: "up", val: num(y.watch_minutes), series: pick(S, "youtube", "watch_minutes", n), fmt: shortNum },
        { key: "subs", label: t("subs"), cur: net, prev: pnet, good: "up", val: (net > 0 ? "+" : "") + num(net), series: gained.map(function (v, i) { return v - (lost[i] || 0); }), fmt: shortNum },
        { key: "likes", label: t("likes"), cur: y.likes, prev: yp.likes, good: "up", val: num(y.likes), series: pick(S, "youtube", "likes", n), fmt: shortNum },
      ];
    }
    return [];
  }

  // Scorecards plus one chart; tapping a scorecard switches the chart to that statistic.
  var SERIES_COLORS = ["var(--mag)", "var(--ink)", "var(--ink-3)", "var(--mag)"];
  // What a client's GA4 key events are, when set in the hub (e.g. contact forms), else the generic name.
  function kevLabel() {
    var c = state.data && state.data.client && state.data.client.settings && state.data.client.settings.conv_label;
    return c ? c[lang] || c.nl || t("keyEvents") : t("keyEvents");
  }
  function kpiBlock(sec, d, adSrc) {
    // Conversion cards (key events, conversions, cost per conversion) only show when there were conversions.
    var defs = metricsFor(sec, d, adSrc).filter(function (m) { return ["key_events", "conversions", "cpa"].indexOf(m.key) < 0 || !!m.cur; });
    var dates = (d.series && d.series.dates) || [];
    var keys = [].concat(state.metric[sec] || []).filter(function (k) { return defs.some(function (m) { return m.key === k; }); }).slice(0, 1);
    if (!keys.length) keys = [defs[0].key];
    var cards = el("div", { class: "kpis" });
    var legend = el("div", { class: "legend-items" });
    var chartWrap = el("div", { class: "chart-wrap" });
    function color() { return SERIES_COLORS[0]; }
    function toggle(m) {
      keys = [m.key];
      state.metric[sec] = keys.slice();
      paint();
    }
    function paint() {
      var chosen = defs.filter(function (m) { return keys.indexOf(m.key) >= 0; });
      cards.innerHTML = "";
      defs.forEach(function (m) {
        cards.appendChild(kpi(m.label, m.val, m.cur, m.prev, m.good, function () { toggle(m); }, keys.indexOf(m.key) >= 0, color(m), m.prev ? m.fmt(m.prev) : null));
      });
      legend.innerHTML = "";
      chosen.forEach(function (m) {
        var it = el("span", { class: "lg" }, [el("i"), m.label + (chosen.length === 1 ? " " + t("perDay") : "")]);
        it.style.setProperty("--c", color(m));
        legend.appendChild(it);
      });
      var h = chartWrap.offsetHeight; if (h) chartWrap.style.minHeight = h + "px";
      chartWrap.innerHTML = "";
      chartWrap.appendChild(chart(dates, chosen.map(function (m) {
        return { label: m.label, color: color(m), dash: false, fmt: m.fmt, values: m.series.map(function (v) { return Math.round(v * 10000) / 10000; }) };
      })));
    }
    paint();
    return [cards, el("div", { class: "card" }, [el("div", { class: "chart-legend" }, [legend, el("span", { class: "hint", text: t("chartHint") })]), chartWrap])];
  }

  // ---------- section order: categories and the channels inside Social move up and down ----------
  // Saved per client in the hub, so everyone who opens this client's dashboard sees the same order.
  var TOP_KEYS = ["video", "ga4", "ads", "gsc", "social"];
  // Video campaigns show each platform as its own category, under the total.
  var TOP_KEYS_VIDEO = ["video", "facebook", "instagram", "youtube", "tiktok", "ga4", "ads", "gsc"];
  function topKeys() { return isVideo() ? TOP_KEYS_VIDEO : TOP_KEYS; }
  var SOCIAL_KEYS = ["facebook", "instagram", "tiktok", "youtube"];
  var ORDERKEY = "flii-dash-order-" + slug;
  function savedOrder() {
    var o = DEMO ? (function () { try { return JSON.parse(store(ORDERKEY) || "null"); } catch (e) { return null; } })() : state.data && state.data.client && state.data.client.settings && state.data.client.settings.order;
    return o && typeof o === "object" ? o : {};
  }
  function ordered(defaults, saved) {
    var out = (saved || []).filter(function (k) { return defaults.indexOf(k) >= 0; });
    defaults.forEach(function (k, i) {
      if (out.indexOf(k) >= 0) return;
      // A key that was not saved yet goes after its default predecessor.
      var prev = defaults.slice(0, i).reverse().find(function (p) { return out.indexOf(p) >= 0; });
      out.splice(prev ? out.indexOf(prev) + 1 : 0, 0, k);
    });
    return out;
  }
  function saveOrder(order) {
    if (DEMO) { store(ORDERKEY, JSON.stringify(order)); return; }
    var c = state.data.client;
    c.settings = c.settings || {}; c.settings.order = order;
    api("/order?client=" + encodeURIComponent(slug), { method: "POST", body: { order: order } }).catch(function () {});
  }
  // Moves key one place among the visible ones; hidden keys keep their spot relative to the rest.
  function move(level, key, dir, visible) {
    var o = savedOrder();
    var full = ordered(level === "top" ? topKeys() : SOCIAL_KEYS, o[level]);
    var i = visible.indexOf(key), j = i + dir;
    if (i < 0 || j < 0 || j >= visible.length) return;
    var a = full.indexOf(key), b = full.indexOf(visible[j]);
    full[a] = visible[j]; full[b] = key;
    var next = { top: level === "top" ? full : ordered(topKeys(), o.top), social: level === "social" ? full : ordered(SOCIAL_KEYS, o.social) };
    var node = document.querySelector('[data-sec="' + key + '"]');
    var before = node ? node.getBoundingClientRect().top : 0;
    saveOrder(next);
    renderBody();
    var moved = document.querySelector('[data-sec="' + key + '"]');
    if (moved) {
      window.scrollBy(0, moved.getBoundingClientRect().top - before);
      moved.classList.add("just-moved");
      setTimeout(function () { moved.classList.remove("just-moved"); }, 700);
      var btn = moved.querySelector(":scope > .sec-head .mv button[data-dir='" + dir + "']:not([disabled])") || moved.querySelector(":scope > .sec-head .mv button:not([disabled])");
      if (btn) btn.focus({ preventScroll: true });
    }
  }
  var ARROW = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
  function mover(level, key, visible, label) {
    var i = visible.indexOf(key);
    if (visible.length < 2) return null;
    var box = el("span", { class: "mv" });
    [[-1, t("moveUp")], [1, t("moveDown")]].forEach(function (p) {
      var off = i + p[0] < 0 || i + p[0] >= visible.length;
      var b = el("button", { type: "button", "data-dir": String(p[0]), "aria-label": label + ": " + p[1], title: p[1], disabled: off ? "" : null, onclick: function () { move(level, key, p[0], visible); } });
      b.innerHTML = ARROW;
      box.appendChild(b);
    });
    return box;
  }

  // ---------- channel layout for video campaigns (settings.video, e.g. Theatertijd) ----------
  // Each platform is one channel: its own page or account plus the ads that ran on it.
  // Meta ads are split per platform by the hub (keys like "meta_ads@facebook").
  // Facebook page and YouTube channel figures already count what the ads brought in, so their paid reach and views are not added again.
  var CH_KEYS = ["facebook", "instagram", "youtube", "tiktok"];
  var CH = {
    facebook: { organic: "facebook", paid: ["meta_ads@facebook"], inter: ["engagements"], inclPaid: true },
    instagram: { organic: "instagram", paid: ["meta_ads@instagram"], inter: ["total_interactions"] },
    youtube: { organic: "youtube", paid: ["google_ads"], inter: ["likes"], inclPaid: true },
    tiktok: { organic: "tiktok", paid: ["tiktok_ads"], inter: ["likes", "comments", "shares"] },
  };
  function isVideo() { var c = state.data && state.data.client; return !!(c && c.settings && c.settings.video); }
  function chParts(ch, d, shown) {
    var c = CH[ch], T = d.totals || {}, S = (d.series && d.series.values) || {};
    return {
      organic: shown.indexOf(c.organic) >= 0 ? c.organic : null,
      paid: c.paid.filter(function (k) { return shown.indexOf(k.split("@")[0]) >= 0 && (T[k] || S[k]); }),
    };
  }
  function chVisible(d, shown) { return CH_KEYS.filter(function (ch) { var p = chParts(ch, d, shown); return p.organic || p.paid.length; }); }
  // One figure of a channel: the organic part plus the paid part, as a total, a previous total and a daily series.
  function chFig(ch, d, shown, orgKeys, paidKey) {
    var p = chParts(ch, d, shown), T = d.totals || {}, P = d.previous_totals || {}, S = (d.series && d.series.values) || {}, n = (d.series && d.series.dates.length) || 0;
    var cur = 0, prev = 0, ser = zeros(n), has = false, prevOk = true;
    function add(key, k) {
      if (!T[key] && !S[key]) return;
      has = true;
      cur += (T[key] || {})[k] || 0;
      if (P[key]) prev += P[key][k] || 0; else prevOk = false;
      var a = pick(S, key, k, n); for (var i = 0; i < n; i++) ser[i] += a[i] || 0;
    }
    if (p.organic) (orgKeys || []).forEach(function (k) { add(p.organic, k); });
    var counted = p.organic && orgKeys && CH[ch].inclPaid;
    if (paidKey && !counted) p.paid.forEach(function (key) { add(key, paidKey); });
    return has ? { cur: cur, prev: prevOk ? prev : 0, series: ser.map(function (v) { return Math.round(v * 100) / 100; }) } : null;
  }
  function chMetrics(ch, d) {
    var shown = d.sources.filter(isShown); if (!shown.length) shown = d.sources.slice();
    var p = chParts(ch, d, shown), list = [];
    function push(key, label, f, good, money) { if (f) list.push({ key: key, label: label, cur: f.cur, prev: f.prev, good: good, series: f.series, fmt: money ? shortEur : shortNum, val: money ? eur(f.cur) : num(f.cur) }); }
    if (ch === "facebook" || ch === "instagram") push("reach", t("reach"), chFig(ch, d, shown, ["reach"], "reach"), "up");
    push("views", t("views"), chFig(ch, d, shown, ["views"], "video_views"), "up");
    // Accounts without daily follower figures (TikTok) show the latest follower count.
    var snap = p.organic && d.snapshots && d.snapshots[ch];
    if (snap && snap.followers != null && !(d.totals[ch] || {}).new_followers) {
      var nn = (d.series && d.series.dates.length) || 0;
      list.push({ key: "followers", label: t("followers"), cur: snap.followers, prev: 0, good: "up", series: zeros(nn), fmt: shortNum, val: num(snap.followers) });
    }
    if (ch === "youtube") push("watch", t("watch"), chFig(ch, d, shown, ["watch_minutes"], null), "up");
    if (p.organic) push("inter", t("fbEng"), chFig(ch, d, shown, CH[ch].inter, null), "up");
    else push("impressions", t("impressions"), chFig(ch, d, shown, null, "impressions"), "up");
    var cost = chFig(ch, d, shown, null, "cost");
    push("budget", t("budget"), cost, null, true);
    if (list.length < 4 && cost) {
      var v = chFig(ch, d, shown, null, "video_views");
      if (v && v.cur) list.push({ key: "cpv", label: t("cpv"), cur: cost.cur / v.cur, prev: v.prev ? cost.prev / v.prev : 0, good: "down", series: ratio(cost.series, v.series), fmt: shortEur, val: eur(cost.cur / v.cur) });
    }
    return list.slice(0, 4);
  }
  function channelSection(ch, d, shown, mv) {
    var p = chParts(ch, d, shown);
    if (!p.organic && !p.paid.length) return null;
    var srcs = (p.organic ? [p.organic] : []).concat(p.paid.map(function (k) { return k.split("@")[0]; }));
    var upd = srcs.map(function (s) { return d.updated[s]; }).filter(Boolean).sort()[0];
    var kids = kpiBlock("ch_" + ch, d);
    if (p.organic) kids.push(postsCard(d, ch));
    return section(t(ch), upd, kids, ch, mv);
  }
  // Total on top: the channels added up, with one row per channel.
  function videoMetrics(d) {
    var shown = d.sources.filter(isShown); if (!shown.length) shown = d.sources.slice();
    var chs = chVisible(d, shown), n = (d.series && d.series.dates.length) || 0, list = [];
    function sum(org, paid) {
      var out = null;
      chs.forEach(function (ch) {
        if (paid === "reach" && ch !== "facebook" && ch !== "instagram") return;
        var f = chFig(ch, d, shown, org, paid); if (!f) return;
        out = out || { cur: 0, prev: 0, series: zeros(n) };
        out.cur += f.cur; out.prev += f.prev; for (var i = 0; i < n; i++) out.series[i] += f.series[i];
      });
      return out;
    }
    function push(key, label, f, good, money) { if (f) list.push({ key: key, label: label, cur: f.cur, prev: f.prev, good: good, series: f.series, fmt: money ? shortEur : shortNum, val: money ? eur(f.cur) : num(f.cur) }); }
    push("reach", t("reach"), sum(["reach"], "reach"), "up");
    push("views", t("views"), sum(["views"], "video_views"), "up");
    if (shown.indexOf("youtube") >= 0) push("watch", t("watch"), sum(["watch_minutes"], null), "up");
    var T = d.totals || {}, P = d.previous_totals || {}, S = (d.series && d.series.values) || {};
    var ads = shown.filter(function (s) { return ADS.indexOf(s) >= 0 && T[s]; });
    if (ads.length) push("budget", t("budget"), { cur: sumTotals(T, ads, "cost"), prev: sumTotals(P, ads, "cost"), series: sumSeries(S, ads, "cost", n) }, null, true);
    return list;
  }
  function videoSection(d, shown, mv) {
    var chs = chVisible(d, shown);
    if (!chs.length) return null;
    var upd = shown.map(function (s) { return d.updated[s]; }).filter(Boolean).sort()[0];
    var fig = function (ch, org, paid) { var f = chFig(ch, d, shown, org, paid); return f ? f.cur : null; };
    var cell = function (v, money) { return v == null ? "-" : money ? eur(v) : num(v); };
    var cols = [{ label: t("channel"), name: 1, get: function (ch) { return SOURCE_NAME[ch]; } }];
    if (chs.some(function (ch) { return ch === "facebook" || ch === "instagram"; })) cols.push({ label: t("reach"), n: 1, get: function (ch) { return ch === "facebook" || ch === "instagram" ? cell(fig(ch, ["reach"], "reach")) : "-"; } });
    cols.push({ label: t("views"), n: 1, get: function (ch) { return cell(fig(ch, ["views"], "video_views")); } });
    if (shown.indexOf("youtube") >= 0) cols.push({ label: t("watch"), n: 1, get: function (ch) { return ch === "youtube" ? cell(fig(ch, ["watch_minutes"], null)) : "-"; } });
    cols.push({ label: t("budget"), n: 1, get: function (ch) { return cell(fig(ch, null, "cost"), true); } });
    return section(t("total"), upd, kpiBlock("video", d).concat([
      el("div", { class: "card" }, [el("div", { class: "sec-head" }, [el("h2", { text: t("perChannel") })]), table(cols, chs)]),
    ]), "video", mv);
  }

  // Partner view: a selection of one client's posts for a partner (e.g. MediaLane), with lifetime reach and views.
  function renderPartner(main, d) {
    document.body.classList.add("partner");
    var posts = d.posts || [];
    var sum = function (k) { return posts.reduce(function (a, p) { return a + (p[k] || 0); }, 0); };
    // Same lit-up highlight as the other dashboards; tapping moves it.
    var cards = el("div", { class: "kpis kpis-2" });
    var pickedKpi = 0;
    function paintCards() {
      cards.innerHTML = "";
      // One block for the partner's content, one for the client's own total; each with reach and views.
      var lb = d.labels || [];
      var blocks = [[lb[0] || t("total"), { reach: sum("reach"), views: sum("views") }]];
      if (d.whole) blocks.push([lb[1] || "", d.whole]);
      blocks.forEach(function (c, i) {
        var card = kpi(c[0], num(c[1].reach || 0), null, null, null, function () { pickedKpi = i; paintCards(); }, pickedKpi === i);
        card.querySelector(".val").replaceWith(el("div", { class: "kpi-pair" }, [
          el("div", null, [el("div", { class: "cap", text: t("reach") }), el("div", { class: "val", text: num(c[1].reach || 0) })]),
          el("div", null, [el("div", { class: "cap", text: t("views") }), el("div", { class: "val", text: num(c[1].views || 0) })]),
        ]));
        cards.appendChild(card);
      });
    }
    paintCards();
    var cols = [
      { label: t("post"), name: 1, get: postCell },
      { label: t("channel"), get: function (r) { return SOURCE_NAME[r.source] || r.source; } },
      { label: t("ptype"), get: function (r) { return t(r.type === "STORY" ? "story" : "timeline"); } },
      { label: t("reach"), n: 1, get: function (r) { return r.reach == null ? "-" : num(r.reach); } },
      { label: t("views"), n: 1, get: function (r) { return r.views == null ? "-" : num(r.views); } },
    ];
    main.appendChild(section(t("total"), d.updated && d.updated.partner, [cards], "total"));
    var partnerAds = mergeAds(d.promo_ads || []);
    var cards2 = [cardOf(t("results"), "res-partner", cols, posts)];
    if (partnerAds.length) cards2.push(organicCard(posts, "org-partner"), adsCard(partnerAds, "ads-partner"));
    main.appendChild(section(t("content"), null, cards2, "content"));
    paintNav(d);
  }

  function renderBody(loadingOnly) {
    var main = document.getElementById("main");
    if (!main) return;
    if (state.tab !== "results") return renderWorkspace(main);
    if (loadingOnly || !state.data) { main.innerHTML = ""; main.appendChild(el("div", { class: "loading", text: t("loading") })); return; }
    var d = state.data;
    main.innerHTML = "";
    if (d.error) { main.appendChild(el("div", { class: "loading", text: d.error })); return; }
    document.title = d.client.name + " | flii.app " + t("title");
    var cn = document.getElementById("client-name"); if (cn) cn.textContent = d.client.name;
    if (d.partner) return renderPartner(main, d);
    if (!d.sources.length) { main.appendChild(el("div", { class: "loading", text: t("noData") })); return; }

    var T0 = d.totals || {};
    var shown = d.sources.filter(isShown);
    if (!shown.length) shown = d.sources.slice();
    var adSrc = shown.filter(function (s) { return ADS.indexOf(s) >= 0; });
    var settings = (d.client && d.client.settings) || {};
    var saved = savedOrder();

    // Which categories and social channels have something to show.
    var socialVis = ordered(SOCIAL_KEYS, saved.social).filter(function (s) { return shown.indexOf(s) >= 0; });
    var video = !!settings.video, chVis = video ? chVisible(d, shown) : [];
    var has = {
      video: video && chVis.length > 0,
      ga4: shown.indexOf("ga4") >= 0, ads: adSrc.length > 0, gsc: shown.indexOf("gsc") >= 0, social: !video && socialVis.length > 0,
    };
    chVis.forEach(function (ch) { has[ch] = true; });
    var topVis = ordered(topKeys(), saved.top).filter(function (k) { return has[k]; });
    var topMv = function (k, label) { return mover("top", k, topVis, label); };

    var build = {
      video: function () { return videoSection(d, shown, topMv("video", t("total"))); },
      ga4: function () {
        var maxCh = Math.max.apply(null, (d.channels || []).map(function (c) { return c.sessions; }).concat([1]));
        return section(t("website"), d.updated.ga4, kpiBlock("ga4", d).concat([
          el("div", { class: "card" }, [el("div", { class: "sec-head" }, [el("h2", { text: t("channels") })]), table([
            { label: t("channel"), name: 1, get: function (r) { return r.name; } },
            { label: t("sessions"), n: 1, get: function (r) { return num(r.sessions); } },
            { label: "", get: function (r) { var b = el("div", { class: "bar" }); b.style.width = Math.max(2, (r.sessions / maxCh) * 120) + "px"; return b; } },
            { label: t("users"), n: 1, get: function (r) { return num(r.users); } },
            { label: kevLabel(), n: 1, get: function (r) { return num(r.key_events); } },
          ], d.channels || [])]),
        ]), "ga4", topMv("ga4", t("website")));
      },
      // Advertising: only the platforms that are switched on
      ads: function () {
        var upd = adSrc.map(function (s) { return d.updated[s]; }).filter(Boolean).sort()[0];
        return section(t("ads"), upd, kpiBlock("ads", d, adSrc).concat([
          el("div", { class: "card" }, [el("div", { class: "sec-head" }, [el("h2", { text: t("platforms") })]), table([
            { label: t("platform"), name: 1, get: function (s) { return PLATFORM[s] || s; } },
            { label: t("cost"), n: 1, get: function (s) { return eur((T0[s] || {}).cost); } },
            { label: t("impressions"), n: 1, get: function (s) { return num((T0[s] || {}).impressions); } },
            { label: t("clicks"), n: 1, get: function (s) { return num((T0[s] || {}).clicks); } },
            { label: t("ctr"), n: 1, get: function (s) { return pct((T0[s] || {}).ctr); } },
            { label: t("cpc"), n: 1, get: function (s) { return eur((T0[s] || {}).cpc); } },
            { label: t("conversions"), n: 1, get: function (s) { return num((T0[s] || {}).conversions, 1); } },
            { label: t("cpa"), n: 1, get: function (s) { var x = T0[s] || {}; return x.conversions ? eur(x.cost / x.conversions) : "-"; } },
          ], adSrc.filter(function (s) { return T0[s]; }))]),
          el("div", { class: "card" }, [el("div", { class: "sec-head" }, [el("h2", { text: t("campaigns") })]), table([
            { label: t("campaign"), name: 1, get: function (r) { return el("div", null, [el("div", { text: r.name || r.id }), el("span", { class: "tag", text: PLATFORM[r.source] || r.source })]); } },
            { label: t("cost"), n: 1, get: function (r) { return eur(r.cost); } },
            { label: t("impressions"), n: 1, get: function (r) { return num(r.impressions); } },
            { label: t("clicks"), n: 1, get: function (r) { return num(r.clicks); } },
            { label: t("ctr"), n: 1, get: function (r) { return pct(r.impressions ? r.clicks / r.impressions : 0); } },
            { label: t("conversions"), n: 1, get: function (r) { return num(r.conversions, 1); } },
            { label: t("cpa"), n: 1, get: function (r) { return r.conversions ? eur(r.cost / r.conversions) : "-"; } },
          ], (d.campaigns || []).filter(function (c) { return adSrc.indexOf(c.source) >= 0 && (c.cost > 0 || c.clicks > 0); }))]),
          adLevelCard(d, adSrc, "adset"),
          adLevelCard(d, adSrc, "ad"),
        ]), "ads", topMv("ads", t("ads")));
      },
      // Search Console
      gsc: function () {
        return section(t("search"), d.updated.gsc, kpiBlock("gsc", d).concat([
          el("div", { class: "card" }, [el("div", { class: "sec-head" }, [el("h2", { text: t("queries") })]), table([
            { label: t("query"), name: 1, get: function (r) { return r.name; } },
            { label: t("clicks"), n: 1, get: function (r) { return num(r.clicks); } },
            { label: t("impressions"), n: 1, get: function (r) { return num(r.impressions); } },
            { label: t("position"), n: 1, get: function (r) { return num(r.position, 1); } },
          ], (d.queries || []).slice(0, 10))]),
        ]), "gsc", topMv("gsc", t("search")));
      },
      // Social pages: one channel moves as the whole category; several get a Social heading of their own.
      social: function () {
        if (socialVis.length === 1) { var only = socialVis[0]; return section(t(only), d.updated[only], kpiBlock(only, d).concat([postsCard(d, only)]), "social", topMv("social", t(only)), only); }
        var grp = el("div", { class: "grp-sec", "data-sec": "social" });
        var head = el("div", { class: "grp-head" }, [el("h2", { text: t("social") }), topMv("social", t("social"))]);
        foldable(head.querySelector("h2"), "social", t("social"), grp);
        grp.appendChild(head);
        socialVis.forEach(function (src) { grp.appendChild(section(t(src), d.updated[src], kpiBlock(src, d).concat([postsCard(d, src)]), src, mover("social", src, socialVis, t(src)))); });
        return grp;
      },
    };
    CH_KEYS.forEach(function (ch) { build[ch] = function () { return channelSection(ch, d, shown, topMv(ch, t(ch))); }; });
    topVis.forEach(function (k) { var node = build[k](); if (node) main.appendChild(node); });
    geoSection(main, d);
    applyOff();
    paintNav(d);
  }

  // ---------- ChatGPT visibility (GEO): weekly answers to a fixed set of questions ----------
  var GEO_API = "https://zuhxlabepqkjnyprdeub.supabase.co/functions/v1/geo";
  var geoState = { slug: null, data: null, loading: false };
  function geoSection(main, d) {
    if (DEMO || !state.session) return;
    if (geoState.slug !== slug) { geoState = { slug: slug, data: null, loading: false }; }
    if (geoState.data) { if (geoState.data.latest) main.appendChild(geoBuild(geoState.data)); return; }
    if (geoState.loading) return;
    geoState.loading = true;
    fetch(GEO_API + "?action=data&client=" + encodeURIComponent(slug), { headers: { Authorization: "Bearer " + state.session.token } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        geoState.loading = false; geoState.data = j || { latest: null };
        var m = document.getElementById("main");
        if (!j || !j.latest || !m || m.querySelector('[data-sec="geo"]')) return;
        m.appendChild(geoBuild(j)); applyOff(); paintNav(state.data);
      })
      .catch(function () { geoState.loading = false; });
  }
  function geoWeek(p) { return p ? p.replace(/^(\d{4})-W0?(\d+)$/, lang === "nl" ? "week $2 · $1" : "week $2, $1") : ""; }
  function geoBuild(g) {
    var rows = g.results.filter(function (r) { return r.period === g.latest; }), prev = g.results.filter(function (r) { return r.period !== g.latest; });
    var byId = {}; rows.forEach(function (r) { byId[r.prompt_id] = r; });
    var ok = rows.filter(function (r) { return !r.error; }), n = ok.length, pn = prev.filter(function (r) { return !r.error; }).length;
    function cnt(list, f) { return list.filter(f).length; }
    function pct(a, b) { return b ? Math.round((a / b) * 100) + "%" : "–"; }
    var prevOk = prev.filter(function (r) { return !r.error; });
    // Scorecard per measure: this week's count of the answers, with last week's share for comparison.
    function card(label, f) {
      var a = cnt(ok, f), b = pn ? cnt(prevOk, f) : null;
      var dl = null;
      if (pn) {
        var diff = Math.round((a / (n || 1) - b / pn) * 100);
        dl = el("div", { class: "delta" + (diff > 0 ? " up" : diff < 0 ? " down" : "") }, [(diff > 0 ? "+" : "") + diff + " " + t("geoPts")]);
      }
      return el("div", { class: "kpi" }, [el("div", { class: "lbl" }, [el("i", { class: "sw" }), label]), el("div", { class: "val" }, [String(a), el("span", { class: "geo-of", text: " / " + n })]), dl,
        pn ? el("div", { class: "cmp" }, [t("geoLastWeek") + " " + b + " / " + pn]) : null]);
    }
    var mentioned = function (r) { return r.mentioned; };
    var kp = el("div", { class: "kpis" }, [
      card(t("geoMentioned"), mentioned),
      card(t("geoRecommended"), function (r) { return r.recommended; }),
      card(t("geoCited"), function (r) { return r.cited; }),
      card(t("geoCorrect"), function (r) { return r.correct === "ja"; }),
    ]);
    var comp = (g.competitors || []).length ? el("div", { class: "geo-comp" }, [el("span", { class: "geo-comp-l", text: t("geoVs") })].concat(
      [el("span", { class: "geo-chip me" }, [el("b", { text: pct(cnt(ok, mentioned), n) }), " " + ((state.data.client && state.data.client.name) || slug)])].concat(
      g.competitors.map(function (c) { return el("span", { class: "geo-chip" }, [el("b", { text: pct(cnt(ok, function (r) { return r.competitors && r.competitors[c]; }), n) }), " " + c]); })))) : null;
    var YES = "✓", NO = "–";
    function mark(v) { return el("span", { class: "geo-m " + (v ? "y" : "n"), text: v ? YES : NO }); }
    var CORR = { ja: "ja", deels: "deels", nee: "nee", "n.v.t.": "–" };
    var list = el("div", { class: "geo-list" }, g.prompts.map(function (p) {
      var r = byId[p.id];
      var head = el("summary", { class: "geo-q" }, [
        el("span", { class: "geo-n", text: String(p.sort) }),
        el("span", { class: "geo-t", text: p.question }),
        el("span", { class: "geo-flags" }, r && !r.error ? [
          el("span", { class: "geo-f", title: t("geoMentioned"), "data-l": t("geoMentionedS") }, [mark(r.mentioned)]),
          el("span", { class: "geo-f", title: t("geoRecommended"), "data-l": t("geoRecommendedS") }, [mark(r.recommended)]),
          el("span", { class: "geo-f", title: t("geoCited"), "data-l": t("geoCitedS") }, [mark(r.cited)]),
          el("span", { class: "geo-f geo-c " + (r.correct || ""), title: t("geoCorrect"), "data-l": t("geoCorrectS"), text: CORR[r.correct] || "–" }),
        ] : [el("span", { class: "geo-wait", text: r && r.error ? t("geoFailed") : t("geoPending") })]),
      ]);
      var body = r && !r.error ? el("div", { class: "geo-body" }, [
        el("div", { class: "geo-meta" }, [
          el("span", null, [el("b", { text: t("geoType") + ": " }), r.mention_type || "–"]),
          r.position ? el("span", null, [el("b", { text: t("geoPos") + ": " }), String(r.position)]) : null,
          el("span", null, [el("b", { text: t("geoOthers") + ": " }), (r.others || []).join(", ") || "–"]),
        ]),
        r.notes ? el("p", { class: "geo-notes", text: r.notes }) : null,
        el("div", { class: "geo-ans", text: r.answer || "" }),
        (r.citations || []).length ? el("div", { class: "geo-src" }, [el("b", { text: t("geoSources") + ": " })].concat(r.citations.slice(0, 12).map(function (c) {
          var host = ""; try { host = new URL(c.url).hostname.replace(/^www\./, ""); } catch (e) { host = c.url; }
          return el("a", { href: c.url, target: "_blank", rel: "noopener", text: host });
        }))) : null,
      ]) : null;
      return el("details", { class: "geo-item" }, [head, body]);
    }));
    var legend = el("div", { class: "geo-legend" }, [el("span", { text: t("geoMentionedS") }), el("span", { text: t("geoRecommendedS") }), el("span", { text: t("geoCitedS") }), el("span", { text: t("geoCorrectS") })]);
    var meta = el("span", { class: "meta", text: geoWeek(g.latest) + " · " + n + " " + t("geoAnswers") });
    var sec = section(t("geo"), null, [kp, comp, el("div", { class: "card" }, [el("div", { class: "geo-head" }, [el("h2", { text: t("geoQuestions") }), legend]), list])], "geo");
    sec.querySelector(".sec-head").appendChild(meta);
    return sec;
  }

  // ---------- workspace: projects, services & invoices, files (formerly the portal) ----------
  var TABS = ["results", "projects", "billing", "files"];
  var TAB_HASH = { results: "", projects: "projecten", billing: "facturen", files: "bestanden" };
  var TAB_LABEL = { results: "tabResults", projects: "tabProjects", billing: "tabBilling", files: "tabFiles" };
  function tabFromHash() { var h = location.hash.replace("#", ""); for (var k in TAB_HASH) if (TAB_HASH[k] && TAB_HASH[k] === h) return k; return "results"; }
  state.tab = "results";
  function tabBar() {
    document.body.setAttribute("data-tab", state.tab);
    return el("nav", { class: "tabs", "aria-label": t("title") }, [el("div", { class: "tabs-in" }, TABS.map(function (k) {
      var on = state.tab === k;
      return el("button", { type: "button", class: "tab" + (on ? " on" : ""), "aria-current": on ? "page" : null, "data-tab": k, text: t(TAB_LABEL[k]), onclick: function () { setTab(k); } });
    }))]);
  }
  function setTab(k) {
    if (state.tab === k) return;
    state.tab = k;
    history.replaceState(null, "", location.pathname + location.search + (TAB_HASH[k] ? "#" + TAB_HASH[k] : ""));
    document.body.setAttribute("data-tab", k);
    Array.prototype.forEach.call(document.querySelectorAll(".tabs .tab"), function (b) { var on = b.getAttribute("data-tab") === k; b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    renderBody();
    window.scrollTo(0, 0);
  }
  

  function loadWs() {
    api("/workspace?client=" + encodeURIComponent(slug)).then(function (j) {
      if (j.__status === 401) return logout();
      state.ws = j.__status && j.__status !== 200 ? { error: true } : j;
      if (state.tab !== "results") renderBody();
    }).catch(function () { state.ws = { error: true }; if (state.tab !== "results") renderBody(); });
  }

  function pill(kind, status) { return el("span", { class: "pill " + kind + "-" + status, text: t(kind + "_" + status) }); }
  function dateOr(s) { return s && /^\d{4}-\d{2}-\d{2}/.test(s) ? fmtDate(s.slice(0, 10), { day: "numeric", month: "short", year: "numeric" }) : (s || "-"); }
  function link(url, label) { return url ? el("a", { class: "lnk", href: url, target: "_blank", rel: "noopener", text: label || t("openLnk") }) : "-"; }

  function renderWorkspace(main) {
    main.innerHTML = "";
    var w = state.ws;
    if (!w) { main.appendChild(el("div", { class: "loading", text: t("loading") })); return; }
    if (w.error) { main.appendChild(el("div", { class: "loading", text: t("wsFail") })); return; }
    if (state.tab === "projects") projectsView(main, w.projects || []);
    else if (state.tab === "billing") billingView(main, w.services || [], w.invoices || []);
    else filesView(main, w.files || []);
  }

  function projectsView(main, list) {
    if (!list.length) { main.appendChild(el("div", { class: "empty center", text: t("projectsEmpty") })); return; }
    var order = { active: 0, planned: 1, paused: 2, done: 3 };
    list.slice().sort(function (a, b) { return (order[a.status] == null ? 9 : order[a.status]) - (order[b.status] == null ? 9 : order[b.status]); }).forEach(function (p) {
      var kids = [el("div", { class: "pj-head" }, [el("h3", { text: p.title || p.name || "" }), p.status ? pill("st", p.status) : null])];
      var per = [p.start, p.end].filter(Boolean).map(dateOr).join(" – ");
      if (per || p.phase) kids.push(el("p", { class: "pj-meta", text: [per ? t("periodLbl") + ": " + per : "", p.phase || ""].filter(Boolean).join(" · ") }));
      if (p.description) kids.push(el("p", { class: "pj-desc", text: p.description }));
      var ms = (p.milestones || []).filter(function (m) { return m && m.label; });
      if (ms.length) kids.push(el("div", { class: "pj-sub" }, [el("h4", { text: t("milestones") }), el("ul", { class: "ms" }, ms.map(function (m) {
        return el("li", { class: m.done ? "done" : "" }, [el("span", { class: "ms-dot", "aria-hidden": "true" }), el("span", { class: "ms-l", text: m.label }), m.date ? el("span", { class: "ms-d", text: dateOr(m.date) }) : null]);
      }))]));
      var team = (p.team || []).filter(Boolean);
      if (team.length) kids.push(el("div", { class: "pj-sub" }, [el("h4", { text: t("team") }), el("div", { class: "pj-team" }, team.map(function (n) { return el("span", { class: "tag-chip", text: typeof n === "string" ? n : (n.name || "") }); }))]));
      main.appendChild(el("article", { class: "card pj" }, kids));
    });
  }

  function billingView(main, services, invoices) {
    main.appendChild(section(t("servicesH"), null, [el("div", { class: "card" }, [services.length ? table([
      { label: t("service"), name: 1, get: function (r) { return r.description ? el("div", null, [el("div", { text: r.name || "" }), el("span", { class: "tag", text: r.description })]) : (r.name || ""); } },
      { label: t("typeLbl"), get: function (r) { return r.type ? t("ty_" + r.type) : "-"; } },
      { label: t("periodLbl"), get: function (r) { return r.period || "-"; } },
      { label: t("statusLbl"), get: function (r) { return r.status ? pill("st", r.status) : "-"; } },
    ], services) : el("div", { class: "empty", text: t("servicesEmpty") })])]));
    var open = invoices.filter(function (i) { return i.status === "open" || i.status === "overdue"; }).reduce(function (a, i) { return a + (Number(i.amount) || 0); }, 0);
    var invs = invoices.slice().sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });
    var sec = section(t("invoicesH"), null, [el("div", { class: "card" }, [invs.length ? table([
      { label: t("invNo"), name: 1, get: function (r) { return r.description ? el("div", null, [el("div", { text: r.number || "" }), el("span", { class: "tag", text: r.description })]) : (r.number || ""); } },
      { label: t("dateLbl"), get: function (r) { return dateOr(r.date); } },
      { label: t("due"), get: function (r) { return dateOr(r.due); } },
      { label: t("amount"), n: 1, get: function (r) { return eur(Number(r.amount) || 0); } },
      { label: t("statusLbl"), get: function (r) { return r.status ? pill("inv", r.status) : "-"; } },
      { label: "", get: function (r) { return link(r.link || r.url); } },
    ], invs) : el("div", { class: "empty", text: t("invoicesEmpty") })])]);
    if (invs.length) sec.querySelector(".sec-head").appendChild(el("span", { class: "meta", text: t("openAmt") + " " + eur(open) }));
    main.appendChild(sec);
  }

  function filesView(main, files) {
    if (!files.length) { main.appendChild(el("div", { class: "empty center", text: t("filesEmpty") })); return; }
    var list = files.slice().sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });
    main.appendChild(el("div", { class: "card" }, [table([
      { label: t("fileLbl"), name: 1, get: function (r) { return el("div", null, [el("div", { text: r.name || "" }), el("span", { class: "tag", text: t("k_" + (r.kind || "other")) + (r.size ? " · " + r.size : "") })]); } },
      { label: t("projectLbl"), get: function (r) { return r.project || "-"; } },
      { label: t("dateLbl"), get: function (r) { return dateOr(r.date); } },
      { label: "", get: function (r) { return link(r.url); } },
    ], list)]));
  }

  function demoWorkspace() {
    var y = new Date().getFullYear();
    return {
      __status: 200,
      projects: [
        { title: "Campagne najaar", status: "active", start: y + "-09-01", end: y + "-12-15", phase: "Uitvoering", description: "Online campagne op Meta, Google en Spotify met video en display.", team: ["Sten", "Nada"],
          milestones: [{ date: y + "-09-05", label: "Kick-off", done: true }, { date: y + "-09-20", label: "Livegang campagne", done: true }, { date: y + "-11-01", label: "Tussentijdse evaluatie", done: false }, { date: y + "-12-15", label: "Eindrapportage", done: false }] },
        { title: "Nieuwe website", status: "planned", start: y + "-11-15", end: y + 1 + "-02-01", description: "Nieuwe website met boekingsmodule en koppeling met het CRM.", team: ["Sten"], milestones: [{ date: y + "-11-15", label: "Ontwerp", done: false }] },
      ],
      services: [
        { name: "Social media beheer", type: "retainer", period: "Per maand", status: "active", description: "Content en community op Instagram en LinkedIn" },
        { name: "Campagne najaar", type: "project", period: "sep – dec", status: "active" },
        { name: "Website", type: "project", period: "nov – feb", status: "planned" },
      ],
      invoices: [
        { number: "2026-041", date: y + "-10-01", due: y + "-10-15", amount: 2450, status: "paid", description: "Social media beheer oktober" },
        { number: "2026-052", date: y + "-10-20", due: y + "-11-03", amount: 6800, status: "open", description: "Campagne najaar, eerste termijn" },
      ],
      files: [
        { name: "Campagnevideo 16x9", kind: "video", project: "Campagne najaar", date: y + "-09-18", size: "48 MB" },
        { name: "Mediaplan najaar", kind: "pdf", project: "Campagne najaar", date: y + "-09-02", size: "1,2 MB" },
        { name: "Beeldmateriaal", kind: "folder", project: "Campagne najaar", date: y + "-09-15" },
      ],
    };
  }

  // ---------- assistant: the chat from the old portal, now beside every dashboard ----------
  var CHAT_API = "https://fliiapp.vercel.app/api/chat";
  var chatState = { open: false, msgs: [], busy: false };
  var CHAT_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.2c-.5.4-1.3 0-1.3-.6V17A2.5 2.5 0 0 1 4 14.5z"/></svg>';
  var X_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var SEND_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M12 5l7 7-7 7"/></svg>';
  function rich(text) {
    var box = el("div", { class: "msg-t" });
    String(text || "").split(/\n+/).forEach(function (line) {
      var li = /^\s*[-*]\s+/.test(line);
      var p = el(li ? "div" : "p", { class: li ? "li" : null });
      line.replace(/^\s*[-*]\s+/, "").split(/(\*\*[^*]+\*\*)/).forEach(function (part) {
        if (/^\*\*[^*]+\*\*$/.test(part)) p.appendChild(el("strong", { text: part.slice(2, -2) })); else if (part) p.appendChild(document.createTextNode(part));
      });
      box.appendChild(p);
    });
    return box;
  }
  function mountChat() {
    var old = document.getElementById("chat"); if (old) old.remove();
    var wrap = el("div", { id: "chat", class: "chat" + (chatState.open ? " open" : "") });
    var fab = el("button", { type: "button", class: "chat-fab", "aria-label": t("assistant"), title: t("assistant"), "aria-expanded": String(chatState.open), "aria-controls": "chat-panel" });
    fab.innerHTML = CHAT_ICON;
    var list = el("div", { class: "chat-list", "aria-live": "polite" });
    var input = el("input", { class: "chat-in", type: "text", maxlength: "500", placeholder: t("askPh"), "aria-label": t("askPh") });
    var sendB = el("button", { type: "button", class: "chat-send", "aria-label": t("send"), title: t("send") }); sendB.innerHTML = SEND_ICON;
    var closeB = el("button", { type: "button", class: "chat-x", "aria-label": t("chatClose"), title: t("chatClose") }); closeB.innerHTML = X_ICON;
    var resetB = el("button", { type: "button", class: "chat-reset", text: t("newChat") });
    var panel = el("section", { id: "chat-panel", class: "chat-panel", role: "dialog", "aria-label": t("assistant"), hidden: chatState.open ? null : "" }, [
      el("div", { class: "chat-head" }, [el("strong", { text: t("assistant") }), resetB, closeB]), list,
      el("div", { class: "chat-compose" }, [input, sendB]),
    ]);
    function paint() {
      list.innerHTML = "";
      if (!chatState.msgs.length) list.appendChild(el("p", { class: "chat-hello", text: t("chatHello") }));
      chatState.msgs.forEach(function (m) { list.appendChild(el("div", { class: "msg " + m.role + (m.error ? " err" : "") }, [m.role === "assistant" ? rich(m.content) : el("div", { class: "msg-t", text: m.content })])); });
      if (chatState.busy) list.appendChild(el("div", { class: "msg assistant" }, [el("span", { class: "dots", "aria-label": "…" }, [el("i"), el("i"), el("i")])]));
      list.scrollTop = list.scrollHeight;
      sendB.disabled = chatState.busy || !input.value.trim();
      resetB.hidden = !chatState.msgs.length;
    }
    function setOpen(on) {
      chatState.open = on; wrap.classList.toggle("open", on); panel.hidden = !on; fab.setAttribute("aria-expanded", String(on));
      if (on) { paint(); input.focus(); } else fab.focus();
    }
    function ask() {
      var q = input.value.trim();
      if (!q || chatState.busy) return;
      var history = chatState.msgs.filter(function (m) { return !m.error; }).slice(-4).map(function (m) { return { role: m.role, content: m.content }; });
      chatState.msgs.push({ role: "user", content: q }); input.value = ""; chatState.busy = true; paint();
      fetch(CHAT_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: q, history: history, lang: lang }) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, ok: r.ok, j: j }; }); })
        .then(function (x) {
          var msg = x.s === 503 ? { error: 1, content: t("chatOff") } : x.s === 429 ? { error: 1, content: t("chatBusy") } : !x.ok ? { error: 1, content: t("chatErr") } : x.j.error === "no_match" ? { error: 1, content: t("chatNoMatch") } : { content: x.j.answer || t("chatErr"), error: !x.j.answer };
          msg.role = "assistant"; chatState.msgs.push(msg);
        })
        .catch(function () { chatState.msgs.push({ role: "assistant", error: 1, content: t("chatErr") }); })
        .then(function () { chatState.busy = false; paint(); input.focus(); });
    }
    fab.addEventListener("click", function () { setOpen(!chatState.open); });
    closeB.addEventListener("click", function () { setOpen(false); });
    resetB.addEventListener("click", function () { chatState.msgs = []; paint(); input.focus(); });
    sendB.addEventListener("click", ask);
    input.addEventListener("input", function () { sendB.disabled = chatState.busy || !input.value.trim(); });
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") ask(); });
    panel.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
    wrap.appendChild(panel); wrap.appendChild(fab);
    document.body.appendChild(wrap);
    paint();
  }

  // ---------- demo: open dashboard with made-up figures for every channel ----------
  var DEMO = slug === "demo";
  function demoRand(seed) { var h = 2166136261; for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; }
  function demoDay(d, key, base, spread) {
    var dow = new Date(d + "T00:00:00Z").getUTCDay(), wk = dow === 0 || dow === 6 ? 0.78 : 1.06;
    var trend = 1 + (Date.parse(d) - Date.parse("2026-01-01")) / 86400000 / 900;
    return base * wk * trend * (1 - spread + 2 * spread * demoRand(d + key));
  }
  var DEMO_SPEC = {
    ga4: { sessions: [420, .22], users: [330, .22], key_events: [11, .45], engaged_sessions: [255, .25] },
    gsc: { clicks: [96, .3], impressions: [3100, .2] },
    youtube: { views: [180, .5], watch_minutes: [610, .45], subscribers_gained: [4, .7], subscribers_lost: [1, .9], likes: [14, .6] },
    facebook: { views: [1450, .45], reach: [980, .4], engagements: [62, .5], page_views: [38, .5], new_followers: [3, .8], unfollows: [1, .9] },
    instagram: { views: [2600, .4], reach: [1700, .4], total_interactions: [140, .45], profile_views: [55, .45], new_followers: [6, .7] },
    tiktok: { views: [3900, .55], likes: [210, .5], comments: [14, .6], shares: [22, .6], new_followers: [9, .7] },
    google_ads: { cost: [38, .2], clicks: [64, .25], impressions: [2400, .2], conversions: [3.2, .55], video_views: [900, .3] },
    microsoft_ads: { cost: [9, .3], clicks: [15, .35], impressions: [640, .3], conversions: [.7, .9] },
    meta_ads: { cost: [27, .2], clicks: [88, .3], impressions: [9800, .2], conversions: [2.1, .6], reach: [6100, .25], video_views: [2300, .35] },
    linkedin_ads: { cost: [22, .25], clicks: [9, .45], impressions: [1900, .3], conversions: [.4, .9] },
    chatgpt_ads: { cost: [12, .3], clicks: [21, .4], impressions: [1300, .3], conversions: [.6, .9] },
    spotify_ads: { cost: [15, .25], clicks: [11, .45], impressions: [5200, .25], conversions: [.3, .9] },
  };
  var DEMO_INT = { sessions: 1, users: 1, key_events: 1, engaged_sessions: 1, clicks: 1, impressions: 1, views: 1, watch_minutes: 1, subscribers_gained: 1, subscribers_lost: 1, likes: 1, engagements: 1, page_views: 1, new_followers: 1, unfollows: 1, total_interactions: 1, profile_views: 1, comments: 1, shares: 1, reach: 1, video_views: 1 };
  var DEMO_CAMPAIGNS = {
    google_ads: [["Search - Merk", .34], ["Search - Diensten", .41], ["Performance Max", .25]],
    microsoft_ads: [["Search - Merk", .55], ["Search - Diensten", .45]],
    meta_ads: [["Awareness - Video", .38], ["Traffic - Carrousel", .35], ["Leads - Formulier", .27]],
    linkedin_ads: [["Sponsored Content - Beslissers", .6], ["Lead Gen - Whitepaper", .4]],
    chatgpt_ads: [["Conversational - Diensten", 1]],
    spotify_ads: [["Audio - Podcast Business", .6], ["Video - Muziekstreams", .4]],
  };
  function demoRange(from, to) {
    var dates = [];
    for (var d = from; d <= to; d = iso(new Date(Date.parse(d + "T12:00:00Z") + 86400000))) dates.push(d);
    var values = {}, totals = {};
    Object.keys(DEMO_SPEC).forEach(function (src) {
      var v = values[src] = {}, t = totals[src] = {};
      Object.keys(DEMO_SPEC[src]).forEach(function (k) {
        var sp = DEMO_SPEC[src][k];
        v[k] = dates.map(function (d) { var x = demoDay(d, src + k, sp[0], sp[1]); return DEMO_INT[k] ? Math.max(0, Math.round(x)) : Math.round(x * 100) / 100; });
        t[k] = Math.round(v[k].reduce(function (a, b) { return a + b; }, 0) * 100) / 100;
      });
      if (src === "gsc") {
        v.pos_w = dates.map(function (d, i) { return Math.round((8.5 + 3 * demoRand(d + "pos")) * v.impressions[i] * 100) / 100; });
        t.ctr = t.impressions ? t.clicks / t.impressions : 0;
        t.position = t.impressions ? Math.round(v.pos_w.reduce(function (a, b) { return a + b; }, 0) / t.impressions * 10) / 10 : 0;
      }
      if (src === "ga4") t.engagement_rate = t.sessions ? t.engaged_sessions / t.sessions : 0;
      if (ADS.indexOf(src) >= 0) { t.ctr = t.impressions ? t.clicks / t.impressions : 0; t.cpc = t.clicks ? t.cost / t.clicks : 0; t.cpa = t.conversions ? t.cost / t.conversions : 0; }
    });
    return { dates: dates, values: values, totals: totals };
  }
  function demoData(from, to) {
    var len = Math.round((Date.parse(to) - Date.parse(from)) / 86400000) + 1;
    var pto = iso(new Date(Date.parse(from + "T12:00:00Z") - 86400000)), pfrom = iso(new Date(Date.parse(pto + "T12:00:00Z") - (len - 1) * 86400000));
    var cur = demoRange(from, to), prev = demoRange(pfrom, pto), T = cur.totals;
    // Meta ads split per platform, as the hub reports it.
    [cur, prev].forEach(function (r) {
      [["facebook", .78], ["instagram", .22]].forEach(function (pf) {
        var key = "meta_ads@" + pf[0], src = r.values.meta_ads; r.values[key] = {}; r.totals[key] = {};
        Object.keys(src).forEach(function (k) { r.values[key][k] = src[k].map(function (v) { return Math.round(v * pf[1] * 100) / 100; }); r.totals[key][k] = Math.round(r.totals.meta_ads[k] * pf[1] * 100) / 100; });
      });
    });
    var now = new Date(); now.setMinutes(7, 0, 0);
    var updated = {}; Object.keys(DEMO_SPEC).forEach(function (s) { updated[s] = now.toISOString(); });
    var campaigns = [];
    Object.keys(DEMO_CAMPAIGNS).forEach(function (src) {
      DEMO_CAMPAIGNS[src].forEach(function (c, i) {
        var f = c[1], w = 0.85 + 0.3 * demoRand(src + c[0]);
        campaigns.push({ source: src, id: src + i, name: c[0], cost: Math.round(T[src].cost * f * 100) / 100, impressions: Math.round(T[src].impressions * f * w), clicks: Math.round(T[src].clicks * f * w), conversions: Math.round(T[src].conversions * f * w * 10) / 10 });
      });
    });
    campaigns.sort(function (a, b) { return b.cost - a.cost; });
    // Ad sets split each campaign in two, ads split each ad set in two.
    var adsets = [], ads = [];
    function part(c, f, extra) { var o = { source: c.source, campaign: c.campaign || c.name, cost: Math.round(c.cost * f * 100) / 100, impressions: Math.round(c.impressions * f), clicks: Math.round(c.clicks * f), conversions: Math.round(c.conversions * f * 10) / 10, reach: Math.round((c.reach || c.impressions * .62) * f), video_views: Math.round((c.video_views || c.impressions * .24) * f) }; for (var k in extra) o[k] = extra[k]; return o; }
    campaigns.forEach(function (c) {
      [["Doelgroep breed", .58], ["Retargeting", .42]].forEach(function (a, i) {
        var s = part(c, a[1], { id: c.id + "s" + i, name: c.name + " | " + a[0] });
        adsets.push(s);
        [["Video 15s", .55], ["Video 30s", .45]].forEach(function (b, j) { ads.push(part(s, b[1], { id: s.id + "a" + j, name: b[0] + " " + (i + 1), adset: s.name })); });
      });
    });
    adsets.sort(function (a, b) { return b.cost - a.cost; }); ads.sort(function (a, b) { return b.cost - a.cost; });
    var posts = [], caps = ["Achter de schermen bij de repetitie", "Premiere vanavond, wees erbij", "Nieuwe trailer staat online", "Vijf vragen aan de regisseur", "Laatste kaarten voor dit weekend", "Zo bouwden we het decor", "Bedankt voor een volle zaal", "Teaser: wat komt er na de zomer", "De cast stelt zich voor", "Publieksreacties na de voorstelling", "Kostuums in de maak", "Countdown naar de tournee"];
    var spanDays = Math.max(1, cur.dates.length);
    ["facebook", "instagram", "tiktok", "youtube"].forEach(function (src) {
      var n = Math.min(12, Math.max(3, Math.round(spanDays / 5)));
      for (var i = 0; i < n; i++) {
        var r = demoRand(src + i), date = cur.dates[Math.floor(demoRand(src + "d" + i) * cur.dates.length)];
        var views = Math.round((T[src].views || 0) / n * (0.4 + 1.2 * r));
        var p = { source: src, id: src + "p" + i, name: caps[(i * 5 + src.length) % caps.length], date: date, at: date + "T18:00:00Z", url: null, thumb: null, views: views, reach: Math.round(views * .68), interactions: Math.round(views * (.03 + .04 * r)), shares: Math.round(views * .004), clicks: Math.round(views * .012) };
        if (src === "youtube") p.watch_minutes = Math.round(views * (2 + 2 * r));
        posts.push(p);
      }
    });
    posts.sort(function (a, b) { return b.views - a.views; });
    var g = T.ga4, mix = [["Organic Search", .38], ["Paid Search", .21], ["Direct", .16], ["Paid Social", .12], ["Organic Social", .07], ["Referral", .04], ["Email", .02]];
    var channels = mix.map(function (m) { return { name: m[0], sessions: Math.round(g.sessions * m[1]), users: Math.round(g.users * m[1] * 0.98), key_events: Math.round(g.key_events * m[1] * (m[0] === "Paid Search" ? 1.4 : 0.9)) }; });
    var qs = [["marketingbureau amsterdam", .16, 3.1], ["online marketing uitbesteden", .11, 5.4], ["social media beheer", .09, 6.2], ["google ads specialist", .08, 4.8], ["website laten maken", .07, 9.7], ["seo bureau", .06, 8.3], ["linkedin advertising", .05, 7.1], ["contentstrategie", .04, 6.6], ["campagne meten", .03, 11.2], ["marketing dashboard", .03, 4.2]];
    var queries = qs.map(function (q) { return { name: q[0], clicks: Math.round(T.gsc.clicks * q[1]), impressions: Math.round(T.gsc.impressions * q[1] * 1.3), position: q[2] }; });
    return { client: { slug: "demo", name: "Demo", settings: { video: true } }, from: from, to: to, previous: { from: pfrom, to: pto }, sources: Object.keys(DEMO_SPEC), updated: updated,
      totals: T, previous_totals: prev.totals, series: { dates: cur.dates, values: cur.values }, campaigns: campaigns, adsets: adsets, ads: ads, posts: posts, channels: channels, queries: queries, __status: 200 };
  }
  function demoApi(path) {
    var q = {}; (path.split("?")[1] || "").split("&").forEach(function (p) { var kv = p.split("="); q[kv[0]] = decodeURIComponent(kv[1] || ""); });
    if (path.indexOf("/data") === 0) return Promise.resolve(demoData(q.from, q.to));
    if (path.indexOf("/workspace") === 0) return Promise.resolve(demoWorkspace());
    return Promise.resolve({ __status: 200 });
  }

  // ---------- boot ----------
  document.documentElement.lang = lang;
  state.session = loadSession();
  // Shown inside a trusted portal (fckl.app): the portal hands over a session for this client in the URL hash.
  var embedTok = (location.hash.match(/(?:^#|&)embed=([A-Za-z0-9_\-.]+)/) || [])[1];
  if (embedTok && slug) {
    state.session = { token: embedTok, role: "client", client: slug, exp: Date.now() + 11.5 * 3600000 };
    store(STORE, JSON.stringify(state.session));
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    document.documentElement.classList.add("embedded");
  }
  if (state.session && state.session.role === "client" && slug && state.session.client !== slug) state.session = null;
  if (DEMO) state.session = { role: "demo", client: "demo", token: "demo", exp: Date.now() + 864e5 };
  if (state.session) start(); else renderGate();
})();
