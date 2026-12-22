(() => {
'use strict';
const D = window.GYM;
const KEY = 'gymawy.v1';
const VER = '1.5.0';
const FL = () => window.flutter_inappwebview;

/* ---------- state ---------- */
const defaults = () => ({ v: 1, lang: 'ar', theme: 'dark', name: '', plans: [], history: [], active: null, timer: null, body: [], food: {},
  goals: { kcal: 2400, p: 150, c: 260, f: 70 }, custom: [], customFoods: [], videoBase: '', sound: true, profile: { sex: 'm', age: 25, act: 1.55, goal: 'keep' } });
function load() { try { const r = localStorage.getItem(KEY); if (r) return Object.assign(defaults(), JSON.parse(r)); } catch (e) {} return defaults(); }
let S = load();
let st; const save = () => { clearTimeout(st); st = setTimeout(saveNow, 120); };
function saveNow() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} syncNotif(); }
addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); else { requestWake(); tick(); } });
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}

const TABS = [['home', 'home'], ['train', 'dumb'], ['ex', 'list'], ['food', 'food'], ['prog', 'chart']];
const ui = { tab: 'home', live: false, draft: null, exQ: '', exM: 'all', exE: 'all', exN: 50, fQ: '', fC: 'all', fS: 'k', fN: 40, day: today(), pickQ: '', pickM: 'all', progEx: null, hsub: null, hprev: null, more: false };

/* ---------- i18n ---------- */
const T = {
  home: ['الرئيسية', 'Home'], train: ['التمرين', 'Train'], ex: ['التمارين', 'Exercises'], food: ['الأكل', 'Food'], prog: ['التقدم', 'Progress'], more: ['الإعدادات', 'Settings'],
  hello: ['أهلاً', 'Hi'], helloAnon: ['أهلاً بيك', 'Welcome'], tagline: ['عالرايق', 'take it easy'],
  startEmpty: ['ابدأ تمرين فاضي', 'Start empty workout'], resume: ['كمّل التمرين', 'Resume workout'], inProgress: ['تمرين شغال دلوقتي', 'Workout in progress'],
  myPlans: ['برامجي', 'My plans'], newPlan: ['برنامج جديد', 'New plan'], noPlans: ['لسه معندكش برامج. اعمل برنامجك من التمارين اللي تحبها.', 'No plans yet. Build one from the exercises you like.'],
  planName: ['اسم البرنامج', 'Plan name'], planNamePh: ['مثال: يوم الصدر والتراي', 'e.g. Push day'], savePlan: ['حفظ البرنامج', 'Save plan'], addEx: ['إضافة تمرين', 'Add exercise'],
  start: ['ابدأ', 'Start'], edit: ['تعديل', 'Edit'], cancel: ['إلغاء', 'Cancel'], close: ['إغلاق', 'Close'], save: ['حفظ', 'Save'], done: ['تمام', 'Done'],
  set: ['مجموعة', 'Set'], kg: ['كجم', 'kg'], reps: ['عدّات', 'Reps'], weight: ['الوزن', 'Weight'], rest: ['راحة', 'Rest'], addSet: ['+ مجموعة', '+ Set'], rmSet: ['− شيل مجموعة', '− Remove set'],
  finish: ['إنهاء التمرين', 'Finish workout'], discard: ['إلغاء التمرين', 'Discard'], vol: ['الحجم', 'Volume'], sets: ['مجموعات', 'Sets'],
  newPR: ['رقم قياسي جديد!', 'New PR!'], greatJob: ['كفو! التمرين اتحفظ', 'Great job! Workout saved'], restAll: ['طبّق على كل مجموعات التمرين', 'Apply to all sets of this exercise'],
  restFor: ['وقت الراحة بعد المجموعة', 'Rest after set'], timer: ['تايمر', 'Timer'], timerDone: ['خلصت الراحة! يلا كمّل', 'Rest is over! Go!'], stop: ['إيقاف', 'Stop'], startT: ['ابدأ', 'Start'], custom: ['وقت مخصص', 'Custom time'],
  min: ['دقيقة', 'min'], sec: ['ثانية', 'sec'], search: ['ابحث...', 'Search...'], all: ['الكل', 'All'], equip: ['الأداة', 'Equipment'], more50: ['عرض المزيد', 'Show more'],
  exCount: ['تمرين', 'exercises'], primary: ['العضلة الأساسية', 'Primary'], secondary: ['مساعدة', 'Secondary'], howto: ['نصائح الأداء', 'Form tips'], video: ['فيديو التمرين', 'Exercise video'],
  addToWorkout: ['ضيف للتمرين الشغال', 'Add to current workout'], addToPlan: ['ضيف لبرنامج', 'Add to a plan'], myBest: ['أحسن وزن ليك', 'Your best'], lastTime: ['آخر مرة', 'Last time'], noHist: ['لسه مفيش سجل للتمرين ده', 'No history yet'],
  customEx: ['تمرين مخصص', 'Custom exercise'], nameAr: ['الاسم بالعربي', 'Arabic name'], nameEn: ['الاسم بالإنجليزي', 'English name'], muscle: ['العضلة', 'Muscle'],
  kcal: ['سعرة', 'kcal'], protein: ['بروتين', 'Protein'], carbs: ['كارب', 'Carbs'], fat: ['دهون', 'Fat'], eaten: ['اللي أكلته', 'Eaten'], left: ['فاضل', 'Left'],
  addFood: ['إضافة أكل', 'Add food'], today: ['النهارده', 'Today'], grams: ['الكمية (جرام)', 'Amount (g)'], per100: ['لكل ١٠٠ جرام', 'per 100 g'], noFood: ['لسه مسجلتش أكل في اليوم ده', 'Nothing logged this day'],
  calc: ['احسب أهدافي', 'Calculate my goals'], sex: ['النوع', 'Sex'], male: ['ذكر', 'Male'], female: ['أنثى', 'Female'], age: ['السن', 'Age'], height: ['الطول (سم)', 'Height (cm)'], bodyW: ['الوزن (كجم)', 'Weight (kg)'],
  activity: ['مستوى النشاط', 'Activity'], a1: ['قليل (قعدة)', 'Light'], a2: ['متوسط (٣-٤ تمرينات)', 'Moderate (3–4 workouts)'], a3: ['عالي (٥-٦)', 'High (5–6)'], a4: ['عالي جدًا', 'Very high'],
  goal: ['هدفك', 'Goal'], gCut: ['تنشيف (نزول دهون)', 'Cut (lose fat)'], gKeep: ['ثبات', 'Maintain'], gBulk: ['تضخيم (زيادة عضل)', 'Bulk (gain muscle)'],
  guideT: ['اتعلم الأكل في دقيقة', 'Food basics in a minute'],
  guide: ['البروتين بيبني ويصلّح العضل (حوالي ١.٦–٢.٢ جم لكل كيلو من وزنك). الكارب طاقتك للتمرين. الدهون مهمة للهرمونات بس سعراتها عالية. للتنشيف كُل أقل من احتياجك شوية، وللتضخيم أكتر شوية. القيم تقريبية.', 'Protein builds and repairs muscle (~1.6–2.2 g per kg bodyweight). Carbs fuel training. Fats support hormones but are calorie-dense. Eat slightly below your needs to cut, slightly above to bulk. Values are approximate.'],
  weightLog: ['تسجيل الوزن والطول', 'Body log'], addEntry: ['سجّل', 'Log'], bmi: ['مؤشر كتلة الجسم', 'BMI'], change: ['التغيير', 'Change'],
  workouts: ['تمارين', 'Workouts'], week: ['الأسبوع ده', 'This week'], totalVol: ['إجمالي الحجم', 'Total volume'], streak: ['أيام متتالية', 'Day streak'], history: ['سجل التمارين', 'Workout history'],
  exProg: ['تقدمك في تمرين', 'Exercise progress'], pickEx: ['اختار تمرين', 'Pick exercise'], noData: ['مفيش بيانات كفاية لسه', 'Not enough data yet'], best1rm: ['أقصى وزن تقديري (١RM)', 'Est. 1RM'],
  rooms: ['غرفة الأصحاب', 'Friends room'], roomsD: ['اعمل غرفة بكود، صاحبك يدخل بيه، وتشوفوا تقدم بعض وتتحدّوا بعض في تمرين مشترك.', 'Create a room with a code, let a friend join, compare progress and train together.'],
  roomsSoon: ['قريبًا: الميزة دي محتاجة سيرفر أونلاين (الأبلكيشن نفسه أوفلاين بالكامل).', 'Coming soon: this needs an online server (the app itself is fully offline).'],
  lang: ['اللغة', 'Language'], yourName: ['اسمك', 'Your name'], videos: ['فيديوهات التمارين', 'Exercise videos'], vBase: ['رابط الفيديوهات (السحابة)', 'Videos base URL (cloud)'],
  vHelp: ['الفيديوهات مش جوه الأبلكيشن عشان حجمه. حطّ رابط المكان اللي مرفوعة عليه (اسم الملف = رقم التمرين.mp4) وبعدين نزّل اللي تحتاجه للأوفلاين.', 'Videos are not bundled to keep the app small. Set the URL where they are hosted (file name = exercise-id.mp4), then download what you need for offline use.'],
  vPick: ['اختار تمارين تنزّلها', 'Choose exercises to download'], vAll: ['نزّل الكل', 'Download all'], vClear: ['امسح الفيديوهات المحملة', 'Delete downloaded videos'], vDown: ['نزّل للأوفلاين', 'Download offline'], vPlay: ['شغّل أونلاين', 'Play online'],
  vNone: ['الفيديو مش متاح لسه. اضبط رابط الفيديوهات من الإعدادات.', 'Video not available. Set the videos URL in Settings.'], vSaved: ['محمّل على الجهاز', 'Saved on device'], vFail: ['مقدرتش أحمّل الفيديو (النت/الرابط)', 'Could not load video (network/URL)'],
  backup: ['نسخة احتياطية', 'Backup'], export: ['تصدير بياناتي', 'Export my data'], import: ['استيراد بيانات', 'Import data'], wipe: ['مسح كل البيانات', 'Erase all data'], sound: ['صوت التايمر', 'Timer sound'],
  confirmWipe: ['متأكد؟ هيتمسح كل حاجة نهائيًا.', 'Sure? This erases everything permanently.'], confirmDel: ['متأكد من الحذف؟', 'Delete this?'], confirmFinish: ['تنهي التمرين وتحفظه؟', 'Finish and save this workout?'], confirmDiscard: ['تلغي التمرين من غير حفظ؟', 'Discard without saving?'],
  made: ['اتعمل بحب لـ', 'Made with love for'], offlineNote: ['شغّال أوفلاين بالكامل، وبياناتك على جهازك بس.', 'Fully offline — your data stays on your device.'],
  emptyHist: ['أول تمرين هيظهر هنا', 'Your first workout will show here'], noSets: ['مفيش مجموعات متعلّم عليها ✓ لسه', 'No completed sets yet'], addExFirst: ['ضيف تمرين الأول', 'Add an exercise first'],
  planSaved: ['اتحفظ البرنامج', 'Plan saved'], added: ['اتضاف', 'Added'], exportDone: ['اتصدّرت', 'Exported'], imported: ['اتستوردت البيانات', 'Data imported'], badFile: ['الملف مش صالح', 'Invalid file'],
  sortBy: ['رتّب بـ', 'Sort'], kcalShort: ['سعرات', 'kcal'], perServ: ['حصة', 'serving'], customFood: ['أكلة مخصصة', 'Custom food'], foodName: ['اسم الأكلة', 'Food name'], readyGoals: ['اتحفظت أهدافك', 'Goals saved'], suggested: ['المقترح ليك', 'Suggested for you'], apply: ['استخدمها كهدف', 'Use as my goal'],
  noExFound: ['مفيش نتايج', 'No results'], mealTotal: ['إجمالي اليوم', 'Day total'], dl: ['تنزيل', 'Downloading'], dlDone: ['خلص التنزيل', 'Download complete'], storage: ['المساحة المستخدمة', 'Storage used'], nameTake: ['اكتب اسمك', 'Enter your name']
};
const t = k => (T[k] || [k, k])[S.lang === 'ar' ? 0 : 1];
const L = a => a[S.lang === 'ar' ? 0 : 1];
const isAr = () => S.lang === 'ar';
const X = (ar, en) => isAr() ? ar : en;

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
function today(d = new Date()) { const z = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); }
const fmt = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const rnd = (n, d = 0) => { const m = Math.pow(10, d); return Math.round(n * m) / m; };
const N = n => String(n);
const loc = () => isAr() ? 'ar-EG' : 'en-US';
const ic = {
  home: 'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z', dumb: 'M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11',
  list: 'M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1zM6 6h12v15H6zM9.5 12h5M9.5 16h5', food: 'M12 7c-2-2-6-1-6 4 0 5 3 9 6 9s6-4 6-9c0-5-4-6-6-4zM12 7c0-2 1-3 3-4',
  chart: 'M4 20h16M7 16V9M12 16V5M17 16v-4', timer: 'M12 6a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 10v4l2.5 2M9.5 2h5', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14',
  check: 'M5 13l4 4L19 7', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.3-4.3', x: 'M6 6l12 12M18 6L6 18', play: 'M7 4l13 8-13 8z', dl: 'M12 3v12M7 10l5 5 5-5M4 21h16',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14', back: 'M15 6l-6 6 6 6', up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6', copy: 'M9 9h11v11H9zM5 15V4h11',
  hist: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2', moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.3l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2.2-1.3L14 3h-4l-.4 2.4a7 7 0 0 0-2.2 1.3l-2.3-.9-2 3.4 2 1.5A7 7 0 0 0 5 12a7 7 0 0 0 .1 1.3l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2.2 1.3L10 21h4l.4-2.4a7 7 0 0 0 2.2-1.3l2.3.9 2-3.4-2-1.5A7 7 0 0 0 19 12z',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M17 3.5a4 4 0 0 1 0 7.5M22 21v-1a6 6 0 0 0-4-5.6', cloud: 'M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8z', auto: 'M12 3a9 9 0 1 0 0 18zM12 3v18'
};
const I = (n, c = 'ico') => `<svg class="${c}" viewBox="0 0 24 24"><path d="${ic[n]}"/></svg>`;
function toast(msg) { const el = $('#toast'); el.innerHTML = `<div>${esc(msg)}</div>`; clearTimeout(toast.t); toast.t = setTimeout(() => el.innerHTML = '', 2400); }
const tfmt = (d, o) => new Date(d).toLocaleDateString(loc(), o);

