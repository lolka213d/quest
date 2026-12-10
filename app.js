// ============================================================
//  Дело Вороньего Утёса - игровой движок
// ============================================================
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const KEY = "voron-utyos-v2";
const EV_TOTAL = Object.keys(EV).length;
const KEY_DED = DED.filter((d) => d.key);

const blank = () => ({
  started: false, ev: [], seen: [], asked: [], log: {}, contra: [], ded: [], links: [],
  time: 0, hints: 0, wrongObj: 0, wrongLink: 0, strikes: 0, fails: 0,
  acc: { phase: "pick", step: 0 }, won: false, reveal: 0, notes: "", sound: true,
  place: "study", said: {}
});
let S = (() => { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { return blank(); } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

// UI-состояние (не сохраняется)
let tab = "manor", who = "clara", pick = null, shake = [], typer = null, popQ = [], modalOpen = false;

// ---------- Помощники ----------
const has = (e) => S.ev.includes(e);
const did = (k) => S.asked.includes(k);
const mark = (k) => { if (!did(k)) S.asked.push(k); };
const hasDed = (d) => S.ded.includes(d);
const hasContra = (k) => S.contra.includes(k);
const locked = (p) => p.lock && !did(p.lock);
const pad = (n) => String(n).padStart(2, "0");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const now = () => CLOCK.start + S.time;
const fmt = (m) => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c; };

function spend(min, quiet) {
  S.time += min;
  if (!quiet && min >= 15) toast(`Прошло ${min} минут`);
}

function toast(t) {
  const e = $("#toast"); e.innerHTML = t; e.classList.add("on");
  clearTimeout(toast.h); toast.h = setTimeout(() => e.classList.remove("on"), 2800);
}

function stamp(text, kind = "") {
  const e = $("#stamp");
  e.className = "stamp-fx"; e.textContent = text; void e.offsetWidth;
  e.className = `stamp-fx on ${kind}`;
  clearTimeout(stamp.h); stamp.h = setTimeout(() => (e.className = "stamp-fx"), 1500);
}

// ============================================================
//  Звук: ветер и эффекты синтезируются WebAudio, без файлов
// ============================================================
const Snd = {
  ctx: null, master: null, windGain: null,
  init() {
    if (this.ctx) { this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = (this.ctx = new AC());
    this.master = c.createGain(); this.master.gain.value = S.sound ? 0.9 : 0; this.master.connect(c.destination);
    // ветер: коричневый шум через плавающий фильтр
    const len = c.sampleRate * 4, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
    const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 420; f.Q.value = 0.8;
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 260; lfo.connect(lg); lg.connect(f.frequency);
    const lfo2 = c.createOscillator(), lg2 = c.createGain(); lfo2.frequency.value = 0.11; lg2.gain.value = 0.05;
    this.windGain = c.createGain(); this.windGain.gain.value = 0.11;
    lfo2.connect(lg2); lg2.connect(this.windGain.gain);
    src.connect(f); f.connect(this.windGain); this.windGain.connect(this.master);
    src.start(); lfo.start(); lfo2.start();
    this.noiseBuf = buf;
  },
  set(on) { if (this.master) this.master.gain.setTargetAtTime(on ? 0.9 : 0, this.ctx.currentTime, 0.1); },
  tone(freq, dur, type = "sine", vol = 0.15, delay = 0, slide) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  },
  noise(dur, freq = 2000, vol = 0.2, type = "highpass", delay = 0) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime + delay;
    const s = c.createBufferSource(); s.buffer = this.noiseBuf; const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t, Math.random() * 3); s.stop(t + dur + 0.05);
  },
  fx(n) {
    if (!this.ctx || !S.sound) return;
    if (n === "click") this.noise(0.05, 3000, 0.08);
    if (n === "paper") { this.noise(0.18, 1800, 0.18); this.noise(0.12, 3500, 0.1, "highpass", 0.08); }
    if (n === "find") { this.tone(523, 0.5, "triangle", 0.12); this.tone(784, 0.6, "triangle", 0.1, 0.12); this.tone(1046, 0.9, "sine", 0.08, 0.24); }
    if (n === "ded") { [392, 494, 587, 784].forEach((f, i) => this.tone(f, 1.1, "triangle", 0.09, i * 0.09)); }
    if (n === "contra") { this.tone(110, 0.5, "sawtooth", 0.14, 0, 70); this.noise(0.35, 400, 0.4, "lowpass"); this.tone(660, 0.6, "square", 0.05, 0.12); this.tone(990, 0.8, "square", 0.04, 0.2); }
    if (n === "err") { this.tone(160, 0.25, "square", 0.06); this.tone(120, 0.35, "square", 0.06, 0.12); }
    if (n === "stamp") { this.tone(80, 0.3, "sine", 0.4, 0, 40); this.noise(0.15, 600, 0.35, "lowpass"); }
    if (n === "door") { this.noise(0.6, 300, 0.2, "lowpass"); this.tone(70, 0.5, "sine", 0.12); }
    if (n === "win") { [262, 330, 392, 523, 659, 784].forEach((f, i) => this.tone(f, 1.6, "triangle", 0.08, i * 0.12)); }
  }
};

