/* Enna Samayal: shared features
   - saved recipes and shopping list (stored only in this browser)
   - step-by-step cook mode with timers
   - "what can I cook with this ingredient" finder on ingredient pages */
(function () {
  "use strict";

  // ---- Servings scaler: recipes are written for 2 people ----
  const FRAC = { "¼": 0.25, "½": 0.5, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3 };
  const FRAC_OUT = ["", "¼", "½", "¾"];

  function toNumber(text) {
    let total = 0;
    let found = false;
    const m = /^(\d+(?:\.\d+)?)?([¼½¾⅓⅔])?$/.exec(text);
    if (!m || (!m[1] && !m[2])) return null;
    if (m[1]) { total += parseFloat(m[1]); found = true; }
    if (m[2]) { total += FRAC[m[2]]; found = true; }
    return found ? total : null;
  }

  // 2.5 -> "2½", 0.25 -> "¼"
  function niceFraction(value, step) {
    const rounded = Math.round(value / step) * step;
    let whole = Math.floor(rounded + 1e-9);
    let part = Math.round((rounded - whole) * 4);
    if (part === 4) { whole += 1; part = 0; }
    if (whole === 0 && part === 0) return "¼";
    return (whole ? String(whole) : "") + FRAC_OUT[part];
  }

  function trimDecimal(value) {
    return String(Math.round(value * 100) / 100);
  }

  // Returns {text, unit} for a scaled amount.
  function formatAmount(value, unit) {
    if (unit === "g") {
      if (value >= 1000) return trimDecimal(value / 1000) + " kg";
      return Math.max(5, Math.round(value / 5) * 5) + " g";
    }
    if (unit === "ml") {
      if (value >= 1000) { const l = trimDecimal(value / 1000); return l + (l === "1" ? " litre" : " litres"); }
      return Math.max(5, Math.round(value / 5) * 5) + " ml";
    }
    if (unit === "tsp" || unit === "tbsp") {
      let tsp = unit === "tsp" ? value : value * 3;
      if (tsp >= 3) {
        const tbsp = tsp / 3;
        return niceFraction(tbsp, tbsp >= 4 ? 0.5 : 0.25) + " tbsp";
      }
      return niceFraction(tsp, 0.25) + " tsp";
    }
    if (unit === "cup") {
      return niceFraction(value, 0.25) + (value > 1 ? " cups" : " cup");
    }
    return null;
  }

  const MEASURES = ["g", "ml", "tsp", "tbsp", "cup"];
  const COUNT_UNITS = ["can", "slice", "clove", "bunch", "sprig", "piece", "stick"];

  function pluralWord(word) {
    if (/s$/.test(word)) return word;
    if (/(?:tomato|potato)$/.test(word)) return word + "es";
    if (/chilli$/.test(word)) return word.slice(0, -1) + "ies";
    if (/leaf$/.test(word)) return word.slice(0, -4) + "leaves";
    return word + "s";
  }

  // Scales the first amount in an ingredient line. Lines with no amount
  // ("Salt to taste") are returned unchanged.
  function scaleLine(text, factor) {
    if (factor === 1) return text;
    const re = /^((?:About |Juice of )?)((?:\d+(?:\.\d+)?)?[¼½¾⅓⅔]?)(?:\s*[–-]\s*((?:\d+(?:\.\d+)?)?[¼½¾⅓⅔]?))?(\s+)(.*)$/;
    const m = re.exec(text);
    if (!m) return text;
    const lo = toNumber(m[2]);
    if (lo === null) return text;
    const hi = m[3] !== undefined && m[3] !== "" ? toNumber(m[3]) : null;
    const prefix = m[1], gap = m[4];
    let rest = m[5];

    const unitMatch = /^(g|kg|ml|l|tsp|tbsp|cups?)\b/.exec(rest);
    if (unitMatch) {
      let unit = unitMatch[1].replace(/^cups$/, "cup");
      let a = lo, b = hi;
      if (unit === "kg") { a *= 1000; if (b !== null) b *= 1000; unit = "g"; }
      if (unit === "l") { a *= 1000; if (b !== null) b *= 1000; unit = "ml"; }
      const after = rest.slice(unitMatch[0].length);
      const big = formatAmount((b !== null ? b : a) * factor, unit);
      if (b === null) return prefix + big + after;
      // Range: use the unit chosen for the larger value for both ends.
      const bigUnit = big.replace(/^[\d.¼½¾⅓⅔]+\s*/, "");
      let lowText = formatAmount(a * factor, unit);
      let lowUnit = lowText.replace(/^[\d.¼½¾⅓⅔]+\s*/, "");
      if ((bigUnit === "kg" && unit === "g") || (/^litre/.test(bigUnit) && unit === "ml")) {
        // show both ends in the big unit, e.g. 0.5–1 litre
        lowText = trimDecimal(a * factor / 1000);
        lowUnit = bigUnit;
      }
      if (lowUnit === bigUnit) {
        return prefix + lowText.replace(/\s*[^\d.¼½¾⅓⅔].*$/, "") + "–" + big + after;
      }
      return prefix + lowText + "–" + big + after;
    }

    // Counted things: 2 tomatoes, 1 can, 3 eggs
    const scaled = (b) => {
      const v = b * factor;
      return v >= 5 ? String(Math.round(v)) : niceFraction(v, 0.5);
    };
    const loText = scaled(lo);
    const amount = hi === null ? loText : loText + "–" + scaled(hi);
    const top = (hi === null ? lo : hi) * factor;
    if (lo <= 1 && top > 1 && (hi === null || hi <= 1)) {
      const first = rest.split(/[\s,(]/)[0];
      if (COUNT_UNITS.includes(first)) {
        rest = pluralWord(first) + rest.slice(first.length);
      } else {
        const headEnd = rest.search(/,| \(| and | or /);
        const head = headEnd === -1 ? rest : rest.slice(0, headEnd);
        const tail = headEnd === -1 ? "" : rest.slice(headEnd);
        const words = head.split(" ");
        words[words.length - 1] = pluralWord(words[words.length - 1]);
        rest = words.join(" ") + tail;
      }
    }
    return prefix + amount + gap + rest;
  }

  const SERVING_CHOICES = [2, 4, 6, 10, 20, 30];

  function scaleNote(servings, usesRice) {
    const notes = [];
    if (servings >= 6) {
      notes.push("Cooking for a crowd? Use a large, wide pot and cook in batches if needed. Cooking time can be a little longer than shown.");
    }
    if (servings >= 10) {
      notes.push("Add salt, chilli and spices in stages and taste as you go. Big batches rarely need the full scaled amount.");
      if (usesRice) {
        notes.push("Rice in a big covered pot loses less steam, so start with about 10% less water than shown and top up if needed.");
      }
    }
    return notes;
  }


  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // ---------- Saved recipes ----------
  const STORE_KEY = "enna_saved_v1";
  let saved = [];
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
    if (Array.isArray(raw)) saved = raw.filter(x => typeof x === "string");
  } catch (e) {}

  function persist() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(saved)); } catch (e) {}
  }
  function isSaved(slug) { return saved.indexOf(slug) !== -1; }
  function paintCounts() {
    document.querySelectorAll(".saved-count").forEach(node => {
      node.textContent = saved.length ? " (" + saved.length + ")" : "";
    });
  }
  function toggleSaved(slug) {
    const at = saved.indexOf(slug);
    if (at === -1) saved.push(slug); else saved.splice(at, 1);
    persist();
    paintCounts();
    return at === -1;
  }

  // ---------- Guided cook-along ----------
  const COOK_KEY = "enna_cook_v1";
  const PREP_WORDS = /\b(chopped|sliced|diced|cubed|grated|slit|crushed|peeled|boiled|rinsed|soaked|washed|cut|minced|mashed|crumbed|crushed|ground|halved|torn|sieved|drained|squeezed|deseeded)\b/i;
  function readProgress() {
    try { return JSON.parse(localStorage.getItem(COOK_KEY) || "{}") || {}; } catch (e) { return {}; }
  }
  function writeProgress(all) {
    try { localStorage.setItem(COOK_KEY, JSON.stringify(all)); } catch (e) {}
  }
  function splitIngredients(lines) {
    const prep = [], skip = [], rest = [];
    (lines || []).forEach(line => {
      const text = String(line).trim();
      if (!text) return;
      if (/\(optional\)/i.test(text)) skip.push(text.replace(/\s*\(optional\)/i, ""));
      else if (PREP_WORDS.test(text)) prep.push(text);
      else rest.push(text);
    });
    return { prep: prep, skip: skip, rest: rest };
  }

  function openCook(name, steps, ingredients, slug) {
    if (!steps || !steps.length) return;
    const opener = document.activeElement;
    const key = slug || location.pathname;
    const parts = splitIngredients(ingredients);
    const hasPrep = parts.prep.length || parts.skip.length || parts.rest.length;
    let index = hasPrep ? -1 : 0;     // -1 = "before you start" screen
    let timerId = null;
    let wake = null;

    const overlay = el("div", "cook-overlay");
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Cook along: " + name);

    const top = el("div", "cook-top");
    const title = el("strong", "cook-title", name);
    const close = el("button", "cook-close", "✕ Close");
    close.type = "button";
    top.append(title, close);

    const progress = el("div", "cook-progress");
    const bar = el("span");
    progress.appendChild(bar);

    const count = el("p", "cook-count");
    const text = el("p", "cook-step");
    const prepBox = el("div", "cook-prep");
    const timerBox = el("div", "cook-timer");
    const nav = el("div", "cook-nav");
    const back = el("button", "cook-btn", "← Back");
    back.type = "button";
    const next = el("button", "cook-btn cook-btn-main", "Done, next step →");
    next.type = "button";
    nav.append(back, next);
    overlay.append(top, progress, count, text, prepBox, timerBox, nav);

    function save() {
      const all = readProgress();
      if (index < 0) return;
      if (index < steps.length) all[key] = { i: index, t: Date.now() };
      else delete all[key];
      writeProgress(all);
    }

    function stopTimer() {
      if (timerId) { clearInterval(timerId); timerId = null; }
    }

    function addTimer(minutes) {
      const start = el("button", "cook-btn", "⏱ Start " + minutes + "-minute timer");
      start.type = "button";
      const readout = el("span", "cook-readout");
      start.addEventListener("click", () => {
        stopTimer();
        const endAt = Date.now() + minutes * 60000;
        const show = () => {
          const left = Math.max(0, Math.round((endAt - Date.now()) / 1000));
          if (left === 0) {
            stopTimer();
            readout.textContent = "⏰ Time's up!";
            try { if (navigator.vibrate) navigator.vibrate([300, 150, 300]); } catch (e) {}
            return;
          }
          const m = Math.floor(left / 60), s = left % 60;
          readout.textContent = m + ":" + (s < 10 ? "0" : "") + s;
        };
        show();
        timerId = setInterval(show, 500);
      });
      timerBox.append(start, readout);
    }

    function checklist(heading, items, note) {
      if (!items.length) return;
      const box = el("div", "cook-group");
      box.appendChild(el("h3", "", heading));
      if (note) box.appendChild(el("p", "cook-note", note));
      const ul = el("ul", "cook-checks");
      items.forEach(item => {
        const li = el("li");
        const label = el("label");
        const cb = document.createElement("input");
        cb.type = "checkbox";
        label.append(cb, document.createTextNode(" " + item));
        li.appendChild(label);
        ul.appendChild(li);
      });
      box.appendChild(ul);
      prepBox.appendChild(box);
    }

    function render() {
      stopTimer();
      timerBox.replaceChildren();
      prepBox.replaceChildren();
      prepBox.hidden = true;
      text.hidden = false;
      text.classList.toggle("is-intro", index < 0);
      back.hidden = false;
      bar.style.width = Math.max(0, Math.min(100, Math.round(index / steps.length * 100))) + "%";
      back.disabled = index <= 0 && !hasPrep;
      save();
      if (index < 0) {
        count.textContent = "Before you start";
        text.textContent = "Get these ready first. It makes cooking much calmer.";
        prepBox.hidden = false;
        checklist("🔪 Cut and prepare", parts.prep);
        checklist("🥣 Measure out", parts.rest);
        checklist("✋ You can skip these", parts.skip, "The dish still works without them. Skip any you do not have.");
        const all = readProgress()[key];
        if (all && all.i > 0 && all.i < steps.length && Date.now() - all.t < 12 * 3600 * 1000) {
          const resume = el("button", "cook-btn", "↩ Continue from step " + (all.i + 1));
          resume.type = "button";
          resume.addEventListener("click", () => { index = all.i; render(); });
          prepBox.prepend(resume);
        }
        back.hidden = true;
        next.textContent = "I'm ready, start step 1 →";
        return;
      }
      if (index >= steps.length) {
        count.textContent = "All done";
        text.textContent = "🎉 Enjoy your " + name + "!";
        prepBox.hidden = false;
        const links = el("p", "cook-note");
        const again = el("a", "button-link", "Cook something else →");
        again.href = /\/(recipes|ingredients)\//.test(location.pathname) ? "../index.html" : "index.html";
        links.appendChild(again);
        prepBox.append(el("p", "cook-note", "Saved a favourite? Tap ♡ Save recipe on the page and it will be in your shopping list and saved list."), links);
        next.textContent = "Close";
        return;
      }
      count.textContent = "Step " + (index + 1) + " of " + steps.length;
      text.textContent = steps[index];
      next.textContent = index === steps.length - 1 ? "Done, finish ✓" : "Done, next step →";
      const m = /(\d+)(?:\s*[–-]\s*(\d+))?\s*minutes?/.exec(steps[index]);
      if (m) addTimer(Number(m[2] || m[1]));
    }

    function onKey(event) {
      if (event.key === "Escape") closeCook();
      else if (event.key === "ArrowRight") goNext();
      else if (event.key === "ArrowLeft") goBack();
    }
    function goBack() {
      if (index > (hasPrep ? -1 : 0)) { index -= 1; render(); }
    }
    function goNext() {
      if (index >= steps.length) closeCook(); else { index += 1; render(); }
    }
    function closeCook() {
      stopTimer();
      document.removeEventListener("keydown", onKey);
      overlay.remove();
      document.body.style.overflow = "";
      try { if (wake) wake.release(); } catch (e) {}
      if (opener && opener.focus) opener.focus();
    }

    close.addEventListener("click", closeCook);
    next.addEventListener("click", goNext);
    back.addEventListener("click", goBack);
    document.addEventListener("keydown", onKey);

    document.body.appendChild(overlay);
    document.body.style.overflow = "hidden";
    try {
      if (navigator.wakeLock) navigator.wakeLock.request("screen").then(lock => { wake = lock; }).catch(() => {});
    } catch (e) {}
    render();
    next.focus();
  }

  // ---------- Ingredient finder ----------
  function initFinder() {
    const mount = document.getElementById("ing-app");
    const dataNode = document.getElementById("ing-data");
    if (!mount || !dataNode) return;
    let data;
    try { data = JSON.parse(dataNode.textContent); } catch (e) { return; }

    const state = { chips: new Set(), maxMins: null, veg: false, party: false, surprise: null };

    const intro = el("p", "finder-intro", "Tap what else you have with " + data.label + " and see what you can cook right now.");
    const chipRow = el("div", "finder-chips");
    const filterRow = el("div", "finder-filters");
    const results = el("div", "finder-results");
    results.setAttribute("aria-live", "polite");
    mount.replaceChildren(intro, chipRow, filterRow, results);

    function toggleButton(text, on, onClick) {
      const b = el("button", "chip", text);
      b.type = "button";
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.addEventListener("click", onClick);
      return b;
    }

    function compute() {
      const have = new Set([data.key].concat(Array.from(state.chips)));
      const pool = data.dishes.filter(d =>
        (state.maxMins === null || d.mins <= state.maxMins) &&
        (!state.veg || d.veg) && (!state.party || d.party));
      const ready = [];
      const near = [];
      pool.forEach(d => {
        const missing = d.main.filter(k => !have.has(k));
        if (missing.length === 0) ready.push(d);
        else if (missing.length === 1) near.push({ d: d, missing: missing[0] });
      });
      ready.sort((a, b) => a.name.localeCompare(b.name));
      near.sort((a, b) => a.d.name.localeCompare(b.d.name));
      return { pool: pool, ready: ready, near: near };
    }

    function card(d, note) {
      const a = el("a", "mini-card");
      a.href = "/recipes/" + d.slug + ".html";
      const img = el("img");
      img.src = "/images/thumbs/" + d.slug + ".png";
      img.alt = d.name;
      img.width = 320;
      img.height = 240;
      img.loading = "lazy";
      const name = el("strong", "", d.name);
      const meta = el("span", "", "⏱ " + d.time + " · " + d.region + (note ? " · " + note : ""));
      a.append(img, name, meta);
      return a;
    }

    function section(title, nodes) {
      const wrap = el("div", "finder-section");
      wrap.appendChild(el("h3", "", title));
      const grid = el("div", "mini-grid");
      nodes.forEach(n => grid.appendChild(n));
      wrap.appendChild(grid);
      return wrap;
    }

    function surprise() {
      const r = compute();
      const options = r.ready.length ? r.ready : (r.near.length ? r.near.map(x => x.d) : r.pool);
      state.surprise = options.length ? options[Math.floor(Math.random() * options.length)] : null;
      if (!state.surprise) state.surprise = false;
      draw();
    }

    function draw() {
      chipRow.replaceChildren();
      data.chips.forEach(key => {
        chipRow.appendChild(toggleButton(data.labels[key] || key, state.chips.has(key), () => {
          if (state.chips.has(key)) state.chips.delete(key); else state.chips.add(key);
          state.surprise = null;
          draw();
        }));
      });

      filterRow.replaceChildren();
      [["Any time", null], ["15 min or less", 15], ["30 min or less", 30]].forEach(pair => {
        filterRow.appendChild(toggleButton("⏱ " + pair[0], state.maxMins === pair[1], () => {
          state.maxMins = pair[1]; state.surprise = null; draw();
        }));
      });
      filterRow.appendChild(toggleButton("🥗 Vegetarian only", state.veg, () => {
        state.veg = !state.veg; state.surprise = null; draw();
      }));
      filterRow.appendChild(toggleButton("🎉 Party food only", state.party, () => {
        state.party = !state.party; state.surprise = null; draw();
      }));
      const dice = el("button", "chip chip-accent", "🎲 Surprise me");
      dice.type = "button";
      dice.addEventListener("click", surprise);
      filterRow.appendChild(dice);

      results.replaceChildren();
      const r = compute();

      if (state.surprise) {
        const box = el("div", "surprise-box");
        box.appendChild(el("p", "", "🎲 How about this tonight?"));
        box.appendChild(card(state.surprise, ""));
        results.appendChild(box);
      } else if (state.surprise === false) {
        results.appendChild(el("p", "finder-empty", "Nothing matches these filters. Remove one and try again."));
      }

      if (r.ready.length) {
        results.appendChild(section("✅ You can cook now (" + r.ready.length + ")", r.ready.map(d => card(d, ""))));
      }
      if (r.near.length) {
        results.appendChild(section("🛒 One ingredient away (" + r.near.length + ")",
          r.near.map(x => card(x.d, "needs " + (data.labels[x.missing] || x.missing)))));
      }
      if (!r.ready.length && !r.near.length && state.surprise === null) {
        results.appendChild(el("p", "finder-empty",
          "Nothing is ready yet. Tap another ingredient above, or remove a filter."));
      }
    }

    draw();
  }

  // ---------- Saved page and shopping list ----------
  function initSavedPage() {
    const root = document.getElementById("saved-root");
    if (!root || !window.ENNA_DISHES) return;
    const bySlug = {};
    window.ENNA_DISHES.forEach(d => { bySlug[d.s] = d; });
    let servings = 2;

    function listText(dishesList) {
      const lines = ["Shopping list (for " + servings + " people)"];
      dishesList.forEach(d => {
        lines.push("", d.n);
        d.i.forEach(item => lines.push("- " + scaleLine(item, servings / 2)));
      });
      return lines.join("\n");
    }

    function copyText(text, done) {
      const fallback = () => {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        let ok = false;
        try { ok = document.execCommand("copy"); } catch (e) {}
        area.remove();
        done(ok);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => done(true)).catch(fallback);
      } else {
        fallback();
      }
    }

    function render() {
      root.replaceChildren();
      const list = saved.map(s => bySlug[s]).filter(Boolean);

      if (!list.length) {
        const empty = el("div", "saved-empty");
        empty.appendChild(el("p", "", "You have not saved any recipes yet. Tap ♡ Save recipe on any recipe and it will appear here, with a shopping list you can send to your phone or WhatsApp."));
        const links = el("p");
        const a1 = el("a", "button-link", "Browse recipes →");
        a1.href = "/recipes/";
        const a2 = el("a", "button-link", "Cook with what I have →");
        a2.href = "/";
        links.append(a1, document.createTextNode(" "), a2);
        empty.appendChild(links);
        root.appendChild(empty);
        return;
      }

      root.appendChild(el("h2", "", "Saved recipes (" + list.length + ")"));
      const grid = el("div", "mini-grid");
      list.forEach(d => {
        const wrap = el("div", "saved-card");
        const a = el("a", "mini-card");
        a.href = "/recipes/" + d.s + ".html";
        const img = el("img");
        img.src = "/images/thumbs/" + d.s + ".png";
        img.alt = d.n;
        img.width = 320;
        img.height = 240;
        a.append(img, el("strong", "", d.n), el("span", "", "⏱ " + d.t + " · " + d.r));
        const remove = el("button", "chip", "Remove");
        remove.type = "button";
        remove.addEventListener("click", () => { toggleSaved(d.s); render(); });
        wrap.append(a, remove);
        grid.appendChild(wrap);
      });
      root.appendChild(grid);

      root.appendChild(el("h2", "", "Shopping list"));
      const picker = el("div", "finder-filters");
      picker.appendChild(el("strong", "", "🍽 Cooking for how many people? "));
      SERVING_CHOICES.forEach(n => {
        const b = el("button", "chip", String(n));
        b.type = "button";
        b.setAttribute("aria-pressed", n === servings ? "true" : "false");
        b.addEventListener("click", () => { servings = n; render(); });
        picker.appendChild(b);
      });
      root.appendChild(picker);

      list.forEach(d => {
        const box = el("div", "shop-dish");
        box.appendChild(el("h3", "", d.n));
        d.i.forEach(item => {
          const label = el("label", "shop-line");
          const check = el("input");
          check.type = "checkbox";
          const span = el("span", "", scaleLine(item, servings / 2));
          check.addEventListener("change", () => {
            span.style.textDecoration = check.checked ? "line-through" : "none";
            span.style.opacity = check.checked ? ".6" : "1";
          });
          label.append(check, span);
          box.appendChild(label);
        });
        root.appendChild(box);
      });

      const actions = el("p", "shop-actions");
      const copy = el("button", "button-link", "Copy shopping list");
      copy.type = "button";
      const status = el("span", "shop-status");
      status.setAttribute("aria-live", "polite");
      copy.addEventListener("click", () => {
        copyText(listText(list), ok => { status.textContent = ok ? " Copied ✓" : " Could not copy. Select the text and copy it."; });
      });
      const wa = el("a", "share-button", "💬 Send on WhatsApp");
      wa.href = "https://wa.me/?text=" + encodeURIComponent(listText(list));
      wa.target = "_blank";
      wa.rel = "noopener";
      actions.append(copy, document.createTextNode(" "), wa, status);
      root.appendChild(actions);
      root.appendChild(el("p", "fine-print", "Your saved recipes stay on this device and browser only. Quantities are for the number of people you choose above. Salt, oil and spices without amounts are not scaled."));
    }

    render();
  }

  // ---------- Wire up the page ----------
  function init() {
    paintCounts();

    document.querySelectorAll("[data-save]").forEach(button => {
      const slug = button.getAttribute("data-save");
      const paint = () => {
        const on = isSaved(slug);
        button.textContent = on ? "♥ Saved" : "♡ Save recipe";
        button.setAttribute("aria-pressed", on ? "true" : "false");
      };
      paint();
      button.addEventListener("click", () => { toggleSaved(slug); paint(); });
    });

    document.querySelectorAll("[data-cook]").forEach(button => {
      button.addEventListener("click", () => {
        const steps = Array.prototype.map.call(
          document.querySelectorAll(".method-list li"), li => li.dataset.step || li.textContent);
        const ings = Array.prototype.map.call(
          document.querySelectorAll(".ingredients-list li"), li => li.textContent);
        const heading = document.querySelector("h1");
        openCook(heading ? heading.textContent : "Recipe", steps, ings);
      });
    });

    initFinder();
    initSavedPage();
    try {
      if (/[?&]cook=1/.test(location.search)) {
        const auto = document.querySelector("[data-cook]");
        if (auto) auto.click();
      }
    } catch (e) {}
  }

  window.Enna = { isSaved: isSaved, toggleSaved: toggleSaved, openCook: openCook };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