/* ---------- theme ---------- */
function applyTheme() {
  const th = S.theme || 'dark'; const dark = th === 'dark' || (th === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  const m = $('#themec'); if (m) m.setAttribute('content', dark ? '#08060f' : '#f3effb');
  try { FL() && FL().callHandler('theme', dark ? 'dark' : 'light'); } catch (e) {}
}
try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (S.theme === 'auto') applyTheme(); }); } catch (e) {}

/* ---------- exercises ---------- */
let EXALL = [], EXMAP = {};
function buildEx() {
  EXALL = D.EX.concat(S.custom.map(c => ({ id: c.id, en: c.en || c.ar, ar: c.ar || c.en, m: c.m, q: c.q, s: [], custom: true })));
  EXMAP = {}; EXALL.forEach(e => EXMAP[e.id] = e);
}
buildEx();
const exName = e => isAr() ? e.ar : e.en;
const exOf = id => EXMAP[id] || { id, en: id, ar: id, m: 'full', q: 'other', s: [] };
function lastSets(id) { for (let i = S.history.length - 1; i >= 0; i--) { const it = S.history[i].items.find(x => x.ex === id); if (it) return it.sets; } return null; }
function bestW(id) { let b = 0; S.history.forEach(h => h.items.forEach(it => { if (it.ex === id) it.sets.forEach(s => { if (s.w > b) b = s.w; }); })); return b; }
const e1rm = (w, r) => w * (1 + r / 30);

/* body diagram */
const FR = {
  traps: ['<path d="M40 25 L50 22 L60 25 L58 33 L42 33Z"/>'], shoulders: ['<circle cx="29" cy="38" r="7.5"/>', '<circle cx="71" cy="38" r="7.5"/>'],
  chest: ['<ellipse cx="41.5" cy="46" rx="9.5" ry="7.5"/>', '<ellipse cx="58.5" cy="46" rx="9.5" ry="7.5"/>'], abs: ['<rect x="41" y="55" width="18" height="28" rx="5"/>'],
  biceps: ['<ellipse cx="22.5" cy="56" rx="5.2" ry="10" transform="rotate(8 22.5 56)"/>', '<ellipse cx="77.5" cy="56" rx="5.2" ry="10" transform="rotate(-8 77.5 56)"/>'],
  forearms: ['<ellipse cx="18.5" cy="82" rx="4.6" ry="12" transform="rotate(6 18.5 82)"/>', '<ellipse cx="81.5" cy="82" rx="4.6" ry="12" transform="rotate(-6 81.5 82)"/>'],
  quads: ['<ellipse cx="41.5" cy="118" rx="9" ry="21"/>', '<ellipse cx="58.5" cy="118" rx="9" ry="21"/>'], calves: ['<ellipse cx="40.5" cy="164" rx="6" ry="16"/>', '<ellipse cx="59.5" cy="164" rx="6" ry="16"/>']
};
const BK = {
  traps: ['<path d="M40 25 L50 22 L60 25 L67 40 L50 52 L33 40Z"/>'], shoulders: FR.shoulders,
  back: ['<ellipse cx="40" cy="62" rx="9" ry="14"/>', '<ellipse cx="60" cy="62" rx="9" ry="14"/>', '<rect x="43" y="76" width="14" height="10" rx="4"/>'],
  triceps: FR.biceps, forearms: FR.forearms, glutes: ['<ellipse cx="42.5" cy="97" rx="9.5" ry="9"/>', '<ellipse cx="57.5" cy="97" rx="9.5" ry="9"/>'],
  hamstrings: ['<ellipse cx="41.5" cy="127" rx="8.5" ry="18"/>', '<ellipse cx="58.5" cy="127" rx="8.5" ry="18"/>'], calves: FR.calves
};
const BASE = '<circle class="base" cx="50" cy="13" r="9.5"/><rect class="base" x="45" y="20" width="10" height="8" rx="3"/><path class="base" d="M30 30 Q50 24 70 30 L68 62 Q66 80 62 90 L64 100 L36 100 L38 90 Q34 80 32 62Z"/><path class="base" d="M30 32 Q20 36 18 56 L14 86 L22 90 L26 62 L32 46Z"/><path class="base" d="M70 32 Q80 36 82 56 L86 86 L78 90 L74 62 L68 46Z"/><path class="base" d="M36 98 L50 98 L49 150 L46 186 L36 186 L34 150Z"/><path class="base" d="M50 98 L64 98 L66 150 L64 186 L54 186 L51 150Z"/>';
const BACKM = ['back', 'glutes', 'hamstrings', 'triceps', 'traps'];
function regions(R, prim, sec) {
  const all = prim.includes('full') || prim.includes('cardio') || prim.includes('stretch');
  const cls = k => all ? 'p' : prim.includes(k) ? 'p' : sec.includes(k) ? 's' : '';
  return Object.keys(R).map(k => R[k].map(sh => sh.replace('/>', ` class="r ${cls(k)}"/>`)).join('')).join('');
}
function bodySVG(prim, sec) {
  const v = (R, dx) => `<g transform="translate(${dx} 0)">${BASE}${regions(R, prim, sec)}</g>`;
  return `<svg viewBox="0 0 210 196" class="body-svg">${v(FR, 0)}${v(BK, 110)}<text class="vlabel" x="50" y="194">${X('أمام', 'Front')}</text><text class="vlabel" x="160" y="194">${X('خلف', 'Back')}</text></svg>`;
}
function buildSymbols() {
  const ms = Object.keys(D.MUSCLES);
  const sy = ms.map(m => `<symbol id="t-${m}" viewBox="0 0 100 190">${BASE}${regions(BACKM.includes(m) ? BK : FR, [m], [])}</symbol>`).join('');
  const d = document.createElement('div'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; d.innerHTML = `<svg width="0" height="0"><defs>${sy}</defs></svg>`; document.body.appendChild(d);
}
const thumb = m => `<svg class="tsvg" viewBox="0 0 100 190"><use href="#t-${m}"/></svg>`;
const mName = m => L(D.MUSCLES[m] || [m, m]);
const qName = q => L(D.EQUIP[q] || [q, q]);

/* ---------- timer ---------- */
let audioCtx = null;
function unlockAudio() { try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.state === 'suspended') audioCtx.resume(); } catch (e) {} }
document.addEventListener('pointerdown', unlockAudio, { passive: true });
function beep() {
  if (!S.sound) return; try {
    unlockAudio(); const n = audioCtx.currentTime; const master = audioCtx.createGain(); master.gain.value = 1; master.connect(audioCtx.destination);
    for (let i = 0; i < 7; i++) {
      const o = i * 0.42, os = audioCtx.createOscillator(), g = audioCtx.createGain();
      os.type = 'square'; os.frequency.value = i % 2 ? 1320 : 990; g.gain.setValueAtTime(.0001, n + o); g.gain.exponentialRampToValueAtTime(.9, n + o + .02); g.gain.setValueAtTime(.9, n + o + .24); g.gain.exponentialRampToValueAtTime(.0001, n + o + .34);
      os.connect(g); g.connect(master); os.start(n + o); os.stop(n + o + .36);
    }
  } catch (e) {}
}
function startTimer(sec, label) { S.timer = { end: Date.now() + sec * 1000, total: sec, label: label || '' }; save(); requestWake(); renderTbar(); refreshTimerSheet(); }
function stopTimer() { S.timer = null; save(); requestWake(); renderTbar(); refreshTimerSheet(); }
function addTimer(d) { if (!S.timer) return; S.timer.end += d * 1000; S.timer.total = Math.max(S.timer.total, Math.ceil((S.timer.end - Date.now()) / 1000)); save(); tick(); }
function finishTimer() {
  const lbl = S.timer && S.timer.label; S.timer = null; save(); beep(); requestWake();
  try { navigator.vibrate && navigator.vibrate([500, 150, 500, 150, 500, 150, 900]); } catch (e) {}
  toast(t('timerDone') + (lbl ? ' — ' + lbl : '')); renderTbar(); refreshTimerSheet();
}
function tick() {
  if (!S.timer) return;
  const left = (S.timer.end - Date.now()) / 1000;
  if (left <= 0) { finishTimer(); return; }
  const tt = $('#ttime'); if (tt) tt.textContent = fmt(Math.ceil(left));
  const bt = $('#tbtxt'); if (bt) bt.textContent = fmt(Math.ceil(left));
  const bp = $('#tbp'); if (bp) bp.style.width = Math.max(0, 100 - left / S.timer.total * 100) + '%';
  const rg = $('#tring'); if (rg) rg.setAttribute('stroke-dashoffset', String(691 * (1 - Math.max(0, left / S.timer.total))));
}
setInterval(tick, 250);
let wake = null, lastWake = null;
async function requestWake() {
  const want = !!(S.timer || S.active);
  try { if (FL()) { if (lastWake !== want) { lastWake = want; FL().callHandler('wake', want); } return; } } catch (e) {}
  try { if (!('wakeLock' in navigator) || document.hidden) return; if (want && !(wake && !wake.released)) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } else if (!want && wake) { wake.release(); wake = null; } } catch (e) {}
}
/* native notification sync (rest countdown + "next set" reminder) */
function nextSet() { const a = S.active; if (!a) return null; for (const it of a.items) { const j = it.sets.findIndex(s => !s.done); if (j >= 0) return { ex: exName(exOf(it.ex)), n: j + 1 }; } return null; }
let lastSync = '';
function syncNotif() {
  const f = FL(); if (!f) return;
  try {
    const a = S.active; let p;
    if (!a) p = { active: false };
    else {
      const nx = nextSet(); const timerOn = S.timer && S.timer.end > Date.now();
      const nxt = nx ? X(`وراك: ${nx.ex} — مجموعة ${nx.n}`, `Next: ${nx.ex} — set ${nx.n}`) : X('خلّصت كل المجموعات! افتح التطبيق لإنهاء التمرين', 'All sets done! Open the app to finish');
      p = { active: true, title: timerOn ? X('⏱ راحة بين المجموعات', '⏱ Resting') : X('💪 تمرينك شغال', '💪 Workout in progress'), text: nxt, end: timerOn ? S.timer.end : 0, doneTitle: X('💪 الراحة خلصت!', '💪 Rest is over!'), doneText: nxt };
    }
    const k = JSON.stringify(p); if (k === lastSync) return; lastSync = k; f.callHandler('notif', p);
  } catch (e) {}
}
function renderTbar() {
  const el = $('#tbar');
  if (!S.timer) { el.innerHTML = ''; return; }
  el.innerHTML = `<div class="tb glass blur" data-a="timer"><div class="grow"><div class="xs mut ell">${esc(S.timer.label || t('rest'))}</div><div class="tt num" id="tbtxt">${fmt(Math.ceil((S.timer.end - Date.now()) / 1000))}</div><div class="pbar"><i id="tbp" style="width:0"></i></div></div><button class="ibtn sm2 gb" data-a="tadd" data-d="15"><span class="ltr">+15</span></button><button class="ibtn sm2 gb" data-a="tstop">${I('x')}</button></div>`;
  tick();
}
function timerSheet() {
  const run = !!S.timer; const pre = [30, 45, 60, 90, 120, 180, 240, 300, 600];
  return `<div class="grab"></div><div class="row between"><h2 style="margin:4px 0 8px">${t('timer')}</h2><button class="ibtn gb sm2" data-a="close">${I('x')}</button></div>
  ${run ? `<div class="ring"><svg viewBox="0 0 240 240"><circle cx="120" cy="120" r="110" fill="none" stroke="var(--fill2)" stroke-width="12"/><circle id="tring" cx="120" cy="120" r="110" fill="none" stroke="url(#gr)" stroke-width="12" stroke-linecap="round" stroke-dasharray="691" stroke-dashoffset="0"/><defs><linearGradient id="gr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b69bff"/><stop offset="1" stop-color="#5ef2a0"/></linearGradient></defs></svg><div class="t"><div><span id="ttime" class="num">${fmt(Math.ceil((S.timer.end - Date.now()) / 1000))}</span><small>${esc(S.timer.label || '')}</small></div></div></div>
  <div class="grid3"><button class="btn gl" data-a="tadd" data-d="-15"><span class="ltr">−15</span></button><button class="btn gl" data-a="tadd" data-d="15"><span class="ltr">+15</span></button><button class="btn danger" data-a="tstop">${t('stop')}</button></div>`
    : `<div class="presets">${pre.map(s => `<button class="btn gl" data-a="tpre" data-s="${s}">${fmt(s)}</button>`).join('')}</div>
  <label class="f">${t('custom')}</label><div class="row"><input id="tmin" class="inp" type="number" inputmode="numeric" min="0" placeholder="${t('min')}" value="1"><span>:</span><input id="tsec" class="inp" type="number" inputmode="numeric" min="0" max="59" placeholder="${t('sec')}" value="30"></div>
  <button class="btn pri block" style="margin-top:14px" data-a="tcustom">${t('startT')}</button>`}`;
}
function refreshTimerSheet() { if (sheetKind === 'timer') { $('#sheet .pane').innerHTML = timerSheet(); tick(); } }