// ============================================================
//  Цель и подсказки
// ============================================================
const STEPS = [
  [() => has("e1"), "Осмотрите место преступления", "Кабинет Грея: начните с карманных часов на ковре.", "manor", "study"],
  [() => has("e10"), "Узнайте, когда Грея слышали живым", "Спросите Бригса, когда он в последний раз слышал хозяина.", "talk", "briggs"],
  [() => hasDed("d1"), "Сопоставьте часы и показания", "Откройте доску: выберите «Остановленные часы», затем «Показание Бригса».", "board"],
  [() => has("e2"), "Проверьте, что пил Грей", "В кабинете осмотрите графин и поднос.", "manor", "study"],
  [() => has("e8"), "Проверьте алиби гостей", "В гостиной осмотрите шахматный столик.", "manor", "salon"],
  [() => did("clara.where"), "Допросите секретаря", "Спросите Клару Вонг, где она была вечером.", "talk", "clara"],
  [() => has("e7"), "Проверьте рассказ Клары", "Её комната открыта. Осмотрите пишущую машинку.", "manor", "clara"],
  [() => has("e15"), "Поймайте Клару на лжи", "В допросе Клары нажмите «Возразить» под её словами о печати и предъявите «Пишущую машинку».", "talk", "clara"],
  [() => has("e9"), "Обыщите комнату Клары", "Загляните в корзину для бумаг.", "manor", "clara"],
  [() => has("e6"), "Осмотрите камин", "В гостиной в золе что-то уцелело.", "manor", "salon"],
  [() => has("e11"), "Расспросите Маргарет", "Спросите Маргарет, поднималась ли она наверх.", "talk", "margaret"],
  [() => hasDed("d2"), "Проверьте алиби Клары", "На доске соедините «Признание Клары» и «Недоигранную партию».", "board"],
  [() => has("e14"), "Осмотрите вещи доктора", "В гостиной стоит саквояж доктора Харта.", "manor", "salon"],
  [() => has("e17"), "Спросите о пакетике", "Спросите Клару про пакетик, а потом возразите ей «Рецептурной книжкой».", "talk", "clara"],
  [() => hasDed("d3"), "Установите, откуда яд", "На доске соедините «Аптечный пакетик» и «Рецептурную книжку».", "board"],
  [() => has("e3") && has("e4"), "Изучите бумаги Грея", "В кабинете - письменный стол и сейф.", "manor", "study"],
  [() => hasDed("d5"), "Найдите мотив", "На доске соедините «Письмо из банка» и «Бухгалтерскую книгу».", "board"],
  [() => has("e16"), "Кто был у графина?", "Спросите Клару, кто приносил бумаги в девять, и возразите «Графином с коньяком».", "talk", "clara"],
  [() => hasDed("d4"), "Свяжите графин и Клару", "На доске соедините «Графин с коньяком» и «Вторую рюмку».", "board"],
  [() => S.won, "Предъявите обвинение", "У вас все ключевые выводы. Откройте «Обвинение» и проведите очную ставку.", "accuse"]
];
const objective = () => STEPS.find((s) => !s[0]()) || STEPS[STEPS.length - 1];

// ============================================================
//  Улики, всплывающие окна, модалки
// ============================================================
function addEv(id) {
  if (!id || has(id)) return;
  S.ev.push(id); save();
  popQ.push(() => evPopup(id));
  Snd.fx("find");
  setTimeout(nextPop, 250);
}
function nextPop() { if (modalOpen || !popQ.length) return; popQ.shift()(); }

function evCard(id, extra = "") {
  const e = EV[id];
  return `<div class="ev-card ${e.testimony ? "testimony" : ""} ${extra}"><div class="ev-ico">${ART.icon(e.icon)}</div><div class="ev-body"><span class="ev-kind">${e.testimony ? "Показание" : "Вещественная улика"}</span><b>${e.n}</b><p>${e.d}</p></div></div>`;
}

function openModal(html, cls = "", onClose) {
  const m = $("#modal");
  m.innerHTML = `<div class="modal-back" data-a="close"></div><div class="modal-box ${cls}" role="dialog" aria-modal="true">${html}</div>`;
  m.hidden = false; modalOpen = true; m._onClose = onClose;
  requestAnimationFrame(() => m.classList.add("on"));
  const f = $(".modal-box button.primary, .modal-box button", m); f && f.focus({ preventScroll: true });
}
function closeModal() {
  const m = $("#modal"); if (m.hidden) return;
  m.classList.remove("on"); m.hidden = true; m.innerHTML = ""; modalOpen = false;
  const cb = m._onClose; m._onClose = null; cb && cb();
  setTimeout(nextPop, 120);
}

function evPopup(id) {
  openModal(`<div class="reveal-tag">Новая улика</div>${evCard(id, "big")}<div class="modal-actions"><button class="primary" data-a="close">В дело</button></div>`, "reveal");
}
function dedPopup(d) {
  openModal(`<div class="reveal-tag gold">Новый вывод</div><div class="ded-card big"><div class="ev-ico">${ART.icon("idea")}</div><div><span class="ev-kind">${d.q}</span><b>${d.n}</b><p>${d.d}</p></div></div><div class="modal-actions"><button class="primary" data-a="close">Отлично</button></div>`, "reveal");
}

// Выбор улики: для возражения, показа свидетелю или обвинения
let pickMode = null, pickCtx = null;
function openPicker(mode, ctx) {
  pickMode = mode; pickCtx = ctx;
  const title = { object: "Возражение: какая улика опровергает эти слова?", show: "Какую улику показать свидетелю?", accuse: "Что вы предъявите?" }[mode];
  const sub = mode === "object" ? `<blockquote class="pick-quote">«${esc(ctx.text)}»</blockquote>` : mode === "accuse" ? `<p class="pick-sub">Выводы с доски бьют сильнее отдельных улик.</p>` : "";
  const deds = mode === "accuse" ? S.ded.map((d) => DED.find((x) => x.id === d)).map((d) => `<button class="pick-item ded" data-a="pick" data-v="${d.id}">${ART.icon("idea")}<span><b>${d.n}</b><small>Вывод</small></span></button>`).join("") : "";
  const evs = S.ev.map((e) => `<button class="pick-item ${EV[e].testimony ? "testimony" : ""}" data-a="pick" data-v="${e}">${ART.icon(EV[e].icon)}<span><b>${EV[e].n}</b><small>${EV[e].testimony ? "Показание" : "Улика"}</small></span></button>`).join("");
  openModal(`<h3 class="modal-title">${title}</h3>${sub}<div class="pick-grid">${deds}${evs || "<p>У вас пока нет улик.</p>"}</div><div class="modal-actions"><button class="ghost" data-a="close">Отмена</button></div>`, "picker");
}

