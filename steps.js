/* Enna Samayal: step cards for the Method list. No data leaves the device. */
(function () {
  "use strict";
  var list = document.querySelector(".method-list");
  if (!list) return;
  var slug = (location.pathname.split("/").pop() || "").replace(/\.html$/, "");
  var items = Array.prototype.slice.call(list.querySelectorAll(":scope > li"));
  if (!items.length) return;

  var ICONS = [
    [/\b(soak|rinse|wash)\b/i, "\ud83d\udca7", "Soak"],
    [/\b(chop|slice|dice|cut|peel|grate|crush|mince)\b/i, "\ud83d\udd2a", "Prep"],
    [/\b(grind|blend|blitz|puree|paste)\b/i, "\ud83e\udd63", "Grind"],
    [/\b(knead|dough|batter|whisk|mix|combine|stir together)\b/i, "\ud83e\udd44", "Mix"],
    [/\b(pressure|whistle|boil|simmer|stew|curry comes|cook the dal|cook the rice)\b/i, "\ud83c\udf72", "Simmer"],
    [/\b(steam|steamer)\b/i, "\u2668\ufe0f", "Steam"],
    [/\b(temper|pop mustard|splutter|curry leaves|tadka|tarka)\b/i, "\ud83c\udf36\ufe0f", "Temper"],
    [/\b(fry|saut\u00e9|saute|heat (the )?(oil|ghee)|roast|brown|sear)\b/i, "\ud83c\udf73", "Fry"],
    [/\b(bake|oven|grill)\b/i, "\ud83d\udd25", "Bake"],
    [/\b(rest|ferment|cool|chill|set aside|leave)\b/i, "\u23f3", "Rest"],
    [/\b(serve|garnish|enjoy)\b/i, "\ud83c\udf7d\ufe0f", "Serve"]
  ];
  function iconFor(t) {
    for (var i = 0; i < ICONS.length; i++) if (ICONS[i][0].test(t)) return ICONS[i];
    return [null, "\ud83d\udc69\u200d\ud83c\udf73", "Cook"];
  }
  function minutesIn(t) {
    var m = /(\d+)(?:\s*[\u2013\-]\s*(\d+))?\s*(minutes?|mins?|hours?|hrs?)\b/i.exec(t);
    if (!m) return 0;
    var n = parseInt(m[2] || m[1], 10);
    if (/^h/i.test(m[3])) n *= 60;
    return n > 0 && n <= 240 ? n : 0;
  }
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
  }

  var audio;
  function beep() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.35, 0.7].forEach(function (d) {
        var o = audio.createOscillator(), g = audio.createGain();
        o.frequency.value = 880; o.connect(g); g.connect(audio.destination);
        g.gain.setValueAtTime(0.2, audio.currentTime + d);
        g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + d + 0.25);
        o.start(audio.currentTime + d); o.stop(audio.currentTime + d + 0.3);
      });
    } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (e) {}
  }
  function fmt(s) { var m = Math.floor(s / 60), r = s % 60; return m + ":" + (r < 10 ? "0" : "") + r; }

  function timerButton(mins) {
    var b = el("button", "step-timer", "\u23f2 Start " + mins + " min timer");
    b.type = "button";
    var left = 0, tick = null;
    function stop(label) { clearInterval(tick); tick = null; b.classList.remove("running"); b.textContent = label; }
    b.addEventListener("click", function () {
      if (tick) { stop("\u23f2 Start " + mins + " min timer"); return; }
      left = mins * 60;
      b.classList.remove("done");
      b.classList.add("running");
      b.textContent = "\u23f1 " + fmt(left) + " (tap to stop)";
      tick = setInterval(function () {
        left -= 1;
        if (left <= 0) { stop("\u2705 Time's up! Tap to restart"); b.classList.add("done"); beep(); }
        else b.textContent = "\u23f1 " + fmt(left) + " (tap to stop)";
      }, 1000);
    });
    return b;
  }

  function build(photos) {
    items.forEach(function (li, i) {
      var text = li.textContent.trim();
      li.dataset.step = text;
      var ic = iconFor(text);
      li.textContent = "";
      li.classList.add("step-card");
      var media = el("div", "step-media");
      var n = i + 1;
      if (photos.indexOf(n) >= 0) {
        var img = new Image();
        img.alt = "Step " + n + " of " + (document.querySelector("h1") || {}).textContent;
        img.loading = "lazy";
        img.src = "/images/steps/" + slug + "-" + n + ".jpg";
        media.classList.add("has-photo");
        media.appendChild(img);
      } else {
        media.classList.add("is-icon");
        var big = el("span", "step-emoji", ic[1]); big.setAttribute("aria-hidden", "true");
        media.appendChild(big);
      }
      var tag = el("span", "step-tag", "Step " + n + " \u00b7 " + ic[2]);
      media.appendChild(tag);
      li.appendChild(media);
      li.appendChild(el("p", "step-text", text));
      var mins = minutesIn(text);
      if (mins) li.appendChild(timerButton(mins));
    });
  }

  fetch("/step-images.json", { cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : {}; })
    .catch(function () { return {}; })
    .then(function (m) { build((m && m[slug]) || []); });
})();
