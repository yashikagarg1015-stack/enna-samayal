/* Enna Samayal: "Ask Enna" chat helper.
   A guided recipe helper that runs entirely in the browser.
   It reads what you type (ingredients, time, diet, party food) and suggests
   dishes from the recipes on this site. Nothing you type is sent anywhere. */
(function () {
  "use strict";

  var DATA = window.ENNA_CHAT;
  var root = document.getElementById("ask-enna");
  if (!DATA || !root) return;

  var log = root.querySelector(".ask-log");
  var form = root.querySelector(".ask-form");
  var input = root.querySelector(".ask-input");
  var chipsBox = root.querySelector(".ask-chips");
  if (!log || !form || !input || !chipsBox) return;

  var closeBtn = root.querySelector(".ask-close");
  var isOpen = false;

  // Once someone starts chatting, the chat fills the screen (phones) so
  // nothing else on the page pulls them away. The X button goes back.
  function openChat() {
    if (isOpen) return;
    isOpen = true;
    root.classList.add("ask-open");
    if (closeBtn) closeBtn.hidden = false;
    if (window.matchMedia("(max-width: 860px)").matches) document.body.classList.add("ask-lock");
    else root.scrollIntoView({ behavior: "smooth", block: "start" });
    scrollDownSoon();
  }

  function closeChat() {
    if (!isOpen) return;
    isOpen = false;
    root.classList.remove("ask-open");
    document.body.classList.remove("ask-lock");
    if (closeBtn) closeBtn.hidden = true;
    root.scrollIntoView({ block: "start" });
  }

  function scrollDownSoon() { setTimeout(function () { log.scrollTop = log.scrollHeight; }, 60); }

  if (closeBtn) closeBtn.addEventListener("click", closeChat);
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") closeChat(); });

  var STAPLES = { oil: 1, salt: 1 };
  var BATCH = 3;

  // ---------- ingredient words ----------
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  var phrases = [];
  Object.keys(DATA.aliases).forEach(function (key) {
    DATA.aliases[key].forEach(function (w) { phrases.push({ key: key, word: w }); });
  });
  phrases.sort(function (a, b) { return b.word.length - a.word.length; });
  phrases.forEach(function (p) {
    p.re = new RegExp("(^|[^a-z])" + esc(p.word) + "(?=[^a-z]|$)", "g");
  });

  // common spellings of dish names
  var SPELLINGS = [
    [/\bidlis?\b|\bidlies\b|\bidly\b|\bidlli\b/g, "idli"], [/\bdosai\b|\bdosas\b|\bdhosa\b/g, "dosa"],
    [/\bsambhar\b|\bsambaar\b/g, "sambar"], [/\bbiriyani\b|\bbriyani\b|\bbiriani\b/g, "biryani"],
    [/\bpuris?\b|\bpooris\b/g, "poori"], [/\bpulav\b|\bpulao\b/g, "pulao"], [/\bpakoda\b|\bpakoras\b/g, "pakora"],
    [/\bkichdi\b|\bkichadi\b|\bkhichadi\b/g, "khichdi"], [/\bupmaa\b/g, "upma"], [/\bvadai\b/g, "vada"],
    [/\bchapathi\b|\bchapatti\b/g, "chapati"], [/\brasam\b/g, "rasam"]
  ];

  function norm(s) {
    var x = " " + String(s).toLowerCase().replace(/[\u2018\u2019`]/g, "'")
      .replace(/[^a-z0-9'\s,.;!?\-\/]/g, " ").replace(/\s+/g, " ") + " ";
    SPELLINGS.forEach(function (r) { x = x.replace(r[0], r[1]); });
    return x;
  }

  function findKeys(text) {
    var rest = text, found = [];
    phrases.forEach(function (p) {
      rest = rest.replace(p.re, function (m, before) {
        if (found.indexOf(p.key) < 0) found.push(p.key);
        return before + " ";
      });
    });
    found.slice().forEach(function (k) {
      (DATA.implies[k] || []).forEach(function (x) { if (found.indexOf(x) < 0) found.push(x); });
    });
    return { keys: found, rest: rest };
  }

  function label(key) { return DATA.labels[key] || key.replace(/_/g, " "); }

  // ---------- dish names ----------
  var GENERIC = /^(curry|rice|masala|fry|with|style|vegetable|vegetables|mixed|dal|roast|sabzi|veg|spiced|north|indian|and|the)$/;
  var dishNames = DATA.dishes.map(function (d) {
    var names = [];
    var main = d.n.replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
    names.push(main);
    var par = /\(([^)]+)\)/.exec(d.n);
    if (par) names.push(par[1].toLowerCase());
    var tokens = d.n.toLowerCase().replace(/[()\-]/g, " ").split(/\s+/).filter(function (t) {
      return t.length >= 4 && !GENERIC.test(t);
    });
    return { d: d, names: names, tokens: tokens };
  });

  function matchDishes(rawText, blankedText) {
    var best = [], bestLen = 0;
    dishNames.forEach(function (e) {
      e.names.forEach(function (nm) {
        var text = nm.indexOf(" ") >= 0 ? rawText : blankedText;
        var re = new RegExp("(^|[^a-z])" + esc(nm) + "(?=[^a-z]|$)");
        if (re.test(text)) {
          if (nm.length > bestLen) { best = [e.d]; bestLen = nm.length; }
          else if (nm.length === bestLen && best.indexOf(e.d) < 0) best.push(e.d);
        }
      });
    });
    return best;
  }

  function tokenDishes(blankedText) {
    var hits = [];
    dishNames.forEach(function (e) {
      var ok = e.tokens.some(function (t) {
        return new RegExp("(^|[^a-z])" + esc(t) + "(?=[^a-z]|$)").test(blankedText);
      });
      if (ok) hits.push(e.d);
    });
    return hits;
  }

  // ---------- reading a message ----------
  var NEG = /\b(no|without|don't have|dont have|do not have|not have|out of|ran out of|run out of|finished|none|isn't|allergic|avoid)\b/;

  var AVOID = /\b(without|avoid|allergic|don't like|dont like|hate|dislike|free of|-free)\b/;

  function parse(raw) {
    var text = norm(raw);
    var out = { add: [], remove: [], avoid: [], maxMin: null, diet: null, party: false, meal: null,
      area: null, people: null, reset: false, more: false, surprise: false, greet: false,
      thanks: false, help: false, clearTime: false, raw: text };

    if (/\b(start over|start again|reset|clear all|new search|begin again)\b/.test(text)) out.reset = true;
    if (/\b(show more|more|another|next|something else|different|other options|else)\b/.test(text)) out.more = true;
    if (/\b(surprise|random|you choose|you decide|any dish|anything)\b/.test(text)) out.surprise = true;
    if (/^\s*(help|what can you do|how does this work|how do i use( this)?)[\s?!.]*$/.test(text)) out.help = true;
    if (/^\s*(hi|hello|hey|hai|vanakkam|namaste|good (morning|afternoon|evening))\b[\s!.,]*$/.test(text)) out.greet = true;
    if (/\b(thanks|thank you|nandri|thx)\b/.test(text)) out.thanks = true;
    if (/\b(skip|just show|show me (the )?dishes|show dishes|no preference|doesn'?t matter|don'?t mind)\b/.test(text)) out.skipAsk = true;
    if (/\b(any style|any cuisine|any region|all styles|whatever style|any food)\b/.test(text)) out.anyStyle = true;
    if (/\b(any time|no time limit|remove (the )?(time|limit)|take your time|no rush)\b/.test(text)) out.clearTime = true;

    // time
    var m;
    if ((m = /(\d+)\s*(?:(?:-|to)\s*(\d+))?\s*(?:min|mins|minute|minutes)\b/.exec(text))) out.maxMin = parseInt(m[2] || m[1], 10);
    else if (/\b(half an hour|half hour|30 mins?)\b/.test(text)) out.maxMin = 30;
    else if (/\b(an hour|1 hour|one hour|60 mins?)\b/.test(text)) out.maxMin = 60;
    else if (/\b(quick|quickly|fast|hurry|asap|urgent|in a rush|very hungry|so hungry|hungry)\b/.test(text)) out.maxMin = 20;
    if (out.maxMin !== null && out.maxMin < 10) out.maxMin = 10;

    // diet
    if (/\b(no meat|without meat|meatless|pure veg|vegetarian)\b/.test(text) || (/\bveg\b/.test(text) && !/non[\s-]?veg/.test(text))) out.diet = "veg";
    else if (/non[\s-]?veg|\bmeat\b/.test(text)) out.diet = "nonveg";

    // party, meal, area
    if (/\b(party|guests|crowd|get[\s-]?together|function|potluck|big batch|many people)\b/.test(text)) out.party = true;
    if (/\b(dinner|lunch|supper|main meal|main course)\b/.test(text)) out.meal = "main";
    if (/\b(breakfast|tiffin|morning)\b/.test(text)) out.meal = "breakfast";
    else if (/\b(snack|snacks|evening|tea time|teatime|starter)\b/.test(text)) out.meal = "snack";
    if (/\b(tamil|tamil nadu|chennai|madurai|chettinad)\b/.test(text)) out.area = "tn";
    else if (/\b(south indian|south india|kerala|karnataka|andhra)\b/.test(text)) out.area = "South India";
    else if (/\b(north indian|north india|punjabi|delhi)\b/.test(text)) out.area = "North India";
    else if (/\b(gujarati|maharashtrian|west indian|gujarat|maharashtra)\b/.test(text)) out.area = "West India";
    else if (/\b(bengali|bengal|odia|odisha|east indian)\b/.test(text)) out.area = "East India";

    // people
    if ((m = /\bfor\s+(\d+)\s*(?:people|persons|of us|members|guests|adults|pax)\b/.exec(text)) || (m = /\bfor\s+(\d+)\s*(?=[,.;!?]|\s*$)/.exec(text))) out.people = parseInt(m[1], 10);
    else if (/\b(just me|only me|for me|for one|single|alone|bachelor)\b/.test(text)) out.people = 1;
    else if (/\b(two of us|for two|couple)\b/.test(text)) out.people = 2;
    else if (/\b(family)\b/.test(text)) out.people = 4;
    if (out.people && out.people >= 8) out.party = true;

    // ingredients, with "no onion" style removals
    var segments = text.split(/[,.;!?]| but /);
    var blanked = text;
    segments.forEach(function (seg) {
      if (!seg.trim()) return;
      var f = findKeys(" " + seg + " ");
      var negated = NEG.test(seg);
      var avoiding = AVOID.test(seg);
      f.keys.forEach(function (k) {
        if (negated && avoiding) { if (out.avoid.indexOf(k) < 0) out.avoid.push(k); }
        else if (negated) { if (out.remove.indexOf(k) < 0) out.remove.push(k); }
        else if (out.add.indexOf(k) < 0) out.add.push(k);
      });
    });
    blanked = findKeys(text).rest;
    out.blanked = blanked;
    out.topic = !!(out.meal || out.area || out.party || out.surprise);
    out.cumulative = /^\s*(and|also|plus|add|with|\+)\b|\b(also|as well|plus|too|in addition)\b/.test(text);
    return out;
  }

  // ---------- state ----------
  function freshState() {
    return { have: [], avoid: [], maxMin: null, diet: null, party: false, meal: null,
      area: null, people: null, order: [], cursor: 0,
      pending: null, askedPeople: false, askedCount: false, askedStyle: false };
  }
  var state = freshState();

  function realIngredients() {
    return state.have.filter(function (k) { return !STAPLES[k]; });
  }

  function areaOk(d) {
    if (!state.area) return true;
    if (state.area === "tn") return d.r === "Tamil Nadu";
    return d.g === state.area;
  }

  function recommend() {
    var have = state.have, real = realIngredients();
    var list = [];
    DATA.dishes.forEach(function (d) {
      if (state.maxMin && d.t > state.maxMin) return;
      if (state.diet === "veg" && !d.v) return;
      if (state.diet === "nonveg" && d.v) return;
      if (state.party && !d.p) return;
      if (state.meal === "main") { if (d.meal.indexOf("side") >= 0 || d.meal.indexOf("snack") >= 0 || d.meal.indexOf("morning") >= 0) return; }
      else if (state.meal && d.meal.indexOf(state.meal) < 0) return;
      if (!areaOk(d)) return;
      for (var i = 0; i < state.avoid.length; i++) {
        if (d.m.indexOf(state.avoid[i]) >= 0) return;
      }
      var matched = d.m.filter(function (k) { return have.indexOf(k) >= 0; });
      var missing = d.m.filter(function (k) { return have.indexOf(k) < 0; });
      var cover = real.filter(function (k) { return d.m.indexOf(k) >= 0 || d.x.indexOf(k) >= 0; }).length;
      list.push({ d: d, matched: matched, missing: missing, cover: cover });
    });

    if (real.length) {
      var byScore = function (a, b) {
        return (b.cover - a.cover) || (b.matched.length - a.matched.length) || (a.d.t - b.d.t) || a.d.n.localeCompare(b.d.n);
      };
      var ready = list.filter(function (x) { return x.missing.length === 0; }).sort(byScore);
      var almost = list.filter(function (x) { return x.missing.length === 1 && x.matched.length >= 1; }).sort(byScore);
      var close = list.filter(function (x) { return x.missing.length === 2 && x.matched.length >= 1; }).sort(byScore);
      var isSide = function (x) { return x.d.meal.indexOf("side") >= 0 || x.d.meal.indexOf("morning") >= 0; };
      var ordered = ready.concat(almost, close);
      if (state.meal) return ordered;
      // chutneys, raita and other sides go after the proper dishes
      return ordered.filter(function (x) { return !isSide(x); }).concat(ordered.filter(isSide));
    }
    // no ingredients yet: quicker dishes first, shuffled within the same time
    var side = function (x) { return x.d.meal.indexOf("side") >= 0 ? 1000 : 0; };
    return shuffle(list).sort(function (a, b) { return (a.d.t + side(a)) - (b.d.t + side(b)); });
  }

  // If nothing matches, drop the time limit, then party/meal, and say so.
  function recommendRelaxed() {
    var notes = [];
    var list = recommend();
    if (!list.length && state.maxMin) {
      var keep = state.maxMin;
      state.maxMin = null;
      list = recommend();
      if (list.length) notes.push("Nothing under " + keep + " minutes matched, so I ignored the time limit.");
      else state.maxMin = keep;
    }
    if (!list.length && state.party) {
      state.party = false;
      list = recommend();
      if (list.length) notes.push("No party dishes matched, so here are other ideas.");
      else state.party = true;
    }
    if (!list.length && state.meal) {
      var m = state.meal;
      state.meal = null;
      list = recommend();
      if (list.length) notes.push("No " + m + " dishes matched, so here are other ideas.");
      else state.meal = m;
    }
    if (!list.length && state.area) {
      var a = state.area;
      state.area = null;
      list = recommend();
      if (list.length) notes.push("No " + (a === "tn" ? "Tamil Nadu" : a) + " dishes matched, so here are other styles.");
      else state.area = a;
    }
    return { list: list, notes: notes };
  }

  // ---------- questions Enna asks before suggesting ----------
  function styleMixed(list) {
    var seen = {};
    list.slice(0, 10).forEach(function (e) { seen[e.d.g] = 1; });
    return Object.keys(seen).length >= 2;
  }

  function styleChips(list) {
    var seen = { tn: false, "South India": false, "North India": false, "West India": false, "East India": false };
    list.slice(0, 14).forEach(function (e) {
      if (e.d.r === "Tamil Nadu") seen.tn = true;
      if (seen.hasOwnProperty(e.d.g)) seen[e.d.g] = true;
    });
    var c = [];
    if (seen.tn) c.push("Tamil Nadu");
    if (seen["South India"]) c.push("South Indian");
    if (seen["North India"]) c.push("North Indian");
    if (seen["West India"]) c.push("Gujarati / Maharashtrian");
    if (seen["East India"]) c.push("Bengali / East Indian");
    c.push("Any style");
    return c;
  }

  function nextQuestion(list) {
    if (!state.askedPeople && !state.people && !state.party) return "people";
    if (state.party && !state.people && !state.askedCount) return "count";
    if (!state.askedStyle && !state.area && styleMixed(list)) return "style";
    return null;
  }

  function askQuestion(kind, list) {
    state.pending = kind;
    var text, chips;
    if (kind === "people") {
      state.askedPeople = true;
      text = "Who are you cooking for today? Just you, a couple, family, or a party?";
      chips = ["Just me", "Two of us", "Family of 4", "Party for 10", "Just show dishes"];
    } else if (kind === "count") {
      state.askedCount = true;
      text = "Nice, a party! Roughly how many people are you cooking for?";
      chips = ["Party for 10", "Party for 20", "Party for 30", "Just show dishes"];
    } else {
      state.askedStyle = true;
      text = "I can cook up a few different styles with that. Which Indian food style are you in the mood for?";
      chips = styleChips(list).concat(["Just show dishes"]);
    }
    var sum = summary();
    botSay(function (bubble) {
      if (sum) para(bubble, "Got it: " + sum, "ask-sum");
      para(bubble, text);
    }, function () { setChips(chips); });
  }

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // ---------- drawing ----------
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function scrollDown() { log.scrollTop = log.scrollHeight; }

  function userSay(text) {
    var row = el("div", "ask-row ask-user");
    row.appendChild(el("div", "ask-bubble", text));
    log.appendChild(row);
    scrollDown();
  }

  function botRow() {
    var row = el("div", "ask-row ask-bot");
    row.appendChild(el("span", "ask-avatar", "\u0b87"));
    var bubble = el("div", "ask-bubble");
    row.appendChild(bubble);
    return { row: row, bubble: bubble };
  }

  function botSay(build, then) {
    var typing = botRow();
    typing.bubble.classList.add("ask-typing");
    typing.bubble.setAttribute("aria-label", "Enna is typing");
    typing.bubble.innerHTML = "<i></i><i></i><i></i>";
    log.appendChild(typing.row);
    scrollDown();
    setTimeout(function () {
      var r = botRow();
      typing.row.replaceWith(r.row);
      build(r.bubble);
      scrollDown();
      if (then) then();
    }, 450);
  }

  function para(bubble, text, cls) {
    var p = el("p", cls || "", text);
    bubble.appendChild(p);
    return p;
  }

  function dishCard(entry, mode) {
    var d = entry.d;
    var a = el("a", "ask-card");
    a.href = "/recipes/" + d.s + ".html";

    var img = document.createElement("img");
    var tries = ["/images/thumbs/" + d.s + ".png", "/images/" + d.s + ".png", "/images/" + d.s + ".jpg", "/images/" + d.s + ".webp"], ti = 0;
    img.onerror = function () {
      ti += 1;
      if (ti < tries.length) img.src = tries[ti];
      else { img.onerror = null; img.style.visibility = "hidden"; }
    };
    img.src = tries[0];
    img.alt = "";
    img.width = 84; img.height = 63;
    img.loading = "lazy";
    a.appendChild(img);

    var body = el("span", "ask-card-body");
    body.appendChild(el("strong", "", d.n));
    var meta = d.t + " min \u00b7 " + d.r + (d.p ? " \u00b7 Party-friendly" : "");
    body.appendChild(el("span", "ask-meta", meta));
    if (mode === "ingredients") {
      if (entry.missing.length === 0) {
        body.appendChild(el("span", "ask-ok", "\u2713 You have everything"));
      } else {
        body.appendChild(el("span", "ask-need", "Need: " + entry.missing.map(label).join(", ")));
      }
    } else {
      body.appendChild(el("span", "ask-desc", d.d));
    }
    body.appendChild(el("span", "ask-go", "View recipe \u2192"));
    a.appendChild(body);
    var wrap = el("div", "ask-card-wrap");
    wrap.appendChild(a);
    var cb = el("button", "ask-cook-btn", "\ud83d\udc69\u200d\ud83c\udf73 Cook along with Enna");
    cb.type = "button";
    cb.addEventListener("click", function () { startCook(d); });
    wrap.appendChild(cb);
    return wrap;
  }

  // ---------- cook along ----------
  var ICONS = [
    [/\b(soak|rinse|wash)\b/i, "\ud83d\udca7"], [/\b(chop|slice|dice|cut|peel|grate|crush|mince)\b/i, "\ud83d\udd2a"],
    [/\b(grind|blend|puree|paste)\b/i, "\ud83e\udd63"], [/\b(knead|dough|batter|whisk|mix|combine)\b/i, "\ud83e\udd44"],
    [/\b(pressure|whistle|boil|simmer|stew)\b/i, "\ud83c\udf72"], [/\b(steam)\b/i, "\u2668\ufe0f"],
    [/\b(temper|pop mustard|splutter|curry leaves)\b/i, "\ud83c\udf36\ufe0f"],
    [/\b(fry|saut\u00e9|saute|heat (the )?(oil|ghee)|roast|brown)\b/i, "\ud83c\udf73"],
    [/\b(rest|ferment|cool|chill|leave)\b/i, "\u23f3"], [/\b(serve|garnish)\b/i, "\ud83c\udf7d\ufe0f"]
  ];
  function iconFor(t) { for (var i = 0; i < ICONS.length; i++) if (ICONS[i][0].test(t)) return ICONS[i][1]; return "\ud83d\udc69\u200d\ud83c\udf73"; }
  function minutesIn(t) {
    var m = /(\d+)(?:\s*[\u2013\-]\s*(\d+))?\s*(minutes?|mins?|hours?|hrs?)\b/i.exec(t);
    if (!m) return 0;
    var n = parseInt(m[2] || m[1], 10);
    if (/^h/i.test(m[3])) n *= 60;
    return n > 0 && n <= 240 ? n : 0;
  }
  var audioCtx;
  function beep() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.35, 0.7].forEach(function (dl) {
        var o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.frequency.value = 880; o.connect(g); g.connect(audioCtx.destination);
        g.gain.setValueAtTime(0.2, audioCtx.currentTime + dl);
        g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dl + 0.25);
        o.start(audioCtx.currentTime + dl); o.stop(audioCtx.currentTime + dl + 0.3);
      });
    } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (e) {}
  }
  function timerBtn(mins) {
    var b = el("button", "ask-timer", "\u23f2 Start " + mins + " min timer");
    b.type = "button";
    var left = 0, tick = null;
    var fmt = function (s) { var m = Math.floor(s / 60), r = s % 60; return m + ":" + (r < 10 ? "0" : "") + r; };
    var stop = function (label) { clearInterval(tick); tick = null; b.classList.remove("running"); b.textContent = label; };
    b.addEventListener("click", function () {
      if (tick) { stop("\u23f2 Start " + mins + " min timer"); return; }
      left = mins * 60; b.classList.remove("done"); b.classList.add("running");
      b.textContent = "\u23f1 " + fmt(left) + " (tap to stop)";
      tick = setInterval(function () {
        left -= 1;
        if (left <= 0) { stop("\u2705 Time's up! Tap to restart"); b.classList.add("done"); beep(); }
        else b.textContent = "\u23f1 " + fmt(left) + " (tap to stop)";
      }, 1000);
    });
    return b;
  }

  var recipeCache = {};
  function loadRecipe(d) {
    if (recipeCache[d.s]) return Promise.resolve(recipeCache[d.s]);
    return fetch("/recipes/" + d.s + ".html").then(function (r) {
      if (!r.ok) throw new Error("load");
      return r.text();
    }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, "text/html");
      var steps = Array.prototype.map.call(doc.querySelectorAll(".method-list li"), function (li) { return li.textContent.trim(); });
      var ings = Array.prototype.map.call(doc.querySelectorAll(".ingredients-list li"), function (li) { return li.textContent.trim(); });
      if (!steps.length) throw new Error("none");
      return (recipeCache[d.s] = { steps: steps, ings: ings });
    });
  }

  function cookChips(i, n) {
    if (i < 0) return ["I'm ready", "Stop"];
    if (i >= n - 1) return ["Another idea", "More like this", "Start over"];
    var c = ["Next step", "Repeat"];
    if (i > 0) c.push("Go back");
    c.push("Stop");
    return c;
  }

  function startCook(d) {
    openChat();
    userSay("Cook along: " + d.n);
    loadRecipe(d).then(function (rec) {
      state = freshState();
      state.lastDish = d;
      state.cook = { d: d, steps: rec.steps, ings: rec.ings, i: -1 };
      botSay(function (bubble) {
        para(bubble, "Let's cook " + d.n + " together! \ud83d\udc69\u200d\ud83c\udf73 It takes about " + d.t + " minutes and has " + rec.steps.length + " steps.");
        if (rec.ings.length) {
          para(bubble, "Get these ready first (quantities are for 2 people):", "ask-steplabel");
          var ul = el("ul", "ask-ing");
          rec.ings.forEach(function (x) { ul.appendChild(el("li", "", x)); });
          bubble.appendChild(ul);
        }
        para(bubble, "Cooking for more people? The recipe page can scale the amounts. Tell me when you're ready.", "ask-sum");
      }, function () { setChips(cookChips(-1, rec.steps.length)); });
    }).catch(function () {
      say("Sorry, I couldn't load the steps just now. You can open the full recipe here: " + location.origin + "/recipes/" + d.s + ".html", ["Start over"]);
    });
  }

  function cookStep(k) {
    var c = state.cook;
    c.i = k;
    var n = c.steps.length, text = c.steps[k];
    botSay(function (bubble) {
      para(bubble, iconFor(text) + " Step " + (k + 1) + " of " + n, "ask-steplabel");
      para(bubble, text, "ask-steptext");
      var m = minutesIn(text);
      if (m) bubble.appendChild(timerBtn(m));
      if (k === n - 1) {
        para(bubble, "That's the last step. Enjoy your " + c.d.n + "! \ud83c\udf7d\ufe0f", "");
        var link = el("a", "ask-go", "View the full recipe \u2192");
        link.href = "/recipes/" + c.d.s + ".html";
        bubble.appendChild(link);
      }
    }, function () {
      setChips(cookChips(k, n));
      if (k === n - 1) state.cook = null;
    });
  }

  function cookCommand(raw) {
    var c = state.cook;
    var s = raw.toLowerCase().replace(/[!.?]+$/g, "").trim();
    if (/^(stop|quit|exit|cancel|end|finish)\b/.test(s)) {
      state.cook = null;
      say("No problem, we've stopped. Want another idea?", ["Another idea", "Start over"]);
      return true;
    }
    if (/^(back|previous|go back|last step)\b/.test(s)) { cookStep(Math.max(0, c.i - 1)); return true; }
    if (/^(repeat|again|say that again|what)\b/.test(s)) { cookStep(Math.max(0, c.i)); return true; }
    if (/^(next|next step|ready|i'?m ready|im ready|done|ok|okay|yes|yep|y|continue|go on|go|start|sure|finished)\b/.test(s)) {
      cookStep(Math.min(c.steps.length - 1, c.i + 1)); return true;
    }
    state.cook = null;   // anything else: leave cook along and carry on normally
    return false;
  }

  function setChips(list) {
    chipsBox.replaceChildren();
    list.forEach(function (text) {
      var b = el("button", "ask-chip", text);
      b.type = "button";
      b.addEventListener("click", function () { handle(text); });
      chipsBox.appendChild(b);
    });
  }

  var START_CHIPS = ["Tomato, onion, rice", "Quick dinner, 20 minutes", "Vegetarian dinner for two", "Something with eggs", "Party food", "Surprise me"];

  function summary() {
    var bits = [];
    var real = realIngredients();
    if (real.length) bits.push(real.map(label).join(", "));
    if (state.maxMin) bits.push("under " + state.maxMin + " min");
    if (state.diet === "veg") bits.push("vegetarian");
    if (state.diet === "nonveg") bits.push("non-veg");
    if (state.party) bits.push("party food");
    if (state.meal) bits.push(state.meal === "main" ? "lunch / dinner" : state.meal);
    if (state.area) bits.push(state.area === "tn" ? "Tamil Nadu" : state.area);
    if (state.avoid.length) bits.push("no " + state.avoid.map(label).join(", "));
    return bits.join(" \u00b7 ");
  }

  function peopleNote() {
    if (state.people && state.people !== 2) {
      return "Recipes are written for 2 people. On the recipe page you can switch the servings to " +
        (state.people === 1 ? "suit one person" : "feed " + state.people + ".");
    }
    return "";
  }

  function followChips(hasMore) {
    var c = [];
    if (hasMore) c.push("Show more");
    if (!state.maxMin || state.maxMin > 15) c.push(state.maxMin && state.maxMin <= 20 ? "Under 15 minutes" : "Under 20 minutes");
    if (state.diet !== "veg") c.push("Vegetarian only");
    c.push("Start over");
    return c.slice(0, 4);
  }

  function showBatch(intro, opts) {
    opts = opts || {};
    var mode = (!opts.browse && realIngredients().length) ? "ingredients" : "browse";
    var batch;
    var tierOf = function (e) { return Math.min(e.missing.length, 2); };
    if (mode === "ingredients" && state.order[state.cursor]) {
      var t0 = tierOf(state.order[state.cursor]);
      batch = [];
      for (var bi = state.cursor; bi < state.order.length && batch.length < BATCH; bi++) {
        if (tierOf(state.order[bi]) !== t0) break;
        batch.push(state.order[bi]);
      }
      var tierText = ["You can cook these right now:", "You're one ingredient away from these:",
        "With a couple more ingredients you could make these:"][t0];
      var prefix = (intro || "").replace(/\s*(You can cook these right now:|You're one ingredient away from these:|With a couple more ingredients you could make these:|Here are a few more:|Here are some ideas:)\s*$/, "").trim();
      var sameAsLast = state.cursor > 0 && state.lastTier === t0;
      intro = (prefix ? prefix + " " : "") + (sameAsLast ? "A few more:" : tierText);
      state.lastTier = t0;
    } else {
      batch = state.order.slice(state.cursor, state.cursor + BATCH);
      state.lastTier = null;
    }
    state.cursor += batch.length;
    var hasMore = state.cursor < state.order.length;
    botSay(function (bubble) {
      var sum = opts.plain ? "" : summary();
      if (intro) para(bubble, intro);
      if (sum) para(bubble, "Using: " + sum, "ask-sum");
      var list = el("div", "ask-cards");
      batch.forEach(function (e) { list.appendChild(dishCard(e, mode)); });
      bubble.appendChild(list);
      var note = opts.plain ? "" : peopleNote();
      if (note) para(bubble, note, "ask-sum");
    }, function () { setChips(followChips(hasMore)); });
  }

  function say(text, chips) {
    botSay(function (bubble) { para(bubble, text); }, function () { setChips(chips || START_CHIPS); });
  }

  // ---------- the conversation ----------
  function applyParsed(p) {
    var changed = false;
    if (p.add.length) {
      p.add.forEach(function (k) {
        if (state.have.indexOf(k) < 0) { state.have.push(k); changed = true; }
        var i = state.avoid.indexOf(k);
        if (i >= 0) state.avoid.splice(i, 1);
      });
    }
    if (p.remove.length) {
      p.remove.forEach(function (k) {
        var i = state.have.indexOf(k);
        if (i >= 0) state.have.splice(i, 1);
        changed = true;
      });
    }
    if (p.avoid.length) {
      p.avoid.forEach(function (k) {
        var i = state.have.indexOf(k);
        if (i >= 0) state.have.splice(i, 1);
        if (state.avoid.indexOf(k) < 0 && !STAPLES[k]) state.avoid.push(k);
        changed = true;
      });
    }
    if (p.clearTime) { state.maxMin = null; changed = true; }
    else if (p.maxMin !== null) { state.maxMin = p.maxMin; changed = true; }
    if (p.diet) {
      state.diet = p.diet; changed = true;
      if (p.diet === "veg") { ["chicken", "fish", "egg"].forEach(function (k) {
        var i = state.have.indexOf(k); if (i >= 0) state.have.splice(i, 1); }); }
    }
    if (p.party) { state.party = true; changed = true; }
    if (p.meal) { state.meal = p.meal; changed = true; }
    if (p.area) { state.area = p.area; changed = true; }
    if (p.people) { state.people = p.people; changed = true; }
    return changed;
  }

  function showDish(d, intro) {
    var entry = { d: d, matched: [], missing: [] };
    botSay(function (bubble) {
      para(bubble, intro);
      var list = el("div", "ask-cards");
      list.appendChild(dishCard(entry, "browse"));
      bubble.appendChild(list);
    }, function () { setChips(["Cook along", "More like this", "Under 20 minutes", "Start over"]); });
    state = freshState();
    state.lastDish = d;
  }

  function handle(raw) {
    raw = String(raw || "").trim();
    if (!raw) return;
    openChat();
    userSay(raw);
    if (state.cook && cookCommand(raw)) return;
    if (/^\s*(cook along|cook this|cook it|start cooking|let'?s cook( this)?|guide me)\s*$/i.test(raw) && state.lastDish) {
      var cd = state.lastDish;
      log.removeChild(log.lastChild);   // startCook shows its own "Cook along" line
      return startCook(cd);
    }
    var p = parse(raw);
    var wasPending = state.pending;
    state.pending = null;
    if (wasPending) {
      p.surprise = false;
      if (!p.add.length) p.cumulative = true;
      if (/\bany\b/.test(p.raw)) p.anyStyle = true;
    }

    if (p.reset) {
      state = freshState();
      return say("Fresh start! Tell me what's in your kitchen, or how long you have.");
    }
    if (p.greet) {
      return say("Vanakkam! \ud83d\udc4b What's in your kitchen today? Try something like \"tomato, onion, rice, 20 minutes\".");
    }
    if (p.help) {
      return say("Tell me the ingredients you have, how much time you've got, or what you fancy (vegetarian, party food, breakfast, Tamil dishes). I'll suggest dishes from this site and link the full recipe. You can say things like \"no onion\" or \"under 15 minutes\" to adjust.");
    }
    if (/^\s*more like this\s*$/i.test(raw) && state.lastDish) {
      var ld = state.lastDish;
      state = freshState();
      state.have = ld.m.slice();
      state.order = recommend().filter(function (e) { return e.d !== ld; });
      state.cursor = 0;
      if (!state.order.length) return say("I couldn't find anything close to that. Try another dish or ingredients.");
      return showBatch("If you like " + ld.n + ", these use similar ingredients:", { plain: true, browse: true });
    }

    if (/^\s*(another|show me another|different)( idea| one)?\s*$/i.test(raw)) {
      var nd = anotherIdea();
      ideaShown = nd;
      state.order = [{ d: nd, matched: [], missing: [] }];
      state.cursor = 0;
      return showBatch("How about this one?", { browse: true, plain: true });
    }

    // a dish named directly, e.g. "how do I make sambar"
    var named = matchDishes(p.raw, p.blanked);
    var asksHow = /\b(how|recipe|make|cook|prepare)\b/.test(p.raw);
    if (named.length && named.length <= 2 && (asksHow || !p.add.length || named[0].n.toLowerCase().indexOf(" ") >= 0)) {
      if (named.length === 1) return showDish(named[0], "Here's " + named[0].n + ". It takes about " + named[0].t + " minutes:");
    }
    if (!p.add.length && !p.remove.length && !p.avoid.length) {
      var toks = tokenDishes(p.blanked);
      if (toks.length === 1) return showDish(toks[0], "I think you mean " + toks[0].n + ":");
      if (toks.length > 1 && toks.length <= 3 && /[a-z]{4}/.test(p.blanked.replace(/\b(show|more|under|minutes?)\b/g, ""))
          && !p.maxMin && !p.diet && !p.party && !p.meal && !p.area) {
        state.order = toks.map(function (d) { return { d: d, matched: [], missing: [] }; });
        state.cursor = 0;
        return showBatch("These dishes match:", { browse: true, plain: true });
      }
    }

    // "more" and "thanks" keep the current search
    if (p.more && !p.add.length && !p.remove.length && !p.avoid.length && p.maxMin === null && !p.diet && !p.topic) {
      if (state.order.length && state.cursor < state.order.length) return showBatch("Here are a few more:");
      if (state.order.length) return say("That's everything for those settings. Try changing the time or ingredients.", ["Start over", "Under 30 minutes"]);
    }
    if (p.thanks && !p.add.length && p.maxMin === null && !p.diet && !p.topic) {
      return say("You're welcome! Happy cooking. \ud83c\udf5b Tell me if you want more ideas.", followChips(false));
    }

    // a new ingredient list or a new topic starts a fresh search (vegetarian stays on)
    if ((p.add.length || p.topic) && !p.cumulative) {
      var keepPeople = state.people;
      state = freshState();
      if (keepPeople && !p.party && !p.people) { state.people = keepPeople; state.askedPeople = true; }
    }
    if (p.add.some(function (k) { return k === "chicken" || k === "fish" || k === "egg"; }) && p.diet !== "veg") state.diet = null;

    var changed = applyParsed(p);
    if (p.skipAsk) { state.askedPeople = state.askedCount = state.askedStyle = true; changed = true; }
    if (p.anyStyle) { state.askedStyle = true; changed = true; }
    if (wasPending && !changed) changed = true;

    if (p.surprise && !p.add.length) {
      var pool = recommendRelaxed().list;
      if (!pool.length) return say("I couldn't find a dish with those settings. Try removing a filter.", ["Start over", "Under 30 minutes", "Vegetarian only"]);
      state.order = [pool[Math.floor(Math.random() * pool.length)]];
      state.cursor = 0;
      return showBatch("How about this one?", { browse: true });
    }

    var hasAnything = state.have.length || state.maxMin || state.diet || state.party || state.meal || state.area || state.avoid.length;
    if (!changed || !hasAnything) {
      return say("I didn't quite catch that. Tell me ingredients (like \"thakkali, vengayam, rice\"), how long you have, or what you fancy (\"vegetarian\", \"party food\").");
    }

    var res = recommendRelaxed();
    state.order = res.list;
    state.cursor = 0;
    if (!state.order.length) {
      return say("I couldn't find a dish with all of that. " + (summary() ? "(" + summary() + ") " : "") +
        "Try fewer filters or another ingredient.",
        ["Start over", "Surprise me"]);
    }
    var q = nextQuestion(state.order);
    if (q) return askQuestion(q, state.order);
    var real = realIngredients().length;
    var first = state.order[0];
    var intro = !real ? "Here are some ideas:" :
      (first.missing.length === 0 ? "You can cook these right now:" :
        first.missing.length === 1 ? "You're one ingredient away from these:" :
        "With a couple more ingredients you could make these:");
    if (res.notes.length) intro = res.notes.join(" ") + " " + intro;
    showBatch(intro);
  }

  // ---------- start up ----------
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var v = input.value;
    input.value = "";
    handle(v);
    input.focus({ preventScroll: true });
  });

  var jump = document.getElementById("ask-jump");
  if (jump) {
    jump.hidden = false;
    jump.addEventListener("click", function (ev) {
      ev.preventDefault();
      root.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(function () { input.focus({ preventScroll: true }); }, 500);
    });
  }

  // ---------- today's idea ----------
  var visits = 0;
  try { visits = parseInt(localStorage.getItem("enna_visits") || "0", 10) || 0; localStorage.setItem("enna_visits", String(visits + 1)); } catch (e) {}
  function ideaPool() {
    var hr = new Date().getHours();
    var pool = DATA.dishes.filter(function (d) { return d.meal.indexOf("side") < 0 && d.meal.indexOf("snack") < 0; });
    var slot = hr < 11 ? "breakfast" : "main";
    var sub = pool.filter(function (d) { return slot === "breakfast" ? d.meal.indexOf("breakfast") >= 0 : (d.meal.indexOf("breakfast") < 0 && d.meal.indexOf("morning") < 0); });
    return { list: sub.length ? sub : pool, slot: slot };
  }
  var ideaShown = null;
  function todaysIdea() {
    var ip = ideaPool();
    var now = new Date();
    var dayNum = Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
    return { d: ip.list[(dayNum * 37) % ip.list.length], slot: ip.slot };
  }
  function anotherIdea() {
    var ip = ideaPool();
    var opts = ip.list.filter(function (d) { return !ideaShown || d !== ideaShown; });
    return opts[Math.floor(Math.random() * opts.length)];
  }

  root.hidden = false;
  var first = botRow();
  first.bubble.appendChild(el("p", "", (visits > 0 ? "Welcome back! \ud83d\udc4b " : "Vanakkam! \ud83d\udc4b ") + "I'm Enna. Tell me what you have in your kitchen or what you're planning today. I'll ask who it's for and which style you like, then suggest dishes."));
  first.bubble.appendChild(el("p", "ask-sum", "Try: \"I have tomato, onion and rice\" or \"party food\""));
  var idea = todaysIdea();
  ideaShown = idea.d;
  first.bubble.appendChild(el("p", "ask-sum", "Today's idea (" + (idea.slot === "breakfast" ? "breakfast" : "lunch or dinner") + "):"));
  var ideaCards = el("div", "ask-cards");
  ideaCards.appendChild(dishCard({ d: idea.d, matched: [], missing: [] }, "browse"));
  first.bubble.appendChild(ideaCards);
  log.appendChild(first.row);
  setChips(["Another idea"].concat(START_CHIPS));
})();