function onPick(id) {
  const mode = pickMode, ctx = pickCtx; closeModal();
  if (mode === "object") return objection(ctx.k, id);
  if (mode === "show") return showEvidence(id);
  if (mode === "accuse") return argue(id);
}

// ============================================================
//  Допросы
// ============================================================
const logOf = (w) => (S.log[w] = S.log[w] || []);
let freshBubble = false;

function ask(qid) {
  const s = SUSP[who], q = s.q.find((x) => x.id === qid), k = `${who}.${qid}`;
  if (!q || did(k)) return;
  mark(k); spend(COST.ask, true);
  logOf(who).push({ t: "q", x: q.q }, { t: "a", x: q.a, k });
  freshBubble = true; Snd.fx("click"); save(); render();
  if (q.give) addEv(q.give);
  const room = PLACES.find((p) => p.lock === k);
  if (room) setTimeout(() => toast(`Открыто: <b>${room.n}</b>`), 600);
}

const REBUFF = ["Это ничего не опровергает, инспектор.", "И что? Не понимаю, к чему вы клоните.", "Вы хватаетесь за соломинку.", "Это никак не связано с моими словами."];
function objection(k, id) {
  const c = CONTRA.find((x) => x.at === k);
  const [w] = k.split(".");
  if (hasContra(k)) return toast("Это противоречие уже раскрыто");
  logOf(w).push({ t: "obj", x: `Возражаю! Посмотрите: «${EV[id].n}».` });
  if (c && c.ev.includes(id)) {
    S.contra.push(k);
    logOf(w).push({ t: "a", x: c.a, contra: true });
    freshBubble = true; save(); render();
    Snd.fx("contra"); stamp("Противоречие!", "red");
    if (c.give) setTimeout(() => addEv(c.give), 900);
  } else {
    S.wrongObj++; spend(COST.wrongObject, true);
    logOf(w).push({ t: "r", x: REBUFF[(S.wrongObj + id.length) % REBUFF.length] });
    freshBubble = true; save(); render();
    Snd.fx("err"); toast(`Возражение отклонено · −${COST.wrongObject} минут`);
  }
}

function showEvidence(id) {
  const s = SUSP[who], k = `show:${who}:${id}`;
  if (!did(k)) { mark(k); spend(COST.show, true); }
  logOf(who).push({ t: "ev", x: `Вы показываете: «${EV[id].n}».` }, { t: "r", x: s.c[id] || "Не понимаю, при чём здесь это." });
  freshBubble = true; Snd.fx("paper"); save(); render();
}

// ============================================================
//  Доска: соединяем две улики в вывод
// ============================================================
function link(id) {
  if (!pick) { pick = id; Snd.fx("click"); return render(); }
  if (pick === id) { pick = null; return render(); }
  const a = pick, b = id; pick = null;
  const d = DED.find((x) => x.p.some(([p, q]) => (p === a && q === b) || (p === b && q === a)));
  if (d && hasDed(d.id)) { toast("Этот вывод уже на доске"); return render(); }
  if (d) {
    S.ded.push(d.id); S.links.push([a, b]); save(); render();
    Snd.fx("ded"); dedPopup(d);
  } else {
    S.wrongLink++; spend(COST.wrongLink, true); shake = [a, b]; save(); render();
    Snd.fx("err"); toast(`Эти факты не складываются · −${COST.wrongLink} минут`);
  }
}

// ============================================================
//  Обвинение
// ============================================================
function accuseWho(k) {
  if (k !== ACCUSE.culprit) {
    S.strikes++; spend(COST.strike, true); Snd.fx("err"); save();
    openModal(`<div class="reveal-tag red">Обвинение отклонено</div><div class="rebut">${ART.portrait(k, "angry")}<p>${ACCUSE.rebut[k]}</p></div><div class="modal-actions"><button class="primary" data-a="close">Пересмотреть версию</button></div>`, "reveal", () => { if (S.strikes >= 3) { S.acc.phase = "fail"; save(); } render(); });
    return;
  }
  S.acc = { phase: "argue", step: 0 }; Snd.fx("stamp"); save(); render();
}

function argue(id) {
  const st = ACCUSE.steps[S.acc.step];
  if (id === st.ok) {
    S.acc.step++; Snd.fx("stamp"); stamp(S.acc.step >= ACCUSE.steps.length ? "Виновна!" : "В точку!", "gold");
    if (S.acc.step >= ACCUSE.steps.length) { S.won = true; S.reveal = 0; setTimeout(() => Snd.fx("win"), 500); }
    save(); return render();
  }
  const ded = DED.find((d) => d.id === st.ok);
  if (ded.p.some((pair) => pair.includes(id))) {
    Snd.fx("paper");
    return openModal(`<div class="reveal-tag">Почти</div><p class="modal-text">Клара пожимает плечами: «Одна бумажка ещё ничего не доказывает».</p><p class="modal-hint">Эта улика - часть ответа. Соедините её с другой на доске и предъявите готовый вывод.</p><div class="modal-actions"><button class="primary" data-a="close">Понятно</button></div>`, "reveal");
  }
  S.strikes++; spend(COST.strike, true); Snd.fx("err"); save();
  const lines = ["Клара холодно улыбается: «Это всё, что у вас есть?»", "«Вы бредите, инспектор». В гостиной кто-то нервно смеётся.", "«При чём здесь это?» Доктор Харт качает головой."];
  openModal(`<div class="reveal-tag red">Мимо</div><p class="modal-text">${lines[S.strikes % 3]}</p><p class="modal-hint">Ошибок: ${S.strikes} из 3. После третьей обвинение рассыплется.</p><div class="modal-actions"><button class="primary" data-a="close">Собраться</button></div>`, "reveal", () => { if (S.strikes >= 3) { S.acc.phase = "fail"; save(); } render(); });
}