/* ---------- sheet ---------- */
let sheetKind = '', closeT = 0;
function openSheet(html, kind = '') { clearTimeout(closeT); sheetKind = kind; const sh = $('#sheet'); sh.classList.remove('closing'); sh.innerHTML = `<div class="back" data-a="close"></div><div class="pane">${html}</div>`; sh.classList.add('open'); }
function closeSheet() {
  const sh = $('#sheet'); if (!sh.classList.contains('open')) return; sheetKind = ''; sh.classList.add('closing');
  clearTimeout(closeT); closeT = setTimeout(() => { sh.classList.remove('open', 'closing'); sh.innerHTML = ''; }, 180);
}
function sheetBody(html) { const p = $('#sheet .pane'); if (p) { const y = p.scrollTop; p.innerHTML = html; p.scrollTop = y; } }
const sheetOpen = () => $('#sheet').classList.contains('open') && !$('#sheet').classList.contains('closing');

/* ---------- render ---------- */
function renderHeader() {
  $('#hdr').innerHTML = `<div class="brand"><div class="logo"><img src="icons/icon-192.png" alt=""></div><div>${X('جيماوي', 'Gymawy')}<small>${t('tagline')}</small></div></div><div class="hbtns"><button class="ibtn glass" data-a="timer">${I('timer')}</button><button class="ibtn glass" id="gear" data-a="more">${I(ui.more ? 'x' : 'gear')}</button></div>`;
}
function renderNav() {
  $('#nav').innerHTML = `<div class="bar glass blur"><i class="ind"></i>${TABS.map(([k, i], n) => `<button data-n="${n}">${I(i)}<span>${t(k)}</span></button>`).join('')}</div>`;
  placeInd(false);
}
function render() {
  document.documentElement.lang = S.lang; document.documentElement.dir = isAr() ? 'rtl' : 'ltr';
  renderHeader(); renderNav(); renderView(false); renderTbar();
  if (ui.more) $('#more').innerHTML = `<div class="wrap">${vMore()}</div>`;
}
const VIEWS = () => ({ home: vHome, train: vTrain, ex: vEx, food: vFood, prog: vProg });
function renderView(kind) {
  const el = $('#view'); const y = scrollY; el.innerHTML = VIEWS()[ui.tab]();
  if (kind) { window.scrollTo(0, 0); animIn(el, kind); } else scrollTo(0, y);
  liveStat();
}
function animIn(el, kind) {
  if (!el.animate) return; const sgn = isAr() ? -1 : 1;
  const from = kind === 'fade' ? 'translateY(14px)' : `translateX(${(kind === 'fwd' ? 1 : kind === 'back' ? -1 : (typeof kind === 'number' ? kind : 1)) * sgn * 30}px)`;
  el.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.25,1)' });
}
function go(k, live) {
  if (ui.tab === k) return; const a = TABS.findIndex(x => x[0] === ui.tab), b = TABS.findIndex(x => x[0] === k);
  ui.tab = k; renderView(b > a ? 1 : -1); if (!live) placeInd(false); else markNav();
}
function page(kind) { renderView(kind || 'fwd'); }
function markNav() { const cur = TABS.findIndex(a => a[0] === ui.tab); document.querySelectorAll('#nav .bar button').forEach((el, n) => el.classList.toggle('on', n === cur)); }
function placeInd(drag, x) {
  const bar = $('#nav .bar'), ind = $('#nav .ind'); if (!bar || !ind) return;
  const bs = [...bar.querySelectorAll('button')]; const cur = Math.max(0, TABS.findIndex(a => a[0] === ui.tab));
  const br = bar.getBoundingClientRect(), r = bs[cur].getBoundingClientRect(); ind.style.width = r.width + 'px';
  const left = drag ? x : r.left - br.left; ind.style.transform = `translateX(${left}px) scale(${drag ? 1.14 : 1})`; ind.classList.toggle('drag', !!drag); markNav();
}
/* swipe / drag on the bottom bar */
let drag = null;
const navIdx = cx => { let best = 0, bd = 1e9; document.querySelectorAll('#nav .bar button').forEach((b, n) => { const r = b.getBoundingClientRect(), d = Math.abs(cx - (r.left + r.width / 2)); if (d < bd) { bd = d; best = n; } }); return best; };
document.addEventListener('pointerdown', e => {
  const bar = e.target.closest && e.target.closest('#nav .bar'); if (!bar) return;
  const b0 = bar.querySelector('button'); drag = { sx: e.clientX, moved: false, w: b0.getBoundingClientRect().width, hover: navIdx(e.clientX) };
  try { bar.setPointerCapture(e.pointerId); } catch (er) {}
});
document.addEventListener('pointermove', e => {
  if (!drag) return; if (!drag.moved && Math.abs(e.clientX - drag.sx) < 8) return; drag.moved = true;
  const bar = $('#nav .bar'); const br = bar.getBoundingClientRect(); const x = Math.min(Math.max(e.clientX - br.left - drag.w / 2, 0), br.width - drag.w); placeInd(true, x);
  const h = navIdx(e.clientX); if (h !== drag.hover) { drag.hover = h; try { navigator.vibrate && navigator.vibrate(6); } catch (er) {} go(TABS[h][0], true); }
});
function endDrag(e) { if (!drag) return; const d = drag; drag = null; if (!d.moved && e && e.type === 'pointerup') go(TABS[navIdx(e.clientX)][0]); placeInd(false); }
document.addEventListener('pointerup', endDrag); document.addEventListener('pointercancel', endDrag);

/* ---------- settings bubble overlay ---------- */
function gearOrigin() { const g = $('#gear'); const r = g ? g.getBoundingClientRect() : { left: innerWidth - 40, top: 30, width: 0, height: 0 }; return [r.left + r.width / 2, r.top + r.height / 2]; }
function openMore() {
  if (ui.more) return; if (sheetOpen()) closeSheet(); ui.more = true; const [x, y] = gearOrigin(); const m = $('#more');
  m.innerHTML = `<div class="wrap">${vMore()}</div>`; m.scrollTop = 0; m.classList.add('open'); $('#nav').classList.add('hide'); document.body.classList.add('nonav'); renderHeader(); storageInfo();
  const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20;
  if (m.animate) m.animate([{ clipPath: `circle(8px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)` }], { duration: 480, easing: 'cubic-bezier(.22,.8,.2,1)' });
}
function closeMore() {
  if (!ui.more) return; ui.more = false; const [x, y] = gearOrigin(); const m = $('#more'); const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20;
  $('#nav').classList.remove('hide'); document.body.classList.remove('nonav'); renderHeader();
  const fin = () => { m.classList.remove('open'); m.innerHTML = ''; };
  if (m.animate) { const a = m.animate([{ clipPath: `circle(${R}px at ${x}px ${y}px)` }, { clipPath: `circle(8px at ${x}px ${y}px)` }], { duration: 340, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }); a.onfinish = fin; setTimeout(fin, 420); } else fin();
}

/* ---------- HOME ---------- */
function weekCount() { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 1) % 7)); return S.history.filter(h => new Date(h.date) >= d).length; }
function streak() { const days = new Set(S.history.map(h => today(new Date(h.date)))); let c = 0; const d = new Date(); if (!days.has(today(d))) d.setDate(d.getDate() - 1); while (days.has(today(d))) { c++; d.setDate(d.getDate() - 1); } return c; }
function dayTotals(day) { const r = { k: 0, p: 0, c: 0, f: 0 }; (S.food[day] || []).forEach(e => { const f = foodOf(e.id); if (!f) return; const m = e.g / 100; r.k += f.k * m; r.p += f.p * m; r.c += f.cb * m; r.f += f.f * m; }); return r; }
function macroLine(t0) { return `<div class="mac"><span>${t('protein')} ${N(Math.round(t0.p))}g</span><span>${t('carbs')} ${N(Math.round(t0.c))}g</span><span>${t('fat')} ${N(Math.round(t0.f))}g</span></div>`; }
function vHome() {
  const tot = dayTotals(today()); const gk = S.goals.kcal; const pct = Math.min(100, tot.k / gk * 100); const last = S.body[S.body.length - 1];
  return `<h1>${S.name ? t('hello') + ' ' + esc(S.name) : t('helloAnon')} 👋</h1><p class="mut" style="margin:0 0 14px">${tfmt(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
  ${S.active ? `<div class="glass card" style="border-color:rgba(94,242,160,.5)"><div class="row between"><div><span class="pill g">● ${t('inProgress')}</span><h3 style="margin-top:6px">${esc(S.active.name)}</h3></div><button class="btn pri" data-a="resume">${t('resume')}</button></div></div>`
    : `<div class="glass card"><div class="row between"><div><h3>${t('startEmpty')}</h3><div class="mut sm">${t('offlineNote')}</div></div><button class="btn pri" data-a="startEmpty">${I('play')}</button></div></div>`}
  <div class="grid3" style="margin-bottom:14px"><div class="glass stat"><b class="g num">${N(weekCount())}</b><span>${t('week')}</span></div><div class="glass stat"><b class="p num">${N(streak())}</b><span>${t('streak')}</span></div><div class="glass stat"><b class="num">${N(S.history.length)}</b><span>${t('workouts')}</span></div></div>
  <div class="glass card" data-a="goTab" data-t="food"><div class="row between"><h3>${t('food')} · ${t('today')}</h3><span class="mut sm num"><span class="ltr">${N(Math.round(tot.k))} / ${N(gk)}</span> ${t('kcal')}</span></div><div class="mbar" style="margin:12px 0 10px"><i style="width:${pct}%;background:linear-gradient(90deg,var(--p),var(--g))"></i></div>${macroLine(tot)}</div>
  ${last ? `<div class="glass card" data-a="goTab" data-t="prog"><div class="row between"><h3>${t('weightLog')}</h3><span class="num"><b class="g">${N(last.w)}</b> ${t('kg')}</span></div></div>` : ''}
  ${S.history.length ? `<h2>${t('history')}</h2>${S.history.slice(-2).reverse().map(histCard).join('')}` : ''}
  ${S.plans.length ? `<h2>${t('myPlans')}</h2>${S.plans.slice(0, 3).map(planCard).join('')}` : `<div class="glass card"><div class="empty"><div class="big">📋</div>${t('noPlans')}<div style="margin-top:12px"><button class="btn pur" data-a="newPlan">${t('newPlan')}</button></div></div></div>`}`;
}