/* load step cards on recipe pages */
(function(){ if (document.querySelector(".method-list")) { var s=document.createElement("script"); s.src="/steps.js"; s.defer=true; document.head.appendChild(s); } })();

/* visit counter */
(function(){
  var h = location.hostname;
  if (h !== "ennasamayal.com" && h !== "www.ennasamayal.com") return;
  var s = document.createElement("script");
  s.type = "module";
  s.src = "https://static.cloudflareinsights.com/beacon.min.js";
  s.setAttribute("data-cf-beacon", '{"token": "b02abafa7fb149c49fafc8e58d025def"}');
  document.head.appendChild(s);
})();

/* watch video button */
(function(){
  var row = document.querySelector(".recipe-card .action-row");
  if (!row) return;
  var EMBEDDED = {"tomato-rice": "https://www.youtube.com/shorts/I4ag5AzYqEM"};
  var slug = (location.pathname.split("/").pop() || "").replace(/\.html$/, "");
  fetch("/videos.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : {}; })
    .catch(function () { return {}; })
    .then(function (m) {
      var url = (m && m[slug]) || EMBEDDED[slug];
      if (!url || !/^https:\/\//.test(url)) return;
      var a = document.createElement("a");
      a.className = "video-button";
      a.href = url; a.target = "_blank"; a.rel = "noopener";
      a.textContent = "\u25b6 Watch the video";
      row.insertBefore(a, row.firstChild);
    });
})();