function score() {
  let s = 100 - S.hints * 6 - S.wrongObj * 3 - S.wrongLink * 2 - S.strikes * 8 - S.fails * 15 + S.contra.length + (hasDed("d6") ? 2 : 0) + (hasDed("d7") ? 2 : 0);
  if (now() > CLOCK.train) s -= 10;
  s = Math.max(0, Math.min(100, s));
  const r = s >= 90 ? "Легенда Скотланд-Ярда" : s >= 75 ? "Старший инспектор" : s >= 55 ? "Инспектор" : s >= 35 ? "Сержант" : "Констебль";
  return { s, r };
}

// ============================================================
//  Экраны
// ============================================================
function narrative() {
  const k = KEY_DED.filter((d) => hasDed(d.id)).length;
  if (S.won) return "Дело раскрыто. Время подделано, алиби рассыпалось, яд и мотив указывают на одного человека.";
  if (k >= 5) return "Все ключевые выводы на доске. Пора собрать всех в гостиной и предъявить обвинение.";
  if (k >= 3) return "Картина складывается: ложное время смерти, рухнувшее алиби, яд. Не хватает последних звеньев цепи.";
  if (hasDed("d1")) return "Часы лгут: Грей был жив после 21:15. Кто-то готовил себе алиби. Проверьте, у кого его нет после 21:30.";
  if (has("e10") && has("e1")) return "Часы показывают 21:15, а Бригс слышал хозяина в 21:40. Соедините эти факты на доске.";
  if (has("e1")) return "Часы остановлены на 21:15 - но так ли это? Найдите того, кто видел Грея позже.";
  return "Осмотр только начался. Начните с кабинета, где нашли тело.";
}

function suspectStatus(k) {
  if (k === "hart" && hasDed("d6")) return ["clear", "Алиби подтверждено"];
  if (k === "margaret" && hasDed("d7")) return ["clear", "Мотив снят"];
  if (k === "clara" && hasDed("d2")) return ["hot", "Алиби опровергнуто"];
  if (k === "briggs") return ["", "Свидетель"];
  return ["", "Под подозрением"];
}

const V = {};

V.journal = () => {
  const fresh = S.ev.filter((e) => !S.seen.includes(e));
  const tl = TL.map(([t, x, e]) => { const k = !e || has(e); return `<li class="${k ? "" : "off"}"><b>${t}</b><span>${k ? x : "Неизвестно. Что здесь произошло?"}</span></li>`; }).join("");
  const people = Object.keys(SUSP).map((k) => { const [c, t] = suspectStatus(k); return `<button class="person" data-a="who" data-v="${k}"><span class="mini-portrait">${ART.portrait(k)}</span><span><b>${SUSP[k].n}</b><small>${SUSP[k].r}</small><em class="status ${c}">${t}</em></span></button>`; }).join("");
  const evs = Object.keys(EV).map((e) => has(e)
    ? `<button class="ev-tile ${fresh.includes(e) ? "fresh" : ""} ${EV[e].testimony ? "testimony" : ""}" data-a="evd" data-v="${e}">${ART.icon(EV[e].icon)}<span>${EV[e].n}</span></button>`
    : `<div class="ev-tile empty">${ART.icon("lock")}<span>???</span></div>`).join("");
  return `
<div class="journal">
  <section class="file-cover">
    <div class="cover-art">${ART.estate}</div>
    <div class="cover-copy">
      <span class="kicker">Секретно · Декабрь 1926</span>
      <h1>${CASE.title}</h1>
      <p>${narrative()}</p>
      <div class="stats">
        <div><b>${S.ev.length}<small>/${EV_TOTAL}</small></b><span>улик</span></div>
        <div><b>${S.ded.length}<small>/${DED.length}</small></b><span>выводов</span></div>
        <div><b>${S.contra.length}<small>/${CONTRA.length}</small></b><span>разоблачений</span></div>
        <div><b>${fmt(now())}</b><span>на часах</span></div>
      </div>
    </div>
  </section>
  <section class="paper sheet-people"><h2>Обитатели дома</h2><div class="people">${people}</div></section>
  <section class="paper sheet-tl"><h2>Хронология вечера</h2><ol class="timeline">${tl}</ol></section>
  <section class="paper sheet-ev"><h2>Улики <small>${S.ev.length} из ${EV_TOTAL}</small></h2><div class="ev-tiles">${evs}</div></section>
  <section class="paper sheet-notes"><h2>Блокнот инспектора</h2><textarea id="notes" placeholder="Версии, подозрения, противоречия…">${esc(S.notes)}</textarea></section>
</div>`;
};

V.manor = () => {
  const p = PLACES.find((x) => x.id === S.place) || PLACES[0];
  const evSpots = p.spots.filter((s) => s.ev), found = evSpots.filter((s) => has(s.ev)).length;
  const roomBtn = (id) => {
    const r = PLACES.find((x) => x.id === id), lk = locked(r), left = r.spots.filter((s, i) => !did(`spot:${r.id}:${i}`)).length;
    return `<button class="map-room ${r.id === p.id ? "here" : ""} ${lk ? "locked" : ""}" data-a="place" data-v="${r.id}" style="grid-area:${r.id}">${lk ? ART.icon("lock") : ""}<b>${r.n}</b><small>${lk ? r.lockText : left ? `${left} ${plural(left, "место", "места", "мест")} не осмотрено` : "Осмотрено"}</small></button>`;
  };
  const said = S.said[p.id];
  return `
<div class="manor">
  <aside class="map">
    <span class="kicker">План усадьбы</span>
    <div class="floor-label">2 этаж</div>
    <div class="floor f2">${roomBtn("clara")}<div class="map-hall">Спальни</div></div>
    <div class="floor-label">1 этаж</div>
    <div class="floor f1">${roomBtn("library")}${roomBtn("study")}<div class="map-hall" style="grid-area:hall">Холл · лестница</div>${roomBtn("salon")}${roomBtn("orangery")}</div>
  </aside>
  <section class="scene-col">
    <div class="scene" id="scene">
      ${ART.room(p.id)}
      <div class="torch"></div>
      ${p.spots.map((s, i) => { const seen = did(`spot:${p.id}:${i}`); return `<button class="spot ${seen ? "seen" : ""} ${s.ev && has(s.ev) ? "ev" : ""}" data-a="spot" data-v="${i}" style="left:${s.pos[0]}%;top:${s.pos[1]}%" aria-label="Осмотреть: ${esc(s.t)}"><i></i><span class="spot-label">${s.t}</span></button>`; }).join("")}
      <div class="scene-title"><span class="kicker">Место осмотра</span><h2>${p.n}</h2></div>
      <div class="scene-count">${found}/${evSpots.length} ${ART.icon("idea")}</div>
    </div>
    <p class="scene-desc">${p.d}</p>
    <div class="chips">${p.spots.map((s, i) => `<button class="chip ${did(`spot:${p.id}:${i}`) ? "seen" : ""}" data-a="spot" data-v="${i}">${s.ev && has(s.ev) ? "✓ " : ""}${s.t}</button>`).join("")}</div>
  </section>
  <aside class="notebook paper">
    <span class="kicker">Заметки</span>
    <div class="note-text ${said ? "" : "muted"}">${said || "Водите фонарём по комнате. Мерцающие точки - то, что стоит осмотреть. Каждый осмотр отнимает несколько минут."}</div>
  </aside>
</div>`;
};