/* ---------- TRAIN ---------- */
function planMuscles(p) { const m = {}; p.items.forEach(i => { const k = exOf(i.ex).m; m[k] = (m[k] || 0) + 1; }); return Object.keys(m).slice(0, 3).map(mName).join(' · '); }
function planCard(p) { return `<div class="glass card"><div class="row between"><div class="grow"><h3 class="ell">${esc(p.name)}</h3><div class="mut sm">${N(p.items.length)} ${t('exCount')}${p.items.length ? ' · ' + planMuscles(p) : ''}</div></div><button class="btn pri sm3" data-a="startPlan" data-id="${p.id}">${t('start')}</button></div><div class="row" style="margin-top:10px"><button class="btn gl sm3" data-a="editPlan" data-id="${p.id}">${t('edit')}</button><button class="btn danger sm3" data-a="delPlan" data-id="${p.id}">${I('trash')}</button></div></div>`; }
function vTrain() {
  if (S.active && ui.live) return vLive();
  if (ui.draft) return vPlanEdit();
  return `<h1>${t('train')}</h1>
  ${S.active ? `<div class="glass card" style="border-color:rgba(94,242,160,.5)"><div class="row between"><div><span class="pill g">● ${t('inProgress')}</span><h3 style="margin-top:6px">${esc(S.active.name)}</h3></div><button class="btn pri" data-a="resume">${t('resume')}</button></div></div>` : `<button class="btn pri block" style="margin-bottom:14px" data-a="startEmpty">${I('play')} ${t('startEmpty')}</button>`}
  <div class="row between"><h2>${t('myPlans')}</h2><button class="btn pur sm3" data-a="newPlan">${I('plus')} ${t('newPlan')}</button></div>
  ${S.plans.length ? S.plans.map(planCard).join('') : `<div class="glass card"><div class="empty"><div class="big">📋</div>${t('noPlans')}</div></div>`}
  ${S.history.length ? `<div class="row between"><h2>${t('history')}</h2><button class="btn gl sm3" data-a="histList">${t('all')}</button></div>${S.history.slice(-3).reverse().map(histCard).join('')}` : ''}`;
}
const volOf = h => h.items.reduce((a, it) => a + it.sets.reduce((b, s) => b + s.w * s.r, 0), 0);
const setsOf = h => h.items.reduce((a, it) => a + it.sets.length, 0);
const durTxt = s => s < 60 ? N(s) + ' ' + t('sec') : N(Math.round(s / 60)) + ' ' + t('min');
function histCard(h) {
  return `<button class="glass card tight" style="display:block;width:100%;text-align:start" data-a="hist" data-id="${h.id}"><div class="row between"><h3 class="ell">${esc(h.name)}</h3><span class="mut xs">${tfmt(h.date, { weekday: 'short', day: 'numeric', month: 'short' })}</span></div><div class="mut sm">${N(setsOf(h))} ${t('sets')} · ${N(Math.round(volOf(h)))} ${t('kg')} · ${durTxt(h.dur)}</div>
  <div class="mut xs ell" style="margin-top:4px">${h.items.map(it => esc(exName(exOf(it.ex)))).join(' • ')}</div></button>`;
}
function newItem(id) {
  const ls = lastSets(id); const sets = ls ? ls.map(s => ({ w: s.w, r: s.r, rest: s.rest || 90, done: false })) : [0, 1, 2].map(() => ({ w: 0, r: 10, rest: 90, done: false }));
  return { ex: id, sets };
}
const cur = m => m === 'live' ? S.active : ui.draft;
function cardHTML(it, i, mode) {
  const e = exOf(it.ex); const live = mode === 'live';
  return `<div class="glass exc" data-m="${mode}" data-ix="${i}"><div class="row between"><div class="row grow" style="min-width:0"><div class="thumb" data-a="exinfo" data-id="${e.id}">${thumb(e.m)}</div><div class="grow"><h3 class="ell">${esc(exName(e))}</h3><div class="mut xs">${mName(e.m)} · ${qName(e.q)}</div></div></div><button class="ibtn gb sm2" data-a="rmEx" data-m="${mode}" data-i="${i}">${I('trash')}</button></div>
  <div class="setrow head ${live ? '' : 'plan'}"><span>#</span><span>${t('weight')} (${t('kg')})</span><span>${t('reps')}</span><span>${t('rest')}</span>${live ? '<span></span>' : ''}</div>
  ${it.sets.map((s, j) => `<div class="setrow ${live ? '' : 'plan'} ${s.done ? 'done' : ''}"><button class="setn" data-a="setOpt" data-m="${mode}" data-x="${i}" data-y="${j}">${N(j + 1)}</button><input class="sin" type="number" inputmode="decimal" step="0.5" min="0" value="${s.w || ''}" placeholder="0" data-i="w" data-m="${mode}" data-x="${i}" data-y="${j}"><input class="sin" type="number" inputmode="numeric" min="0" value="${s.r || ''}" placeholder="0" data-i="r" data-m="${mode}" data-x="${i}" data-y="${j}"><button class="restb num" data-a="rest" data-m="${mode}" data-x="${i}" data-y="${j}">${fmt(s.rest)}</button>${live ? `<button class="chk ${s.done ? 'on' : ''}" data-a="chk" data-x="${i}" data-y="${j}"><svg viewBox="0 0 24 24"><path d="${ic.check}"/></svg></button>` : ''}</div>`).join('')}
  <div class="row" style="margin-top:10px"><button class="btn gl sm3 grow" data-a="addSet" data-m="${mode}" data-i="${i}">${t('addSet')}</button><button class="btn gl sm3 grow" data-a="rmSet" data-m="${mode}" data-i="${i}">${t('rmSet')}</button></div></div>`;
}
function itemsHTML(obj, mode) {
  if (!obj.items.length) return `<div class="glass card"><div class="empty"><div class="big">🏋️</div>${t('addExFirst')}</div></div>`;
  return obj.items.map((it, i) => cardHTML(it, i, mode)).join('');
}
function refreshCard(mode, i) {
  const o = cur(mode); const el = document.querySelector(`.exc[data-m="${mode}"][data-ix="${i}"]`);
  if (el && o.items[i]) el.outerHTML = cardHTML(o.items[i], i, mode); else renderView(false);
  liveStat();
}
function vPlanEdit() {
  const d = ui.draft;
  return `<div class="back-row"><button class="ibtn glass" data-a="draftBack">${I('back')}</button><h1>${d.isNew ? t('newPlan') : t('edit')}</h1></div>
  <label class="f">${t('planName')}</label><input class="inp" id="planName" value="${esc(d.name)}" placeholder="${t('planNamePh')}" data-i="pname" style="margin-bottom:14px">
  ${itemsHTML(d, 'plan')}<button class="btn gl block" data-a="pick" data-m="plan" style="margin-bottom:10px">${I('plus')} ${t('addEx')}</button><button class="btn pri block" data-a="savePlan">${t('savePlan')}</button>`;
}
function vLive() {
  const a = S.active;
  return `<div class="back-row"><button class="ibtn glass" data-a="liveBack">${I('back')}</button><div class="grow"><h1 class="ell">${esc(a.name)}</h1><div class="mut sm num" id="elapsed"></div></div></div>
  ${itemsHTML(a, 'live')}<button class="btn gl block" data-a="pick" data-m="live" style="margin-bottom:10px">${I('plus')} ${t('addEx')}</button>
  <button class="btn pri block" data-a="finish">${t('finish')}</button><button class="btn danger block" style="margin-top:10px" data-a="discard">${t('discard')}</button>`;
}
function liveStat() { const e = $('#elapsed'); if (e && S.active) { const ns = S.active.items.reduce((x, it) => x + it.sets.filter(s => s.done).length, 0); e.textContent = fmt((Date.now() - S.active.start) / 1000) + ' · ' + N(ns) + ' ' + t('sets') + ' ✓'; } }
setInterval(liveStat, 1000);

function startWorkout(name, items) { S.active = { id: uid(), name, start: Date.now(), items: JSON.parse(JSON.stringify(items)) }; S.active.items.forEach(it => it.sets.forEach(s => s.done = false)); ui.live = true; ui.tab = 'train'; ui.hsub = null; save(); requestWake(); markNav(); placeInd(false); renderView('fwd'); liveStat(); }
function finishWorkout() {
  const a = S.active; const items = a.items.map(it => ({ ex: it.ex, sets: it.sets.filter(s => s.done && (s.r > 0)).map(s => ({ w: +s.w || 0, r: +s.r || 0, rest: s.rest })) })).filter(it => it.sets.length);
  if (!items.length) { toast(t('noSets')); return; }
  const prs = []; items.forEach(it => { const prev = bestW(it.ex); const mx = Math.max(...it.sets.map(s => s.w)); if (mx > 0 && mx > prev) prs.push({ ex: it.ex, w: mx }); });
  const rec = { id: a.id, date: new Date().toISOString(), name: a.name, dur: Math.round((Date.now() - a.start) / 1000), items };
  S.history.push(rec); S.active = null; ui.live = false; S.timer = null; saveNow(); requestWake(); renderTbar();
  const vol = volOf(rec), ns = setsOf(rec);
  openSheet(`<div class="grab"></div><div class="empty"><div class="big">🎉</div><h2 style="margin:0">${t('greatJob')}</h2></div><div class="grid3"><div class="glass stat"><b class="num">${N(ns)}</b><span>${t('sets')}</span></div><div class="glass stat"><b class="num g">${N(Math.round(vol))}</b><span>${t('kg')} ${t('vol')}</span></div><div class="glass stat"><b class="num p">${N(Math.round(rec.dur / 60))}</b><span>${t('min')}</span></div></div>
  ${prs.length ? `<h2>🏆 ${t('newPR')}</h2>${prs.map(p => `<div class="glass card tight row between"><span>${esc(exName(exOf(p.ex)))}</span><b class="g num">${N(p.w)} ${t('kg')}</b></div>`).join('')}` : ''}<button class="btn pri block" style="margin-top:14px" data-a="close">${t('done')}</button>`, 'done');
  renderView('back');
}

/* exercise picker */
function pickList() {
  const q = ui.pickQ.trim().toLowerCase(); const o = cur(ui.pickMode); const have = new Set(o ? o.items.map(i => i.ex) : []);
  const list = EXALL.filter(e => (ui.pickM === 'all' || e.m === ui.pickM) && (!q || e.ar.includes(q) || e.en.toLowerCase().includes(q)));
  return list.slice(0, 80).map(e => `<button class="exrow glass" data-a="pickAdd" data-id="${e.id}"><div class="thumb">${thumb(e.m)}</div><div class="grow"><b class="ell" style="display:block">${esc(exName(e))}</b><span class="mut xs">${mName(e.m)} · ${qName(e.q)}</span></div>${have.has(e.id) ? `<span class="g">${I('check')}</span>` : `<span class="g">${I('plus')}</span>`}</button>`).join('') || `<div class="empty">${t('noExFound')}</div>`;
}
function openPicker(mode) {
  ui.pickMode = mode; ui.pickQ = ''; ui.pickM = 'all';
  openSheet(`<div class="grab"></div><div class="row between"><h2 style="margin:4px 0">${t('addEx')}</h2><button class="btn pri sm3" data-a="close">${t('done')}</button></div><div class="glass search">${I('search')}<input id="pickQ" placeholder="${t('search')}" data-i="pickQ"></div>
  <div class="chips" id="pickChips">${chipsM('pickM', ui.pickM)}</div><div id="pickRes">${pickList()}</div>`, 'pick');
}
function chipsM(act, on) { return `<button class="chip ${on === 'all' ? 'on' : ''}" data-a="${act}" data-v="all">${t('all')}</button>` + Object.keys(D.MUSCLES).map(k => `<button class="chip ${on === k ? 'on' : ''}" data-a="${act}" data-v="${k}">${mName(k)}</button>`).join(''); }