V.talk = () => {
  const s = SUSP[who], log = logOf(who);
  const avail = s.q.filter((q) => !did(`${who}.${q.id}`) && (!q.need || has(q.need)));
  const lockedQ = s.q.filter((q) => q.need && !has(q.need)).length;
  const bubble = (e, i) => {
    const last = i === log.length - 1 && freshBubble;
    if (e.t === "q" || e.t === "ev" || e.t === "obj") return `<div class="bubble me ${e.t} ${last ? "fresh" : ""}"><span class="who">Холлоуэй</span><p class="bt">${e.x}</p></div>`;
    const objBtn = e.k ? (hasContra(e.k) ? `<span class="broken">✕ Опровергнуто</span>` : `<button class="object-btn" data-a="object" data-v="${e.k}">Возразить</button>`) : "";
    return `<div class="bubble them ${e.contra ? "contra" : ""} ${e.t === "r" ? "react" : ""} ${last ? "fresh" : ""}"><span class="who">${s.n}</span><p class="bt">${e.x}</p>${objBtn}</div>`;
  };
  const rail = Object.keys(SUSP).map((k) => {
    const n = SUSP[k].q.filter((q) => q.need && has(q.need) && !did(`${k}.${q.id}`)).length;
    const [c, t] = suspectStatus(k);
    return `<button class="suspect ${k === who ? "on" : ""}" data-a="who" data-v="${k}"><span class="mini-portrait">${ART.portrait(k)}</span><span class="s-meta"><b>${SUSP[k].n}</b><small class="status ${c}">${t}</small></span>${n ? `<i class="dot">${n}</i>` : ""}</button>`;
  }).join("");
  return `
<div class="talk">
  <aside class="suspects">${rail}</aside>
  <section class="interview">
    <div class="iv-head">
      <div class="iv-portrait">${ART.portrait(who)}<div class="nameplate"><b>${s.n}</b><span>${s.r}</span></div></div>
      <div class="transcript" id="transcript">
        <div class="bubble them hello"><span class="who">${s.n}</span><p>${s.hello}</p></div>
        ${log.map(bubble).join("")}
      </div>
    </div>
    <div class="iv-actions">
      <div class="q-head"><span class="kicker">Спросить</span>${lockedQ ? `<span class="q-locked">${ART.icon("lock")} ещё ${lockedQ} ${plural(lockedQ, "вопрос откроется", "вопроса откроются", "вопросов откроются")} с новыми уликами</span>` : ""}</div>
      <div class="qlist">${avail.map((q) => `<button class="q" data-a="ask" data-v="${q.id}">${q.need ? '<i class="new">новое</i>' : ""}${q.q}</button>`).join("") || `<p class="muted">Вопросов пока нет. Ищите улики - или покажите свидетелю то, что уже нашли.</p>`}</div>
      <div class="iv-tools">
        <button class="ghost" data-a="show" ${S.ev.length ? "" : "disabled"}>${ART.icon("idea")} Показать улику</button>
        <p class="tip">Не верите ответу? Нажмите <b>«Возразить»</b> под ним и предъявите улику, которая его опровергает.</p>
      </div>
    </div>
  </section>
</div>`;
};

const tilt = (id) => ((id.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 7) - 3) * 0.7;
V.board = () => {
  const linked = new Set(S.links.flat());
  const cards = S.ev.map((e) => `<button class="pin ${pick === e ? "picked" : ""} ${linked.has(e) ? "linked" : ""} ${shake.includes(e) ? "shake" : ""} ${EV[e].testimony ? "testimony" : ""}" data-a="link" data-v="${e}" style="--r:${tilt(e)}deg" title="${esc(EV[e].d)}"><i class="tack"></i>${ART.icon(EV[e].icon)}<b>${EV[e].n}</b><small>${EV[e].d}</small></button>`).join("");
  const deds = DED.map((d) => hasDed(d.id)
    ? `<div class="ded found"><span class="ev-kind">${d.q}</span><b>${d.n}</b><p>${d.d}</p></div>`
    : `<div class="ded ${d.key ? "" : "opt"}"><span class="ev-kind">${d.key ? "Ключевой вопрос" : "Дополнительно"}</span><b>${d.q}</b><p class="muted">Соедините две улики, которые отвечают на этот вопрос.</p></div>`).join("");
  return `
<div class="board">
  <section class="cork" id="cork">
    <div class="cork-head"><span class="kicker light">Доска следствия</span><p>${pick ? `Выбрано: <b>${EV[pick].n}</b>. Теперь выберите вторую улику.` : "Выберите две связанные улики - если они складываются, на доске появится вывод."}</p></div>
    <svg class="threads" id="threads"></svg>
    <div class="pins">${cards || '<p class="muted light">Доска пуста. Найдите улики в усадьбе.</p>'}</div>
  </section>
  <aside class="deds"><span class="kicker">Выводы · ${S.ded.length}/${DED.length}</span>${deds}</aside>
</div>`;
};

V.accuse = () => {
  if (S.won) return V.finale();
  const keyList = KEY_DED.map((d) => `<li class="${hasDed(d.id) ? "ok" : ""}">${hasDed(d.id) ? "✓ " + d.n : "○ " + d.q}</li>`).join("");
  const strikes = `<div class="strikes" title="Ошибки обвинения">${[0, 1, 2].map((i) => `<i class="${i < S.strikes ? "x" : ""}"></i>`).join("")}</div>`;
  if (S.acc.phase === "fail") return `
<div class="accuse fail paper-dark">
  <span class="kicker red">Обвинение рассыпалось</span>
  <h2>Клара требует адвоката</h2>
  <p>Три промаха подряд. Гости переглядываются, Клара молча уходит к себе. Вам придётся собраться с мыслями и начать очную ставку заново - с репутацией, которая уже пострадала.</p>
  <button class="primary" data-a="retry">Собраться с мыслями</button>
</div>`;
  if (S.acc.phase === "argue") {
    const st = ACCUSE.steps[S.acc.step];
    const done = ACCUSE.steps.slice(0, S.acc.step).map((x) => `<div class="arg-done"><p class="claim">${x.claim}</p><p class="win">${x.win}</p></div>`).join("");
    return `
<div class="accuse argue">
  <div class="ac-top"><span class="kicker">Очная ставка · аргумент ${S.acc.step + 1} из ${ACCUSE.steps.length}</span><div class="ac-controls"><button class="ghost" data-a="withdraw">Отозвать обвинение</button>${strikes}</div></div>
  <div class="ac-stage">
    <div class="ac-portrait">${ART.portrait("clara", "tense")}<div class="nameplate"><b>Клара Вонг</b><span>обвиняемая</span></div></div>
    <div class="ac-flow">
      ${done}
      <div class="arg-now"><p class="claim big">${st.claim}</p><p class="ask">${st.ask}</p><button class="primary" data-a="present">Предъявить доказательство</button></div>
    </div>
  </div>
</div>`;
  }
  const ready = KEY_DED.filter((d) => hasDed(d.id)).length;
  return `
<div class="accuse pick">
  <div class="ac-intro">
    <span class="kicker">Последний акт</span>
    <h2>Соберите всех в гостиной</h2>
    <p>Назовите убийцу и докажите вину по пунктам. Обвиняемый будет защищаться - отвечайте выводами с доски. Три ошибки, и обвинение рассыплется.</p>
    <div class="ready"><span class="kicker">Готовность версии · ${ready}/${KEY_DED.length}</span><ul>${keyList}</ul>${ready < KEY_DED.length ? `<p class="warn">Не хватает ключевых выводов. Обвинять можно и сейчас - но рискованно.</p>` : `<p class="good">Версия готова. Можно начинать.</p>`}</div>
    ${strikes}
  </div>
  <div class="lineup">${Object.keys(SUSP).map((k) => `<button class="accused" data-a="accuse" data-v="${k}">${ART.portrait(k)}<b>${SUSP[k].n}</b><small>${SUSP[k].r}</small><span class="point">Обвинить</span></button>`).join("")}</div>
</div>`;
};

V.finale = () => {
  const n = S.reveal, done = n >= REVEAL.length;
  const lines = REVEAL.slice(0, Math.min(n + 1, REVEAL.length)).map((t, i) => `<p class="rv ${i === n ? "fresh" : ""}"><span>${pad(i + 1)}</span>${t}</p>`).join("");
  if (!done) return `<div class="finale"><span class="kicker">Разбор дела</span><h2>Как это было</h2><div class="rv-list">${lines}</div><button class="primary" data-a="reveal">${n === REVEAL.length - 1 ? "Закрыть дело" : "Дальше"}</button></div>`;
  const { s, r } = score();
  return `
<div class="finale end">
  <div class="end-art">${ART.estate}<div class="dawn"></div></div>
  <div class="end-copy">
    <span class="kicker">Утро на Вороньем Утёсе</span>
    <h2>Дело закрыто</h2>
    ${EPILOGUE.map((p) => `<p>${p}</p>`).join("")}
    <div class="rank"><span class="kicker">Ваше звание</span><b>${r}</b><div class="meter"><i style="width:${s}%"></i></div><small>${s} из 100</small></div>
    <div class="stats">
      <div><b>${fmt(now())}</b><span>раскрыто в</span></div>
      <div><b>${S.ev.length}<small>/${EV_TOTAL}</small></b><span>улик</span></div>
      <div><b>${S.contra.length}<small>/${CONTRA.length}</small></b><span>разоблачений</span></div>
      <div><b>${S.hints}</b><span>подсказок</span></div>
    </div>
    <div class="end-actions"><button class="primary" data-a="newgame">Сыграть заново</button><button class="ghost" data-a="tab" data-v="journal">Материалы дела</button></div>
  </div>
</div>`;
};

// ============================================================
//  Рендер
// ============================================================
function render() {
  clearInterval(typer);
  $$("#nav button").forEach((b) => b.classList.toggle("on", b.dataset.v === tab));
  $("#view").innerHTML = `<div class="screen screen-${tab}">${V[tab]()}</div>`;
  // часы
  const left = CLOCK.train - now();
  $("#clockTime").textContent = fmt(now());
  $("#clockSub").textContent = left > 0 ? `до поезда ${Math.floor(left / 60)}:${pad(left % 60)}` : "поезд прибыл";
  $(".clock").classList.toggle("late", left < 90);
  $("#soundBtn").classList.toggle("off", !S.sound);
  // значки
  const fresh = S.ev.filter((e) => !S.seen.includes(e)).length;
  const newQ = Object.keys(SUSP).reduce((a, k) => a + SUSP[k].q.filter((q) => q.need && has(q.need) && !did(`${k}.${q.id}`)).length, 0);
  $('[data-badge="journal"]').textContent = tab !== "journal" && fresh ? fresh : "";
  $('[data-badge="talk"]').textContent = newQ || "";
  // зацепка
  const o = objective();
  $("#lead").innerHTML = S.won ? `<span class="kicker">Дело раскрыто</span><b>Поздравляем, инспектор.</b>` : `<span class="kicker">Зацепка</span><b>${o[1]}</b><button class="lead-hint" data-a="hint">подсказка</button>`;
  if (tab === "journal") { S.seen = [...S.ev]; save(); }
  if (tab === "board") requestAnimationFrame(drawThreads);
  if (tab === "talk") afterTalk();
  if (shake.length) setTimeout(() => { shake = []; }, 50);
}