/* ---------- EXERCISES ---------- */
function exList() {
  const q = ui.exQ.trim().toLowerCase();
  const list = EXALL.filter(e => (ui.exM === 'all' || e.m === ui.exM) && (ui.exE === 'all' || e.q === ui.exE) && (!q || e.ar.includes(q) || e.en.toLowerCase().includes(q)));
  return { list, html: list.slice(0, ui.exN).map(e => `<button class="exrow glass" data-a="exinfo" data-id="${e.id}"><div class="thumb">${thumb(e.m)}</div><div class="grow"><b class="ell" style="display:block">${esc(exName(e))}</b><span class="mut xs">${mName(e.m)} · ${qName(e.q)}</span></div>${bestW(e.id) ? `<span class="pill g num">${N(bestW(e.id))} ${t('kg')}</span>` : ''}</button>`).join('') || `<div class="empty"><div class="big">🔍</div>${t('noExFound')}</div>` };
}
function vEx() {
  const r = exList();
  return `<div class="row between"><h1>${t('ex')}</h1><button class="btn gl sm3" data-a="customEx">${I('plus')} ${t('customEx')}</button></div><div class="mut sm">${N(EXALL.length)} ${t('exCount')}</div>
  <div class="glass search">${I('search')}<input id="exQ" value="${esc(ui.exQ)}" placeholder="${t('search')}" data-i="exQ"></div>
  <div class="chips">${chipsM('exM', ui.exM)}</div>
  <div class="chips"><button class="chip ${ui.exE === 'all' ? 'on' : ''}" data-a="exE" data-v="all">${t('all')}</button>${Object.keys(D.EQUIP).map(k => `<button class="chip ${ui.exE === k ? 'on' : ''}" data-a="exE" data-v="${k}">${qName(k)}</button>`).join('')}</div>
  <div id="exRes">${r.html}${r.list.length > ui.exN ? `<button class="btn gl block" data-a="exMore">${t('more50')} (${N(r.list.length - ui.exN)})</button>` : ''}</div>`;
}
function exSheet(id) {
  const e = exOf(id); const tips = D.TIPS[e.m] || D.TIPS.full; const ls = lastSets(id); const bw = bestW(id);
  return `<div class="grab"></div><div class="row between"><div class="grow"><h2 style="margin:4px 0 0">${esc(exName(e))}</h2><div class="mut sm">${esc(isAr() ? e.en : e.ar)}</div></div><button class="ibtn gb sm2" data-a="close">${I('x')}</button></div>
  <div class="mapwrap" style="margin:12px 0">${bodySVG([e.m], e.s)}<div class="row" style="justify-content:center;gap:16px;margin-top:6px;flex-wrap:wrap"><span class="sm"><b class="g">●</b> ${t('primary')}: ${mName(e.m)}</span>${e.s.length ? `<span class="sm"><b class="p">●</b> ${t('secondary')}: ${e.s.map(mName).join('، ')}</span>` : ''}</div></div>
  <div class="row" style="margin-bottom:6px"><span class="pill">${qName(e.q)}</span>${bw ? `<span class="pill g num">${t('myBest')}: ${N(bw)} ${t('kg')}</span>` : ''}</div>
  ${ls ? `<div class="mut sm num">${t('lastTime')}: ${ls.map(s => N(s.w) + '×' + N(s.r)).join('  ·  ')}</div>` : `<div class="faint sm">${t('noHist')}</div>`}
  <h2>${t('howto')}</h2>${tips.map((x, i) => `<div class="tip"><i>${N(i + 1)}</i><span>${L(x)}</span></div>`).join('')}
  <h2>${t('video')}</h2><div id="vbox">${videoBoxInit(e)}</div>
  <div class="col" style="margin-top:18px">${S.active ? `<button class="btn pri block" data-a="addToLive" data-id="${id}">${t('addToWorkout')}</button>` : ''}${S.plans.length ? `<button class="btn pur block" data-a="addToPlanMenu" data-id="${id}">${t('addToPlan')}</button>` : ''}</div>`;
}
function vidUrl(id) { const b = (S.videoBase || '').trim().replace(/\/+$/, ''); return b ? b + '/' + id + '.mp4' : ''; }
async function vidCache() { try { return await caches.open('gymawy-videos'); } catch (e) { return null; } }
function videoBoxInit(e) { setTimeout(() => videoBoxLoad(e), 0); return `<div class="mut sm">…</div>`; }
async function videoBoxLoad(e) {
  const box = $('#vbox'); if (!box) return; const url = vidUrl(e.id); let cached = false, c = await vidCache();
  if (c && url) { try { cached = !!(await c.match(url)); } catch (er) {} }
  if (cached) { try { const r = await c.match(url); const b = await r.blob(); box.innerHTML = `<video controls playsinline loop muted autoplay src="${URL.createObjectURL(b)}"></video><div class="g xs" style="margin-top:6px">✓ ${t('vSaved')}</div>`; } catch (er) { box.innerHTML = ''; } return; }
  if (!url) { box.innerHTML = `<div class="glass card tight mut sm">${I('cloud')} ${t('vNone')}</div>`; return; }
  box.innerHTML = `<div class="row"><button class="btn pur grow" data-a="vplay" data-id="${e.id}">${I('play')} ${t('vPlay')}</button><button class="btn gl grow" data-a="vdl" data-id="${e.id}">${I('dl')} ${t('vDown')}</button></div>`;
}
async function downloadVideos(ids, onProg) {
  const c = await vidCache(); if (!c) { toast(t('vFail')); return 0; } let ok = 0;
  for (let i = 0; i < ids.length; i++) { const u = vidUrl(ids[i]); if (!u) break; try { const r = await fetch(u); if (r.ok) { await c.put(u, r); ok++; } } catch (e) {} onProg && onProg(i + 1, ids.length); }
  return ok;
}

/* ---------- FOOD ---------- */
const foodAll = () => D.FOODS.concat(S.customFoods);
const foodOf = id => foodAll().find(f => f.id === id);
const fName = f => isAr() ? f.ar : f.en;
function foodList() {
  const q = ui.fQ.trim().toLowerCase(); let l = foodAll().filter(f => (ui.fC === 'all' || f.c === ui.fC) && (!q || f.ar.includes(q) || f.en.toLowerCase().includes(q)));
  const key = { k: 'k', p: 'p', c: 'cb', f: 'f' }[ui.fS]; return l.slice().sort((a, b) => b[key] - a[key]);
}
function foodRows(l, n, act = 'foodPick') {
  return l.slice(0, n).map(f => `<button class="foodrow glass" data-a="${act}" data-id="${f.id}"><div class="femo">${f.e || '🍽️'}</div><div class="grow"><b class="ell" style="display:block">${esc(fName(f))}</b><div class="mac num ltr"><span>P ${N(f.p)}</span><span>C ${N(f.cb)}</span><span>F ${N(f.f)}</span></div></div><div style="text-align:end"><b class="num">${N(Math.round(f.k))}</b><div class="xs mut">${t('kcalShort')}</div></div></button>`).join('');
}
function vFood() {
  const day = ui.day; const ents = S.food[day] || []; const tot = dayTotals(day); const g = S.goals; const left = g.kcal - tot.k;
  const bar = (v, mx, col) => `<div class="mbar"><i style="width:${Math.min(100, v / mx * 100)}%;background:${col}"></i></div>`;
  const dayLabel = day === today() ? t('today') : tfmt(day + 'T12:00', { weekday: 'short', day: 'numeric', month: 'short' });
  return `<h1>${t('food')}</h1>
  <div class="row between" style="margin-bottom:10px"><button class="ibtn glass" data-a="dayMove" data-d="-1" style="${isAr() ? 'transform:scaleX(-1)' : ''}">${I('back')}</button><b>${dayLabel}</b><button class="ibtn glass" data-a="dayMove" data-d="1" style="${isAr() ? '' : 'transform:scaleX(-1)'}">${I('back')}</button></div>
  <div class="glass card"><div class="row between"><div><div class="mut sm">${t('eaten')}</div><div style="font-size:34px;font-weight:800" class="num">${N(Math.round(tot.k))}<span class="mut sm ltr"> / ${N(g.kcal)}</span></div></div><div style="text-align:end"><div class="mut sm">${left >= 0 ? t('left') : '+'}</div><b class="num ${left >= 0 ? 'g' : 'p'}" style="font-size:22px">${N(Math.abs(Math.round(left)))}</b></div></div>
  <div class="mbar" style="margin:10px 0 14px"><i style="width:${Math.min(100, tot.k / g.kcal * 100)}%;background:linear-gradient(90deg,var(--p),var(--g))"></i></div>
  <div class="col" style="gap:9px"><div><div class="row between xs"><span class="g">${t('protein')}</span><span class="num ltr">${N(Math.round(tot.p))} / ${N(g.p)}g</span></div>${bar(tot.p, g.p, 'var(--g)')}</div><div><div class="row between xs"><span class="p">${t('carbs')}</span><span class="num ltr">${N(Math.round(tot.c))} / ${N(g.c)}g</span></div>${bar(tot.c, g.c, 'var(--p)')}</div><div><div class="row between xs"><span style="color:var(--warn)">${t('fat')}</span><span class="num ltr">${N(Math.round(tot.f))} / ${N(g.f)}g</span></div>${bar(tot.f, g.f, 'var(--warn)')}</div></div></div>
  <div class="row"><button class="btn pri grow" data-a="foodBrowse">${I('plus')} ${t('addFood')}</button><button class="btn gl grow" data-a="calc">${t('calc')}</button></div>
  <h2>${t('mealTotal')}</h2>
  ${ents.length ? ents.map((e, i) => { const f = foodOf(e.id); if (!f) return ''; const m = e.g / 100; return `<div class="foodrow glass"><div class="femo">${f.e || '🍽️'}</div><div class="grow"><b class="ell" style="display:block">${esc(fName(f))}</b><div class="mut xs num ltr">${N(e.g)} g · P ${N(rnd(f.p * m))} · C ${N(rnd(f.cb * m))} · F ${N(rnd(f.f * m))}</div></div><b class="num">${N(Math.round(f.k * m))}</b><button class="ibtn gb sm2" data-a="foodDel" data-i="${i}">${I('x')}</button></div>`; }).join('') : `<div class="glass card"><div class="empty"><div class="big">🍽️</div>${t('noFood')}</div></div>`}
  <div class="glass card" style="margin-top:14px"><h3>${t('guideT')}</h3><p class="mut sm" style="margin:8px 0 0">${L(T.guide)}</p></div>`;
}
function foodBrowse() {
  ui.fQ = ''; ui.fC = 'all'; ui.fS = 'p'; ui.fN = 40;
  openSheet(`<div class="grab"></div><div class="row between"><h2 style="margin:4px 0">${t('addFood')}</h2><button class="ibtn gb sm2" data-a="close">${I('x')}</button></div><div class="glass search">${I('search')}<input id="fQ" placeholder="${t('search')}" data-i="fQ"></div>
  <div id="fBrowse">${fBrowseInner()}</div>`, 'food');
}
function fBrowseInner() {
  const l = foodList();
  return `<div class="chips"><button class="chip ${ui.fC === 'all' ? 'on' : ''}" data-a="fC" data-v="all">${t('all')}</button>${Object.keys(D.CATS).map(k => `<button class="chip ${ui.fC === k ? 'on' : ''}" data-a="fC" data-v="${k}">${L(D.CATS[k])}</button>`).join('')}</div>
  <div class="chips" style="padding-top:0"><span class="mut xs" style="align-self:center">${t('sortBy')}:</span>${[['k', t('kcalShort')], ['p', t('protein')], ['c', t('carbs')], ['f', t('fat')]].map(([k, n]) => `<button class="chip ${ui.fS === k ? 'on' : ''}" data-a="fS" data-v="${k}">${n}</button>`).join('')}</div>
  <div class="mut xs" style="margin-bottom:6px">${t('per100')}</div><div>${foodRows(l, ui.fN)}</div>${l.length > ui.fN ? `<button class="btn gl block" data-a="fMore">${t('more50')}</button>` : ''}<button class="btn gl block sm3" style="margin-top:8px" data-a="customFood">${I('plus')} ${t('customFood')}</button>`;
}
function foodAmount(id) {
  const f = foodOf(id); const sv = f.sv || [100, t('perServ'), t('perServ')];
  openSheet(`<div class="grab"></div><div class="row"><div class="femo">${f.e || '🍽️'}</div><div class="grow"><h2 style="margin:0">${esc(fName(f))}</h2><div class="mut sm num ltr">${N(f.k)} ${t('kcalShort')} · P ${N(f.p)} · C ${N(f.cb)} · F ${N(f.f)} / 100g</div></div></div>
  <label class="f">${t('grams')}</label><input class="inp" id="gIn" type="number" inputmode="decimal" value="${sv[0]}" data-i="gIn" data-id="${id}"><div class="chips" style="margin-top:8px">${[50, 100, 150, 200, 300].map(g => `<button class="chip" data-a="gSet" data-g="${g}">${N(g)}g</button>`).join('')}<button class="chip" data-a="gSet" data-g="${sv[0]}">1 ${isAr() ? sv[1] : sv[2]} (${N(sv[0])}g)</button></div>
  <div class="glass card tight" id="gPrev" style="margin-top:6px"></div><button class="btn pri block" data-a="foodAdd" data-id="${id}">${t('addFood')}</button>`, 'amount'); gPrev(id);
}
function gPrev(id) { const f = foodOf(id), g = +($('#gIn') || {}).value || 0, m = g / 100; const el = $('#gPrev'); if (el) el.innerHTML = `<div class="row between"><b class="num" style="font-size:20px">${N(Math.round(f.k * m))} ${t('kcalShort')}</b>${macroLine({ p: f.p * m, c: f.cb * m, f: f.f * m })}</div>`; }
function calcSheet() {
  const p = S.profile; const lastB = S.body[S.body.length - 1] || {};
  openSheet(`<div class="grab"></div><div class="row between"><h2 style="margin:4px 0">${t('calc')}</h2><button class="ibtn gb sm2" data-a="close">${I('x')}</button></div>
  <div class="grid2"><div><label class="f">${t('sex')}</label><select class="inp" id="cSex"><option value="m" ${p.sex === 'm' ? 'selected' : ''}>${t('male')}</option><option value="f" ${p.sex === 'f' ? 'selected' : ''}>${t('female')}</option></select></div><div><label class="f">${t('age')}</label><input class="inp" id="cAge" type="number" inputmode="numeric" value="${p.age}"></div>
  <div><label class="f">${t('bodyW')}</label><input class="inp" id="cW" type="number" inputmode="decimal" value="${lastB.w || ''}"></div><div><label class="f">${t('height')}</label><input class="inp" id="cH" type="number" inputmode="numeric" value="${lastB.h || ''}"></div></div>
  <label class="f">${t('activity')}</label><select class="inp" id="cAct">${[[1.2, 'a1'], [1.375, 'a2'], [1.55, 'a3'], [1.725, 'a4']].map(([v, k]) => `<option value="${v}" ${+p.act === v ? 'selected' : ''}>${t(k)}</option>`).join('')}</select>
  <label class="f">${t('goal')}</label><select class="inp" id="cGoal"><option value="cut" ${p.goal === 'cut' ? 'selected' : ''}>${t('gCut')}</option><option value="keep" ${p.goal === 'keep' ? 'selected' : ''}>${t('gKeep')}</option><option value="bulk" ${p.goal === 'bulk' ? 'selected' : ''}>${t('gBulk')}</option></select>
  <button class="btn pur block" style="margin-top:14px" data-a="calcGo">${t('calc')}</button><div id="cRes"></div>`, 'calc');
}
function calcGo() {
  const sex = $('#cSex').value, age = +$('#cAge').value, w = +$('#cW').value, h = +$('#cH').value, act = +$('#cAct').value, goal = $('#cGoal').value;
  if (!(age > 0 && w > 0 && h > 0)) { toast(t('noData')); return; }
  S.profile = { sex, age, act, goal };
  const bmr = 10 * w + 6.25 * h - 5 * age + (sex === 'm' ? 5 : -161); let k = bmr * act; k += goal === 'cut' ? -450 : goal === 'bulk' ? 350 : 0; k = Math.round(k / 10) * 10;
  const p = Math.round(w * (goal === 'cut' ? 2.2 : 1.9)), f = Math.round(w * 0.9), c = Math.max(0, Math.round((k - p * 4 - f * 9) / 4));
  $('#cRes').innerHTML = `<div class="glass card" style="margin-top:14px"><h3>${t('suggested')}</h3><div style="font-size:34px;font-weight:800" class="num g">${N(k)} <span class="mut sm">${t('kcal')}</span></div>${macroLine({ p, c, f })}<button class="btn pri block" style="margin-top:12px" data-a="calcApply" data-k="${k}" data-p="${p}" data-c="${c}" data-f="${f}">${t('apply')}</button></div>`; save();
}