function afterTalk() {
  const tr = $("#transcript"); if (!tr) return;
  tr.scrollTop = tr.scrollHeight;
  const f = $(".bubble.fresh .bt", tr);
  if (!f || !freshBubble) return;
  freshBubble = false;
  const full = f.textContent; f.textContent = ""; let i = 0;
  const step = () => { i += 2; f.textContent = full.slice(0, i); tr.scrollTop = tr.scrollHeight; if (i >= full.length) clearInterval(typer); };
  typer = setInterval(step, 16);
  f.closest(".bubble").addEventListener("click", () => { clearInterval(typer); f.textContent = full; }, { once: true });
}

function drawThreads() {
  const cork = $("#cork"), svg = $("#threads"); if (!cork || !svg) return;
  const cr = cork.getBoundingClientRect();
  svg.setAttribute("viewBox", `0 0 ${cr.width} ${cr.height}`);
  svg.innerHTML = S.links.map(([a, b]) => {
    const A = $(`.pin[data-v="${a}"] .tack`, cork), B = $(`.pin[data-v="${b}"] .tack`, cork); if (!A || !B) return "";
    const ra = A.getBoundingClientRect(), rb = B.getBoundingClientRect();
    const x1 = ra.left + ra.width / 2 - cr.left, y1 = ra.top + ra.height / 2 - cr.top, x2 = rb.left + rb.width / 2 - cr.left, y2 = rb.top + rb.height / 2 - cr.top;
    const mx = (x1 + x2) / 2, my = Math.max(y1, y2) + 30;
    return `<path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}"/>`;
  }).join("");
}
addEventListener("resize", () => tab === "board" && drawThreads());

function go(t) {
  tab = t; pick = null;
  if (t !== "talk") freshBubble = false;
  render(); scrollTo({ top: 0 }); Snd.fx("paper");
}

// ============================================================
//  Подсказки, меню, титульный экран
// ============================================================
function hint() {
  const o = objective();
  openModal(`<div class="reveal-tag">Блокнот инспектора</div><h3 class="modal-title">${o[1]}</h3><p class="modal-text">Подробная подсказка стоит ${COST.hint} минут игрового времени и немного снизит итоговое звание.</p><div class="modal-actions"><button class="primary" data-a="hint-yes">Показать подсказку</button><button class="ghost" data-a="close">Сам разберусь</button></div>`, "small");
}
function hintYes() {
  const o = objective(); S.hints++; spend(COST.hint, true); save();
  openModal(`<div class="reveal-tag">Подсказка</div><h3 class="modal-title">${o[1]}</h3><p class="modal-text">${o[2]}</p><div class="modal-actions"><button class="primary" data-a="hint-go">Перейти</button><button class="ghost" data-a="close">Закрыть</button></div>`, "small");
  render();
}
function hintGo() {
  const o = objective(); closeModal();
  if (o[3] === "manor" && o[4] && !locked(PLACES.find((p) => p.id === o[4]))) S.place = o[4];
  if (o[3] === "talk" && o[4]) who = o[4];
  go(o[3]);
}

const RULES = `
<ul class="rules">
  <li><b>Усадьба.</b> Водите фонарём по комнате и осматривайте мерцающие точки. Некоторые комнаты откроются после допросов.</li>
  <li><b>Допросы.</b> Задавайте вопросы и показывайте улики. Новые улики открывают новые вопросы.</li>
  <li><b>Возражение.</b> Если ответ лжив - нажмите «Возразить» и предъявите улику, которая его опровергает. Ошибка стоит времени.</li>
  <li><b>Доска.</b> Соединяйте по две улики. Если факты складываются, появляется вывод - главное оружие в обвинении.</li>
  <li><b>Обвинение.</b> Назовите убийцу и докажите вину по пунктам. Три ошибки - и всё начинать сначала.</li>
  <li><b>Время.</b> Каждое действие отнимает минуты. Поезд придёт в 07:00 - успейте раньше, чтобы получить высокое звание.</li>
</ul>`;

function menu() {
  openModal(`<h3 class="modal-title">Меню</h3><div class="menu-list"><button class="primary" data-a="close">Продолжить</button><button data-a="rules">Как играть</button><button data-a="totitle">Титульный экран</button><button class="danger" data-a="reset">Начать дело заново</button></div>`, "small");
}

function titleScreen() {
  const t = $("#title");
  $("#game").hidden = true; t.hidden = false;
  t.innerHTML = `
  <div class="title-art">${ART.estate}</div>
  <div class="title-copy">
    <span class="kicker">Детективное расследование · Йоркшир, 1926</span>
    <h1>Дело<br><em>Вороньего Утёса</em></h1>
    <p class="tagline">Метель. Запертый дом. Хозяин мёртв, а убийца всё ещё под этой крышей.</p>
    <div class="title-actions">
      ${S.started ? `<button class="primary" data-a="continue">Продолжить расследование</button><button class="ghost" data-a="reset">Новое дело</button>` : `<button class="primary" data-a="begin">Начать расследование</button>`}
      <button class="ghost" data-a="rules">Как играть</button>
    </div>
    <p class="title-foot">Лучше играть со звуком · прогресс сохраняется автоматически</p>
  </div>`;
}