/* ---------- PROGRESS ---------- */
function lineChart(pts) {
  if (!pts.length) return `<div class="empty sm">${t('noData')}</div>`;
  const W = 320, H = 150, pl = 30, pr = 10, pt = 12, pb = 22; const ys = pts.map(p => p.y); let mn = Math.min(...ys), mx = Math.max(...ys); if (mn === mx) { mn -= 1; mx += 1; } const pad = (mx - mn) * .15; mn -= pad; mx += pad;
  const X = i => pts.length === 1 ? (W + pl - pr) / 2 : pl + i / (pts.length - 1) * (W - pl - pr), Y = v => pt + (1 - (v - mn) / (mx - mn)) * (H - pt - pb);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join('');
  const area = pts.length > 1 ? d + `L${X(pts.length - 1)} ${H - pb}L${X(0)} ${H - pb}Z` : '';
  return `<svg class="chart" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ef2a0" stop-opacity=".35"/><stop offset="1" stop-color="#5ef2a0" stop-opacity="0"/></linearGradient></defs>
  ${[0, .5, 1].map(f => { const v = mn + (mx - mn) * f, y = Y(v); return `<line x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${pl - 4}" y="${y + 3}" text-anchor="end">${rnd(v, 1)}</text>`; }).join('')}
  ${area ? `<path d="${area}" fill="url(#cg)"/><path d="${d}" fill="none" stroke="#5ef2a0" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>` : ''}${pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.y)}" r="3.4" fill="var(--bg)" stroke="#b69bff" stroke-width="2"/>`).join('')}
  <text x="${pl}" y="${H - 5}">${esc(pts[0].l)}</text><text x="${W - pr}" y="${H - 5}" text-anchor="end">${esc(pts[pts.length - 1].l)}</text></svg>`;
}
const dl = d => tfmt(d, { day: 'numeric', month: 'short' });
function vProg() {
  if (ui.hsub === 'list') return vHistList();
  if (ui.hsub && ui.hsub.id) return vHistDetail(ui.hsub.id);
  const body = S.body; const last = body[body.length - 1]; const first = body[0]; const bmi = last && last.h ? last.w / Math.pow(last.h / 100, 2) : 0;
  const totVol = S.history.reduce((a, h) => a + volOf(h), 0);
  const eid = ui.progEx; let exPts = [];
  if (eid) exPts = S.history.map(h => { const it = h.items.find(x => x.ex === eid); if (!it) return null; return { y: Math.max(...it.sets.map(s => s.w)), l: dl(h.date), r: Math.max(...it.sets.map(s => e1rm(s.w, s.r))) }; }).filter(Boolean);
  return `<h1>${t('prog')}</h1>
  <div class="grid3" style="margin-bottom:14px"><div class="glass stat"><b class="num">${N(S.history.length)}</b><span>${t('workouts')}</span></div><div class="glass stat"><b class="g num">${N(Math.round(totVol / 1000 * 10) / 10)}k</b><span>${t('totalVol')} (${t('kg')})</span></div><div class="glass stat"><b class="p num">${N(streak())}</b><span>${t('streak')}</span></div></div>
  <button class="glass card row between" style="width:100%;text-align:start" data-a="histList"><div class="row"><span class="g">${I('hist')}</span><div><h3>${t('history')}</h3><div class="mut sm">${S.history.length ? N(S.history.length) + ' ' + t('workouts') : t('emptyHist')}</div></div></div><span class="mut" style="${isAr() ? '' : 'transform:scaleX(-1)'}">${I('back')}</span></button>
  <div class="glass card"><div class="row between"><h3>${t('weightLog')}</h3>${last ? `<b class="num"><span class="g">${N(last.w)}</span> ${t('kg')}</b>` : ''}</div>
  ${lineChart(body.map(b => ({ y: b.w, l: dl(b.ts || b.d) })))}
  ${last ? `<div class="grid3" style="margin-top:10px"><div class="sm mut">${t('height')}<br><b class="num" style="color:var(--tx)">${last.h ? N(last.h) : '—'}</b></div><div class="sm mut">${t('bmi')}<br><b class="num" style="color:var(--tx)">${bmi ? N(rnd(bmi, 1)) : '—'}</b></div><div class="sm mut">${t('change')}<br><b class="num ${last.w - first.w <= 0 ? 'g' : 'p'}">${N(rnd(last.w - first.w, 1))} ${t('kg')}</b></div></div>` : ''}
  <div class="grid2" style="margin-top:12px"><div><label class="f" style="margin-top:0">${t('bodyW')}</label><input class="inp" id="bW" type="number" inputmode="decimal" step="0.1" value="${last ? last.w : ''}"></div><div><label class="f" style="margin-top:0">${t('height')}</label><input class="inp" id="bH" type="number" inputmode="numeric" value="${last && last.h || ''}"></div></div><button class="btn pur block" style="margin-top:10px" data-a="bodyAdd">${t('addEntry')}</button>
  ${body.length ? `<div style="margin-top:12px">${body.slice(-6).map((b, k, arr) => { const ix = body.length - arr.length + k; return { b, ix }; }).reverse().map(({ b, ix }) => `<div class="row between sm" style="padding:6px 0;border-top:1px solid var(--line)"><span class="mut">${tfmt(b.ts || b.d, { day: 'numeric', month: 'short', hour: b.ts ? '2-digit' : undefined, minute: b.ts ? '2-digit' : undefined })}</span><b class="num">${N(b.w)} ${t('kg')}${b.h ? ' · ' + N(b.h) + ' cm' : ''}</b><button class="ibtn gb sm2" data-a="bodyDel" data-i="${ix}">${I('x')}</button></div>`).join('')}</div>` : ''}</div>
  <div class="glass card"><div class="row between"><h3>${t('exProg')}</h3><button class="btn gl sm3" data-a="progPick">${eid ? esc(exName(exOf(eid))) : t('pickEx')}</button></div>
  ${eid ? `${lineChart(exPts)}${exPts.length ? `<div class="row between sm mut" style="margin-top:8px"><span>${t('myBest')}: <b class="g num">${N(bestW(eid))} ${t('kg')}</b></span><span>${t('best1rm')}: <b class="num" style="color:var(--tx)">${N(Math.round(Math.max(...exPts.map(p => p.r))))}</b></span></div>` : ''}` : ''}</div>`;
}
function vHistList() {
  const hs = S.history.slice().reverse(); let cur = ''; let out = '';
  hs.forEach(h => { const k = tfmt(h.date, { month: 'long', year: 'numeric' }); if (k !== cur) { cur = k; out += `<div class="hist-day">${k}</div>`; } out += histCard(h); });
  return `<div class="back-row"><button class="ibtn glass" data-a="histBack">${I('back')}</button><h1>${t('history')}</h1></div>${out || `<div class="glass card"><div class="empty"><div class="big">📈</div>${t('emptyHist')}</div></div>`}`;
}
function vHistDetail(id) {
  const h = S.history.find(x => x.id === id); if (!h) return `<div class="empty">${t('noData')}</div>`;
  return `<div class="back-row"><button class="ibtn glass" data-a="histBack">${I('back')}</button><div class="grow"><h1 class="ell">${esc(h.name)}</h1><div class="mut sm">${tfmt(h.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · ${new Date(h.date).toLocaleTimeString(loc(), { hour: '2-digit', minute: '2-digit' })}</div></div></div>
  <div class="grid3" style="margin-bottom:14px"><div class="glass stat"><b class="num p">${durTxt(h.dur)}</b><span>${X('المدة', 'Duration')}</span></div><div class="glass stat"><b class="num">${N(setsOf(h))}</b><span>${t('sets')}</span></div><div class="glass stat"><b class="num g">${N(Math.round(volOf(h)))}</b><span>${t('kg')} ${t('vol')}</span></div></div>
  ${h.items.map(it => { const e = exOf(it.ex); const v = it.sets.reduce((a, s) => a + s.w * s.r, 0); const mx = Math.max(...it.sets.map(s => s.w));
    return `<div class="glass card"><div class="row"><div class="thumb">${thumb(e.m)}</div><div class="grow"><h3 class="ell">${esc(exName(e))}</h3><div class="mut xs">${mName(e.m)} · ${N(it.sets.length)} ${t('sets')} · ${N(Math.round(v))} ${t('kg')}</div></div></div>
    <div class="tbl h"><span>#</span><span>${t('weight')}</span><span>${t('reps')}</span><span>${t('rest')}</span></div>
    ${it.sets.map((s, j) => `<div class="tbl"><span class="setn" style="margin:auto;width:28px;height:28px">${N(j + 1)}</span><b class="${s.w === mx && mx > 0 ? 'g' : ''}">${N(s.w)} ${t('kg')}</b><b>${N(s.r)}</b><span class="mut">${s.rest ? fmt(s.rest) : '—'}</span></div>`).join('')}</div>`; }).join('')}
  <button class="btn pri block" data-a="repeatW" data-id="${h.id}">${I('play')} ${X('ابدأ نفس التمرين تاني', 'Start this workout again')}</button>`;
}

/* ---------- SETTINGS (overlay) ---------- */
function vMore() {
  const th = S.theme || 'dark';
  return `<h1 style="margin-top:0">${t('more')}</h1>
  <div class="glass card"><div class="row"><div class="logo" style="background:linear-gradient(135deg,#7c3aed,#22c55e);display:grid;place-items:center;color:#fff">${I('users')}</div><div class="grow"><h3>${t('rooms')} <span class="pill">${X('قريبًا', 'soon')}</span></h3><div class="mut sm">${t('roomsD')}</div></div></div><div class="mut xs" style="margin-top:8px">${t('roomsSoon')}</div></div>
  <div class="glass card"><label class="f" style="margin-top:0">${t('yourName')}</label><input class="inp" value="${esc(S.name)}" data-i="name" placeholder="${t('nameTake')}">
  <label class="f">${X('المظهر', 'Appearance')}</label><div class="seg"><button data-a="theme" data-v="dark" class="${th === 'dark' ? 'on' : ''}">${I('moon')} ${X('داكن', 'Dark')}</button><button data-a="theme" data-v="light" class="${th === 'light' ? 'on' : ''}">${I('sun')} ${X('فاتح', 'Light')}</button><button data-a="theme" data-v="auto" class="${th === 'auto' ? 'on' : ''}">${I('auto')} ${X('تلقائي', 'Auto')}</button></div>
  <label class="f">${t('lang')}</label><div class="seg"><button data-a="lang" data-v="ar" class="${isAr() ? 'on' : ''}">العربية</button><button data-a="lang" data-v="en" class="${!isAr() ? 'on' : ''}">English</button></div>
  <div class="row between" style="margin-top:14px"><span>${t('sound')}</span><button class="chip ${S.sound ? 'on' : ''}" data-a="sound">${S.sound ? 'ON' : 'OFF'}</button></div></div>
  <div class="glass card"><h3>${I('cloud')} ${t('videos')}</h3><p class="mut sm" style="margin:6px 0">${t('vHelp')}</p><label class="f">${t('vBase')}</label><input class="inp" dir="ltr" value="${esc(S.videoBase)}" data-i="vbase" placeholder="https://example.com/videos">
  <div class="row" style="margin-top:12px"><button class="btn pur sm3 grow" data-a="vPick">${t('vPick')}</button><button class="btn gl sm3 grow" data-a="vAll">${t('vAll')}</button></div><button class="btn danger sm3 block" style="margin-top:8px" data-a="vClear">${t('vClear')}</button><div class="mut xs" id="vstor" style="margin-top:8px"></div></div>
  <div class="glass card"><h3>${t('backup')}</h3><div class="row" style="margin-top:10px"><button class="btn gl sm3 grow" data-a="export">${t('export')}</button><button class="btn gl sm3 grow" data-a="import">${t('import')}</button></div><input type="file" id="impf" accept="application/json" hidden><button class="btn danger sm3 block" style="margin-top:10px" data-a="wipe">${t('wipe')}</button></div>
  <p class="faint xs" style="text-align:center;margin:26px 0 6px">${t('made')} Ziad Elmasri · Gymawy v${VER}</p>`;
}
async function storageInfo() { try { const e = await navigator.storage.estimate(); const el = $('#vstor'); if (el) el.textContent = t('storage') + ': ' + (e.usage / 1048576).toFixed(1) + ' MB'; } catch (e) {} }

/* ---------- events ---------- */
document.addEventListener('click', ev => { const el = ev.target.closest('[data-a]'); if (!el) return; const f = A[el.dataset.a]; if (f) f(el.dataset, el, ev); });
document.addEventListener('input', ev => {
  const el = ev.target; const i = el.dataset && el.dataset.i; if (!i) return;
  if (i === 'w' || i === 'r') { const o = cur(el.dataset.m); if (!o) return; const s = o.items[+el.dataset.x].sets[+el.dataset.y]; s[i] = el.value === '' ? 0 : +el.value; save(); }
  else if (i === 'pname') { ui.draft.name = el.value; }
  else if (i === 'name') { S.name = el.value; save(); }
  else if (i === 'vbase') { S.videoBase = el.value; save(); }
  else if (i === 'exQ') { ui.exQ = el.value; ui.exN = 50; const r = exList(); $('#exRes').innerHTML = r.html + (r.list.length > ui.exN ? `<button class="btn gl block" data-a="exMore">${t('more50')}</button>` : ''); }
  else if (i === 'pickQ') { ui.pickQ = el.value; $('#pickRes').innerHTML = pickList(); }
  else if (i === 'fQ') { ui.fQ = el.value; ui.fN = 40; $('#fBrowse').innerHTML = fBrowseInner(); }
  else if (i === 'gIn') gPrev(el.dataset.id);
});
document.addEventListener('change', ev => { if (ev.target.id === 'impf') importFile(ev.target.files[0]); });

const A = {
  goTab: d => go(d.t),
  close: () => closeSheet(),
  more: () => { ui.more ? closeMore() : openMore(); },
  timer: () => { openSheet(timerSheet(), 'timer'); tick(); },
  tpre: d => startTimer(+d.s, ''), tcustom: () => { const m = +$('#tmin').value || 0, s = +$('#tsec').value || 0; if (m * 60 + s > 0) startTimer(m * 60 + s, ''); },
  tadd: d => addTimer(+d.d), tstop: () => stopTimer(),
  startEmpty: () => startWorkout(X('تمرين ' + tfmt(new Date(), { weekday: 'long' }), 'Workout'), []),
  resume: () => { ui.live = true; if (ui.tab !== 'train') { go('train'); } else renderView('fwd'); liveStat(); },
  liveBack: () => { ui.live = false; page('back'); },
  newPlan: () => { ui.draft = { id: uid(), name: '', items: [], isNew: true }; if (ui.tab !== 'train') { ui.tab = 'train'; placeInd(false); } page('fwd'); },
  editPlan: d => { ui.draft = Object.assign(JSON.parse(JSON.stringify(S.plans.find(p => p.id === d.id))), { isNew: false }); page('fwd'); },
  delPlan: d => { if (confirm(t('confirmDel'))) { S.plans = S.plans.filter(p => p.id !== d.id); save(); renderView(false); } },
  draftBack: () => { ui.draft = null; page('back'); },
  savePlan: () => { const p = ui.draft; if (!p.items.length) { toast(t('addExFirst')); return; } p.name = (p.name || '').trim() || X('برنامج ' + (S.plans.length + 1), 'Plan ' + (S.plans.length + 1)); const o = JSON.parse(JSON.stringify(p)); delete o.isNew; o.items.forEach(it => it.sets.forEach(s => s.done = false)); const k = S.plans.findIndex(x => x.id === o.id); if (k >= 0) S.plans[k] = o; else S.plans.push(o); ui.draft = null; save(); toast(t('planSaved')); page('back'); },
  startPlan: d => { const p = S.plans.find(x => x.id === d.id); if (S.active && !confirm(t('confirmDiscard'))) return; startWorkout(p.name, p.items); },
  pick: d => openPicker(d.m),
  pickM: d => { ui.pickM = d.v; $('#pickChips').innerHTML = chipsM('pickM', ui.pickM); $('#pickRes').innerHTML = pickList(); },
  pickAdd: d => {
    const o = cur(ui.pickMode); if (!o) return;
    if (o.items.some(i => i.ex === d.id)) { toast(X('التمرين ده موجود بالفعل', 'Already added')); return; }
    o.items.push(newItem(d.id)); save(); toast(t('added') + ' ✓ ' + exName(exOf(d.id))); $('#pickRes').innerHTML = pickList(); renderView(false);
  },
  rmEx: d => { cur(d.m).items.splice(+d.i, 1); save(); renderView(false); },
  addSet: d => { const it = cur(d.m).items[+d.i]; const l = it.sets[it.sets.length - 1] || { w: 0, r: 10, rest: 90 }; it.sets.push({ w: l.w, r: l.r, rest: l.rest, done: false }); save(); refreshCard(d.m, +d.i); },
  rmSet: d => { const it = cur(d.m).items[+d.i]; if (it.sets.length > 1) { it.sets.pop(); save(); refreshCard(d.m, +d.i); } },
  chk: d => { const it = S.active.items[+d.x]; const s = it.sets[+d.y]; s.done = !s.done; save(); refreshCard('live', +d.x); if (s.done) startTimer(s.rest, exName(exOf(it.ex)) + ' · ' + t('set') + ' ' + N(+d.y + 1)); else if (S.timer) stopTimer(); },
  setOpt: d => {
    const it = cur(d.m).items[+d.x]; const j = +d.y, n = it.sets.length;
    openSheet(`<div class="grab"></div><h2 style="margin:4px 0 12px">${t('set')} ${N(j + 1)} <span class="mut sm">/ ${N(n)}</span></h2>
    ${j > 0 ? `<button class="optrow gb" data-a="setDo" data-k="up" data-m="${d.m}" data-x="${d.x}" data-y="${j}">${I('up')} ${X('حرّكها لفوق (تبقى مجموعة ' + j + ')', 'Move up (becomes set ' + j + ')')}</button>` : ''}
    ${j < n - 1 ? `<button class="optrow gb" data-a="setDo" data-k="down" data-m="${d.m}" data-x="${d.x}" data-y="${j}">${I('down')} ${X('حرّكها لتحت (تبقى مجموعة ' + (j + 2) + ')', 'Move down (becomes set ' + (j + 2) + ')')}</button>` : ''}
    <button class="optrow gb" data-a="setDo" data-k="dup" data-m="${d.m}" data-x="${d.x}" data-y="${j}">${I('copy')} ${X('انسخها كمجموعة جديدة', 'Duplicate set')}</button>
    ${n > 1 ? `<button class="optrow btn danger" data-a="setDo" data-k="del" data-m="${d.m}" data-x="${d.x}" data-y="${j}">${I('trash')} ${X('امسح المجموعة دي', 'Delete this set')}</button>` : ''}`, 'setopt');
  },
  setDo: d => {
    const it = cur(d.m).items[+d.x]; const j = +d.y; const s = it.sets;
    if (d.k === 'up' && j > 0) [s[j - 1], s[j]] = [s[j], s[j - 1]];
    else if (d.k === 'down' && j < s.length - 1) [s[j + 1], s[j]] = [s[j], s[j + 1]];
    else if (d.k === 'dup') s.splice(j + 1, 0, Object.assign({}, s[j], { done: false }));
    else if (d.k === 'del' && s.length > 1) s.splice(j, 1);
    save(); closeSheet(); refreshCard(d.m, +d.x);
  },
  rest: d => {
    const o = cur(d.m), it = o.items[+d.x], s = it.sets[+d.y]; const opts = [20, 30, 45, 60, 75, 90, 120, 150, 180, 240, 300];
    openSheet(`<div class="grab"></div><h2 style="margin:4px 0 10px">${t('restFor')} ${N(+d.y + 1)}</h2><div class="presets">${opts.map(v => `<button class="btn ${v === s.rest ? 'pri' : 'gl'}" data-a="setRest" data-m="${d.m}" data-x="${d.x}" data-y="${d.y}" data-v="${v}">${fmt(v)}</button>`).join('')}</div>
    <div class="row" style="margin-top:12px"><input id="rm" class="inp" type="number" inputmode="numeric" placeholder="${t('min')}" value="${Math.floor(s.rest / 60)}"><span>:</span><input id="rs" class="inp" type="number" inputmode="numeric" placeholder="${t('sec')}" value="${s.rest % 60}"></div>
    <button class="btn pur block" style="margin-top:10px" data-a="setRestC" data-m="${d.m}" data-x="${d.x}" data-y="${d.y}">${t('save')}</button><label class="row" style="margin-top:14px;gap:10px"><input type="checkbox" id="rall" style="width:20px;height:20px;accent-color:#22c55e"><span>${t('restAll')}</span></label>`, 'rest');
  },
  setRest: d => applyRest(d, +d.v), setRestC: d => applyRest(d, (+$('#rm').value || 0) * 60 + (+$('#rs').value || 0)),
  finish: () => { if (confirm(t('confirmFinish'))) finishWorkout(); },
  discard: () => { if (confirm(t('confirmDiscard'))) { S.active = null; ui.live = false; S.timer = null; save(); requestWake(); renderTbar(); page('back'); } },
  exinfo: d => { openSheet(exSheet(d.id), 'ex'); },
  exM: d => { ui.exM = d.v; ui.exN = 50; renderView(false); }, exE: d => { ui.exE = d.v; ui.exN = 50; renderView(false); }, exMore: () => { ui.exN += 60; renderView(false); },
  addToLive: d => { if (S.active.items.some(i => i.ex === d.id)) { toast(X('التمرين ده موجود بالفعل', 'Already added')); return; } S.active.items.push(newItem(d.id)); save(); toast(t('added') + ' ✓'); closeSheet(); if (ui.tab === 'train' && ui.live) renderView(false); },
  addToPlanMenu: d => openSheet(`<div class="grab"></div><h2 style="margin:4px 0 10px">${t('addToPlan')}</h2>${S.plans.map(p => `<button class="btn gl block" style="margin-bottom:8px" data-a="addToPlan" data-id="${d.id}" data-p="${p.id}">${esc(p.name)}</button>`).join('')}`, 'pm'),
  addToPlan: d => { const p = S.plans.find(p => p.id === d.p); if (p.items.some(i => i.ex === d.id)) { toast(X('التمرين ده موجود بالفعل في البرنامج', 'Already in this plan')); return; } p.items.push(newItem(d.id)); save(); toast(t('added') + ' ✓'); closeSheet(); },
  customEx: () => openSheet(`<div class="grab"></div><h2 style="margin:4px 0">${t('customEx')}</h2><label class="f">${t('nameAr')}</label><input class="inp" id="ceAr"><label class="f">${t('nameEn')}</label><input class="inp" id="ceEn" dir="ltr">
    <label class="f">${t('muscle')}</label><select class="inp" id="ceM">${Object.keys(D.MUSCLES).map(k => `<option value="${k}">${mName(k)}</option>`).join('')}</select><label class="f">${t('equip')}</label><select class="inp" id="ceQ">${Object.keys(D.EQUIP).map(k => `<option value="${k}">${qName(k)}</option>`).join('')}</select><button class="btn pri block" style="margin-top:14px" data-a="ceSave">${t('save')}</button>`, 'ce'),
  ceSave: () => { const ar = $('#ceAr').value.trim(), en = $('#ceEn').value.trim(); if (!ar && !en) return; S.custom.push({ id: 'c-' + uid(), ar: ar || en, en: en || ar, m: $('#ceM').value, q: $('#ceQ').value }); save(); buildEx(); closeSheet(); renderView(false); },
  dayMove: d => { const x = new Date(ui.day + 'T12:00'); x.setDate(x.getDate() + (+d.d)); ui.day = today(x); renderView(+d.d); },
  foodBrowse: () => foodBrowse(), fC: d => { ui.fC = d.v; ui.fN = 40; $('#fBrowse').innerHTML = fBrowseInner(); }, fS: d => { ui.fS = d.v; $('#fBrowse').innerHTML = fBrowseInner(); }, fMore: () => { ui.fN += 60; $('#fBrowse').innerHTML = fBrowseInner(); },
  foodPick: d => foodAmount(d.id), gSet: d => { $('#gIn').value = d.g; gPrev($('#gIn').dataset.id); },
  foodAdd: d => { const g = +$('#gIn').value; if (!(g > 0)) return; (S.food[ui.day] = S.food[ui.day] || []).push({ id: d.id, g }); save(); toast(t('added') + ' ✓'); closeSheet(); renderView(false); },
  foodDel: d => { S.food[ui.day].splice(+d.i, 1); save(); renderView(false); },
  customFood: () => openSheet(`<div class="grab"></div><h2 style="margin:4px 0">${t('customFood')} (${t('per100')})</h2><label class="f">${t('foodName')}</label><input class="inp" id="cfN"><div class="grid2"><div><label class="f">${t('kcalShort')}</label><input class="inp" id="cfK" type="number" inputmode="decimal"></div><div><label class="f">${t('protein')}</label><input class="inp" id="cfP" type="number" inputmode="decimal"></div><div><label class="f">${t('carbs')}</label><input class="inp" id="cfC" type="number" inputmode="decimal"></div><div><label class="f">${t('fat')}</label><input class="inp" id="cfF" type="number" inputmode="decimal"></div></div><button class="btn pri block" style="margin-top:14px" data-a="cfSave">${t('save')}</button>`, 'cf'),
  cfSave: () => { const n = $('#cfN').value.trim(); if (!n) return; S.customFoods.push({ id: 'cf' + uid(), ar: n, en: n, c: 'snack', e: '🍽️', k: +$('#cfK').value || 0, p: +$('#cfP').value || 0, cb: +$('#cfC').value || 0, f: +$('#cfF').value || 0, sv: [100, t('perServ'), t('perServ')] }); save(); foodBrowse(); },
  calc: () => calcSheet(), calcGo: () => calcGo(),
  calcApply: d => { S.goals = { kcal: +d.k, p: +d.p, c: +d.c, f: +d.f }; save(); toast(t('readyGoals')); closeSheet(); renderView(false); },
  bodyAdd: () => { const w = +$('#bW').value, h = +$('#bH').value; if (!(w > 0)) { toast(t('noData')); return; } const l = S.body[S.body.length - 1]; S.body.push({ ts: new Date().toISOString(), d: today(), w, h: h || (l && l.h) || 0 }); save(); toast(t('added') + ' ✓'); renderView(false); },
  bodyDel: d => { if (confirm(t('confirmDel'))) { S.body.splice(+d.i, 1); save(); renderView(false); } },
  progPick: () => { const ids = [...new Set(S.history.flatMap(h => h.items.map(i => i.ex)))]; openSheet(`<div class="grab"></div><h2 style="margin:4px 0 10px">${t('pickEx')}</h2>${ids.length ? ids.map(id => `<button class="exrow glass" data-a="progSet" data-id="${id}"><div class="thumb">${thumb(exOf(id).m)}</div><b class="grow ell">${esc(exName(exOf(id)))}</b></button>`).join('') : `<div class="empty">${t('noData')}</div>`}`, 'pp'); },
  progSet: d => { ui.progEx = d.id; closeSheet(); renderView(false); },
  histList: () => { ui.hsub = 'list'; ui.hprev = null; if (ui.tab !== 'prog') { ui.tab = 'prog'; placeInd(false); } page('fwd'); },
  hist: d => { ui.hprev = ui.hsub === 'list' ? 'list' : null; ui.hsub = { id: d.id }; if (ui.tab !== 'prog') { ui.tab = 'prog'; placeInd(false); } page('fwd'); },
  histBack: () => { ui.hsub = ui.hsub && ui.hsub.id && ui.hprev === 'list' ? 'list' : null; ui.hprev = null; page('back'); },
  repeatW: d => { const h = S.history.find(x => x.id === d.id); if (S.active && !confirm(t('confirmDiscard'))) return; ui.hsub = null; startWorkout(h.name, h.items.map(it => ({ ex: it.ex, sets: it.sets.map(s => ({ w: s.w, r: s.r, rest: s.rest || 90, done: false })) }))); },
  lang: d => { S.lang = d.v; save(); render(); },
  theme: d => { S.theme = d.v; save(); applyTheme(); $('#more').innerHTML = `<div class="wrap">${vMore()}</div>`; storageInfo(); },
  sound: () => { S.sound = !S.sound; save(); $('#more').innerHTML = `<div class="wrap">${vMore()}</div>`; storageInfo(); },
  vplay: d => { const u = vidUrl(d.id); $('#vbox').innerHTML = `<video controls playsinline autoplay loop muted src="${esc(u)}" onerror="this.outerHTML='<div class=&quot;mut sm&quot;>${t('vFail')}</div>'"></video>`; },
  vdl: async d => { $('#vbox').innerHTML = `<div class="mut sm">${t('dl')}…</div>`; const n = await downloadVideos([d.id]); if (n) videoBoxLoad(exOf(d.id)); else $('#vbox').innerHTML = `<div class="mut sm">${t('vFail')}</div>`; },
  vPick: () => { ui.vsel = new Set(); openSheet(vPickHTML(), 'vp'); },
  vsel: d => { ui.vsel.has(d.id) ? ui.vsel.delete(d.id) : ui.vsel.add(d.id); sheetBody(vPickHTML()); },
  vgo: async () => { await runDl([...ui.vsel]); },
  vAll: async () => { if (!S.videoBase) { toast(t('vNone')); return; } await runDl(EXALL.map(e => e.id)); },
  vClear: async () => { if (confirm(t('confirmDel'))) { try { await caches.delete('gymawy-videos'); } catch (e) {} toast(t('done')); storageInfo(); } },
  export: () => {
    const nm = 'gymawy-backup-' + today() + '.json'; const json = JSON.stringify(S);
    if (FL()) { FL().callHandler('saveFile', nm, json).then(p => toast(t('exportDone') + (p ? ': ' + p : ''))); return; }
    const b = new Blob([json], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nm; a.click(); toast(t('exportDone'));
  },
  import: () => $('#impf').click(),
  wipe: () => { if (confirm(t('confirmWipe')) && confirm(t('confirmWipe'))) { localStorage.removeItem(KEY); S = defaults(); buildEx(); save(); closeMore(); applyTheme(); render(); } }
};
function applyRest(d, v) { if (!(v >= 0)) return; const o = cur(d.m), it = o.items[+d.x]; if ($('#rall') && $('#rall').checked) it.sets.forEach(s => s.rest = v); else it.sets[+d.y].rest = v; save(); closeSheet(); refreshCard(d.m, +d.x); }
function vPickHTML() { return `<div class="grab"></div><div class="row between"><h2 style="margin:4px 0">${t('vPick')}</h2><button class="btn pri sm3" data-a="vgo">${t('vDown')} (${N(ui.vsel.size)})</button></div>${EXALL.map(e => `<button class="exrow glass" data-a="vsel" data-id="${e.id}" style="${ui.vsel.has(e.id) ? 'border-color:var(--g)' : ''}"><div class="grow"><b>${esc(exName(e))}</b><div class="mut xs">${mName(e.m)}</div></div><span class="chk ${ui.vsel.has(e.id) ? 'on' : ''}" style="width:30px;height:30px"><svg viewBox="0 0 24 24"><path d="${ic.check}"/></svg></span></button>`).join('')}`; }
async function runDl(ids) {
  if (!S.videoBase) { toast(t('vNone')); return; } toast(t('dl') + '…'); const n = await downloadVideos(ids, (i, tot) => { if (i % 5 === 0 || i === tot) toast(t('dl') + ' ' + N(i) + '/' + N(tot)); });
  closeSheet(); toast(n ? t('dlDone') + ' (' + N(n) + ')' : t('vFail')); storageInfo();
}
function importFile(f) { if (!f) return; const r = new FileReader(); r.onload = () => { try { const o = JSON.parse(r.result); if (!o || o.v !== 1 || !Array.isArray(o.history)) throw 0; S = Object.assign(defaults(), o); saveNow(); buildEx(); applyTheme(); render(); toast(t('imported')); } catch (e) { toast(t('badFile')); } }; r.readAsText(f); }

/* back button (Android) */
window.__back = () => {
  if (sheetOpen()) { closeSheet(); return true; }
  if (ui.more) { closeMore(); return true; }
  if (ui.tab === 'prog' && ui.hsub) { A.histBack(); return true; }
  if (ui.draft) { A.draftBack(); return true; }
  if (ui.live && S.active) { A.liveBack(); return true; }
  if (ui.tab !== 'home') { go('home'); return true; }
  return false;
};

/* ---------- boot ---------- */
applyTheme(); buildSymbols();
if (S.timer && S.timer.end < Date.now() - 60000) S.timer = null;
render(); requestWake(); syncNotif();
setTimeout(() => { const s = $('#splash'); s && s.classList.add('out'); }, 900);
setTimeout(() => { const s = $('#splash'); s && s.remove(); }, 1500);
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