let introStep = 0;
function intro() {
  const t = $("#title");
  const last = introStep >= CASE.intro.length - 1;
  t.innerHTML = `
  <div class="title-art dim">${ART.estate}</div>
  <div class="intro">
    <span class="kicker">${pad(introStep + 1)} / ${pad(CASE.intro.length)}</span>
    <p class="intro-text" id="introText"></p>
    <div class="title-actions"><button class="primary" data-a="${last ? "enter" : "intro-next"}">${last ? "Войти в усадьбу" : "Дальше"}</button>${last ? "" : `<button class="ghost" data-a="enter">Пропустить</button>`}</div>
  </div>`;
  const el = $("#introText"), full = CASE.intro[introStep]; let i = 0;
  clearInterval(typer); typer = setInterval(() => { i += 2; el.textContent = full.slice(0, i); if (i >= full.length) clearInterval(typer); }, 22);
  el.onclick = () => { clearInterval(typer); el.textContent = full; };
}

function enterGame() {
  clearInterval(typer);
  S.started = true; save();
  $("#title").hidden = true; $("#game").hidden = false;
  tab = S.won ? "accuse" : "manor"; render(); Snd.fx("door");
}

function resetAll() {
  const keep = S.sound; S = blank(); S.sound = keep; save();
  tab = "manor"; who = "clara"; pick = null; popQ = [];
  closeModal(); titleScreen();
}

// ============================================================
//  События
// ============================================================
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]"); if (!b) return;
  const a = b.dataset.a, v = b.dataset.v;
  if (b.disabled) return;
  switch (a) {
    case "tab": closeModal(); return go(v);
    case "close": return closeModal();
    case "begin": Snd.init(); introStep = 0; return intro();
    case "intro-next": Snd.fx("paper"); introStep++; return intro();
    case "enter": case "continue": Snd.init(); return enterGame();
    case "rules": return openModal(`<h3 class="modal-title">Как играть</h3>${RULES}<div class="modal-actions"><button class="primary" data-a="close">Понятно</button></div>`, "");
    case "totitle": closeModal(); return titleScreen();
    case "reset":
      if (b.dataset.sure) return resetAll();
      b.dataset.sure = 1; b.textContent = "Точно? Прогресс пропадёт"; return;
    case "newgame": return resetAll();
    case "sound": S.sound = !S.sound; save(); Snd.init(); Snd.set(S.sound); return render();
    case "menu": return menu();
    case "hint": return hint();
    case "hint-yes": return hintYes();
    case "hint-go": return hintGo();
    case "place": {
      const p = PLACES.find((x) => x.id === v);
      if (locked(p)) { Snd.fx("err"); return toast(`${ART.icon("lock")} ${p.n}: ${p.lockText.toLowerCase()}`); }
      if (S.place !== v) { S.place = v; Snd.fx("door"); save(); }
      return render();
    }
    case "spot": {
      const p = PLACES.find((x) => x.id === S.place), s = p.spots[+v], k = `spot:${p.id}:${v}`;
      if (!did(k)) { mark(k); spend(COST.spot, true); }
      S.said[p.id] = `<b>${s.t}.</b> ${s.x}${s.ev ? `<span class="note-ev">${ART.icon(EV[s.ev].icon)} Улика: ${EV[s.ev].n}</span>` : ""}`;
      save(); render(); Snd.fx("paper");
      return addEv(s.ev);
    }
    case "who": who = v; freshBubble = false; return tab === "talk" ? render() : go("talk");
    case "ask": return ask(v);
    case "object": {
      const e = logOf(who).find((x) => x.k === v);
      return openPicker("object", { k: v, text: e ? e.x : "" });
    }
    case "show": return openPicker("show");
    case "pick": return onPick(v);
    case "link": return link(v);
    case "evd": return openModal(`${evCard(v, "big")}<div class="modal-actions"><button class="primary" data-a="close">Закрыть</button></div>`, "reveal");
    case "accuse": return accuseWho(v);
    case "present": return openPicker("accuse");
    case "withdraw": S.acc = { phase: "pick", step: 0 }; save(); return render();
    case "retry": S.strikes = 0; S.fails++; S.acc = { phase: "pick", step: 0 }; save(); return render();
    case "reveal": S.reveal++; Snd.fx("paper"); save(); render(); return scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
document.addEventListener("input", (e) => { if (e.target.id === "notes") { S.notes = e.target.value; save(); } });

// Фонарь в комнате следует за курсором
document.addEventListener("pointermove", (e) => {
  const sc = e.target.closest && e.target.closest("#scene"); if (!sc) return;
  const r = sc.getBoundingClientRect();
  sc.style.setProperty("--mx", `${e.clientX - r.left}px`); sc.style.setProperty("--my", `${e.clientY - r.top}px`);
});

// ============================================================
//  Метель
// ============================================================
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = $("#snow"), x = c.getContext("2d"); let w, h, t = 0;
  const F = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random() * 0.8 + 0.2, p: Math.random() * 6 }));
  const rs = () => { w = c.width = innerWidth * devicePixelRatio; h = c.height = innerHeight * devicePixelRatio; };
  rs(); addEventListener("resize", rs);
  (function loop() {
    t += 0.005; x.clearRect(0, 0, w, h);
    const gust = Math.sin(t) * 0.6 + Math.sin(t * 2.7) * 0.3;
    F.forEach((f) => {
      f.y += (0.0009 + f.z * 0.0018); f.x += (0.0006 + gust * 0.0012) * f.z + Math.sin(f.y * 10 + f.p) * 0.0003;
      if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); } if (f.x > 1.02) f.x = -0.02; if (f.x < -0.02) f.x = 1.02;
      x.globalAlpha = 0.25 + f.z * 0.55; x.fillStyle = "#e9eef0";
      x.beginPath(); x.arc(f.x * w, f.y * h, (0.6 + f.z * 1.9) * devicePixelRatio, 0, 7); x.fill();
    });
    requestAnimationFrame(loop);
  })();
})();

titleScreen();
