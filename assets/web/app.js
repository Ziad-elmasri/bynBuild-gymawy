(() => {
'use strict';
const D = window.GYM;
const KEY = 'gymawy.v1';
const VER = '2.1.0';
const FL = () => window.flutter_inappwebview;
const IG_URL = 'https://www.instagram.com/ziad__elmasri?fqnt=NWRtZ205OGozZGQ0';
const IG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5.5"/><circle cx="12" cy="12" r="4.1"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none"/></svg>';

/* ---------- state ---------- */
const defaults = () => ({ v: 1, lang: 'ar', theme: 'auto', exLang: 'en', name: '', plans: [], history: [], active: null, timer: null, body: [], food: {},
  goals: { kcal: 2400, p: 150, c: 260, f: 70 }, custom: [], customFoods: [], videoBase: '', sound: true, snd: 'classic', sounds: [], profile: { sex: 'm', age: 25, act: 1.55, goal: 'keep' } });
function load() { try { const r = localStorage.getItem(KEY); if (r) return Object.assign(defaults(), JSON.parse(r)); } catch (e) {} return defaults(); }
let S = load();
let actSnap = S.active ? JSON.stringify([S.active.id, S.active.items]) : ''; if (S.active && !S.active.upd) S.active.upd = S.active.start || 1;
function bumpAct() { if (!S.active) { actSnap = ''; return; } const k = JSON.stringify([S.active.id, S.active.items]); if (k !== actSnap) { actSnap = k; S.active.upd = Date.now(); } }
try { if (S.onb === undefined && localStorage.getItem(KEY) !== null) S.onb = true; } catch (e) {}
let st; const save = () => { clearTimeout(st); st = setTimeout(saveNow, 120); };
function saveNow() { try { bumpAct(); localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} syncNotif(); syncWidget(); }
addEventListener('pagehide', saveNow);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); else { requestWake(); tick(); setTimeout(pullRoute, 150); setTimeout(pullWPending, 250); setTimeout(pullWSess, 280); setTimeout(pullWWater, 300); syncWidget(true); } });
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
  addFood: ['إضافة أكل', 'Add food'], today: ['النهارده', 'Today'], grams: ['الكمية (جرام)', 'Amount (g)'], per100: ['لكل ١٠٠ جرام (≈ = قيمة تقريبية، الوصفات بتختلف)', 'per 100 g (≈ = approximate, recipes vary)'], approx: ['قيمة تقريبية — الوصفة بتختلف من مكان للتاني', 'Approximate — recipes vary'], noFood: ['لسه مسجلتش أكل في اليوم ده', 'Nothing logged this day'],
  calc: ['احسب أهدافي', 'Calculate my goals'], sex: ['النوع', 'Sex'], male: ['ذكر', 'Male'], female: ['أنثى', 'Female'], age: ['السن', 'Age'], height: ['الطول (سم)', 'Height (cm)'], bodyW: ['الوزن (كجم)', 'Weight (kg)'],
  activity: ['مستوى النشاط', 'Activity'], a1: ['قليل (قعدة)', 'Light'], a2: ['متوسط (٣-٤ تمرينات)', 'Moderate (3–4 workouts)'], a3: ['عالي (٥-٦)', 'High (5–6)'], a4: ['عالي جدًا', 'Very high'], a5: ['رياضي محترف / شغل بدني شاق', 'Athlete / physical job'],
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
  planSaved: ['اتحفظ البرنامج', 'Plan saved'], added: ['اتضاف', 'Added'], exportDone: ['تم تصدير البيانات ✅', 'Data exported ✅'], imported: ['تم استيراد البيانات بنجاح ✅', 'Data imported successfully ✅'], badFile: ['الملف مش صالح', 'Invalid file'],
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

/* ---------- home-screen widgets ---------- */
let wLast = '', wTm = 0;
function widgetPayload() {
  const day = today(), tot = dayTotals(day), g = S.goals;
  const dset = new Set(S.history.map(h => today(new Date(h.date)))); const cut = today(new Date(Date.now() - 75 * 864e5));
  const days = [...dset].filter(d => d >= cut);
  const last = S.history[S.history.length - 1]; let next = ''; if (S.plans.length) { const i = last ? S.plans.findIndex(p => p.name === last.name) : -1; next = S.plans[(i + 1) % S.plans.length].name; }
  const th = S.theme || 'auto'; const dark = th === 'dark' || (th === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  return {
    lang: isAr() ? 'ar' : 'en', wTheme: wTh(), wOp: wOpV(), wGl: wGlV(), appDark: dark, foodDay: day, kcal: Math.round(tot.k), p: Math.round(tot.p), c: Math.round(tot.c), f: Math.round(tot.f),
    gk: g.kcal, gp: g.p, gc: g.c, gf: g.f, days, next, active: S.active ? S.active.name : '', act: S.active ? { id: S.active.id, name: S.active.name, start: S.active.start, upd: S.active.upd || 0, items: S.active.items.map(it => ({ ex: it.ex, name: exName(exOf(it.ex)), sets: it.sets.map((x, j) => Object.assign(effSet(it, j), { rest: x.rest || 90, done: !!x.done }, x.k ? { k: x.k } : {}, x.rpe ? { rpe: x.rpe } : {})) })) } : null, timerEnd: S.timer ? S.timer.end : 0,
    water: waterOf(today()), gw: S.goals.water || 2500, ws: waterStep(),
    wt: S.body.slice(-14).map(b => ({ d: b.d, w: b.w })), ht: (S.body[S.body.length - 1] || {}).h || 0,
    plans: S.plans.slice(0, 8).map(p => ({ name: p.name, items: p.items.map(it => { const ls = lastSets(it.ex) || []; return { ex: it.ex, name: exName(exOf(it.ex)), sets: it.sets.map((x, j) => ({ w: +x.w || (ls[j] ? +ls[j].w || 0 : 0), r: +x.r || 10, rest: x.rest || 90, ...(x.k ? { k: x.k } : {}) })) }; }) })),
    dl: isAr() ? ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'] : ['S', 'S', 'M', 'T', 'W', 'T', 'F'],
    s: { wEndQ: X('إنهاء التمرين؟', 'End workout?'), wBack: X('رجوع', 'Back'), wNoSave: X('بدون حفظ', 'Discard'), wSave: X('حفظ في السجل', 'Save to log'), wDoneL: X('خلصت المجموعة', 'Set done'), wDoneA: X('تم ✓', 'Done ✓'), wRest: X('⏱ راحة بين المجموعات', '⏱ Resting'), wLive: X('💪 تمرينك شغال', '💪 Workout in progress'), wNext: X('وراك', 'Next'), wSet: X('مجموعة', 'set'), wAll: X('خلّصت كل المجموعات! افتح الويدجيت أو التطبيق للإنهاء', 'All sets done! Finish in the widget or app'), left: t('left'), kcal: t('kcalShort'), protein: t('protein'), carbs: t('carbs'), fat: t('fat'), streak: t('streak'), week: t('week'), start: X('ابدأ', 'Start'), activeL: X('جارٍ', 'Live'), startEmpty: X('ابدأ تمرين', 'Start workout'), rest: t('rest'), workout: X('تمرين', 'Workout'), food: t('food'), timer: X('تايمر', 'Timer'), progress: X('تقدمي', 'Progress'), yourPlans: X('برامجك — دوس وابدأ', 'Your plans — tap to start'), noPlans: X('اعمل برنامج من التطبيق الأول', 'Create a plan in the app first'), exL: X('تمارين', 'exercises'), setsL: t('sets'), setL: t('set'), exL1: X('تمرين', 'Exercise'), reps: t('reps'), kg: t('kg'), doneL: X('تمام', 'Done'), doneAgain: X('تم ✓', 'Done ✓'), finished: X('خلصت التمرين!', 'Workout done!'), saveL: X('حفظ في السجل', 'Save to history'), cancelL: X('إلغاء', 'Discard'), restDone: X('خلصت الراحة 💪', 'Rest over 💪'), water: X('الميّة', 'Water'), ml: X('مل', 'ml'), weight: X('وزني', 'My weight'), kgS: t('kg'), noWeight: X('سجّل وزنك من التقدم', 'Log your weight in Progress') }
  };
}
const wTh = () => (S.wTheme && S.wTheme !== 'system') ? S.wTheme : 'app';
const wOpKey = () => wTh() === 'glass' ? 'wOpG' : 'wOpN';
const wOpV = () => S[wOpKey()] != null ? S[wOpKey()] : (wTh() === 'glass' ? 55 : 100);
const wGlV = () => S.wGl != null ? S.wGl : 100;
const wSyncSoon = () => syncWidget(true);
function syncWidget(force) {
  clearTimeout(wTm); wTm = setTimeout(() => { try { const f = FL(); if (!f) return; const j = JSON.stringify(widgetPayload()); if (!force && j === wLast) return; wLast = j; f.callHandler('widget', j); } catch (e) {} }, 500);
}
function applyRoute(r) {
  if (!r) return; if (ui.more) closeMore(); if (sheetOpen()) closeSheet();
  if (r === 'update') { setTimeout(updOpen, 600); return; }
  if (r === 'timer') { go('train'); A.timer(); } else if (TABS.some(x => x[0] === r)) go(r);
  [60, 350, 900].forEach(ms => setTimeout(() => { if (!drag) placeInd(false); }, ms));
}
function pullWPending() {
  try { const f = FL(); if (!f) return; f.callHandler('wPending').then(j => { try { const a = JSON.parse(j || '[]'); let n = 0; a.forEach(r => { if (r && r.id && !S.history.some(h => h.id === r.id)) { S.history.push(r); n++; } }); if (n) { S.history.sort((x, y) => (x.date < y.date ? -1 : 1)); saveNow(); renderView(false); toast(X('اتسجل ' + n + ' تمرين من الويدجيت 💪', n + ' workout(s) saved from widget 💪')); } } catch (e) {} }).catch(() => {}); } catch (e) {}
}
function pullWSess() {
  try { const f = FL(); if (!f) return; f.callHandler('wSess').then(j => { try {
    const m = JSON.parse(j || '{}'); let ch = false, isNew = false; const gone = m.gone || [];
    if (S.active && gone.indexOf(S.active.id) >= 0) { S.active = null; ui.live = false; actSnap = ''; if (S.timer && S.timer.w) S.timer = null; ch = true; }
    const w = m.s;
    if (w && w.items && gone.indexOf(w.id) < 0) {
      if (!S.active || S.active.id !== w.id || (w.upd || 0) > (S.active.upd || 0)) {
        isNew = !S.active || S.active.id !== w.id;
        const old = S.active && S.active.id === w.id ? S.active.items : [];
        S.active = { id: w.id, name: w.name, start: w.start, upd: w.upd || Date.now(), items: w.items.map(it => { const o = old.find(q => q.ex === it.ex) || {}; return Object.assign({ ex: it.ex, sets: it.sets.map((x, j) => { const n = Object.assign({ w: x.w, r: x.r, rest: x.rest, done: !!x.done }, x.k ? { k: x.k } : {}, x.rpe ? { rpe: x.rpe } : {}); const q = o.sets && o.sets[j]; if (q) { n.pw = q.pw; n.pr = q.pr; if (q.wt) n.wt = 1; if (!x.done) { const g = ghost(o, j); if (emptyW(q) && x.w === g.w) n.w = 0; if (!(q.r > 0) && x.r === g.r) n.r = 0; } } return n; }) }, o.rr ? { rr: o.rr } : {}, o.ss ? { ss: o.ss } : {}, o.note !== undefined ? { note: o.note } : {}); }) };
        actSnap = JSON.stringify([S.active.id, S.active.items]); ch = true;
      }
      if (w.restEnd > Date.now()) { if (!S.timer || S.timer.end !== w.restEnd) { S.timer = { end: w.restEnd, total: w.restTot || 90, label: w.name || '', w: 1 }; ch = true; } }
      else if (S.timer && S.timer.w) { S.timer = null; ch = true; }
    }
    if (ch) { saveNow(); renderTbar(); requestWake(); if (isNew) { A.resume(); } else renderView(false); }
  } catch (e) {} }).catch(() => {}); } catch (e) {}
}
function pullWWater() {
  try { const f = FL(); if (!f) return; f.callHandler('wWater').then(j => { try { const m = JSON.parse(j || '{}'); let n = 0; S.water = S.water || {}; Object.keys(m).forEach(d => { if (m[d]) { S.water[d] = Math.max(0, (S.water[d] || 0) + m[d]); n++; } }); if (n) { saveNow(); renderView(false); } } catch (e) {} }).catch(() => {}); } catch (e) {}
}
function pullRoute() { try { const f = FL(); if (f) f.callHandler('route').then(applyRoute).catch(() => {}); } catch (e) {} }

/* ---------- in-app inset + lite mode ---------- */
function applyInset() { try { if (window.flutter_inappwebview || localStorage.getItem('gw.inapp')) { document.documentElement.style.setProperty('--sat', '0px'); localStorage.setItem('gw.inapp', '1'); } } catch (e) {} }
applyInset(); window.addEventListener('flutterInAppWebViewPlatformReady', applyInset); setTimeout(applyInset, 400);
function applyLite() { document.documentElement.classList.toggle('lite', !!S.lite); }
/* ---------- theme ---------- */
function applyTheme() {
  applyLite();
  const th = S.theme || 'auto'; const dark = th === 'dark' || (th === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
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
const exMode = () => (S.exLang === 'app' && !S.exLangUser) || !S.exLang ? 'en' : S.exLang;
const exAr = () => { const m = exMode(); return m === 'ar' || (m === 'app' && isAr()); };
const exName = e => exAr() ? e.ar : e.en;
const exAlt = e => exAr() ? e.en : e.ar;
const exOf = id => EXMAP[id] || { id, en: id, ar: id, m: 'full', q: 'other', s: [] };
function lastSets(id) { for (let i = S.history.length - 1; i >= 0; i--) { const it = S.history[i].items.find(x => x.ex === id); if (it) return it.sets; } return null; }
function bestW(id) { let b = 0; S.history.forEach(h => h.items.forEach(it => { if (it.ex === id) it.sets.forEach(s => { if (s.k !== 'w' && s.w > b) b = s.w; }); })); return b; }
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
/* The context is created on the first touch (so the browser lets us play later) but kept SUSPENDED: a running context holds an audio output + audio focus, which muted the user's music app while Gymawy was open. It only runs while a sound is actually playing. */
let audioT = 0;
function unlockAudio() { try { if (!audioCtx) { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.state === 'running') audioCtx.suspend(); } } catch (e) {} }
function wakeAudio(ms) { try { unlockAudio(); if (audioCtx.state !== 'running') audioCtx.resume(); clearTimeout(audioT); audioT = setTimeout(() => { try { audioCtx.suspend(); } catch (e) {} }, ms); } catch (e) {} }
document.addEventListener('pointerdown', unlockAudio, { passive: true });
/* ---- timer sounds: 8 synthesized + one user file (kept in IndexedDB) ---- */
const SOUNDS = [['classic', 'كلاسيك (منبه)', 'Classic alarm'], ['bell', 'جرس', 'Bell'], ['chime', 'نغمة صاعدة', 'Rising chime'], ['digital', 'ديجيتال', 'Digital'], ['horn', 'بوق', 'Horn'], ['drum', 'طبلة', 'Drum'], ['siren', 'سارينة', 'Siren'], ['ding', 'دينج', 'Ding']];
let curSrc = null, curMaster = null;
function stopSnd() { try { curSrc && curSrc.stop(); } catch (e) {} try { curMaster && curMaster.disconnect(); } catch (e) {} curSrc = null; curMaster = null; }
function tone(dest, t0, f, dur, type, vol, f2) {
  const o = audioCtx.createOscillator(), g = audioCtx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.linearRampToValueAtTime(f2, t0 + dur);
  g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .015); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + dur + .03);
}
function synth(id) {
  wakeAudio(7000); stopSnd(); const n = audioCtx.currentTime + .02; const m = audioCtx.createGain(); m.gain.value = 1; m.connect(audioCtx.destination); curMaster = m;
  if (id === 'bell') for (let k = 0; k < 4; k++) [[1, .5], [2.76, .25], [5.4, .12]].forEach(([r, v]) => tone(m, n + k * .95, 660 * r, 1.7, 'sine', v));
  else if (id === 'chime') for (let r = 0; r < 2; r++) [523, 659, 784, 1047, 784, 1047].forEach((f, k) => tone(m, n + r * 1.6 + k * .24, f, .55, 'triangle', .6));
  else if (id === 'digital') for (let g = 0; g < 4; g++) for (let k = 0; k < 3; k++) tone(m, n + g * .75 + k * .14, 1850, .09, 'square', .45);
  else if (id === 'horn') for (let k = 0; k < 3; k++) { tone(m, n + k * 1.05, 220, .8, 'sawtooth', .38); tone(m, n + k * 1.05, 277, .8, 'sawtooth', .3); }
  else if (id === 'drum') for (let k = 0; k < 8; k++) tone(m, n + k * .3, 170, .26, 'sine', 1, 45);
  else if (id === 'siren') for (let k = 0; k < 4; k++) tone(m, n + k * .7, 600, .66, 'sine', .55, 1250);
  else if (id === 'ding') for (let k = 0; k < 2; k++) [[1, .6], [2.4, .25]].forEach(([r, v]) => tone(m, n + k * 1.5, 1200 * r, 2.2, 'sine', v));
  else for (let i = 0; i < 7; i++) tone(m, n + i * .42, i % 2 ? 1320 : 990, .34, 'square', .9);
}
const idb = () => new Promise((res, rej) => { const r = indexedDB.open('gymawy', 1); r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
async function idbGet(k) { const db = await idb(); return new Promise((res, rej) => { const q = db.transaction('files').objectStore('files').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); }
async function idbSet(k, v) { const db = await idb(); return new Promise((res, rej) => { const q = db.transaction('files', 'readwrite').objectStore('files').put(v, k); q.onsuccess = () => res(); q.onerror = () => rej(q.error); }); }
async function idbDel(k) { try { const db = await idb(); return new Promise(res => { const q = db.transaction('files', 'readwrite').objectStore('files').delete(k); q.onsuccess = q.onerror = () => res(); }); } catch (e) {} }
async function playCustom(uidv) {
  try {
    const rec = await idbGet('snd:' + uidv); if (!rec) return false; unlockAudio(); const buf = await audioCtx.decodeAudioData(rec.data.slice(0)); wakeAudio(Math.min(20000, buf.duration * 1000) + 800); stopSnd();
    const src = audioCtx.createBufferSource(), m = audioCtx.createGain(); src.buffer = buf; src.connect(m); m.connect(audioCtx.destination); curSrc = src; curMaster = m; src.start(); setTimeout(() => { if (curSrc === src) stopSnd(); }, 20000); return true;
  } catch (e) { return false; }
}
function playSnd(id) { try { if (id && id.startsWith('u:')) playCustom(id.slice(2)).then(ok => { if (!ok) synth('classic'); }); else synth(id || 'classic'); } catch (e) {} }
function beep() { if (S.sound) playSnd(S.snd); }
function startTimer(sec, label) { S.tpause = null; S.timer = { end: Date.now() + sec * 1000, total: sec, label: label || '' }; save(); requestWake(); renderTbar(); refreshTimerSheet(); }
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
function openSheet(html, kind = '') { kpClose(); clearTimeout(closeT); sheetKind = kind; const sh = $('#sheet'); sh.classList.remove('closing'); sh.innerHTML = `<div class="back" data-a="close"></div><div class="pane">${html}</div>`; sh.classList.add('open'); }
function closeSheet() {
  const sh = $('#sheet'); if (!sh.classList.contains('open')) return; sheetKind = ''; sh.classList.add('closing');
  clearTimeout(closeT); closeT = setTimeout(() => { sh.classList.remove('open', 'closing'); sh.innerHTML = ''; }, 180);
}
function sheetBody(html) { const p = $('#sheet .pane'); if (p) { const y = p.scrollTop; p.innerHTML = html; p.scrollTop = y; } }
const sheetOpen = () => $('#sheet').classList.contains('open') && !$('#sheet').classList.contains('closing');

/* ---------- render ---------- */
function renderHeader() {
  $('#hdr').innerHTML = `<div class="brand"><div class="logo"><img src="logo-mark.webp" alt=""></div><div>${X('جيماوي', 'Gymawy')}<small>${t('tagline')}</small></div></div><div class="hbtns"><button class="ibtn glass" data-a="timer">${I('timer')}</button><button class="ibtn glass" id="gear" data-a="more">${I(ui.more ? 'x' : 'gear')}</button></div>`;
  setHH();
}
function setHH() { try { const h = $('#hdr'); if (h) document.documentElement.style.setProperty('--hh', h.offsetHeight + 'px'); } catch (e) {} }
window.addEventListener('resize', setHH); window.addEventListener('load', () => { setHH(); setTimeout(setHH, 400); });
function renderNav() {
  $('#nav').innerHTML = `<div class="bar glass blur"><i class="ind"></i>${TABS.map(([k, i], n) => `<button data-n="${n}">${I(i)}<span>${t(k)}</span></button>`).join('')}</div>`;
  placeInd(false);
  try { if (window.ResizeObserver) { if (window.__navRO) window.__navRO.disconnect(); window.__navRO = new ResizeObserver(() => { if (typeof fixInd === 'function') fixInd(); }); window.__navRO.observe($('#nav .bar')); } } catch (e) {}
}
function render() {
  document.documentElement.lang = S.lang; document.documentElement.dir = isAr() ? 'rtl' : 'ltr';
  renderHeader(); renderNav(); renderView(false); renderTbar();
  $('#more').innerHTML = ui.more ? moreHTML() : ''; if (ui.more) segAll(); else idle(prebuildMore);
}
const VIEWS = () => ({ home: vHome, train: vTrain, ex: vEx, food: vFood, prog: vProg });
function renderView(kind) {
  const el = $('#view'); const y = scrollY; el.innerHTML = VIEWS()[ui.tab]();
  if (kind) { window.scrollTo(0, 0); animIn(el, kind); } else scrollTo(0, y);
  liveStat(); if (ui.tab === 'food') goalCheck(); if (!drag) placeInd(false); kpSync();
}
function goalCheck() {
  try {
    const day = ui.day, tot = dayTotals(day), g = S.goals; ui.reach = ui.reach || {};
    const chk = [['k', tot.k >= g.kcal && g.kcal > 0, '#kcard', X('وصلت للسعرات 🎯', 'Calories goal 🎯')], ['p', tot.p >= g.p && g.p > 0, '#kcard .col > div', X('وصلت للبروتين 💪', 'Protein goal 💪')], ['w', waterOf(day) >= (g.water || 2500), '.wcard', X('خلّصت تارجت الميّة 💧', 'Water goal 💧')]];
    chk.forEach(([k, ok, sel, msg]) => {
      const key = day + k, prev = ui.reach[key]; ui.reach[key] = ok;
      if (prev === false && ok && !S.lite) { const el = $(sel); if (!el) return; el.classList.remove('goalhit'); void el.offsetWidth; el.classList.add('goalhit'); const b = document.createElement('span'); b.className = 'goalbadge'; b.textContent = msg; el.appendChild(b); setTimeout(() => { b.remove(); el.classList.remove('goalhit'); }, 1600); try { navigator.vibrate && navigator.vibrate(30); } catch (e) {} }
    });
  } catch (e) {}
}
function curtain() { let c = document.getElementById('curt'); if (!c) { c = document.createElement('div'); c.id = 'curt'; document.body.appendChild(c); } if (c.animate) { if (curtain.a) curtain.a.cancel(); curtain.a = c.animate([{ opacity: .85 }, { opacity: 0 }], { duration: 150, easing: 'ease-out' }); } }
function animIn(el, kind) {
  if (!el.animate) return; const sgn = isAr() ? -1 : 1, sub = kind === 'fwd' || kind === 'back';
  if (!sub) { if (document.body.classList.contains('dragging')) return; curtain(); return; } /* tabs: instant swap + a light viewport-sized curtain fade (no page-height layer); drag: instant */
  const dur = 210; document.body.classList.add('tx'); clearTimeout(animIn.t);
  const a = el.animate([{ opacity: 0, transform: `translateX(${(kind === 'fwd' ? 1 : -1) * sgn * 26}px)` }, { opacity: 1, transform: 'none' }], { duration: dur, easing: 'cubic-bezier(.2,.8,.25,1)' });
  const done = () => { if (!animIn.a || animIn.a === a) document.body.classList.remove('tx'); }; animIn.a = a; a.onfinish = done; a.oncancel = done; animIn.t = setTimeout(() => document.body.classList.remove('tx'), dur + 120);
}
function go(k, live) {
  if (ui.tab === k) { if (!live) placeInd(false); return; } const a = TABS.findIndex(x => x[0] === ui.tab), b = TABS.findIndex(x => x[0] === k);
  ui.tab = k; renderView(b > a ? 1 : -1); if (!live) placeInd(false); else markNav();
}
function page(kind) { renderView(kind || 'fwd'); }
function markNav() { const cur = TABS.findIndex(a => a[0] === ui.tab); document.querySelectorAll('#nav .bar button').forEach((el, n) => { const was = el.classList.contains('on'); el.classList.toggle('on', n === cur); if (n === cur && !was) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } }); }
function placeInd(drag, x) {
  const bar = $('#nav .bar'), ind = $('#nav .ind'); if (!bar || !ind) return;
  const bs = [...bar.querySelectorAll('button')]; const cur = Math.max(0, TABS.findIndex(a => a[0] === ui.tab));
  /* layout geometry (offset*) ignores the hide transform, so the indicator is right even when the bar is hidden */
  const bw = bs[cur].offsetWidth; ind.style.width = bw + 'px';
  const left = drag ? x : bs[cur].offsetLeft; ind.style.transform = `translateX(${left}px) scale(${drag ? 1.14 : 1})`; ind.classList.toggle('drag', !!drag); markNav();
}
/* swipe / drag on the bottom bar: the pill snaps button-to-button (transform only), page swaps are coalesced */
let drag = null;
const navIdx = cx => { let best = 0, bd = 1e9; document.querySelectorAll('#nav .bar button').forEach((b, n) => { const r = b.getBoundingClientRect(), d = Math.abs(cx - (r.left + r.width / 2)); if (d < bd) { bd = d; best = n; } }); return best; };
const dragIdx = cx => { let best = 0, bd = 1e9; drag.cs.forEach((c, n) => { const d = Math.abs(cx - c); if (d < bd) { bd = d; best = n; } }); return best; };
document.addEventListener('pointerdown', e => {
  const bar = e.target.closest && e.target.closest('#nav .bar'); if (!bar) { cancelDrag(); return; } cancelDrag(true);
  const bs = [...bar.querySelectorAll('button')];
  document.body.classList.add('busy');
  drag = { id: e.pointerId, sx: e.clientX, moved: false, cs: bs.map(b => { const r = b.getBoundingClientRect(); return r.left + r.width / 2; }), offs: bs.map(b => b.offsetLeft), w: bs[0].offsetWidth, hover: Math.max(0, TABS.findIndex(a => a[0] === ui.tab)), tm: 0, last: 0 };
  try { bar.setPointerCapture(e.pointerId); } catch (er) {}
});
function dragTo(h) {
  const d = drag; if (!d || h === d.hover && d.shown) return; d.hover = h; d.shown = true;
  const ind = $('#nav .ind'); if (ind) { ind.style.width = d.w + 'px'; ind.style.transform = `translateX(${d.offs[h]}px) scale(1.1)`; ind.classList.add('drag'); }
  try { navigator.vibrate && navigator.vibrate(5); } catch (er) {}
  document.querySelectorAll('#nav .bar button').forEach((el, n) => { const was = el.classList.contains('on'); el.classList.toggle('on', n === h); if (n === h && !was) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } });
  clearTimeout(d.tm);
  if (TABS[h][0] !== ui.tab) d.tm = setTimeout(() => { if (drag === d) { d.last = Date.now(); go(TABS[h][0], true); } }, Math.max(0, 70 - (Date.now() - d.last)));
}
document.addEventListener('pointermove', e => {
  if (!drag) return; if (!drag.moved && Math.abs(e.clientX - drag.sx) < 8) return;
  if (!drag.moved) { drag.moved = true; document.body.classList.add('dragging'); }
  const h = dragIdx(e.clientX); if (h !== drag.hover || !drag.shown) dragTo(h);
});
function cancelDrag(quiet) {
  if (!drag) return; const d = drag; drag = null; clearTimeout(d.tm);
  document.body.classList.remove('dragging'); if (!quiet) { placeInd(false); document.body.classList.remove('busy'); }
}
window.addEventListener('blur', () => cancelDrag()); addEventListener('pagehide', () => cancelDrag());
const fixInd = () => { if (drag) return; const i = $('#nav .ind'); if (i) i.style.transition = 'none'; placeInd(false); if (i) { void i.offsetWidth; i.style.transition = ''; } };
window.addEventListener('resize', fixInd); window.addEventListener('pageshow', () => { fixInd(); setTimeout(fixInd, 300); }); window.addEventListener('focus', () => { fixInd(); setTimeout(fixInd, 300); });
document.addEventListener('visibilitychange', () => { cancelDrag(); if (!document.hidden) { setTimeout(() => placeInd(false), 120); setTimeout(() => placeInd(false), 500); } });
function endDrag(e) {
  if (!drag) return; if (e && e.pointerId != null && drag.id != null && e.pointerId !== drag.id) return; const d = drag; drag = null; clearTimeout(d.tm);
  if (!d.moved && e && e.type === 'pointerup') go(TABS[navIdx(e.clientX)][0]); else if (d.moved) go(TABS[d.hover][0], true);
  document.body.classList.remove('dragging'); placeInd(false); setTimeout(() => { if (!drag) document.body.classList.remove('busy'); }, 200);
}
document.addEventListener('pointerup', endDrag); document.addEventListener('pointercancel', endDrag);

/* ---------- settings bubble overlay ---------- */
function gearOrigin() { const g = $('#gear'); const r = g ? g.getBoundingClientRect() : { left: innerWidth - 40, top: 30, width: 0, height: 0 }; return [r.left + r.width / 2, r.top + r.height / 2]; }
let moreT = 0, moreTm = 0;
const moreHTML = () => `<div class="wrap">${vMore()}</div>`;
const bubbleR = (x, y) => Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 24;
function setGearIcon() { const g = $('#gear'); if (g) g.innerHTML = I(ui.more ? 'x' : 'gear'); }
function bubble(x, y, R, grow) {
  const D = 160, k = (2 * R) / D; const b = document.createElement('div'); b.className = 'bubble'; b.style.cssText = `left:${x - D / 2}px;top:${y - D / 2}px;width:${D}px;height:${D}px;transform:scale(${grow ? 0.05 : k})`;
  if (!grow) b.classList.add('out'); document.body.appendChild(b); b.getBoundingClientRect();
  requestAnimationFrame(() => { b.style.transform = `scale(${grow ? k : 0.05})`; });
  setTimeout(() => b.remove(), 650);
}
function openMore() {
  if (ui.more) return; if (sheetOpen()) closeSheet(); ui.more = true; moreT = Date.now(); const [x, y] = gearOrigin(); const m = $('#more');
  clearTimeout(moreTm); m.classList.remove('closing', 'in');
  if (!m.firstElementChild) { m.innerHTML = moreHTML(); storageInfo(); }
  m.scrollTop = 0; document.body.classList.add('busy'); m.classList.add('open', 'anim');
  $('#nav').classList.add('hide'); document.body.classList.add('nonav'); setGearIcon();
  bubble(x, y, bubbleR(x, y), true); requestAnimationFrame(() => { if (ui.more) m.classList.add('in'); });
  moreTm = setTimeout(() => { m.classList.remove('anim'); document.body.classList.remove('busy'); }, 520);
}
function closeMore() {
  if (!ui.more) return; ui.more = false; moreT = Date.now(); const [x, y] = gearOrigin(); const m = $('#more');
  clearTimeout(moreTm); document.body.classList.remove('nonav'); setGearIcon(); setTimeout(() => { if (!ui.more) { $('#nav').classList.remove('hide'); placeInd(false); } }, 90);
  document.body.classList.add('busy'); m.classList.add('anim'); m.classList.remove('in'); m.classList.add('closing'); bubble(x, y, bubbleR(x, y), false);
  moreTm = setTimeout(() => { if (!ui.more) m.classList.remove('open', 'closing', 'anim'); document.body.classList.remove('busy'); }, 360);
}
const idle = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 300));
function segPlace(seg, anim) { const on = seg.querySelector('button.on'), ind = seg.querySelector('.ind'); if (!on || !ind || !on.offsetWidth) return; ind.style.transition = anim ? '' : 'none'; ind.style.width = on.offsetWidth + 'px'; ind.style.height = on.offsetHeight + 'px'; ind.style.transform = `translate(${on.offsetLeft}px,${on.offsetTop}px)`; if (!anim) { ind.offsetWidth; ind.style.transition = ''; } }
const segAll = () => document.querySelectorAll('#more .seg').forEach(g => segPlace(g, false));
function segPick(el) { const g = el && el.closest('.seg'); if (!g) return; g.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); segPlace(g, true); const ic = el.querySelector('svg'); if (ic) { ic.classList.remove('pop'); ic.getBoundingClientRect(); ic.classList.add('pop'); } }
function warmMore() {
  try {
    const m = $('#more'); if (!m || ui.more || sheetOpen()) return; prebuildMore();
    const [x, y] = gearOrigin(); const b = document.createElement('div'); b.className = 'bubble'; b.style.cssText = `left:${x - 80}px;top:${y - 80}px;width:160px;height:160px;opacity:.01;transform:scale(1.2);transition:none`; document.body.appendChild(b);
    m.style.transition = 'none'; m.style.opacity = '0.01'; m.classList.add('open', 'anim');
    requestAnimationFrame(() => requestAnimationFrame(() => { m.classList.remove('open', 'anim'); m.style.transition = ''; m.style.opacity = ''; b.remove(); }));
  } catch (e) {}
}
function prebuildMore() { const m = $('#more'); if (m && !m.firstElementChild) { m.innerHTML = moreHTML(); storageInfo(); } segAll(); }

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
  ${cupsCard()}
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
const volOf = h => h.items.reduce((a, it) => a + it.sets.reduce((b, s) => b + (s.k === 'w' ? 0 : s.w * s.r), 0), 0);
const setsOf = h => h.items.reduce((a, it) => a + it.sets.filter(s => s.k !== 'w').length, 0);
const durTxt = s => s < 60 ? N(s) + ' ' + t('sec') : N(Math.round(s / 60)) + ' ' + t('min');
function histCard(h) {
  return `<button class="glass card tight" style="display:block;width:100%;text-align:start" data-a="hist" data-id="${h.id}"><div class="row between"><h3 class="ell">${esc(h.name)}</h3><span class="mut xs">${tfmt(h.date, { weekday: 'short', day: 'numeric', month: 'short' })}</span></div><div class="mut sm">${N(setsOf(h))} ${t('sets')} · ${N(Math.round(volOf(h)))} ${t('kg')} · ${durTxt(h.dur)}</div>
  <div class="mut xs ell" style="margin-top:4px">${h.items.map(it => esc(exName(exOf(it.ex)))).join(' • ')}</div></button>`;
}
function newItem(id) {
  const ls = lastSets(id); const sets = ls ? ls.map(s => Object.assign({ w: s.w, r: s.r, rest: s.rest || 90, done: false }, s.k ? { k: s.k } : {})) : [0, 1, 2].map(() => ({ w: 0, r: 10, rest: 90, done: false }));
  const pl = S.plans.flatMap(p => p.items).find(x => x.ex === id && x.rr);
  return pl ? { ex: id, sets, rr: pl.rr } : { ex: id, sets };
}
const cur = m => m === 'live' ? S.active : ui.draft;
function cardHTML(it, i, mode) {
  const e = exOf(it.ex); const live = mode === 'live';
  return `<div class="glass exc" data-m="${mode}" data-ix="${i}"><div class="row between"><div class="row grow" style="min-width:0"><div class="thumb" data-a="exinfo" data-id="${e.id}">${thumb(e.m)}${exImg(e.id)}</div><div class="grow"><h3 class="ell">${esc(exName(e))}</h3><div class="mut xs">${mName(e.m)} · ${qName(e.q)}</div></div></div><div class="exbtns">${live ? `<button class="ibtn gb sm2 ${(S.focus || {})[it.ex] ? 'fon' : ''}" data-a="focus" data-m="${mode}" data-i="${i}" aria-label="focus">🎯</button>` : ''}<button class="ibtn gb sm2 dots" data-a="exMenu" data-m="${mode}" data-i="${i}" aria-label="menu">⋯</button></div></div>
  ${focusHTML(it, mode)}${noteHTML(it, i, mode)}
  ${nextHTML(it, i, mode)}
  <div class="setrow head ${live ? '' : 'plan'}"><span>#</span><span>${t('weight')} (${t('kg')})</span><span>${t('reps')}</span><span>${t('rest')}</span>${live ? '<span></span>' : ''}</div>
  ${it.sets.map((s, j) => { const g = live && !s.done ? ghost(it, j) : null; return `<div class="setrow ${live ? '' : 'plan'} ${s.done ? 'done' : ''}"><button class="setn" data-a="setOpt" data-m="${mode}" data-x="${i}" data-y="${j}">${s.k ? `<span class="kb k${s.k}">${setLbl(it, j)}</span>` : setLbl(it, j)}${s.rpe ? `<small class="rpe">${N(s.rpe)}</small>` : ''}</button><input class="sin" readonly inputmode="none" data-a="kpOpen" value="${s.w || (s.wt ? 0 : '')}" placeholder="${g ? g.w : 0}" data-i="w" data-m="${mode}" data-x="${i}" data-y="${j}"><input class="sin" readonly inputmode="none" data-a="kpOpen" value="${s.r || ''}" placeholder="${g ? g.r : s.pr || 0}" data-i="r" data-m="${mode}" data-x="${i}" data-y="${j}"><button class="restb num" data-a="rest" data-m="${mode}" data-x="${i}" data-y="${j}">${fmt(s.rest)}</button>${live ? `<button class="chk ${s.done ? 'on' : ''}" data-a="chk" data-x="${i}" data-y="${j}"><svg viewBox="0 0 24 24"><path d="${ic.check}"/></svg></button>` : ''}</div>${live ? restBarHTML(it, j) : ''}`; }).join('')}
  <div class="row" style="margin-top:10px"><button class="btn gl sm3 grow" data-a="addSet" data-m="${mode}" data-i="${i}">${t('addSet')}</button><button class="btn gl sm3 grow" data-a="rmSet" data-m="${mode}" data-i="${i}">${t('rmSet')}</button></div>
  ${i < cur(mode).items.length - 1 ? `<button class="chip ssb ${it.ss ? 'on' : ''}" data-a="superset" data-m="${mode}" data-i="${i}">🔗 ${it.ss ? X('سوبر ست مع اللي تحت ✓', 'Superset with next ✓') : X('سوبر ست مع اللي تحت', 'Superset with next')}</button>` : ''}</div>`;
}
function itemsHTML(obj, mode) {
  if (!obj.items.length) return `<div class="glass card"><div class="empty"><div class="big">🏋️</div>${t('addExFirst')}</div></div>`;
  return obj.items.map((it, i) => cardHTML(it, i, mode)).join('');
}
function refreshCard(mode, i) {
  const o = cur(mode); const el = document.querySelector(`.exc[data-m="${mode}"][data-ix="${i}"]`);
  if (el && o.items[i]) el.outerHTML = cardHTML(o.items[i], i, mode); else renderView(false);
  liveStat(); kpSync();
}
function vPlanEdit() {
  const d = ui.draft;
  return `<div class="back-row"><button class="ibtn glass" data-a="draftBack">${I('back')}</button><h1>${d.isNew ? t('newPlan') : t('edit')}</h1></div>
  <label class="f">${t('planName')}</label><input class="inp" id="planName" value="${esc(d.name)}" placeholder="${t('planNamePh')}" data-i="pname" style="margin-bottom:14px">
  ${d.items.length ? `<div class="faint xs hint">${X('اضغط على رقم المجموعة لتحريكها أو نسخها أو مسحها', 'Tap a set number to move, copy or delete it')}</div>` : ''}${itemsHTML(d, 'plan')}<button class="btn gl block" data-a="pick" data-m="plan" style="margin-bottom:10px">${I('plus')} ${t('addEx')}</button><button class="btn pri block" data-a="savePlan">${t('savePlan')}</button>`;
}
function vLive() {
  const a = S.active;
  return `<div class="back-row"><button class="ibtn glass" data-a="liveBack">${I('back')}</button><div class="grow"><h1 class="ell">${esc(a.name)}</h1><div class="mut sm num" id="elapsed"></div></div></div>
  ${a.items.length ? `<div class="faint xs hint">${X('اضغط على رقم المجموعة لتحريكها أو نسخها أو مسحها', 'Tap a set number to move, copy or delete it')}</div>` : ''}${itemsHTML(a, 'live')}<button class="btn gl block" data-a="pick" data-m="live" style="margin-bottom:10px">${I('plus')} ${t('addEx')}</button>
  <button class="btn pri block" data-a="finish">${t('finish')}</button><button class="btn danger block" style="margin-top:10px" data-a="discard">${t('discard')}</button>`;
}
function liveStat() { const e = $('#elapsed'); if (e && S.active) { const ns = S.active.items.reduce((x, it) => x + it.sets.filter(s => s.done).length, 0); e.textContent = fmt((Date.now() - S.active.start) / 1000) + ' · ' + N(ns) + ' ' + t('sets') + ' ✓'; } }
setInterval(liveStat, 1000);

function startWorkout(name, items) { S.active = { id: uid(), name, start: Date.now(), items: JSON.parse(JSON.stringify(items)).map(ghostItem) }; S.timer = null; S.tpause = null; ui.live = true; ui.tab = 'train'; ui.hsub = null; save(); requestWake(); markNav(); placeInd(false); renderView('fwd'); liveStat(); }
function finishWorkout() {
  const a = S.active; const items = a.items.map(it => ({ ex: it.ex, ...((it.note || '').trim() ? { note: it.note.trim() } : {}), sets: it.sets.filter(s => s.done && (s.r > 0)).map(s => Object.assign({ w: +s.w || 0, r: +s.r || 0, rest: s.rest }, s.k ? { k: s.k } : {}, s.rpe ? { rpe: s.rpe } : {})) })).filter(it => it.sets.length);
  if (!items.length) { toast(t('noSets')); return; }
  const prs = []; items.forEach(it => { const prev = bestW(it.ex); const mx = Math.max(0, ...it.sets.filter(isWork).map(s => s.w)); if (mx > 0 && mx > prev) prs.push({ ex: it.ex, w: mx }); });
  const rec = { id: a.id, date: new Date().toISOString(), name: a.name, dur: Math.round((Date.now() - a.start) / 1000), items };
  S.history.push(rec); S.active = null; ui.live = false; S.timer = null; S.tpause = null; kpClose(); saveNow(); requestWake(); renderTbar();
  const vol = volOf(rec), ns = setsOf(rec);
  openSheet(`<div class="grab"></div><div class="empty"><div class="big">🎉</div><h2 style="margin:0">${t('greatJob')}</h2></div><div class="grid3"><div class="glass stat"><b class="num">${N(ns)}</b><span>${t('sets')}</span></div><div class="glass stat"><b class="num g">${N(Math.round(vol))}</b><span>${t('kg')} ${t('vol')}</span></div><div class="glass stat"><b class="num p">${N(Math.round(rec.dur / 60))}</b><span>${t('min')}</span></div></div>
  ${prs.length ? `<h2>🏆 ${t('newPR')}</h2>${prs.map(p => `<div class="glass card tight row between"><span>${esc(exName(exOf(p.ex)))}</span><b class="g num">${N(p.w)} ${t('kg')}</b></div>`).join('')}` : ''}<button class="btn pri block" style="margin-top:14px" data-a="close">${t('done')}</button>`, 'done');
  renderView('back');
}

/* exercise picker */
function pickList() {
  const q = ui.pickQ.trim().toLowerCase(); const o = cur(ui.pickMode); const have = new Set(o ? o.items.map(i => i.ex) : []);
  const list = EXALL.filter(e => (ui.pickM === 'all' || e.m === ui.pickM) && (!q || e.ar.includes(q) || e.en.toLowerCase().includes(q)));
  return list.slice(0, 80).map(e => `<button class="exrow glass" data-a="pickAdd" data-id="${e.id}"><div class="thumb">${thumb(e.m)}${exImg(e.id)}</div><div class="grow"><b class="ell" style="display:block">${esc(exName(e))}</b><span class="mut xs">${mName(e.m)} · ${qName(e.q)}</span></div>${have.has(e.id) ? `<span class="g">${I('check')}</span>` : `<span class="g">${I('plus')}</span>`}</button>`).join('') || `<div class="empty">${t('noExFound')}</div>`;
}
function openPicker(mode) {
  ui.swapAt = null; ui.pickMode = mode; ui.pickQ = ''; ui.pickM = 'all';
  openSheet(`<div class="grab"></div><div class="row between"><h2 style="margin:4px 0">${t('addEx')}</h2><button class="btn pri sm3" data-a="close">${t('done')}</button></div><div class="glass search">${I('search')}<input id="pickQ" placeholder="${t('search')}" data-i="pickQ"></div>
  <div class="chips" id="pickChips">${chipsM('pickM', ui.pickM)}</div><div id="pickRes">${pickList()}</div>`, 'pick');
}
function chipsM(act, on) { return `<button class="chip ${on === 'all' ? 'on' : ''}" data-a="${act}" data-v="all">${t('all')}</button>` + Object.keys(D.MUSCLES).map(k => `<button class="chip ${on === k ? 'on' : ''}" data-a="${act}" data-v="${k}">${mName(k)}</button>`).join(''); }

/* ---------- EXERCISES ---------- */
function exList() {
  const q = ui.exQ.trim().toLowerCase();
  const list = EXALL.filter(e => (ui.exM === 'all' || e.m === ui.exM) && (ui.exE === 'all' || e.q === ui.exE) && (!q || e.ar.includes(q) || e.en.toLowerCase().includes(q)));
  return { list, html: list.slice(0, ui.exN).map(e => `<button class="exrow glass" data-a="exinfo" data-id="${e.id}"><div class="thumb">${thumb(e.m)}${exImg(e.id)}</div><div class="grow"><b class="ell" style="display:block">${esc(exName(e))}</b><span class="mut xs">${mName(e.m)} · ${qName(e.q)}</span></div>${bestW(e.id) ? `<span class="pill g num">${N(bestW(e.id))} ${t('kg')}</span>` : ''}</button>`).join('') || `<div class="empty"><div class="big">🔍</div>${t('noExFound')}</div>` };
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
  return `<div class="grab"></div><div class="row between"><div class="grow"><h2 style="margin:4px 0 0">${esc(exName(e))}</h2><div class="mut sm">${esc(exAlt(e))}</div></div><button class="ibtn gb sm2" data-a="close">${I('x')}</button></div>
  ${EXI.url[id] ? `<div class="exhero" data-a="zoom" data-id="${id}"><img alt="" src="${EXI.url[id]}"></div>` : ''}
  <div class="row" style="margin-top:10px;gap:8px"><button class="btn gl sm3 grow" data-a="exiGet" data-id="${id}">${EXI.url[id] ? X('إعادة تحميل الصورة', 'Reload photo') : X('📷 تحميل صورة التمرين', '📷 Download exercise photo')}</button>${EXI.url[id] ? `<button class="btn danger sm3" data-a="exiDel" data-id="${id}">${I('x')}</button>` : ''}</div>
  <button class="btn gl sm3 block" style="margin-top:8px" data-a="yt" data-id="${id}">▶ ${X('شوف الفيديو على يوتيوب', 'Watch on YouTube')}</button>
  ${guideHTML(id)}
  <div class="mapwrap" style="margin:12px 0">${bodySVG([e.m], e.s)}<div class="row" style="justify-content:center;gap:16px;margin-top:6px;flex-wrap:wrap"><span class="sm"><b class="g">●</b> ${t('primary')}: ${mName(e.m)}</span>${e.s.length ? `<span class="sm"><b class="p">●</b> ${t('secondary')}: ${e.s.map(mName).join('، ')}</span>` : ''}</div></div>
  <div class="row" style="margin-bottom:6px"><span class="pill">${qName(e.q)}</span>${bw ? `<span class="pill g num">${t('myBest')}: ${N(bw)} ${t('kg')}</span>` : ''}</div>
  ${ls ? `<div class="mut sm num">${t('lastTime')}: ${ls.map(s => N(s.w) + '×' + N(s.r)).join('  ·  ')}</div>` : `<div class="faint sm">${t('noHist')}</div>`}
  ${exStatsHTML(id)}
  ${(n => n ? `<div class="nextw"><div class="grow"><b class="num">💡 ${X('الوزن المقترح المرة الجاية', 'Next weight')}: ${N(n.w)} ${t('kg')}</b><div class="mut xs">${n.why}</div></div></div>` : '')(nextWeight(id))}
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
const nrm = x => String(x).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\u064B-\u0652]/g, '');
function foodList() {
  const q = ui.fQ.trim().toLowerCase(); let l = foodAll().filter(f => (ui.fC === 'all' || f.c === ui.fC) && (!q || nrm(f.ar).includes(nrm(q)) || f.en.toLowerCase().includes(q)));
  const key = { k: 'k', p: 'p', c: 'cb', f: 'f' }[ui.fS]; return l.slice().sort((a, b) => b[key] - a[key]);
}
function foodRows(l, n, act = 'foodPick') {
  return l.slice(0, n).map(f => `<button class="foodrow glass" data-a="${act}" data-id="${f.id}"><div class="femo">${f.e || '🍽️'}</div><div class="grow"><b class="ell" style="display:block">${f.ap ? '≈ ' : ''}${esc(fName(f))}</b><div class="mac num ltr"><span>P ${N(f.p)}</span><span>C ${N(f.cb)}</span><span>F ${N(f.f)}</span></div></div><div style="text-align:end"><b class="num">${N(Math.round(f.k))}</b><div class="xs mut">${t('kcalShort')}</div></div></button>`).join('');
}
const waterOf = day => (S.water && S.water[day]) || 0;
const waterStep = () => Math.max(10, +S.waterStep || 250);
function waterCard(day) {
  const g = S.goals.water || 2500, v = waterOf(day), st = waterStep();
  return `<div class="glass card wcard"><div class="row between"><div><div class="mut sm">💧 ${X('الميّة', 'Water')}</div><div style="font-size:26px;font-weight:800" class="num">${N(v)}<span class="mut sm ltr"> / ${N(g)} ${X('مل', 'ml')}</span></div></div><button class="ibtn glass" data-a="waterSet" aria-label="settings">${I('gear')}</button></div><div class="mbar" style="margin:10px 0 12px"><i style="width:${Math.min(100, v / g * 100)}%;background:linear-gradient(90deg,#38bdf8,var(--g))"></i></div><div class="row" style="gap:8px"><button class="btn gl sm3 grow ltr" data-a="water" data-v="${-st}">− ${N(st)}</button><button class="btn pri sm3 grow ltr" data-a="water" data-v="${st}">+ ${N(st)}</button><button class="btn gl sm3 grow" data-a="waterCustom">${X('كمية تانية', 'Custom')}</button></div></div>`;
}
function vFood() {
  const day = ui.day; const ents = S.food[day] || []; const tot = dayTotals(day); const g = S.goals; const left = g.kcal - tot.k;
  const bar = (v, mx, col) => `<div class="mbar"><i style="width:${Math.min(100, v / mx * 100)}%;background:${col}"></i></div>`;
  const dayLabel = day === today() ? t('today') : tfmt(day + 'T12:00', { weekday: 'short', day: 'numeric', month: 'short' });
  return `<h1>${t('food')}</h1>
  <div class="row between" style="margin-bottom:10px"><button class="ibtn glass" data-a="dayMove" data-d="-1" style="${isAr() ? 'transform:scaleX(-1)' : ''}">${I('back')}</button><b>${dayLabel}</b><button class="ibtn glass" data-a="dayMove" data-d="1" style="${isAr() ? '' : 'transform:scaleX(-1)'}">${I('back')}</button></div>
  <div class="glass card" id="kcard"><div class="row between"><div><div class="mut sm">${t('eaten')}</div><div style="font-size:34px;font-weight:800" class="num">${N(Math.round(tot.k))}<span class="mut sm ltr"> / ${N(g.kcal)}</span></div></div><div style="text-align:end"><div class="mut sm">${left >= 0 ? t('left') : '+'}</div><b class="num ${left >= 0 ? 'g' : 'p'}" style="font-size:22px">${N(Math.abs(Math.round(left)))}</b></div></div>
  <div class="mbar" style="margin:10px 0 14px"><i style="width:${Math.min(100, tot.k / g.kcal * 100)}%;background:linear-gradient(90deg,var(--p),var(--g))"></i></div>
  <div class="col" style="gap:9px"><div><div class="row between xs"><span class="g">${t('protein')}</span><span class="num ltr">${N(Math.round(tot.p))} / ${N(g.p)}g</span></div>${bar(tot.p, g.p, 'var(--g)')}</div><div><div class="row between xs"><span class="p">${t('carbs')}</span><span class="num ltr">${N(Math.round(tot.c))} / ${N(g.c)}g</span></div>${bar(tot.c, g.c, 'var(--p)')}</div><div><div class="row between xs"><span style="color:var(--warn)">${t('fat')}</span><span class="num ltr">${N(Math.round(tot.f))} / ${N(g.f)}g</span></div>${bar(tot.f, g.f, 'var(--warn)')}</div></div></div>
  <div class="row" style="margin-bottom:14px"><button class="btn pri grow" data-a="foodBrowse">${t('addFood')}</button><button class="btn gl grow" data-a="calc">${X('الحاسبة', 'Calc')}</button><button class="btn gl grow" data-a="goals">${X('أهدافي', 'Goals')}</button></div>
  ${waterCard(day)}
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
  openSheet(`<div class="grab"></div><div class="row"><div class="femo">${f.e || '🍽️'}</div><div class="grow"><h2 style="margin:0">${esc(fName(f))}</h2><div class="mut sm num ltr">${N(f.k)} ${t('kcalShort')} · P ${N(f.p)} · C ${N(f.cb)} · F ${N(f.f)} / 100g</div>${f.ap ? `<div class="xs" style="color:var(--warn);margin-top:2px">≈ ${t('approx')}</div>` : ''}</div></div>
  <label class="f">${t('grams')}</label><input class="inp" id="gIn" type="number" inputmode="decimal" value="${sv[0]}" data-i="gIn" data-id="${id}"><div class="chips" style="margin-top:8px">${[50, 100, 150, 200, 300].map(g => `<button class="chip" data-a="gSet" data-g="${g}">${N(g)}g</button>`).join('')}<button class="chip" data-a="gSet" data-g="${sv[0]}">1 ${isAr() ? sv[1] : sv[2]} (${N(sv[0])}g)</button></div>
  <div class="glass card tight" id="gPrev" style="margin-top:6px"></div><button class="btn pri block" data-a="foodAdd" data-id="${id}">${t('addFood')}</button>`, 'amount'); gPrev(id);
}
function gPrev(id) { const f = foodOf(id), g = +($('#gIn') || {}).value || 0, m = g / 100; const el = $('#gPrev'); if (el) el.innerHTML = `<div class="row between"><b class="num" style="font-size:20px">${N(Math.round(f.k * m))} ${t('kcalShort')}</b>${macroLine({ p: f.p * m, c: f.cb * m, f: f.f * m })}</div>`; }
function calcSheet() {
  const p = S.profile; const lastB = S.body[S.body.length - 1] || {};
  openSheet(`<div class="grab"></div><div class="row between"><h2 style="margin:4px 0">${t('calc')}</h2><button class="ibtn gb sm2" data-a="close">${I('x')}</button></div>
  <div class="grid2"><div><label class="f">${t('sex')}</label><select class="inp" id="cSex"><option value="m" ${p.sex === 'm' ? 'selected' : ''}>${t('male')}</option><option value="f" ${p.sex === 'f' ? 'selected' : ''}>${t('female')}</option></select></div><div><label class="f">${t('age')}</label><input class="inp" id="cAge" type="number" inputmode="numeric" value="${p.age}"></div>
  <div><label class="f">${t('bodyW')}</label><input class="inp" id="cW" type="number" inputmode="decimal" value="${lastB.w || ''}"></div><div><label class="f">${t('height')}</label><input class="inp" id="cH" type="number" inputmode="numeric" value="${lastB.h || ''}"></div></div>
  <label class="f">${t('activity')}</label><select class="inp" id="cAct">${[[1.2, 'a1'], [1.375, 'a2'], [1.55, 'a3'], [1.725, 'a4'], [1.9, 'a5']].map(([v, k]) => `<option value="${v}" ${+p.act === v ? 'selected' : ''}>${t(k)}</option>`).join('')}</select>
  <label class="f">${t('goal')}</label><select class="inp" id="cGoal"><option value="cut" ${p.goal === 'cut' ? 'selected' : ''}>${t('gCut')}</option><option value="keep" ${p.goal === 'keep' ? 'selected' : ''}>${t('gKeep')}</option><option value="bulk" ${p.goal === 'bulk' ? 'selected' : ''}>${t('gBulk')}</option></select>
  <button class="btn pur block" style="margin-top:14px" data-a="calcGo">${t('calc')}</button><div id="cRes"></div>`, 'calc');
}
function calcGo() {
  const sex = $('#cSex').value, age = +$('#cAge').value, w = +$('#cW').value, h = +$('#cH').value, act = +$('#cAct').value, goal = $('#cGoal').value;
  if (!(age > 0 && w > 0 && h > 0)) { toast(t('noData')); return; }
  S.profile = { sex, age, act, goal };
  const r = calcTargets({ sex, age, w, h, act, goal });
  $('#cRes').innerHTML = `<div class="glass card" style="margin-top:14px"><h3>${t('suggested')}</h3><div style="font-size:34px;font-weight:800" class="num g">${N(r.k)} <span class="mut sm">${t('kcal')}</span></div>${macroLine({ p: r.p, c: r.c, f: r.f })}<div class="mut sm" style="margin-top:6px">💧 ${N(r.water)} ${X('مل ميّة في اليوم', 'ml water / day')}</div><div class="mut xs" style="margin-top:8px;line-height:1.6">${X('احتياجك للحفاظ على الوزن', 'Maintenance')}: ${N(r.tdee)} ${t('kcal')} · ${X('السعرات الأساسية (BMR)', 'BMR')}: ${N(r.bmr)}<br>${X('الحساب: معادلة Mifflin-St Jeor × معامل النشاط، النقص/الزيادة كنسبة من احتياجك، البروتين حسب توصيات ISSN. دي أرقام استرشادية مش بديل لأخصائي تغذية.', 'Mifflin-St Jeor × activity factor; deficit/surplus as % of maintenance; protein per ISSN. Estimates, not medical advice.')}</div><button class="btn pri block" style="margin-top:12px" data-a="calcApply" data-k="${r.k}" data-p="${r.p}" data-c="${r.c}" data-f="${r.f}" data-w="${r.water}">${t('apply')}</button></div>`; save();
}
/* goals from body data (Mifflin-St Jeor; protein per ISSN; fat 25% kcal; water ≈ EFSA/IOM range) */
function calcTargets({ sex, age, w, h, act, goal }) {
  const bmr = 10 * w + 6.25 * h - 5 * age + (sex === 'm' ? 5 : -161), tdee = bmr * act;
  let k = tdee * (goal === 'cut' ? 0.8 : goal === 'bulk' ? 1.1 : 1);
  k = Math.max(k, sex === 'm' ? 1500 : 1200); if (goal === 'cut') k = Math.min(k, tdee);
  k = Math.round(k / 10) * 10;
  const p = Math.round(w * (goal === 'cut' ? 2.2 : 1.8)), f = Math.round(Math.max(w * 0.7, k * 0.25 / 9)), c = Math.max(0, Math.round((k - p * 4 - f * 9) / 4));
  let water = w * 33 + (act >= 1.9 ? 550 : act >= 1.725 ? 400 : act >= 1.55 ? 250 : 0); water = Math.min(4500, Math.max(sex === 'm' ? 2000 : 1600, water)); water = Math.round(water / 50) * 50;
  return { k, p, c, f, water, bmr: Math.round(bmr), tdee: Math.round(tdee) };
}
function goalsSheet() {
  const g = S.goals; const row = (id, lb, v, u) => `<div><label class="f">${lb}</label><div class="row" style="gap:8px"><input class="inp grow" id="${id}" type="number" inputmode="numeric" value="${v}"><span class="mut sm" style="min-width:30px">${u}</span></div></div>`;
  openSheet(`<div class="grab"></div><div class="row between"><h2 style="margin:4px 0">🎯 ${X('أهدافي', 'My goals')}</h2><button class="ibtn gb sm2" data-a="close">${I('x')}</button></div>
  <div class="mut sm" style="margin-bottom:8px">${X('عدّل أي رقم بمزاجك، أو دوس "احسب تلقائي" وهيحسبهم من بياناتك.', 'Edit any number, or auto-calculate from your body data.')}</div>
  <div class="grid2">${row('gK', t('kcal'), g.kcal, X('سعر', 'kcal'))}${row('gP', t('protein'), g.p, 'g')}${row('gC', t('carbs'), g.c, 'g')}${row('gF', t('fat'), g.f, 'g')}</div>
  ${row('gW', '💧 ' + X('الميّة', 'Water'), g.water || 2500, X('مل', 'ml'))}
  <div class="row" style="margin-top:14px"><button class="btn gl grow" data-a="calc">${X('احسب تلقائي', 'Auto-calculate')}</button><button class="btn pri grow" data-a="goalsSave">${X('حفظ', 'Save')}</button></div>`, 'goals');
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
  if (ui.hsub && ui.hsub.season) return vSeason(ui.hsub.season);
  if (ui.hsub === 'cups') return vCups();
  if (ui.hsub === 'list') return vHistList();
  if (ui.hsub && ui.hsub.id) return vHistDetail(ui.hsub.id);
  const body = S.body; const last = body[body.length - 1]; const first = body[0]; const bmi = last && last.h ? last.w / Math.pow(last.h / 100, 2) : 0;
  const totVol = S.history.reduce((a, h) => a + volOf(h), 0);
  const eid = ui.progEx; let exPts = [];
  if (eid) exPts = S.history.map(h => { const it = h.items.find(x => x.ex === eid); const w = it && it.sets.filter(isWork); if (!w || !w.length) return null; return { y: Math.max(...w.map(s => s.w)), l: dl(h.date), r: Math.max(...w.map(s => e1rm(s.w, s.r))) }; }).filter(Boolean);
  return `<h1>${t('prog')}</h1>
  <div class="grid3" style="margin-bottom:14px"><div class="glass stat"><b class="num">${N(S.history.length)}</b><span>${t('workouts')}</span></div><div class="glass stat"><b class="g num">${N(Math.round(totVol / 1000 * 10) / 10)}k</b><span>${t('totalVol')} (${t('kg')})</span></div><div class="glass stat"><b class="p num">${N(streak())}</b><span>${t('streak')}</span></div></div>
  ${cupsCard()}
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
  hs.forEach(h => { const k = tfmt(h.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); if (k !== cur) { cur = k; out += `<div class="hist-day">${k}</div>`; } out += histCard(h); });
  return `<div class="back-row"><button class="ibtn glass" data-a="histBack">${I('back')}</button><h1>${t('history')}</h1></div>${out || `<div class="glass card"><div class="empty"><div class="big">📈</div>${t('emptyHist')}</div></div>`}`;
}
function vHistDetail(id) {
  const h = S.history.find(x => x.id === id); if (!h) return `<div class="empty">${t('noData')}</div>`;
  return `<div class="back-row"><button class="ibtn glass" data-a="histBack">${I('back')}</button><div class="grow"><h1 class="ell">${esc(h.name)}</h1><div class="mut sm">${tfmt(h.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · ${new Date(h.date).toLocaleTimeString(loc(), { hour: '2-digit', minute: '2-digit' })}</div></div></div>
  <div class="grid3" style="margin-bottom:14px"><div class="glass stat"><b class="num p">${durTxt(h.dur)}</b><span>${X('المدة', 'Duration')}</span></div><div class="glass stat"><b class="num">${N(setsOf(h))}</b><span>${t('sets')}</span></div><div class="glass stat"><b class="num g">${N(Math.round(volOf(h)))}</b><span>${t('kg')} ${t('vol')}</span></div></div>
  ${h.items.map(it => { const e = exOf(it.ex); const v = it.sets.filter(isWork).reduce((a, s) => a + s.w * s.r, 0); const mx = Math.max(0, ...it.sets.filter(isWork).map(s => s.w));
    return `<div class="glass card"><div class="row"><div class="thumb">${thumb(e.m)}${exImg(e.id)}</div><div class="grow"><h3 class="ell">${esc(exName(e))}</h3><div class="mut xs">${mName(e.m)} · ${N(it.sets.length)} ${t('sets')} · ${N(Math.round(v))} ${t('kg')}</div></div></div>
    ${it.note ? `<div class="mut sm" dir="auto" style="margin:8px 0 0;white-space:pre-wrap">📝 ${esc(it.note)}</div>` : ''}
    <div class="tbl h"><span>#</span><span>${t('weight')}</span><span>${t('reps')}</span><span>${t('rest')}</span></div>
    ${it.sets.map((s, j) => `<div class="tbl"><span class="setn" style="margin:auto;width:28px;height:28px">${s.k ? `<span class="kb k${s.k}">${s.k.toUpperCase()}</span>` : setLbl(it, j)}</span><b class="${s.w === mx && mx > 0 ? 'g' : ''}">${N(s.w)} ${t('kg')}</b><b>${N(s.r)}</b><span class="mut">${s.rest ? fmt(s.rest) : '—'}</span></div>`).join('')}</div>`; }).join('')}
  <button class="btn pri block" data-a="repeatW" data-id="${h.id}">${I('play')} ${X('ابدأ نفس التمرين تاني', 'Start this workout again')}</button>`;
}

/* ---------- SETTINGS (overlay) ---------- */
function vMore() {
  const th = S.theme || 'auto';
  return `<h1 style="margin-top:0">${t('more')}</h1>
  <div class="glass card"><div class="row"><div class="logo" style="background:linear-gradient(135deg,#7c3aed,#22c55e);display:grid;place-items:center;color:#fff">${I('users')}</div><div class="grow"><h3>${t('rooms')} <span class="pill">${X('قريبًا', 'soon')}</span></h3><div class="mut sm">${t('roomsD')}</div></div></div><div class="mut xs" style="margin-top:8px">${t('roomsSoon')}</div></div>
  <div class="glass card"><label class="f" style="margin-top:0">${t('yourName')}</label><input class="inp" value="${esc(S.name)}" data-i="name" placeholder="${t('nameTake')}">
  <label class="f">${X('المظهر', 'Appearance')}</label><div class="seg"><i class="ind"></i><button data-a="theme" data-v="auto" class="${th === 'auto' ? 'on' : ''}">${I('auto')} ${X('النظام', 'System')}</button><button data-a="theme" data-v="light" class="${th === 'light' ? 'on' : ''}">${I('sun')} ${X('فاتح', 'Light')}</button><button data-a="theme" data-v="dark" class="${th === 'dark' ? 'on' : ''}">${I('moon')} ${X('داكن', 'Dark')}</button></div>
  <label class="f">${t('lang')}</label><div class="seg"><i class="ind"></i><button data-a="lang" data-v="ar" class="${isAr() ? 'on' : ''}">العربية</button><button data-a="lang" data-v="en" class="${!isAr() ? 'on' : ''}">English</button></div>
  <label class="f">${X('أسماء التمارين', 'Exercise names')}</label><div class="seg"><i class="ind"></i><button data-a="exlang" data-v="app" class="${exMode() === 'app' ? 'on' : ''}">${X('زي اللغة', 'App language')}</button><button data-a="exlang" data-v="ar" class="${exMode() === 'ar' ? 'on' : ''}">العربية</button><button data-a="exlang" data-v="en" class="${exMode() === 'en' ? 'on' : ''}">English</button></div>
  </div>${sndCard()}
  <div class="glass card"><h3>${I('cloud')} ${X('صور التمارين', 'Exercise photos')}</h3><p class="mut sm" style="margin:6px 0">${X('بتتنزّل مرة واحدة بالنت وبتتضغط وتتخزن على موبايلك وتشتغل أوفلاين. الصورة بتظهر في القوايم وأول صفحة التمرين، ورسم العضلات فاضل زي ما هو.', 'Downloaded once, compressed and stored on your phone for offline use. Shown in lists and at the top of each exercise; the muscle map stays.')}</p>
  <div class="row eq3" style="margin-top:10px"><button class="btn pur sm3 grow" data-a="exiPlans">${X('صور تمارين برامجي', 'My plans photos')}</button><button class="btn gl sm3 grow" data-a="exiAll">${X('كل التمارين', 'All exercises')}</button></div><button class="btn danger sm3 block" style="margin-top:8px" data-a="exiClear">${X('مسح كل الصور', 'Delete all photos')}</button><div class="mut xs" style="margin-top:8px">${X('عدد الصور المخزّنة: ', 'Stored photos: ')}${N(Object.keys(EXI.url).length)}</div></div>
  <div class="glass card"><h3>${I('cloud')} ${t('videos')}</h3><p class="mut sm" style="margin:6px 0">${t('vHelp')}</p><label class="f">${t('vBase')}</label><input class="inp" dir="ltr" value="${esc(S.videoBase)}" data-i="vbase" placeholder="https://example.com/videos">
  <div class="row eq3" style="margin-top:12px"><button class="btn pur sm3 grow" data-a="vPick">${t('vPick')}</button><button class="btn gl sm3 grow" data-a="vAll">${t('vAll')}</button><button class="btn gl sm3 grow" data-a="vPlans">${X('تمارين برامجي بس', 'My plans only')}</button></div><button class="btn danger sm3 block" style="margin-top:8px" data-a="vClear">${t('vClear')}</button><div class="mut xs" id="vstor" style="margin-top:8px"></div></div>

  <div class="glass card"><div class="row between"><div class="grow"><h3>${X('وضع الأجهزة الضعيفة', 'Low-end device mode')}</h3><p class="mut sm" style="margin:4px 0 0">${X('بيلغي الشفافية والتمويه (blur) والحركات التقيلة عشان التطبيق يبقى أخف. مقفول افتراضيًا.', 'Disables transparency, blur and heavy effects for a lighter app. Off by default.')}</p></div><button class="tgl ${S.lite ? 'on' : ''}" data-a="lite" aria-label="lite"><i></i></button></div></div>
  <div class="glass card"><div class="row between"><div class="grow"><h3>${X('أزرار الوقت الجاهزة', 'Rest time shortcuts')}</h3><p class="mut sm" style="margin:4px 0 0">${X('صف أوقات سريعة (0:30، 1:00…) فوق كيبورد الراحة.', 'A row of quick times above the rest keypad.')}</p></div><button class="tgl ${S.restChips ? 'on' : ''}" data-a="restChips" aria-label="rest shortcuts"><i></i></button></div></div>
  <div class="glass card"><div class="row between"><div class="grow"><h3>${X('كارت الوزن المقترح', 'Suggested weight card')}</h3><p class="mut sm" style="margin:4px 0 0">${X('الكارت اللي فوق المجموعات وفيه زرار «طبّق».', 'The card above the sets with the Apply button.')}</p></div><button class="tgl ${S.nextCard !== false ? 'on' : ''}" data-a="nextCard" aria-label="suggested weight"><i></i></button></div></div>
  <div class="glass card wcard"><div class="row between"><h3>${X('ويدجيت الشاشة الرئيسية', 'Home-screen widgets')}</h3><span class="pill g">${X('جديد', 'New')}</span></div>
  <p class="mut sm" style="margin:8px 0 14px">${X('ضيف ويدجيت على شاشة موبايلك وتحكم في شكلها. حجمها بيتغير بالسحب.', 'Put widgets on your phone and style them. Resizable by dragging.')}</p>
  <div class="wsec">${X('المظهر', 'Style')}</div>
  <div class="seg"><i class="ind"></i>${[['glass', '✨ زجاج', '✨ Glass'], ['app', 'التطبيق', 'App'], ['light', 'فاتح', 'Light'], ['dark', 'داكن', 'Dark']].map(([v, a, b]) => `<button data-a="wtheme" data-v="${v}" class="${wTh() === v ? 'on' : ''}">${X(a, b)}</button>`).join('')}</div>
  <div class="wprev ${wTh() === 'glass' ? 'glass' : ''}" id="wprev" style="--wo:${wOpV() / 100};--wg:${wGlV() / 100}"><div class="wpc"><b>${X('اليوم', 'Today')}</b><span>1850 / 2400 ${X('سعرة', 'kcal')}</span></div></div>
  <div class="wsl"><div class="row between"><label>${X('الشفافية', 'Transparency')}</label><b class="num g" id="wopV">${wOpV()}%</b></div><input type="range" class="rngi" min="15" max="100" step="5" value="${wOpV()}" data-i="wop"><div class="row between faint xs"><span>${X('شفاف', 'Clear')}</span><span>${X('معتم', 'Solid')}</span></div></div>
  <div class="wsl glassonly ${wTh() === 'glass' ? '' : 'off'}"><div class="row between"><label>${X('مستوى الـ Liquid Glass', 'Liquid Glass level')}</label><b class="num g" id="wglV">${wGlV()}%</b></div><input type="range" class="rngi" min="0" max="100" step="5" value="${wGlV()}" data-i="wgl"><div class="row between faint xs"><span>${X('خفيف', 'Subtle')}</span><span>${X('لامع', 'Glossy')}</span></div><p class="faint xs" style="margin:4px 0 0">${X('المستوى ده بيأثر على مظهر «زجاج» بس: كل ما زوّدته بقت الحافة واللمعة والبريق أوضح. في المظاهر التانية مفيش له تأثير. والمعاينة فوق تقريبية، والشكل الحقيقي بيظهر على الويدجيت نفسه فوق خلفية موبايلك.', 'This level only affects the Glass style: the higher it is, the brighter the edge, shine and highlights. It does nothing for the other styles. The preview above is approximate; the real look shows on the widget itself over your wallpaper.')}</p></div>
  <div class="wsec" style="margin-top:16px">${X('إضافة ويدجيت', 'Add a widget')}</div>
  <div class="grid2 wadd" style="gap:8px"><button class="btn gl sm3" data-a="wpin" data-k="workout">${X('ابدأ تمرين', 'Workout')}</button><button class="btn gl sm3" data-a="wpin" data-k="today">${X('اليوم (سعرات)', 'Today (calories)')}</button><button class="btn gl sm3" data-a="wpin" data-k="water">${X('الميّة', 'Water')}</button><button class="btn gl sm3" data-a="wpin" data-k="train">${X('الستريك والأسبوع', 'Streak & week')}</button><button class="btn gl sm3" data-a="wpin" data-k="quick">${X('اختصارات', 'Shortcuts')}</button><button class="btn gl sm3" data-a="wpin" data-k="weight">${X('وزني', 'My weight')}</button></div>
  <p class="faint xs" style="margin:10px 0 0">${X('أو يدوي: اضغط مطوّل على الشاشة الرئيسية ← الويدجيت ← جيماوي.', 'Or manually: long-press the home screen → Widgets → Gymawy.')}</p></div>
  <div class="glass card"><h3>${t('backup')}</h3><div class="row" style="margin-top:10px"><button class="btn gl sm3 grow" data-a="export">${t('export')}</button><button class="btn gl sm3 grow" data-a="exportPlans">${X('تصدير البرامج فقط', 'Export plans only')}</button></div><div class="row" style="margin-top:10px"><button class="btn pur sm3 grow" data-a="import">${t('import')}</button></div><div class="mut xs" style="margin-top:6px;line-height:1.6">${X('«تصدير بياناتي» للنقل لموبايل جديد (كل حاجة). «تصدير البرامج فقط» لإرسال برامج التمارين لصاحبك من غير السجل والأكل والميّة. الاستيراد بيعرف النوعين تلقائي.', '"Export my data" moves everything to a new phone. "Export plans only" shares just your workout plans. Import detects both.')}</div><input type="file" id="impf" accept="application/json" hidden><button class="btn danger sm3 block" style="margin-top:10px" data-a="wipe">${t('wipe')}</button></div>
  <div class="glass card"><h3>${X('البرنامج والأسئلة', 'Setup and program')}</h3><button class="btn pur sm3 block" style="margin-top:10px" data-a="obStart">${X('جاوب الأسئلة واقترحلي برنامج', 'Answer questions and get a program')}</button></div>
  <div class="glass card"><button class="btn gl sm3 block" data-a="updManual">${I('dl')} ${X('التحقق من التحديثات', 'Check for updates')}</button><div class="mut xs" id="updState" style="margin-top:8px;text-align:center"></div><div class="faint xs" style="text-align:center">${X('الإصدار الحالي', 'Current version')}: v<span id="updVer">${esc(appVer)}</span></div></div>
  <div class="credit"><p class="faint xs">${t('made')} Ziad Elmasri · Gymawy v${esc(appVer)}</p><button class="igbtn" data-a="ig" aria-label="Instagram">${IG}</button></div>`;
}
function sndCard() {
  const rows = SOUNDS.map(([id, ar, en]) => `<div class="sndrow ${S.snd === id ? 'on' : ''}" data-a="sndPick" data-id="${id}"><span class="radio"></span><b class="grow">${X(ar, en)}</b><button class="ibtn gb sm2" data-a="sndPlay" data-id="${id}">${I('play')}</button></div>`).join('');
  const mine = (S.sounds || []).map(s => `<div class="sndrow ${S.snd === 'u:' + s.id ? 'on' : ''}" data-a="sndPick" data-id="u:${s.id}"><span class="radio"></span><b class="grow ell">🎵 ${esc(s.name)}</b><button class="ibtn gb sm2" data-a="sndPlay" data-id="u:${s.id}">${I('play')}</button><button class="ibtn sm2 sndx" data-a="sndDel" data-id="${s.id}">${I('trash')}</button></div>`).join('');
  return `<div class="glass card"><div class="row between"><h3>${X('صوت انتهاء التايمر', 'Timer end sound')}</h3><button class="chip ${S.sound ? 'on' : ''}" data-a="sound">${S.sound ? 'ON' : 'OFF'}</button></div>${rows}
  <div class="hist-day" style="margin:14px 2px 4px">${X('أصواتي', 'My sounds')}</div>${mine || `<div class="faint xs" style="margin:4px 2px">${X('لسه ما ضفتش صوت من عندك', 'No sounds of your own yet')}</div>`}
  <button class="btn pur sm3 block" style="margin-top:10px" data-a="sndFile">${I('plus')} ${X('ضيف صوت من جهازك', 'Add your own sound')}</button><input type="file" id="sndf" accept="audio/*" hidden>
  <div class="faint xs" style="margin-top:8px">${X('أصوات التطبيق ثابتة، والمسح بيشتغل على أصواتك إنت بس. الصوت بيشتغل لما التطبيق مفتوح؛ في الخلفية الإشعار بيستخدم صوت المنبه بتاع الموبايل.', 'Built-in sounds are fixed; delete only removes your own. Plays while the app is open; in the background the notification uses the phone alarm sound.')}</div></div>`;
}
const refreshMore = () => { $('#more').innerHTML = moreHTML(); storageInfo(); segAll(); };
async function storageInfo() { try { const e = await navigator.storage.estimate(); const el = $('#vstor'); if (el) el.textContent = t('storage') + ': ' + (e.usage / 1048576).toFixed(1) + ' MB'; } catch (e) {} }

/* ---------- events ---------- */
document.addEventListener('click', ev => { const el = ev.target.closest('[data-a]'); if (!el) return; const f = A[el.dataset.a]; if (f) f(el.dataset, el, ev); });
document.addEventListener('input', ev => {
  const el = ev.target; const i = el.dataset && el.dataset.i; if (!i) return;
  if (i === 'w' || i === 'r') { const o = cur(el.dataset.m); if (!o) return; const s = o.items[+el.dataset.x].sets[+el.dataset.y]; s[i] = el.value === '' ? 0 : +el.value; save(); }
  else if (i === 'pname') { ui.draft.name = el.value; }
  else if (i === 'name') { S.name = el.value; save(); }
  else if (i === 'vbase') { S.videoBase = el.value; save(); }
  else if (i === 'wop' || i === 'wgl') { const v = +el.value, c = el.closest('.wcard'); if (i === 'wop') { S[wOpKey()] = v; c.querySelector('#wopV').textContent = v + '%'; c.querySelector('#wprev').style.setProperty('--wo', v / 100); } else { S.wGl = v; c.querySelector('#wglV').textContent = v + '%'; c.querySelector('#wprev').style.setProperty('--wg', v / 100); } save(); wSyncSoon(); }
  else if (i === 'exQ') { ui.exQ = el.value; ui.exN = 50; const r = exList(); $('#exRes').innerHTML = r.html + (r.list.length > ui.exN ? `<button class="btn gl block" data-a="exMore">${t('more50')}</button>` : ''); }
  else if (i === 'pickQ') { ui.pickQ = el.value; $('#pickRes').innerHTML = pickList(); }
  else if (i === 'fQ') { ui.fQ = el.value; ui.fN = 40; $('#fBrowse').innerHTML = fBrowseInner(); }
  else if (i === 'gIn') gPrev(el.dataset.id);
});
document.addEventListener('change', ev => { if (ev.target.id === 'impf') importFile(ev.target.files[0]); else if (ev.target.id === 'sndf') pickSound(ev.target.files[0]); });
async function pickSound(f) {
  if (!f) return; if (f.size > 8 * 1048576) { toast(X('الملف كبير (أقصى حاجة ٨ ميجا)', 'File too large (max 8 MB)')); return; }
  try { const data = await f.arrayBuffer(); unlockAudio(); await audioCtx.decodeAudioData(data.slice(0)); const sid = uid(); await idbSet('snd:' + sid, { name: f.name, data }); S.sounds.push({ id: sid, name: f.name }); S.snd = 'u:' + sid; saveNow(); refreshMore(); playSnd(S.snd); toast(X('اتحفظ صوتك', 'Sound saved')); }
  catch (e) { toast(X('الملف ده مش صوت مدعوم', 'Unsupported audio file')); }
}

/* ---------- PRs, seasons, trophies ---------- */
const exImg = id => EXI.url[id] ? `<img class="exph" alt="" src="${EXI.url[id]}">` : '';
function exSessions(id) { return S.history.filter(h => h.items.some(i => i.ex === id)).map(h => ({ d: h.date, sets: h.items.filter(i => i.ex === id).flatMap(i => i.sets).filter(isWork) })).filter(q => q.sets.length); }
function prCheck(id, set) {
  let prior = []; S.history.forEach(h => h.items.forEach(i => { if (i.ex === id) prior = prior.concat(i.sets); }));
  if (S.active) S.active.items.forEach(i => { if (i.ex === id) i.sets.forEach(x => { if (x !== set && x.done) prior.push(x); }); });
  prior = prior.filter(x => x.k !== 'w');
  if (!prior.length || !(+set.w > 0) || set.k === 'w') return null;
  if (+set.w > Math.max(...prior.map(x => +x.w || 0))) return 'w';
  const same = prior.filter(x => (+x.w || 0) === +set.w);
  if (same.length && +set.r > Math.max(...same.map(x => +x.r || 0))) return 'r';
  return null;
}
function allPRs() {
  const seen = {}, out = [], got = new Set();
  S.history.forEach(h => h.items.forEach(it => {
    const id = it.ex; it.sets.forEach(x => {
      if (x.k === 'w') return;
      const w = +x.w || 0, r = +x.r || 0, e = seen[id]; let ty = null;
      if (e && w > 0) { if (w > e.w) ty = 'w'; else if (e.r[w] !== undefined && r > e.r[w]) ty = 'r'; }
      const q = seen[id] = e || { w: 0, r: {} }; if (w > q.w) q.w = w; if (q.r[w] === undefined || r > q.r[w]) q.r[w] = r;
      if (ty) { const k = h.id + id + ty; if (!got.has(k)) { got.add(k); out.push({ ex: id, date: h.date, type: ty, w, r }); } }
    });
  }));
  return out;
}
function exStatsHTML(id) {
  const ss = exSessions(id); if (!ss.length) return '';
  const all = ss.flatMap(q => q.sets), W = x => +x.w || 0, R = x => +x.r || 0;
  const bw = Math.max(...all.map(W)), atBw = Math.max(...all.filter(x => W(x) === bw).map(R));
  const br = Math.max(...all.map(R)), atBr = Math.max(...all.filter(x => R(x) === br).map(W));
  const pts = ss.map(q => ({ y: Math.max(...q.sets.map(W)), l: dl(q.d) }));
  const tr = pts.length > 1 ? pts[pts.length - 1].y - pts[pts.length - 2].y : 0;
  const prK = new Set(allPRs().filter(p => p.ex === id).map(p => p.date));
  return `<h2>${X('تطوري في التمرين', 'My progress')}</h2>
  <div class="grid2"><div class="glass stat"><b class="g num">${N(bw)} ${t('kg')}</b><span>${X('أعلى وزن', 'Best weight')} · ${N(atBw)} ${X('عدّة', 'reps')}</span></div><div class="glass stat"><b class="p num">${N(br)} ${X('عدّة', 'reps')}</b><span>${X('أكتر عدّات', 'Most reps')} · ${N(atBr)} ${t('kg')}</span></div></div>
  <div class="glass card" style="margin-top:10px"><div class="row between"><h3>${X('أعلى وزن كل مرة', 'Top weight per session')}</h3>${pts.length > 1 ? `<b class="num ${tr >= 0 ? 'g' : 'p'}">${tr > 0 ? '▲' : tr < 0 ? '▼' : '■'} ${N(Math.abs(rnd(tr, 1)))}</b>` : ''}</div>${lineChart(pts)}</div>
  <h3 style="margin:12px 0 4px">${X('آخر مرات', 'Recent sessions')}</h3>${ss.slice(-5).reverse().map(q => `<div class="row between sm" style="padding:7px 0;border-top:1px solid var(--line)"><span class="mut">${dl(q.d)}${prK.has(q.d) ? ' 🏆' : ''}</span><span class="num" style="direction:ltr;unicode-bidi:isolate">${q.sets.map(x => N(W(x)) + '×' + N(R(x))).join('  ')}</span></div>`).join('')}`;
}
const TIERS = [['bronze', 'برونزي', 'Bronze'], ['silver', 'فضي', 'Silver'], ['gold', 'ذهبي', 'Gold'], ['plat', 'بلاتيني', 'Platinum'], ['dia', 'ماسي', 'Diamond'], ['mast', 'ماستر', 'Master'], ['leg', 'أسطورة', 'Legend']];
const tierName = n => n > 0 ? X(TIERS[n - 1][1], TIERS[n - 1][2]) : X('لسه', 'Unranked');
const tierOf = (v, steps) => { let n = 0; steps.forEach((x, i) => { if (v >= x) n = i + 1; }); return n; };
const medal = (n, ic) => `<span class="medal t${n}">${ic || '🏆'}</span>`;
function monthDays(ym) { const [y, m] = ym.split('-').map(Number); const last = new Date(y, m, 0).getDate(), now = today(), out = []; for (let d = 1; d <= last; d++) { const k = ym + '-' + String(d).padStart(2, '0'); if (k <= now) out.push(k); } return out; }
function dayPts(day) {
  const g = S.goals, tot = dayTotals(day), r = { f: 0, w: 0, kOk: 0, pOk: 0, wOk: 0 };
  if (tot.k > 0 && g.kcal > 0 && Math.abs(tot.k - g.kcal) <= g.kcal * 0.1) { r.f += 15; r.kOk = 1; }
  if (g.p > 0 && tot.p >= g.p * 0.9) { r.f += 10; r.pOk = 1; }
  if (waterOf(day) >= (g.water || 2500)) { r.w += 10; r.wOk = 1; }
  return r;
}
function seasonScore(ym) {
  const dk = h => today(new Date(h.date)), ins = h => dk(h).slice(0, 7) === ym;
  const days = new Set(S.history.filter(ins).map(dk)); const prs = allPRs().filter(p => today(new Date(p.date)).slice(0, 7) === ym);
  const train = days.size * 30, pr = Math.min(800, prs.reduce((a, p) => a + (p.type === 'w' ? 40 : 20), 0));
  let food = 0, water = 0; monthDays(ym).forEach(d => { const q = dayPts(d); food += q.f; water += q.w; });
  const bm = S.body.filter(b => String(b.d || b.ts).slice(0, 7) === ym); let body = 0;
  if (bm.length > 1) { const dd = bm[bm.length - 1].w - bm[0].w, gl = (S.profile && S.profile.goal) || 'keep'; if (gl === 'cut' ? dd <= -0.5 : gl === 'bulk' ? dd >= 0.3 : Math.abs(dd) <= 1) body = gl === 'keep' ? 40 : 60; }
  const tr = train + pr, nu = food + water, total = tr + nu + body;
  return { days: days.size, prs: prs.length, train, pr, food, water, body, tr, nu, total, rT: tierOf(tr, [100, 250, 450, 650, 850, 1050, 1300]), rN: tierOf(nu, [150, 350, 600, 800, 950, 1030, 1075]), rO: tierOf(total, [250, 600, 1000, 1400, 1750, 2100, 2450]) };
}
const OV = [250, 600, 1000, 1400, 1750, 2100, 2450];
function lifeStats() {
  const keys = new Set([...Object.keys(S.food || {}), ...Object.keys(S.water || {})]); let kd = 0, pd = 0, wd = 0;
  keys.forEach(d => { const q = dayPts(d); kd += q.kOk; pd += q.pOk; wd += q.wOk; });
  const days = [...new Set(S.history.map(h => today(new Date(h.date))))].sort(); let best = 0, run = 0, prev = null;
  days.forEach(d => { if (prev) { const df = Math.round((new Date(d) - new Date(prev)) / 864e5); run = df === 1 ? run + 1 : 1; } else run = 1; if (run > best) best = run; prev = d; });
  return { wk: S.history.length, vol: S.history.reduce((a, h) => a + volOf(h), 0), pr: allPRs().length, kd, pd, wd, st: best };
}
function cupDefs() {
  const L = lifeStats();
  return [['🏋️', 'عدد التمارين', 'Workouts', L.wk, [5, 20, 50, 120, 300, 600, 1000]], ['🔥', 'أطول سلسلة أيام', 'Longest streak (days)', L.st, [3, 7, 14, 30, 60, 100, 180]], ['📈', 'أرقام قياسية', 'Personal records', L.pr, [3, 10, 25, 60, 120, 250, 500]], ['⚖️', 'حجم الأوزان (كجم)', 'Total volume (kg)', Math.round(L.vol), [5000, 25000, 75000, 200000, 500000, 1200000, 3000000]], ['💧', 'أيام الميّة', 'Water goal days', L.wd, [5, 20, 50, 120, 250, 450, 700]], ['🎯', 'أيام السعرات', 'Calorie goal days', L.kd, [5, 20, 50, 120, 250, 450, 700]], ['🥩', 'أيام البروتين', 'Protein goal days', L.pd, [5, 20, 50, 120, 250, 450, 700]]].map(([ic, ar, en, v, st]) => ({ ic, n: X(ar, en), v, st, tier: tierOf(v, st) }));
}
function monthLabel(ym) { const [y, m] = ym.split('-').map(Number); return tfmt(new Date(y, m - 1, 15), { month: 'long', year: 'numeric' }); }
function vCups() {
  syncSeasons();
  const ym = today().slice(0, 7), sc = seasonScore(ym), nx = OV[sc.rO] || 0, pv = sc.rO ? OV[sc.rO - 1] : 0, left = new Date(+ym.slice(0, 4), +ym.slice(5), 0).getDate() - new Date().getDate();
  const row = (ic, a, b, v) => `<div class="row between sm" style="padding:7px 0;border-top:1px solid var(--line)"><span>${ic} ${X(a, b)}</span><b class="num">${N(v)}</b></div>`;
  return `<div class="back-row"><button class="ibtn glass" data-a="histBack">${I('back')}</button><h1>${X('الكؤوس والرانك', 'Trophies & Rank')}</h1></div>
  <div class="glass card cupHero"><div class="row between"><div class="row">${medal(sc.rO)}<div><h3>${tierName(sc.rO)}</h3><div class="mut xs"><span style="unicode-bidi:isolate">${monthLabel(ym)}</span> · <span style="unicode-bidi:isolate">${X('فاضل', '')} ${N(left)} ${X('يوم', 'days left')}</span></div></div></div><div style="text-align:end"><b class="g num" style="font-size:26px">${N(sc.total)}</b><div class="mut xs">${X('نقطة', 'pts')}</div></div></div>
  ${nx ? `<div class="mbar" style="margin:12px 0 6px"><i style="width:${Math.min(100, (sc.total - pv) / (nx - pv) * 100)}%;background:linear-gradient(90deg,var(--p),var(--g))"></i></div><div class="mut xs">${N(nx - sc.total)} ${X('نقطة للرانك الجاي:', 'pts to')} ${tierName(sc.rO + 1)}</div>` : `<div class="g sm" style="margin-top:10px">${X('وصلت لأعلى رانك الشهر ده 👑', 'Top rank this month 👑')}</div>`}</div>
  <div class="grid3" style="margin-bottom:12px"><div class="glass stat">${medal(sc.rT, '🏋️')}<span>${X('التمرين', 'Training')}</span><b class="xs">${tierName(sc.rT)}</b></div><div class="glass stat">${medal(sc.rN, '🥗')}<span>${X('الأكل والميّة', 'Nutrition')}</span><b class="xs">${tierName(sc.rN)}</b></div><div class="glass stat">${medal(sc.rO, '👑')}<span>${X('الإجمالي', 'Overall')}</span><b class="xs">${tierName(sc.rO)}</b></div></div>
  <div class="glass card"><h3>${X('نقاط الشهر', 'This month')}</h3>${row('🏋️', 'أيام تمرين (٣٠ نقطة لليوم)', 'Training days (30/day)', sc.train)}${row('📈', 'أرقام قياسية (٤٠ للوزن، ٢٠ للعدّات)', 'Records (40 weight, 20 reps)', sc.pr)}${row('🎯', 'سعرات وبروتين (حتى ٢٥/يوم)', 'Calories & protein (up to 25/day)', sc.food)}${row('💧', 'الميّة (١٠ لليوم)', 'Water (10/day)', sc.water)}${row('⚖️', 'اتجاه الوزن لهدفك', 'Weight trend vs goal', sc.body)}<div class="mut xs" style="margin-top:8px">${X('السعرات لازم تكون في حدود ±١٠٪ من هدفك، والبروتين ٩٠٪ فأكتر.', 'Calories must be within ±10% of your goal, protein ≥ 90%.')}</div></div>
  <h2>${X('كؤوسي', 'My trophies')}</h2>${cupDefs().map(c => `<div class="glass card tight"><div class="row">${medal(c.tier, c.ic)}<div class="grow"><div class="row between"><b>${c.n}</b><span class="num g">${N(c.v)}</span></div><div class="mbar" style="margin:8px 0 4px"><i style="width:${c.tier >= c.st.length ? 100 : Math.min(100, (c.v - (c.tier ? c.st[c.tier - 1] : 0)) / (c.st[c.tier] - (c.tier ? c.st[c.tier - 1] : 0)) * 100)}%;background:linear-gradient(90deg,var(--p),var(--g))"></i></div><div class="mut xs">${tierName(c.tier)}${c.tier < c.st.length ? ' · ' + X('الجاي عند ', 'next at ') + N(c.st[c.tier]) : ''}</div></div></div></div>`).join('')}
  <h2>${X('سجل المواسم', 'Season log')}</h2>${seasonRow(Object.assign({ ym }, sc), true)}${(S.seasons || []).map(q => seasonRow(q, false)).join('') || `<div class="glass card"><div class="empty sm">${X('المواسم بتتحفظ هنا أوتوماتيك أول ما الشهر يخلص.', 'Seasons are saved here automatically when a month ends.')}</div></div>`}
  ${(S.seasons || []).length ? `<button class="btn danger sm3 block" style="margin-top:6px" data-a="seasonsClear">${X('مسح كل المواسم المقفولة', 'Delete all closed seasons')}</button>` : ''}${(S.seasonsDel || []).length ? `<button class="btn gl sm3 block" style="margin-top:6px" data-a="seasonsRestore">${X('استرجاع المواسم المحذوفة', 'Restore deleted seasons')}</button>` : ''}`;
}
function seasonDetail(ym) {
  const sc = seasonScore(ym), dk = h => today(new Date(h.date)), hs = S.history.filter(h => dk(h).slice(0, 7) === ym);
  const top = allPRs().filter(p => today(new Date(p.date)).slice(0, 7) === ym).sort((a, b) => b.w - a.w).slice(0, 5).map(p => ({ ex: p.ex, w: p.w, r: p.r, t: p.type }));
  let kd = 0, pd = 0, wd = 0; monthDays(ym).forEach(d => { const q = dayPts(d); kd += q.kOk; pd += q.pOk; wd += q.wOk; });
  const bm = S.body.filter(b => String(b.d || b.ts).slice(0, 7) === ym);
  return Object.assign(sc, { ym, wk: hs.length, vol: Math.round(hs.reduce((a, h) => a + volOf(h), 0)), kd, pd, wd, bw: bm.length > 1 ? rnd(bm[bm.length - 1].w - bm[0].w, 1) : null, top });
}
function syncSeasons() {
  const cur = today().slice(0, 7), del = new Set(S.seasonsDel || []), have = new Set((S.seasons || []).map(x => x.ym)), yms = new Set();
  S.history.forEach(h => yms.add(today(new Date(h.date)).slice(0, 7))); Object.keys(S.food || {}).forEach(d => { if ((S.food[d] || []).length) yms.add(d.slice(0, 7)); }); Object.keys(S.water || {}).forEach(d => { if (S.water[d] > 0) yms.add(d.slice(0, 7)); }); S.body.forEach(b => yms.add(String(b.d || b.ts).slice(0, 7)));
  let ch = false; yms.forEach(ym => { if (/^\d{4}-\d\d$/.test(ym) && ym < cur && !have.has(ym) && !del.has(ym)) { (S.seasons = S.seasons || []).push(seasonDetail(ym)); ch = true; } });
  if (ch) { S.seasons.sort((a, b) => a.ym < b.ym ? 1 : -1); save(); }
}
function seasonRow(q, live) { return `<button class="glass card tight row between" style="width:100%;text-align:start" data-a="season" data-ym="${q.ym}"><div class="row">${medal(q.rO)}<div><b>${monthLabel(q.ym)}</b>${live ? ` <span class="pill g">${X('الحالي', 'now')}</span>` : ''}<div class="mut xs">${tierName(q.rO)} · ${N(q.days)} ${X('يوم تمرين', 'training days')} · ${N(q.prs)} 🏆</div></div></div><b class="num g">${N(q.total)}</b></button>`; }
function vSeason(ym) {
  const cur = ym === today().slice(0, 7), q = cur ? seasonDetail(ym) : (S.seasons || []).find(x => x.ym === ym); if (!q) return vCups();
  const row = (ic, a, b, v) => `<div class="row between sm" style="padding:7px 0;border-top:1px solid var(--line)"><span>${ic} ${X(a, b)}</span><b class="num">${v}</b></div>`;
  return `<div class="back-row"><button class="ibtn glass" data-a="seasonBack">${I('back')}</button><h1>${monthLabel(ym)}</h1></div>
  <div class="glass card cupHero"><div class="row between"><div class="row">${medal(q.rO)}<div><h3>${tierName(q.rO)}</h3><div class="mut xs">${cur ? X('الموسم الحالي (لسه شغال)', 'Current season (in progress)') : X('موسم مقفول ومتحفظ', 'Closed & saved season')}</div></div></div><div style="text-align:end"><b class="g num" style="font-size:26px">${N(q.total)}</b><div class="mut xs">${X('نقطة', 'pts')}</div></div></div></div>
  <div class="grid3" style="margin-bottom:12px"><div class="glass stat">${medal(q.rT, '🏋️')}<span>${X('التمرين', 'Training')}</span><b class="xs">${tierName(q.rT)}</b></div><div class="glass stat">${medal(q.rN, '🥗')}<span>${X('الأكل والميّة', 'Nutrition')}</span><b class="xs">${tierName(q.rN)}</b></div><div class="glass stat">${medal(q.rO, '👑')}<span>${X('الإجمالي', 'Overall')}</span><b class="xs">${tierName(q.rO)}</b></div></div>
  <div class="glass card"><h3>${X('تفاصيل النقط', 'Points breakdown')}</h3>${row('🏋️', 'أيام تمرين', 'Training days', N(q.train))}${row('📈', 'أرقام قياسية', 'Records', N(q.pr))}${row('🎯', 'سعرات وبروتين', 'Calories & protein', N(q.food))}${row('💧', 'الميّة', 'Water', N(q.water))}${row('⚖️', 'اتجاه الوزن', 'Weight trend', N(q.body))}</div>
  <div class="glass card"><h3>${X('إحصائيات الموسم', 'Season stats')}</h3>${row('🏋️', 'عدد التمارين', 'Workouts', N(q.wk))}${row('📅', 'أيام تمرين', 'Training days', N(q.days))}${row('⚖️', 'حجم الأوزان (كجم)', 'Volume (kg)', N(q.vol))}${row('🎯', 'أيام السعرات في الهدف', 'Calorie goal days', N(q.kd))}${row('🥩', 'أيام البروتين', 'Protein goal days', N(q.pd))}${row('💧', 'أيام الميّة', 'Water goal days', N(q.wd))}${q.bw != null ? row('📉', 'تغيّر الوزن (كجم)', 'Weight change (kg)', `<span class="ltr">${N(q.bw)}</span>`) : ''}</div>
  ${q.top && q.top.length ? `<div class="glass card"><h3>🏆 ${X('أبرز الأرقام القياسية', 'Top records')}</h3>${q.top.map(r => `<div class="row between sm" style="padding:7px 0;border-top:1px solid var(--line)"><span>${esc(exName(exOf(r.ex)))}</span><b class="num" style="direction:ltr;unicode-bidi:isolate">${N(r.w)} × ${N(r.r)} ${r.t === 'r' ? '🔁' : ''}</b></div>`).join('')}</div>` : ''}
  ${cur ? '' : `<button class="btn danger block" style="margin-top:6px" data-a="seasonDel" data-ym="${ym}">${I('x')} ${X('احذف الموسم ده من السجل', 'Delete this season')}</button><div class="mut xs" style="margin-top:6px;text-align:center">${X('بيتمسح من السجل بس، تمارينك وأكلك مش بتتمسح.', 'Only removes it from the log; your workouts and food stay.')}</div>`}`;
}
function cupsCard() { const sc = seasonScore(today().slice(0, 7)); return `<button class="glass card row between" style="width:100%;text-align:start" data-a="cups"><div class="row">${medal(sc.rO)}<div><h3>${X('الكؤوس والرانك', 'Trophies & Rank')}</h3><div class="mut sm">${tierName(sc.rO)} · ${N(sc.total)} ${X('نقطة الشهر ده', 'pts this month')}</div></div></div><span class="mut" style="${isAr() ? '' : 'transform:scaleX(-1)'}">${I('back')}</span></button>`; }
function celebrate(kind, name, s) {
  const msg = kind === 'w' ? X('رقم قياسي جديد!', 'New PR!') : X('عدّات قياسية!', 'Rep record!');
  if (S.lite) { toast('🏆 ' + msg + ' ' + name); return; }
  const el = document.createElement('div'); el.className = 'pr-pop';
  el.innerHTML = `<div class="pr-card"><div class="pr-cup">🏆</div><b>${msg}</b><span>${esc(name)} · ${N(s.w)} ${t('kg')} × ${N(s.r)}</span></div>${[...Array(10)].map((_, i) => `<i style="--a:${i * 36}deg;--d:${56 + (i % 3) * 16}px"></i>`).join('')}`;
  document.body.appendChild(el); try { navigator.vibrate && navigator.vibrate([30, 50, 30]); } catch (e) {} setTimeout(() => el.remove(), 3800);
}
/* ---------- exercise photos: fetched once, shrunk, kept on device ---------- */
const EXI = { url: {}, idx: null, old: new Set() }, EXI_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/';
async function exiLoad() {
  try { const db = await idb(); const keys = await new Promise(r => { const q = db.transaction('files').objectStore('files').getAllKeys(); q.onsuccess = () => r(q.result); q.onerror = () => r([]); });
    for (const k of keys) if (String(k).startsWith('exi:') && k !== 'exi:index') { const rec = await idbGet(k); if (rec && rec.blob) { EXI.url[String(k).slice(4)] = URL.createObjectURL(rec.blob); if (rec.q !== 2) EXI.old.add(String(k).slice(4)); } } } catch (e) {}
}
async function exiIndex() {
  if (EXI.idx) return EXI.idx; const rec = await idbGet('exi:index'); if (rec && rec.list && rec.list.length) return EXI.idx = rec.list;
  const r = await fetch(EXI_BASE + 'dist/exercises.json'); if (!r.ok) throw new Error('idx'); const j = await r.json();
  const list = j.map(e => ({ n: e.name, im: (e.images || [])[0] })).filter(e => e.n && e.im); await idbSet('exi:index', { list }); return EXI.idx = list;
}
const exiToks = s => new Set(String(s).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(w => w && !['the', 'with', 'on', 'a', 'of'].includes(w)).map(w => ({ db: 'dumbbell', bb: 'barbell', dumbbells: 'dumbbell', flyes: 'fly', flies: 'fly' }[w] || w.replace(/(es|s)$/, ''))));
function exiMatch(name, list) {
  const a = exiToks(name); if (!a.size) return null; let best = null, bs = 0;
  list.forEach(c => { const b = c.tk || (c.tk = exiToks(c.n)); let n = 0; a.forEach(w => { if (b.has(w)) n++; }); const sc = n / a.size * 0.7 + n / b.size * 0.3 - (b.size > a.size ? 0.001 * (b.size - a.size) : 0); if (sc > bs) { bs = sc; best = c; } });
  return bs >= 0.62 ? best : null;
}
async function exiShrink(b) {
  const bm = await createImageBitmap(b), sc = Math.min(1, 800 / bm.width), c = document.createElement('canvas'); c.width = Math.round(bm.width * sc); c.height = Math.round(bm.height * sc);
  c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height); const o = await new Promise(r => c.toBlob(r, 'image/webp', .86));
  return o && o.size ? o : await new Promise(r => c.toBlob(r, 'image/jpeg', .86));
}
async function exiFetch(id, list) {
  const e = exOf(id), m = exiMatch(e.en, list); if (!m) return false;
  const r = await fetch(EXI_BASE + 'exercises/' + m.im.split('/').map(encodeURIComponent).join('/')); if (!r.ok) return false;
  const blob = await exiShrink(await r.blob()); await idbSet('exi:' + id, { blob, src: m.n, q: 2 }); EXI.old.delete(id); if (EXI.url[id]) URL.revokeObjectURL(EXI.url[id]); EXI.url[id] = URL.createObjectURL(blob); return true;
}
async function exiRun(ids) {
  ids = [...new Set(ids)].filter(i => (!EXI.url[i] || EXI.old.has(i)) && exOf(i)); if (!ids.length) { toast(X('كل الصور موجودة بالفعل ✅', 'All photos already downloaded ✅')); return; }
  let list; try { toast(X('بجهّز القايمة…', 'Preparing…')); list = await exiIndex(); } catch (e) { toast(X('محتاج نت للتنزيل', 'Internet is needed to download')); return; }
  const miss = []; let done = 0, ok = 0, k = 0;
  const work = async () => { while (k < ids.length) { const id = ids[k++]; try { if (await exiFetch(id, list)) ok++; else miss.push(id); } catch (e) { miss.push(id); } done++; if (done % 4 === 0 || done === ids.length) toast(X('تنزيل الصور ', 'Photos ') + N(done) + '/' + N(ids.length)); } };
  await Promise.all([work(), work(), work()]); render();
  if (miss.length) openSheet(`<div class="grab"></div><h2 style="margin:4px 0 8px">${X('اتنزّل ' + N(ok) + ' صورة', N(ok) + ' photos downloaded')}</h2><p class="mut sm">${X('مفيش صورة مطابقة للتمارين دي:', 'No matching photo for:')}</p><div class="glass card tight sm">${miss.map(i => esc(exOf(i).en)).join('<br>')}</div><button class="btn pri block" style="margin-top:12px" data-a="close">${t('done')}</button>`, 'done');
  else toast(X('اتنزّل ' + N(ok) + ' صورة ✅', N(ok) + ' photos downloaded ✅'));
}
setTimeout(() => { try { syncSeasons(); } catch (e) {} }, 2500);
setTimeout(() => exiLoad().then(() => { if (Object.keys(EXI.url).length && !sheetOpen() && !ui.live && !ui.more) render(); }), 700);
function zoomOpen(src) {
  if (!src) return; const o = document.createElement('div'); o.className = 'zoomv'; o.innerHTML = `<img alt="" src="${src}" draggable="false"><button class="ibtn glass zx">${I('x')}</button>`; document.body.appendChild(o);
  const im = o.firstChild, P = new Map(); let sc = 1, tx = 0, ty = 0, d0 = 0, s0 = 1, lt = 0;
  const ap = () => { im.style.transform = `translate(${tx}px,${ty}px) scale(${sc})`; };
  const clamp = () => { if (sc <= 1) { sc = 1; tx = ty = 0; return; } const mx = (sc - 1) * im.clientWidth / 2, my = (sc - 1) * im.clientHeight / 2; tx = Math.max(-mx, Math.min(mx, tx)); ty = Math.max(-my, Math.min(my, ty)); };
  const dist = () => { const [a, b] = [...P.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  o.addEventListener('pointerdown', e => { if (e.target.closest('.zx')) return; o.setPointerCapture(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (P.size === 2) { d0 = dist(); s0 = sc; } const n = Date.now(); if (P.size === 1 && n - lt < 280) { sc = sc > 1 ? 1 : 2.5; clamp(); im.style.transition = 'transform .22s ease'; ap(); setTimeout(() => im.style.transition = '', 240); } lt = n; });
  o.addEventListener('pointermove', e => { const q = P.get(e.pointerId); if (!q) return; const dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY; if (P.size === 2) { sc = Math.max(1, Math.min(6, s0 * dist() / d0)); } else if (sc > 1) { tx += dx; ty += dy; } clamp(); ap(); });
  const up = e => { P.delete(e.pointerId); if (P.size === 1) { const r = [...P.values()][0]; } if (sc < 1.02) { sc = 1; clamp(); ap(); } };
  o.addEventListener('pointerup', up); o.addEventListener('pointercancel', up);
  o.querySelector('.zx').addEventListener('click', () => o.remove());
}
const A = {
  goTab: d => go(d.t),
  close: () => closeSheet(),
  waterSet: () => openSheet(`<div class="grab"></div><h2 style="margin-top:0">💧 ${X('إعدادات الميّة', 'Water settings')}</h2><label class="f">${X('الكمية الافتراضية لزرار + / − (مل)', 'Default amount for + / − (ml)')}</label><input id="wst" type="number" inputmode="numeric" value="${waterStep()}"><label class="f">${X('هدفك اليومي (مل)', 'Daily goal (ml)')}</label><input id="wgl" type="number" inputmode="numeric" value="${S.goals.water || 2500}"><button class="btn pri block" style="margin-top:14px" data-a="waterSave">${X('حفظ', 'Save')}</button>`, 'wset'),
  waterSave: () => { const a = +$('#wst').value, g = +$('#wgl').value; if (a >= 10) S.waterStep = Math.round(a); if (g >= 200) S.goals.water = Math.round(g); save(); closeSheet(); renderView(false); syncWidget(true); },
  waterCustom: () => openSheet(`<div class="grab"></div><h2 style="margin-top:0">💧 ${X('شربت قد إيه؟', 'How much did you drink?')}</h2><label class="f">${X('الكمية (مل)', 'Amount (ml)')}</label><input id="wcu" type="number" inputmode="numeric" placeholder="${waterStep()}"><div class="row" style="margin-top:14px;gap:8px"><button class="btn gl grow" data-a="waterAddC" data-s="-1">− ${X('شيل', 'Remove')}</button><button class="btn pri grow" data-a="waterAddC" data-s="1">+ ${X('ضيف', 'Add')}</button></div>`, 'wcus'),
  waterAddC: d => { const v = Math.round(+$('#wcu').value); if (!(v > 0)) { toast(t('noData')); return; } S.water = S.water || {}; const day = ui.day; S.water[day] = Math.max(0, (S.water[day] || 0) + v * (+d.s)); save(); closeSheet(); renderView(false); },
  water: d => { S.water = S.water || {}; const day = ui.day; S.water[day] = Math.max(0, (S.water[day] || 0) + (+d.v)); save(); renderView(false); },
  lite: () => { S.lite = !S.lite; save(); applyLite(); refreshMore(); },
  wtheme: (d, el) => { S.wTheme = d.v; save(); segPick(el); const g = d.v === 'glass', c = el.closest('.wcard'); if (c) { c.querySelector('.glassonly').classList.toggle('off', !g); const pv = c.querySelector('#wprev'); pv.classList.toggle('glass', g); pv.style.setProperty('--wo', wOpV() / 100); c.querySelector('[data-i=wop]').value = wOpV(); c.querySelector('#wopV').textContent = wOpV() + '%'; } syncWidget(true); },
  wpin: d => { try { if (FL()) { FL().callHandler('pinWidget', d.k).then(ok => toast(ok ? X('اتبعت طلب الإضافة — وافق من الشاشة', 'Add request sent - confirm on screen') : X('الإضافة التلقائية مش مدعومة — ضيفه من قايمة الويدجيت', 'Auto-add unsupported - add it from the widget list'))); return; } } catch (e) {} toast(X('الويدجيت بتشتغل في تطبيق الأندرويد بس', 'Widgets work in the Android app only')); },
  yt: d => { const e = exOf(d.id), u = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(e.en + ' exercise form'); try { if (FL()) { FL().callHandler('openUrl', u); return; } } catch (er) {} window.open(u, '_blank'); },
  ig: () => { try { if (FL()) { FL().callHandler('openUrl', IG_URL); return; } } catch (e) {} window.open(IG_URL, '_blank'); },
  more: () => { if (Date.now() - moreT < 380) return; ui.more ? closeMore() : openMore(); },
  timer: () => { openSheet(timerSheet(), 'timer'); tick(); },
  tpre: d => startTimer(+d.s, ''), tcustom: () => { const m = +$('#tmin').value || 0, s = +$('#tsec').value || 0; if (m * 60 + s > 0) startTimer(m * 60 + s, ''); },
  tadd: d => addTimer(+d.d), tstop: () => stopTimer(),
  startEmpty: () => startWorkout(X('تمرين ' + tfmt(new Date(), { weekday: 'long' }), 'Workout'), []),
  resume: () => { ui.live = true; if (ui.tab !== 'train') { go('train'); } else renderView('fwd'); liveStat(); },
  liveBack: () => { ui.live = false; page('back'); },
  newPlan: () => { ui.draft = { id: uid(), name: '', items: [], isNew: true }; if (ui.tab !== 'train') { ui.tab = 'train'; placeInd(false); } page('fwd'); },
  editPlan: d => { ui.draft = Object.assign(JSON.parse(JSON.stringify(S.plans.find(p => p.id === d.id))), { isNew: false }); if (ui.tab !== 'train') { ui.tab = 'train'; placeInd(false); } page('fwd'); },
  delPlan: d => { if (confirm(t('confirmDel'))) { S.plans = S.plans.filter(p => p.id !== d.id); save(); renderView(false); } },
  draftBack: () => { ui.draft = null; page('back'); },
  savePlan: () => { const p = ui.draft; if (!p.items.length) { toast(t('addExFirst')); return; } p.name = (p.name || '').trim() || X('برنامج ' + (S.plans.length + 1), 'Plan ' + (S.plans.length + 1)); const o = JSON.parse(JSON.stringify(p)); delete o.isNew; o.items.forEach(it => it.sets.forEach(s => s.done = false)); const k = S.plans.findIndex(x => x.id === o.id); if (k >= 0) S.plans[k] = o; else S.plans.push(o); ui.draft = null; save(); toast(t('planSaved')); page('back'); },
  startPlan: d => { const p = S.plans.find(x => x.id === d.id); if (S.active && !confirm(t('confirmDiscard'))) return; startWorkout(p.name, p.items); },
  pick: d => openPicker(d.m),
  pickM: d => { ui.pickM = d.v; $('#pickChips').innerHTML = chipsM('pickM', ui.pickM); $('#pickRes').innerHTML = pickList(); },
  pickAdd: d => {
    const o = cur(ui.pickMode); if (!o) return;
    if (o.items.some(i => i.ex === d.id)) { toast(X('التمرين ده موجود بالفعل', 'Already added')); return; }
    if (ui.swapAt != null && o.items[ui.swapAt]) return swapEx(d.id);
    o.items.push(ui.pickMode === 'live' ? ghostItem(newItem(d.id)) : newItem(d.id)); save(); toast(t('added') + ' ✓ ' + exName(exOf(d.id))); $('#pickRes').innerHTML = pickList(); renderView(false);
  },
  rmEx: d => { cur(d.m).items.splice(+d.i, 1); save(); renderView(false); },
  addSet: d => { const it = cur(d.m).items[+d.i]; const l = it.sets[it.sets.length - 1] || { w: 0, r: 10, rest: 90 }; it.sets.push(d.m === 'live' ? { w: 0, r: 0, pw: l.w || l.pw || 0, pr: l.r || l.pr || 0, rest: l.rest, done: false } : { w: l.w, r: l.r, rest: l.rest, done: false }); save(); refreshCard(d.m, +d.i); },
  rmSet: d => { const it = cur(d.m).items[+d.i]; if (it.sets.length > 1) { it.sets.pop(); save(); refreshCard(d.m, +d.i); } },
  chk: d => {
    const it = S.active.items[+d.x]; const y = +d.y; const s = it.sets[y]; const name = exName(exOf(it.ex));
    if (!s.done) { const g = ghost(it, y); if (emptyW(s)) s.w = g.w; if (!(s.r > 0)) s.r = g.r; if (!(s.r > 0)) { toast(X('اكتب العدّات الأول', 'Enter the reps first')); return; } }
    s.done = !s.done; let pr = null;
    if (s.done) {
      pr = prCheck(it.ex, s);
      if (it.ss && S.active.items[+d.x + 1]) toast(X('على طول على: ', 'Straight to: ') + exName(exOf(S.active.items[+d.x + 1].ex)));
      else if (s.rest > 0) { startTimer(s.rest, name + ' · ' + t('set') + ' ' + N(y + 1)); S.timer.at = [it.ex, y]; }
    } else { S.tpause = null; if (S.timer) stopTimer(); }
    save(); refreshCard('live', +d.x); if (pr) celebrate(pr, name, s);
  },
  setOpt: d => {
    const it = cur(d.m).items[+d.x]; const j = +d.y, n = it.sets.length;
    openSheet(`<div class="grab"></div><h2 style="margin:4px 0 12px">${t('set')} ${N(j + 1)} <span class="mut sm">/ ${N(n)}</span></h2>
    ${setMenuExtra(d, it, j)}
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
  finish: () => { if (confirm(t('confirmFinish'))) finishWorkout(); },
  discard: () => { if (confirm(t('confirmDiscard'))) { S.active = null; ui.live = false; S.timer = null; S.tpause = null; kpClose(); save(); requestWake(); renderTbar(); page('back'); } },
  exinfo: d => { openSheet(exSheet(d.id), 'ex'); },
  exM: d => { ui.exM = d.v; ui.exN = 50; renderView(false); }, exE: d => { ui.exE = d.v; ui.exN = 50; renderView(false); }, exMore: () => { ui.exN += 60; renderView(false); },
  addToLive: d => { if (S.active.items.some(i => i.ex === d.id)) { toast(X('التمرين ده موجود بالفعل', 'Already added')); return; } S.active.items.push(ghostItem(newItem(d.id))); save(); toast(t('added') + ' ✓'); closeSheet(); if (ui.tab === 'train' && ui.live) renderView(false); },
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
  calc: () => calcSheet(), calcGo: () => calcGo(), goals: () => goalsSheet(),
  goalsSave: () => { const v = id => Math.round(+($(id) || {}).value || 0); const k = v('#gK'), p = v('#gP'), c = v('#gC'), f = v('#gF'), w = v('#gW'); if (k < 500 || k > 10000) { toast(X('السعرات لازم تبقى بين 500 و10000', 'Calories must be 500–10000')); return; } S.goals = Object.assign({}, S.goals, { kcal: k, p: Math.max(0, p), c: Math.max(0, c), f: Math.max(0, f) }); if (w >= 200) S.goals.water = Math.min(w, 10000); save(); closeSheet(); renderView(false); toast(X('اتحفظت الأهداف ✓', 'Goals saved ✓')); },
  calcApply: d => { S.goals = Object.assign({}, S.goals, { kcal: +d.k, p: +d.p, c: +d.c, f: +d.f }); if (+d.w >= 200) S.goals.water = +d.w; save(); toast(t('readyGoals')); closeSheet(); renderView(false); },
  bodyAdd: () => { const w = +$('#bW').value, h = +$('#bH').value; if (!(w > 0)) { toast(t('noData')); return; } const l = S.body[S.body.length - 1]; S.body.push({ ts: new Date().toISOString(), d: today(), w, h: h || (l && l.h) || 0 }); save(); toast(t('added') + ' ✓'); renderView(false); },
  bodyDel: d => { if (confirm(t('confirmDel'))) { S.body.splice(+d.i, 1); save(); renderView(false); } },
  progPick: () => { const ids = [...new Set(S.history.flatMap(h => h.items.map(i => i.ex)))]; openSheet(`<div class="grab"></div><h2 style="margin:4px 0 10px">${t('pickEx')}</h2>${ids.length ? ids.map(id => `<button class="exrow glass" data-a="progSet" data-id="${id}"><div class="thumb">${thumb(exOf(id).m)}${exImg(id)}</div><b class="grow ell">${esc(exName(exOf(id)))}</b></button>`).join('') : `<div class="empty">${t('noData')}</div>`}`, 'pp'); },
  progSet: d => { ui.progEx = d.id; closeSheet(); renderView(false); },
  season: d => { ui.hsub = { season: d.ym }; page('fwd'); },
  seasonBack: () => { ui.hsub = 'cups'; page('back'); },
  seasonDel: d => { if (!confirm(X('تحذف الموسم ده من السجل؟', 'Delete this season from the log?'))) return; S.seasons = (S.seasons || []).filter(q => q.ym !== d.ym); S.seasonsDel = [...new Set([...(S.seasonsDel || []), d.ym])]; save(); ui.hsub = 'cups'; page('back'); },
  seasonsClear: () => { if (!confirm(X('تمسح كل المواسم المقفولة من السجل؟', 'Delete all closed seasons from the log?'))) return; S.seasonsDel = [...new Set([...(S.seasonsDel || []), ...(S.seasons || []).map(q => q.ym)])]; S.seasons = []; save(); page(); },
  seasonsRestore: () => { S.seasonsDel = []; save(); page(); },
  cups: () => { ui.hsub = 'cups'; ui.hprev = null; if (ui.tab !== 'prog') { ui.tab = 'prog'; placeInd(false); } page('fwd'); },
  histList: () => { ui.hsub = 'list'; ui.hprev = null; if (ui.tab !== 'prog') { ui.tab = 'prog'; placeInd(false); } page('fwd'); },
  hist: d => { ui.hprev = ui.hsub === 'list' ? 'list' : null; ui.hsub = { id: d.id }; if (ui.tab !== 'prog') { ui.tab = 'prog'; placeInd(false); } page('fwd'); },
  histBack: () => { ui.hsub = ui.hsub && ui.hsub.id && ui.hprev === 'list' ? 'list' : null; ui.hprev = null; page('back'); },
  repeatW: d => { const h = S.history.find(x => x.id === d.id); if (S.active && !confirm(t('confirmDiscard'))) return; ui.hsub = null; startWorkout(h.name, h.items.map(it => ({ ex: it.ex, sets: it.sets.map(s => Object.assign({ w: s.w, r: s.r, rest: s.rest || 90, done: false }, s.k ? { k: s.k } : {})) }))); },
  lang: d => { S.lang = d.v; save(); render(); },
  exlang: (d, el) => { S.exLang = d.v; S.exLangUser = 1; save(); segPick(el); renderView(false); },
  theme: (d, el) => { S.theme = d.v; save(); applyTheme(); segPick(el); },
  sound: () => { S.sound = !S.sound; save(); refreshMore(); },
  sndPick: d => { S.snd = d.id; save(); refreshMore(); playSnd(d.id); },
  sndPlay: d => playSnd(d.id),
  sndFile: () => $('#sndf').click(),
  sndDel: async d => { if (!confirm(t('confirmDel'))) return; stopSnd(); await idbDel('snd:' + d.id); S.sounds = S.sounds.filter(s => s.id !== d.id); if (S.snd === 'u:' + d.id) S.snd = 'classic'; save(); refreshMore(); },
  vplay: d => { const u = vidUrl(d.id); $('#vbox').innerHTML = `<video controls playsinline autoplay loop muted src="${esc(u)}" onerror="this.outerHTML='<div class=&quot;mut sm&quot;>${t('vFail')}</div>'"></video>`; },
  vdl: async d => { $('#vbox').innerHTML = `<div class="mut sm">${t('dl')}…</div>`; const n = await downloadVideos([d.id]); if (n) videoBoxLoad(exOf(d.id)); else $('#vbox').innerHTML = `<div class="mut sm">${t('vFail')}</div>`; },
  vPick: () => { ui.vsel = new Set(); openSheet(vPickHTML(), 'vp'); },
  vsel: d => { ui.vsel.has(d.id) ? ui.vsel.delete(d.id) : ui.vsel.add(d.id); sheetBody(vPickHTML()); },
  vgo: async () => { await runDl([...ui.vsel]); },
  vPlans: async () => { if (!S.videoBase) { toast(t('vNone')); return; } const ids = [...new Set(S.plans.flatMap(p => p.items.map(i => i.ex)))]; if (!ids.length) { toast(t('noData')); return; } await runDl(ids); },
  zoom: d => zoomOpen(EXI.url[d.id]),
  exiAll: () => exiRun(EXALL.map(e => e.id)),
  exiPlans: () => { const ids = S.plans.flatMap(p => p.items.map(i => i.ex)); if (!ids.length) { toast(t('noData')); return; } return exiRun(ids); },
  exiClear: async () => { if (!confirm(t('confirmDel'))) return; for (const id of Object.keys(EXI.url)) { await idbDel('exi:' + id); URL.revokeObjectURL(EXI.url[id]); } EXI.url = {}; render(); refreshMore(); },
  exiGet: async d => { toast(X('بنزّل الصورة…', 'Downloading…')); try { const list = await exiIndex(); if (await exiFetch(d.id, list)) { toast(X('تمام ✅', 'Done ✅')); openSheet(exSheet(d.id), 'ex'); render(); } else toast(X('مفيش صورة مطابقة للتمرين ده', 'No matching photo found')); } catch (e) { toast(X('محتاج نت للتنزيل', 'Internet is needed to download')); } },
  exiDel: async d => { await idbDel('exi:' + d.id); if (EXI.url[d.id]) URL.revokeObjectURL(EXI.url[d.id]); delete EXI.url[d.id]; openSheet(exSheet(d.id), 'ex'); render(); },
  vAll: async () => { if (!S.videoBase) { toast(t('vNone')); return; } await runDl(EXALL.map(e => e.id)); },
  vClear: async () => { if (confirm(t('confirmDel'))) { try { await caches.delete('gymawy-videos'); } catch (e) {} toast(t('done')); storageInfo(); } },
  export: () => {
    const nm = 'gymawy-backup-' + today() + '.json'; const json = JSON.stringify(S);
    if (FL()) { FL().callHandler('saveFile', nm, json).then(p => toast(t('exportDone') + (p ? ': ' + p : ''))); return; }
    const b = new Blob([json], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nm; a.click(); toast(t('exportDone'));
  },
  exportPlans: () => {
    if (!S.plans.length) { toast(X('مفيش برامج تتصدّر', 'No plans to export')); return; }
    const used = new Set(); S.plans.forEach(p => p.items.forEach(i => used.add(i.ex)));
    const o = { v: 1, kind: 'plans', plans: S.plans, custom: S.custom.filter(c => used.has(c.id)) };
    const nm = 'gymawy-plans-' + today() + '.json', json = JSON.stringify(o);
    if (FL()) { FL().callHandler('saveFile', nm, json).then(p => toast(X('تم تصدير البرامج ✅', 'Plans exported ✅') + (p ? ': ' + p : ''))); return; }
    const b = new Blob([json], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nm; a.click(); toast(X('تم تصدير البرامج ✅', 'Plans exported ✅'));
  },
  import: () => $('#impf').click(),
  wipe: () => { if (confirm(t('confirmWipe')) && confirm(t('confirmWipe'))) { localStorage.removeItem(KEY); (S.sounds || []).forEach(s => idbDel('snd:' + s.id)); S = defaults(); buildEx(); save(); closeMore(); applyTheme(); render(); } }
};
function vPickHTML() { return `<div class="grab"></div><div class="row between"><h2 style="margin:4px 0">${t('vPick')}</h2><button class="btn pri sm3" data-a="vgo">${t('vDown')} (${N(ui.vsel.size)})</button></div>${EXALL.map(e => `<button class="exrow glass" data-a="vsel" data-id="${e.id}" style="${ui.vsel.has(e.id) ? 'border-color:var(--g)' : ''}"><div class="grow"><b>${esc(exName(e))}</b><div class="mut xs">${mName(e.m)}</div></div><span class="chk ${ui.vsel.has(e.id) ? 'on' : ''}" style="width:30px;height:30px"><svg viewBox="0 0 24 24"><path d="${ic.check}"/></svg></span></button>`).join('')}`; }
async function runDl(ids) {
  if (!S.videoBase) { toast(t('vNone')); return; } toast(t('dl') + '…'); const n = await downloadVideos(ids, (i, tot) => { if (i % 5 === 0 || i === tot) toast(t('dl') + ' ' + N(i) + '/' + N(tot)); });
  closeSheet(); toast(n ? t('dlDone') + ' (' + N(n) + ')' : t('vFail')); storageInfo();
}
function importFile(f) { if (!f) return; const r = new FileReader(); r.onload = () => { try { const o = JSON.parse(r.result);
      if (o && o.v === 1 && o.kind === 'plans' && Array.isArray(o.plans)) {
        const have = new Set(S.custom.map(c => c.id)); (o.custom || []).forEach(c => { if (c && c.id && !have.has(c.id)) S.custom.push(c); });
        const ids = new Set(S.plans.map(p => p.id)); let n = 0;
        o.plans.forEach(p => { if (!p || !Array.isArray(p.items)) return; const q = JSON.parse(JSON.stringify(p)); if (ids.has(q.id)) q.id = uid(); ids.add(q.id); S.plans.push(q); n++; });
        saveNow(); buildEx(); render(); syncWidget(true); toast(X('اتضافت ' + N(n) + ' برنامج ✅', n + ' plan(s) added ✅')); return;
      }
      if (!o || o.v !== 1 || !Array.isArray(o.history)) throw 0; S = Object.assign(defaults(), o); saveNow(); buildEx(); applyTheme(); render(); syncWidget(true); toast(t('imported')); } catch (e) { toast(t('badFile')); } }; r.readAsText(f); }

/* back button (Android) */
window.__back = () => {
  if (kp) { kpClose(); return true; }
  if (ob) { if (ob.list) { ob.list = false; obDraw(); } else if (ob.step > 0) obGo(ob.step - 1); else obClose(); return true; }
  if (sheetOpen()) { closeSheet(); return true; }
  if (ui.more) { if (Date.now() - moreT > 380) closeMore(); return true; }
  if (ui.tab === 'prog' && ui.hsub) { A.histBack(); return true; }
  if (ui.draft) { A.draftBack(); return true; }
  if (ui.live && S.active) { A.liveBack(); return true; }
  if (ui.tab !== 'home') { go('home'); return true; }
  return false;
};

/* ---------- v2.1: set types, next weight, plates, supersets ---------- */
const isWork = s => s.k !== 'w';
const SETK = [
  ['', '#', 'عادية', 'Normal', 'مجموعة الشغل الأساسية بالوزن المستهدف. بتتحسب في الحجم والأرقام القياسية.', 'Your main working set. Counts for volume and records.'],
  ['w', 'W', 'تسخين (Warm up)', 'Warm up', 'مجموعة خفيفة قبل وزن الشغل، بتجهّز العضلة والمفاصل وبتراجع على الحركة. مش بتتحسب في الحجم ولا الأرقام القياسية.', 'A light set before your working weight to prepare muscles and joints. Not counted in volume or records.'],
  ['d', 'D', 'دروب ست (Drop set)', 'Drop set', 'بعد مجموعة تقيلة على طول بتنزّل الوزن حوالي ٢٠–٣٠٪ وتكمّل من غير راحة.', 'Right after a hard set, drop the weight about 20–30% and keep going with no rest.'],
  ['f', 'F', 'للفشل (Failure)', 'Failure', 'بتكمّل المجموعة لحد ما متقدرش تعمل عدّة كمان بأداء صح. استخدمها قليل، والأفضل على الأجهزة وتمارين العزل.', 'Go until you cannot do another rep with good form. Use sparingly, best on machines and isolation moves.']
];
const RPE_HELP = () => X('RPE = المجموعة كانت صعبة قد إيه من ١٠. ‏١٠ يعني مفيش ولا عدّة زيادة، ‏٩ يعني كان فاضل عدّة واحدة، ‏٨ فاضل عدّتين.', 'RPE = how hard the set was out of 10. 10 means no reps left, 9 means one left, 8 means two left.');
const setLbl = (it, j) => { const s = it.sets[j]; if (s.k) return s.k.toUpperCase(); return N(it.sets.slice(0, j + 1).filter(x => !x.k).length); };
const LOWER = ['quads', 'hamstrings', 'glutes'];
function repRange(it) {
  if (it.rr) return it.rr;
  for (const p of S.plans) { const q = p.items.find(x => x.ex === it.ex && x.rr); if (q) return q.rr; }
  return [8, 12];
}
/* double progression: fill the rep range first, then add load (ACSM 2009: +2–10%) */
function nextWeight(id, it) {
  const e = exOf(id); if (e.m === 'cardio' || e.m === 'stretch') return null;
  const ls = lastSets(id); if (!ls) return null;
  const work = ls.filter(s => !s.k || s.k === 'f').filter(s => s.w > 0 && s.r > 0); if (!work.length) return null;
  const [lo, hi] = repRange(it || { ex: id }); const top = Math.max(...work.map(s => s.w)); const at = work.filter(s => s.w === top);
  const hard = at.some(s => +s.rpe >= 10);
  const inc = e.q === 'barbell' || e.q === 'machine' ? (LOWER.includes(e.m) ? 5 : 2.5) : e.q === 'dumbbell' || e.q === 'kettlebell' ? (top < 10 ? 1 : 2) : 2.5;
  if (/assisted/.test(id)) return null;
  if (at.every(s => s.r >= hi) && !hard) return { w: rnd(top + inc, 2), why: X(`قفلت ${hi} عدّات في كل المجموعات، زوّد الوزن`, `You hit ${hi} reps on every set, add weight`) };
  if (at.filter(s => s.r < lo).length > at.length / 2) return { w: Math.max(0, Math.round(top * 0.95 * 2) / 2), why: X(`العدّات أقل من ${lo}، خفّف شوية`, `Below ${lo} reps, go a bit lighter`) };
  return { w: top, why: X(`نفس الوزن وحاول تزوّد عدّة لحد ${hi}`, `Same weight, try one more rep up to ${hi}`) };
}
function nextHTML(it, i, mode) {
  const n = nextWeight(it.ex, it); if (!n || S.nextCard === false) return '';
  return `<div class="nextw"><div class="grow"><b class="num">💡 ${X('المقترح', 'Suggested')}: ${N(n.w)} ${t('kg')}</b><div class="mut xs">${n.why}</div></div><button class="btn gl sm3" data-a="useNext" data-m="${mode}" data-i="${i}" data-w="${n.w}">${X('طبّق', 'Apply')}</button></div>`;
}
const BARBELL_PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];
function platesFor(total, bar) {
  let side = (total - bar) / 2; const out = [];
  for (const p of BARBELL_PLATES) while (side >= p - 1e-9) { out.push(p); side -= p; }
  return { out, rest: Math.round(side * 200) / 100 };
}
function plateRes() {
  const w = +$('#plW').value, bar = +$('#plB').value, el = $('#plR'); if (!el) return;
  if (!(w > 0) || w < bar) { el.innerHTML = `<div class="mut sm">${X('اكتب وزن أكبر من وزن البار', 'Enter a weight above the bar weight')}</div>`; return; }
  const r = platesFor(w, bar);
  el.innerHTML = `<div class="mut sm">${X('على كل ناحية', 'Per side')}:</div><div class="plates">${r.out.length ? r.out.map(p => `<i style="height:${34 + p * 2}px">${N(p)}</i>`).join('') : X('البار فاضي', 'Empty bar')}</div>${r.rest ? `<div class="mut xs">${X('فاضل ' + N(r.rest) + ' كجم لكل ناحية مالوش طارة', N(r.rest) + ' kg per side has no matching plate')}</div>` : ''}`;
}
function guideHTML(id) {
  const G = window.GYMGUIDE; const p = G && G.get(id); if (!p) return '';
  return `<h2>${X('طريقة الأداء', 'How it moves')}</h2><div class="glass card gwrap">${G.svg(id)}<div class="faint xs">${X('⚠️ الرسمة تقريبية ومش دقيقة ١٠٠٪، اتأكد من الأداء من الفيديو أو من مدرب', '⚠️ Approximate drawing, not 100% accurate. Check your form with a video or a coach')}</div></div>
  <h2>${X('الأخطاء الشائعة', 'Common mistakes')}</h2>${(isAr() ? p.ar : p.en).map(m => `<div class="tip bad"><i>✕</i><span>${esc(m)}</span></div>`).join('')}`;
}

/* ---------- v2.1: onboarding + program ---------- */
const P_DAY = {
  fbA: ['جسم كامل أ', 'Full body A', 'barbell-back-squat barbell-bench-press seated-cable-row romanian-deadlift dumbbell-shoulder-press triceps-pushdown crunch'],
  fbB: ['جسم كامل ب', 'Full body B', 'leg-press incline-dumbbell-press lat-pulldown barbell-hip-thrust lateral-raise dumbbell-curl cable-crunch'],
  fbC: ['جسم كامل ج', 'Full body C', 'goblet-squat machine-chest-press dumbbell-row lying-leg-curl rear-delt-fly standing-calf-raise hanging-knee-raise'],
  upA: ['علوي أ', 'Upper A', 'barbell-bench-press barbell-row dumbbell-shoulder-press lat-pulldown dumbbell-curl triceps-pushdown'],
  loA: ['سفلي أ', 'Lower A', 'barbell-back-squat romanian-deadlift leg-press lying-leg-curl standing-calf-raise cable-crunch'],
  upB: ['علوي ب', 'Upper B', 'incline-dumbbell-press seated-cable-row barbell-overhead-press lat-pulldown lateral-raise barbell-curl overhead-triceps-extension'],
  loB: ['سفلي ب', 'Lower B', 'barbell-hip-thrust leg-press bulgarian-split-squat leg-extension seated-leg-curl seated-calf-raise hanging-leg-raise'],
  puA: ['دفع (صدر وكتف وتراي)', 'Push', 'barbell-bench-press dumbbell-shoulder-press incline-dumbbell-press lateral-raise triceps-pushdown overhead-triceps-extension'],
  plA: ['سحب (ضهر وباي)', 'Pull', 'lat-pulldown barbell-row seated-cable-row face-pull barbell-curl hammer-curl'],
  lgA: ['رجل', 'Legs', 'barbell-back-squat romanian-deadlift leg-press lying-leg-curl standing-calf-raise crunch'],
  puB: ['دفع ب', 'Push B', 'incline-barbell-bench-press barbell-overhead-press dumbbell-bench-press cable-lateral-raise rope-pushdown skull-crusher'],
  plB: ['سحب ب', 'Pull B', 'barbell-row lat-pulldown dumbbell-row rear-delt-fly dumbbell-curl preacher-curl'],
  lgB: ['رجل ب', 'Legs B', 'barbell-hip-thrust leg-press bulgarian-split-squat leg-extension seated-leg-curl seated-calf-raise']
};
const P_PROG = {
  fb2: ['جسم كامل (يومين)', 'Full body (2 days)', 'fbA fbB'],
  fb3: ['جسم كامل (٣ أيام)', 'Full body (3 days)', 'fbA fbB fbC'],
  ul4: ['علوي / سفلي (٤ أيام)', 'Upper / Lower (4 days)', 'upA loA upB loB'],
  ul5: ['علوي / سفلي + دفع سحب رجل (٥ أيام)', 'Upper / Lower + PPL (5 days)', 'upA loA puA plA lgA'],
  ppl6: ['دفع / سحب / رجل (٦ أيام)', 'Push / Pull / Legs (6 days)', 'puA plA lgA puB plB lgB']
};
const PROG_OF = { 2: 'fb2', 3: 'fb3', 4: 'ul4', 5: 'ul5', 6: 'ppl6' };
const SWAP_DB = { 'barbell-back-squat': 'goblet-squat', 'barbell-bench-press': 'dumbbell-bench-press', 'incline-barbell-bench-press': 'incline-dumbbell-press', 'barbell-row': 'dumbbell-row', 'seated-cable-row': 'dumbbell-row', 'romanian-deadlift': 'dumbbell-romanian-deadlift', 'leg-press': 'bulgarian-split-squat', 'lat-pulldown': 'dumbbell-pullover', 'barbell-hip-thrust': 'single-leg-hip-thrust', 'triceps-pushdown': 'overhead-triceps-extension', 'rope-pushdown': 'dumbbell-kickback', 'skull-crusher': 'overhead-triceps-extension', 'cable-crunch': 'crunch', 'machine-chest-press': 'push-up', 'lying-leg-curl': 'single-leg-romanian-deadlift', 'seated-leg-curl': 'single-leg-romanian-deadlift', 'leg-extension': 'step-up', 'standing-calf-raise': 'single-leg-calf-raise', 'seated-calf-raise': 'single-leg-calf-raise', 'face-pull': 'rear-delt-fly', 'barbell-overhead-press': 'arnold-press', 'barbell-curl': 'dumbbell-curl', 'preacher-curl': 'concentration-curl', 'cable-lateral-raise': 'lateral-raise', 'hanging-leg-raise': 'lying-leg-raise', 'hanging-knee-raise': 'reverse-crunch' };
/* bodyweight version assumes a pull-up bar; '' = dropped */
const SWAP_BW = { 'barbell-back-squat': 'bodyweight-squat', 'goblet-squat': 'bodyweight-squat', 'leg-press': 'reverse-lunge', 'leg-extension': 'sissy-squat', 'bulgarian-split-squat': 'bulgarian-split-squat', 'barbell-bench-press': 'push-up', 'incline-barbell-bench-press': 'incline-push-up', 'incline-dumbbell-press': 'decline-push-up', 'dumbbell-bench-press': 'wide-push-up', 'machine-chest-press': 'push-up', 'barbell-row': 'inverted-row', 'seated-cable-row': 'inverted-row', 'dumbbell-row': 'inverted-row', 'lat-pulldown': 'pull-up', 'dumbbell-shoulder-press': 'pike-push-up', 'barbell-overhead-press': 'pike-push-up', 'lateral-raise': '', 'cable-lateral-raise': '', 'rear-delt-fly': 'superman', 'face-pull': 'superman', 'dumbbell-curl': 'chin-up', 'barbell-curl': 'chin-up', 'hammer-curl': '', 'preacher-curl': '', 'triceps-pushdown': 'bench-dip', 'overhead-triceps-extension': 'diamond-push-up', 'rope-pushdown': 'bench-dip', 'skull-crusher': 'diamond-push-up', 'romanian-deadlift': 'glute-bridge', 'barbell-hip-thrust': 'single-leg-hip-thrust', 'lying-leg-curl': 'nordic-hamstring-curl', 'seated-leg-curl': 'nordic-hamstring-curl', 'standing-calf-raise': 'single-leg-calf-raise', 'seated-calf-raise': 'single-leg-calf-raise', 'cable-crunch': 'crunch' };
const COMPOUND = /squat|press|bench|row|deadlift|pulldown|pull-up|chin-up|push-up|lunge|hip-thrust/;
function buildProg(key, o) {
  return P_PROG[key][2].split(' ').map(dk => {
    const d = P_DAY[dk]; const seen = new Set();
    const ids = d[2].split(' ').map(id => o.eq === 'db' ? (SWAP_DB[id] || id) : o.eq === 'bw' ? (id in SWAP_BW ? SWAP_BW[id] : id) : id).filter(id => id && !seen.has(id) && seen.add(id));
    return {
      name: X(d[0], d[1]), items: ids.map(id => {
        const big = COMPOUND.test(id) && !/pushdown|leg-press-calf/.test(id);
        const beg = o.exp === 'beg';
        const rr = big ? (beg ? [8, 12] : [6, 10]) : [10, 15], sets = big ? 3 : beg ? 2 : 3, rest = big ? (beg ? 120 : 150) : 90;
        return { ex: id, rr, sets: Array.from({ length: sets }, () => ({ w: 0, r: rr[0], rest, done: false })) };
      })
    };
  });
}
function progWhy(key, o) {
  const days = P_PROG[key][2].split(' ').length; const l = [];
  l.push(key[0] === 'f' ? X(`اخترت ${N(days)} أيام: الجسم كامل كل مرة معناه إن كل عضلة بتتمرن ${N(days)} مرات في الأسبوع.`, `With ${days} days, full body trains every muscle ${days} times a week.`)
    : key === 'ul4' ? X('٤ أيام علوي/سفلي: كل عضلة بتتمرن مرتين في الأسبوع وبينهم راحة.', '4-day upper/lower trains each muscle twice a week with recovery between.')
      : X(`${N(days)} أيام: التقسيمة بتوزّع الشغل بحيث كل عضلة تتمرن حوالي مرتين في الأسبوع.`, `${days} days: the split hits each muscle about twice a week.`));
  l.push(X('توصيات ACSM: كل عضلة مرتين على الأقل في الأسبوع.', 'ACSM guidance: train each muscle at least twice weekly.'));
  l.push(o.exp === 'beg' ? X('عشان مبتدئ: عدّات ٨–١٢ للتمارين الكبيرة ومجموعات أقل للعزل، عشان تتعلم الأداء.', 'As a beginner: 8–12 reps on big lifts and fewer isolation sets while you learn form.')
    : X('التمارين الكبيرة ٦–١٠ عدّات براحة أطول، والعزل ١٠–١٥ براحة أقصر.', 'Big lifts 6–10 reps with longer rest; isolation 10–15 with shorter rest.'));
  l.push(o.goal === 'cut' ? X('في التنشيف البرنامج زي ما هو: الحديد بيحافظ على العضل، ونزول الدهون من الأكل.', 'When cutting, keep training hard to keep muscle; fat loss comes from diet.') : o.goal === 'bulk' ? X('للتضخيم: زوّد الأوزان تدريجي مع أكل فيه زيادة سعرات بسيطة.', 'To bulk: add load gradually with a small calorie surplus.') : X('للثبات: زوّد الأداء تدريجي وأكلك على احتياجك.', 'To maintain: progress gradually and eat at maintenance.'));
  if (o.exp === 'beg' && days >= 5) l.push(X('ملحوظة: ٥–٦ أيام كتير على المبتدئ، ٣ أيام بتدي نتيجة كويسة وراحة أحسن.', 'Note: 5–6 days is a lot for a beginner; 3 days works well and recovers better.'));
  l.push(X('ابدأ بوزن تقدر تعمل بيه العدّات وفاضل فيك ٢–٣ عدّات.', 'Start with a weight that leaves 2–3 reps in reserve.'));
  return l;
}
const SOURCES = ['ACSM Position Stand, Med Sci Sports Exerc, 2026 (resistance training)', 'ACSM Position Stand: Progression Models in Resistance Training, 2009', 'Schoenfeld et al. 2016, Sports Med (training frequency)', 'Schoenfeld et al. 2016, J Strength Cond Res (rest intervals)', 'Morton et al. 2018, Br J Sports Med (protein)', 'Mifflin et al. 1990, Am J Clin Nutr (BMR)'];
const srcHTML = () => `<details class="srcs"><summary>${X('المصادر', 'Sources')}</summary>${SOURCES.map(s => `<div class="xs mut ltr">• ${s}</div>`).join('')}</details>`;

let ob = null;
const OB_LAST = 7;
const obNew = () => { const p = S.profile, b = S.body[S.body.length - 1] || {}; return { step: 0, sex: p.sex || 'm', age: (S.ob && S.ob.age) || '', h: b.h || '', w: b.w || '', goal: p.goal || 'keep', exp: (S.ob && S.ob.exp) || 'beg', days: (S.ob && S.ob.days) || 3, eq: (S.ob && S.ob.eq) || 'gym', pick: '', list: false, data: false }; };
function obShow() { if (S.onb === undefined) { S.onb = false; saveNow(); } kpClose(); ob = obNew(); let el = $('#onb'); if (!el) { el = document.createElement('div'); el.id = 'onb'; document.body.appendChild(el); } obDraw(); }
function obClose() { ob = null; const el = $('#onb'); if (el) el.remove(); S.onb = true; saveNow(); render(); askNotifOnce(); setTimeout(() => updAuto(), 600); }
const obOpt = (k, v, label, sub) => `<button class="obopt glass ${String(ob[k]) === String(v) ? 'on' : ''}" data-a="obSet" data-k="${k}" data-v="${v}"><b>${label}</b>${sub ? `<span class="mut xs">${sub}</span>` : ''}</button>`;
const obNum = (k, label, ph) => `<label class="f">${label}</label><input class="inp" type="number" inputmode="decimal" id="ob_${k}" data-ob="${k}" value="${ob[k]}" placeholder="${ph}">`;
function obData() { const a = +ob.age, w = +ob.w, h = +ob.h; return a >= 10 && a <= 100 && w >= 25 && w <= 300 && h >= 100 && h <= 250 ? { a, w, h } : null; }
function obCalc() {
  const d = obData(); if (!d) return null;
  let goal = ob.goal, note = '';
  if (goal === 'cut' && d.a < 18) { goal = 'keep'; note = X('لأنك أقل من ١٨ سنة مش هنعمل نقص سعرات، استشير دكتور تغذية الأول.', 'Under 18: no calorie deficit; please check with a dietitian first.'); }
  else if (goal === 'cut' && d.w / (d.h / 100) ** 2 < 18.5) { goal = 'keep'; note = X('وزنك أقل من الطبيعي بالنسبة لطولك، فمش هنعمل نقص سعرات.', 'Your weight is below the healthy range, so no calorie deficit.'); }
  const act = ob.days <= 4 ? 1.375 : 1.55;
  return { r: calcTargets({ sex: ob.sex, age: d.a, w: d.w, h: d.h, act, goal }), goal, act, note, d };
}
function obResult() {
  const key = ob.pick || PROG_OF[ob.days]; const c = obCalc();
  if (ob.list) return `<h1>${X('البرامج', 'Programs')}</h1>${Object.keys(P_PROG).map(k => `<button class="obopt glass ${k === key ? 'on' : ''}" data-a="obProg" data-v="${k}"><b>${X(P_PROG[k][0], P_PROG[k][1])}</b></button>`).join('')}`;
  const prog = buildProg(key, ob);
  return `<h1>${X('البرنامج المقترح', 'Your program')}</h1><p class="g" style="margin:0 0 10px"><b>${X(P_PROG[key][0], P_PROG[key][1])}</b></p>
  ${c ? `<div class="glass card"><h3>${X('أهدافك اليومية (تقديرية)', 'Daily targets (estimates)')}</h3><div style="font-size:28px;font-weight:800" class="num g">${N(c.r.k)} <span class="mut sm">${t('kcal')}</span></div>${macroLine({ p: c.r.p, c: c.r.c, f: c.r.f })}<div class="mut sm">💧 ${N(c.r.water)} ${X('مل ميّة', 'ml water')}</div>${c.note ? `<div class="sm" style="color:var(--warn);margin-top:6px">${c.note}</div>` : ''}</div>` : `<div class="glass card mut sm">${X('من غير السن والوزن والطول مش هنحسب سعرات. تقدر تحسبها بعدين من صفحة الأكل.', 'Without age, weight and height there are no calorie targets. You can calculate them later in Food.')}</div>`}
  <div class="glass card"><h3>${X('ليه البرنامج ده؟', 'Why this program?')}</h3>${progWhy(key, ob).map(x => `<div class="sm" style="margin-top:6px">• ${x}</div>`).join('')}${srcHTML()}</div>
  ${prog.map(d => `<details class="glass card tight obday"><summary><b>${esc(d.name)}</b> <span class="mut xs">${N(d.items.length)} ${t('exCount')}</span></summary>${d.items.map(it => `<div class="row between sm obex"><span>${esc(exName(exOf(it.ex)))}</span><span class="mut num ltr">${N(it.sets.length)}×${N(it.rr[0])}–${N(it.rr[1])} · ${fmt(it.sets[0].rest)}</span></div>`).join('')}</details>`).join('')}
  <button class="btn pri block" data-a="obUse">${X('ابدأ بالبرنامج ده', 'Start with this program')}</button>
  <button class="btn gl block" data-a="obList">${X('أشوف البرامج التانية', 'See other programs')}</button>
  <button class="btn gl block" data-a="obOwn">${X('هعمل برنامجي بنفسي', 'I will build my own')}</button>
  <button class="btn gl block" data-a="obEdit">${X('أعدّل إجاباتي', 'Edit my answers')}</button>`;
}
function obDraw() {
  const el = $('#onb'); if (!el || !ob) return; const s = ob.step; let h = '';
  if (s === 0) h = `<div class="obhero"><img src="logo-mark.webp" alt=""><h1>${X('أهلاً بيك في جيماوي', 'Welcome to Gymawy')}</h1><p class="mut">${X('كام سؤال سريع ونظبطلك التطبيق.', 'A few quick questions to set things up.')}</p></div>
    <button class="obopt glass ${isAr() ? 'on' : ''}" data-a="obLang" data-v="ar"><b>العربية</b></button><button class="obopt glass ${!isAr() ? 'on' : ''}" data-a="obLang" data-v="en"><b>English</b></button>`;
  else if (s === 1) h = `<h1>${X('عرّفنا بنفسك', 'About you')}</h1><label class="f">${t('yourName')}</label><input class="inp" id="ob_name" data-i="name" value="${esc(S.name)}">
    <label class="f">${t('sex')}</label><div class="obrow">${obOpt('sex', 'm', t('male'))}${obOpt('sex', 'f', t('female'))}</div>${obNum('age', t('age'), '22')}`;
  else if (s === 2) h = `<h1>${X('وزنك وطولك', 'Weight and height')}</h1>${obNum('w', t('bodyW'), '75')}${obNum('h', t('height'), '175')}`;
  else if (s === 3) h = `<h1>${t('goal')}</h1>${obOpt('goal', 'cut', t('gCut'))}${obOpt('goal', 'keep', t('gKeep'))}${obOpt('goal', 'bulk', t('gBulk'))}`;
  else if (s === 4) h = `<h1>${X('خبرتك في الحديد', 'Lifting experience')}</h1>${obOpt('exp', 'beg', X('مبتدئ', 'Beginner'), X('أقل من ٦ شهور', 'Under 6 months'))}${obOpt('exp', 'int', X('متوسط', 'Intermediate'), X('من ٦ شهور لسنتين', '6 months to 2 years'))}${obOpt('exp', 'adv', X('متقدم', 'Advanced'), X('أكتر من سنتين', 'Over 2 years'))}
    <h2>${X('كام يوم في الأسبوع؟', 'Days per week?')}</h2><div class="obrow">${[2, 3, 4, 5, 6].map(n => obOpt('days', n, N(n))).join('')}</div>`;
  else if (s === 5) h = `<h1>${X('هتتمرن بإيه؟', 'Equipment')}</h1>${obOpt('eq', 'gym', X('جيم كامل', 'Full gym'))}${obOpt('eq', 'db', X('دمبلز بس', 'Dumbbells only'))}${obOpt('eq', 'bw', X('وزن الجسم', 'Bodyweight'), X('محتاج عقلة للسحب', 'Needs a pull-up bar'))}`;
  else if (s === 6) { const th = S.theme || 'auto'; const em = exMode(); const b = (a, v, on, label) => `<button class="obopt glass ${on ? 'on' : ''}" data-a="${a}" data-v="${v}"><b>${label}</b></button>`;
    h = `<h1>${X('تخصيص', 'Customize')}</h1><label class="f">${X('المظهر', 'Appearance')}</label><div class="obrow">${b('obTheme', 'auto', th === 'auto', X('النظام', 'System'))}${b('obTheme', 'light', th === 'light', X('فاتح', 'Light'))}${b('obTheme', 'dark', th === 'dark', X('داكن', 'Dark'))}</div>
    <label class="f">${X('أسماء التمارين', 'Exercise names')}</label><div class="obrow">${b('obExl', 'app', em === 'app', X('زي اللغة', 'App language'))}${b('obExl', 'ar', em === 'ar', 'العربية')}${b('obExl', 'en', em === 'en', 'English')}</div>`; }
  else h = obResult();
  el.innerHTML = `<div class="obin"><div class="obtop">${s > 0 ? `<button class="ibtn glass" data-a="obBack">${I('back')}</button>` : '<span></span>'}<div class="obbar"><i style="width:${s / OB_LAST * 100}%"></i></div><button class="btn gl sm3" data-a="obSkip">${X('تخطي', 'Skip')}</button></div>${h}${s < OB_LAST ? `<button class="btn pri block obnext" data-a="obNext">${X('التالي', 'Next')}</button>` : ''}</div>`;
}
function obGo(n) { ob.step = Math.max(0, Math.min(OB_LAST, n)); ob.list = false; obDraw(); $('#onb').scrollTop = 0; }
function obApply() {
  S.name = (S.name || '').trim(); S.ob = { age: ob.age, exp: ob.exp, days: ob.days, eq: ob.eq };
  S.profile = Object.assign({}, S.profile, { sex: ob.sex, goal: ob.goal });
  const w = +ob.w, h = +ob.h;
  if (w >= 25 && w <= 300) { const d = today(); const last = S.body[S.body.length - 1]; if (!last || last.w !== w || (h && last.h !== h)) { S.body = S.body.filter(x => x.d !== d); S.body.push({ d, w, h: h || (last && last.h) || 0 }); } }
  const c = obCalc(); if (c) { S.profile = { sex: ob.sex, age: c.d.a, act: c.act, goal: c.goal }; S.goals = Object.assign({}, S.goals, { kcal: c.r.k, p: c.r.p, c: c.r.c, f: c.r.f, water: c.r.water }); }
}
document.addEventListener('input', ev => { const k = ev.target.dataset && ev.target.dataset.ob; if (k && ob) ob[k] = ev.target.value; });

/* ---------- v2.1: in-app updates ---------- */
const upd = { info: null, rel: null, busy: false, path: '', needPerm: false, dl: false };
const hasNative = () => !!(FL() && FL().callHandler);
const native = (n, ...a) => hasNative() ? FL().callHandler(n, ...a) : Promise.reject(new Error('no'));
const mb = b => (b / 1048576).toFixed(1);
let appVer = VER;
async function updInfo() { try { const i = await native('updInfo'); if (i && i.version) { upd.info = i; appVer = i.version; const el = $('#updVer'); if (el) el.textContent = appVer; } } catch (e) {} return upd.info; }
async function updCheck() { try { await updInfo(); const r = await native('updCheck'); if (r && r.ok) { upd.rel = r; return r; } } catch (e) {} return null; }
function updSheet() {
  const r = upd.rel; if (!r) return;
  openSheet(`<div class="grab"></div><div class="upd"><div class="updic">${I('dl')}</div><h2>${X('تحديث جديد متاح', 'Update available')}</h2>
  <div class="updv num ltr">v${esc(appVer)} → v${esc(r.version || '')}</div><div class="mut sm num ltr">${mb(r.size)} MB</div>
  ${r.notes.trim() ? `<div class="glass card tight updnotes"><b>${X('ما الجديد', "What's new")}</b><div class="sm">${esc(r.notes.trim()).replace(/\n/g, '<br>')}</div></div>` : ''}
  <div id="updBody">${updActions()}</div></div>`, 'upd');
}
const updActions = () => `<button class="btn pri block" data-a="updGet">${X('تحميل وتثبيت', 'Download and install')}</button><button class="btn gl block" data-a="close">${X('لاحقًا', 'Later')}</button>`;
function updBody(html) { const el = $('#updBody'); if (el) el.innerHTML = html; }
window.__updProg = (got, total) => {
  if (!upd.dl) return; const p = total > 0 ? Math.min(100, Math.round(got / total * 100)) : 0;
  const bar = $('#updBar'); if (!bar) return; bar.style.width = p + '%'; $('#updPct').textContent = p + '%'; $('#updMB').textContent = mb(got) + ' / ' + mb(total > 0 ? total : upd.rel.size) + ' MB';
};
const updProgHTML = () => `<div class="updbar"><i id="updBar"></i></div><div class="updpr num sm" dir="ltr"><span id="updPct">0%</span><span id="updMB">0.0 / ${mb(upd.rel.size)} MB</span></div><button class="btn gl block" data-a="updStop">${X('إلغاء', 'Cancel')}</button>`;
const updFail = msg => `<div class="updmsg">${esc(msg).replace(/\n/g, '<br>')}</div><button class="btn pri block" data-a="updGet">${X('إعادة المحاولة', 'Retry')}</button><button class="btn gl block" data-a="close">${X('لاحقًا', 'Later')}</button>`;
async function updDownload() {
  if (upd.dl || !upd.rel) return; upd.dl = true; upd.needPerm = false; updBody(updProgHTML());
  let r = null; try { r = await native('updDownload', upd.rel.url); } catch (e) {}
  upd.dl = false;
  if (r && r.ok) { upd.path = r.path; return updInstall(); }
  if (r && r.error === 'cancel') return updBody(updActions());
  updBody(updFail(X('التحميل فشل. اتأكد من النت والمساحة وجرّب تاني.', 'Download failed. Check your connection and storage, then retry.') + (r && r.error && r.error !== 'net' ? '\n' + r.error : '')));
}
async function updInstall() {
  let r = ''; try { r = await native('updInstall', upd.path); } catch (e) { r = String(e); }
  if (r === 'perm') {
    upd.needPerm = true;
    return updBody(`<div class="updmsg">${X('محتاجين إذن «تثبيت تطبيقات غير معروفة» لجيماوي عشان التحديث يتثبت. دوس الزرار، فعّل الإذن، وارجع للتطبيق وهنكمّل لوحدنا.', 'Android needs "Install unknown apps" allowed for Gymawy. Tap below, enable it, then come back and the install continues.')}</div><button class="btn pri block" data-a="updAllow">${X('افتح الإعدادات', 'Open settings')}</button><button class="btn gl block" data-a="close">${X('لاحقًا', 'Later')}</button>`);
  }
  if (r) return updBody(updFail(X('التثبيت فشل: ', 'Install failed: ') + r));
  updBody(`<div class="updmsg">${X('وافق على التثبيت من الشاشة اللي هتظهر.', 'Confirm the installation on the system screen.')}</div><button class="btn pri block" data-a="updAgain">${X('ثبّت', 'Install')}</button>`);
}
async function updResume() {
  if (!hasNative() || !upd.rel) return;
  if (upd.needPerm && sheetKind === 'upd') { upd.needPerm = false; return updInstall(); }
  try { const st = await native('updStatus'); if (st && sheetKind === 'upd' && !upd.dl) updBody(updFail(st)); } catch (e) {}
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(updResume, 700); });
window.addEventListener('focus', () => setTimeout(updResume, 900));
let updDone = false;
async function updAuto() {
  if (updDone || !hasNative() || ob) return; updDone = true;
  const r = await updCheck(); if (r && r.newer && !sheetOpen() && !ob) updSheet();
}
async function updOpen() { const r = upd.rel && upd.rel.newer ? upd.rel : await updCheck(); if (r && r.newer) updSheet(); }
function updState(txt, spin) { const el = $('#updState'); if (el) el.innerHTML = (spin ? '<i class="spin"></i> ' : '') + txt; }
async function updManual() {
  if (upd.busy) return; upd.busy = true; updState(X('جاري الفحص…', 'Checking…'), true);
  const r = await updCheck(); upd.busy = false;
  if (!r) return updState(X('تعذر الفحص، تأكد من الاتصال', 'Check failed, verify your connection'));
  if (!r.newer) return updState(X('أنت على آخر إصدار', 'You are on the latest version'));
  updState(X('فيه تحديث جديد', 'A new update is available')); updSheet();
}
function askNotifOnce() { if (S.askedNotif || !hasNative() || ob) return; S.askedNotif = true; save(); toast(X('الإشعارات بتستخدم لتايمر الراحة والتحديثات', 'Notifications are used for the rest timer and updates')); setTimeout(() => native('askNotif').catch(() => {}), 1200); }

Object.assign(A, {
  obSet: d => { ob[d.k] = d.k === 'days' ? +d.v : d.v; obDraw(); },
  obLang: d => { S.lang = d.v; save(); render(); obDraw(); },
  obTheme: d => { S.theme = d.v; save(); applyTheme(); obDraw(); },
  obExl: d => { S.exLang = d.v; S.exLangUser = true; save(); buildEx(); render(); obDraw(); },
  obNext: () => obGo(ob.step + 1), obBack: () => obGo(ob.step - 1), obEdit: () => obGo(1), obList: () => { ob.list = true; obDraw(); $('#onb').scrollTop = 0; },
  obProg: d => { ob.pick = d.v; ob.list = false; obDraw(); $('#onb').scrollTop = 0; },
  obSkip: () => { if (ob.step > 1 && !S.onb) obApply(); obClose(); },
  obOwn: () => { obApply(); obClose(); go('train'); A.newPlan(); },
  obUse: () => {
    obApply(); const list = buildProg(ob.pick || PROG_OF[ob.days], ob);
    list.forEach(d => { if (!S.plans.some(p => p.name === d.name && JSON.stringify(p.items.map(i => i.ex)) === JSON.stringify(d.items.map(i => i.ex)))) S.plans.push({ id: uid(), name: d.name, items: d.items }); });
    obClose(); go('train'); toast(X('البرنامج اتضاف في برامجك ✅', 'Program added to your plans ✅'));
  },
  obStart: () => { if (ui.more) closeMore(); obShow(); },
  restChips: (d, el) => { S.restChips = !S.restChips; el.classList.toggle('on', S.restChips); save(); },
  nextCard: (d, el) => { S.nextCard = S.nextCard === false; el.classList.toggle('on', S.nextCard); save(); if (ui.tab === 'train') renderView(false); },
  useNext: d => { const it = cur(d.m).items[+d.i]; it.sets.forEach(s => { if (!s.done && !s.k) s.w = +d.w; }); save(); refreshCard(d.m, +d.i); },
  setType: d => { const it = cur(d.m).items[+d.x]; const s = it.sets[+d.y]; if (d.k) s.k = d.k; else delete s.k; save(); closeSheet(); refreshCard(d.m, +d.x); },
  setRpe: d => { const s = cur(d.m).items[+d.x].sets[+d.y]; if (+s.rpe === +d.v) delete s.rpe; else s.rpe = +d.v; save(); closeSheet(); refreshCard(d.m, +d.x); },
  help: (d, el) => { const box = el.closest('.pane').querySelector(`[data-help="${d.k}"]`); if (box) box.hidden = !box.hidden; },
  superset: d => { const it = cur(d.m).items[+d.i]; if (it.ss) delete it.ss; else it.ss = 1; save(); renderView(false); toast(it.ss ? X('سوبر ست: العب ده وبعده اللي تحته على طول، والراحة بعد التاني', 'Superset: do this then the next one, rest after the second') : X('اتلغى السوبر ست', 'Superset removed')); },
  plates: d => {
    openSheet(`<div class="grab"></div><h2 style="margin:4px 0 10px">${X('حاسبة الطارات', 'Plate calculator')}</h2><div class="grid2"><div><label class="f">${X('الوزن الكلي', 'Total weight')}</label><input class="inp" id="plW" type="number" inputmode="decimal" value="${d.w > 0 ? d.w : 60}" data-i="plate"></div><div><label class="f">${X('وزن البار', 'Bar weight')}</label><input class="inp" id="plB" type="number" inputmode="decimal" value="20" data-i="plate"></div></div><div id="plR" style="margin-top:12px"></div>`, 'plates'); plateRes();
  },
  updGet: () => updDownload(), updAgain: () => updInstall(), updStop: () => { native('updCancel').catch(() => {}); },
  updAllow: () => { native('updSettings').catch(() => {}); },
  updManual: () => updManual()
});
document.addEventListener('input', ev => { if (ev.target.dataset && ev.target.dataset.i === 'plate') plateRes(); });
function setMenuExtra(d, it, j) {
  const s = it.sets[j], e = exOf(it.ex); const at = `data-m="${d.m}" data-x="${d.x}" data-y="${j}"`;
  return `<div class="mut sm" style="margin:2px 0 6px">${X('نوع المجموعة', 'Set type')}</div>${SETK.map(([k, l, ar, en, hAr, hEn]) => `<div class="styp"><button class="optrow gb grow ${(s.k || '') === k ? 'on' : ''}" data-a="setType" data-k="${k}" ${at}><span class="kb k${k}">${l}</span> ${X(ar, en)}</button><button class="ibtn gb sm2" data-a="help" data-k="t${k}">؟</button></div><div class="shelp" data-help="t${k}" hidden>${X(hAr, hEn)}</div>`).join('')}
  <div class="row between" style="margin:12px 0 6px"><span class="mut sm">RPE</span><button class="ibtn gb sm2" data-a="help" data-k="rpe">؟</button></div><div class="shelp" data-help="rpe" hidden>${RPE_HELP()}</div>
  <div class="rper">${[6, 7, 8, 9, 10].map(v => `<button class="btn sm3 ${+s.rpe === v ? 'pri' : 'gl'}" data-a="setRpe" data-v="${v}" ${at}>${N(v)}</button>`).join('')}</div>
  ${e.q === 'barbell' || /smith/.test(e.id) ? `<button class="optrow gb" data-a="plates" data-w="${+s.w || 0}" style="margin-top:12px">🏋️ ${X('حاسبة الطارات', 'Plate calculator')}</button>` : ''}
  <div class="mut sm" style="margin:12px 0 6px">${X('ترتيب', 'Arrange')}</div>`;
}

/* ---------- v2.1.1: suggested (ghost) values ---------- */
const emptyW = s => !(s.w > 0) && !s.wt;
function ghost(it, j) {
  const s = it.sets[j], k = s.k || '', half = v => Math.max(0, Math.round((+v || 0) * 2) / 2);
  const isK = x => k === 'w' || k === 'd' ? (x.k || '') === k : !x.k || x.k === 'f';
  const idx = it.sets.slice(0, j).filter(isK).length;
  const ls = (lastSets(it.ex) || []).filter(isK); const L = ls[idx] || ls[ls.length - 1];
  const before = it.sets.slice(0, j); const prev = before.filter(x => x.done && isK(x)).pop(); const [lo] = repRange(it);
  if (s.aw && k === 'w') return { w: half(s.pw), r: s.pr };
  if (k === 'd') { const p = before.filter(x => x.k !== 'w' && x.w > 0).pop(); if (p) return { w: Math.round(p.w * 0.75 / 2.5) * 2.5, r: (L && L.r) || p.r || s.pr || lo }; }
  if (k === 'w' && !L) { const wi = it.sets.findIndex(x => !x.k); const work = wi >= 0 ? (it.sets[wi].w || ghost(it, wi).w) : 0; return { w: half(work * 0.5), r: s.pr || 10 }; }
  if (prev) {
    const Lp = ls[before.filter(isK).lastIndexOf(prev)];
    let w = prev.w + (L && Lp ? L.w - Lp.w : 0); if (!(Lp && prev.w === Lp.w) && Math.abs(w - prev.w) > prev.w * 0.25) w = prev.w;
    const r = L ? (w > L.w ? lo : L.r) : prev.r;
    return { w: half(w), r };
  }
  if (L) {
    let w = L.w, r = L.r;
    if (!k) { const n = nextWeight(it.ex, it), top = Math.max(...ls.map(x => +x.w || 0)); if (n && L.w === top && n.w !== top) { w = n.w; if (n.w > top) r = lo; } }
    return { w: half(w), r };
  }
  return { w: half(s.pw), r: s.pr || lo };
}
/* a started workout begins empty: plan / last values become suggestions */
const toGhost = s => { const o = Object.assign({}, s, { w: 0, r: 0, pw: s.w || s.pw || 0, pr: s.r || s.pr || 0, done: false }); delete o.rpe; delete o.wt; return o; };
const ghostItem = it => Object.assign({}, it, { sets: it.sets.map(toGhost) });
const effSet = (it, j) => { const s = it.sets[j]; if (s.done) return { w: +s.w || 0, r: +s.r || 0 }; const g = ghost(it, j); return { w: emptyW(s) ? g.w : +s.w || 0, r: s.r > 0 ? +s.r : g.r }; };

/* ---------- v2.1.1: rest bar + in-app keypad ---------- */
const restLeft = () => S.timer ? Math.max(0, (S.timer.end - Date.now()) / 1000) : S.tpause ? S.tpause.left : 0;
function restBarHTML(it, j) {
  const t0 = S.timer || S.tpause; if (!t0 || !t0.at || t0.at[0] !== it.ex || t0.at[1] !== j) return '';
  return `<button class="rbar ${S.timer ? '' : 'paused'}" data-a="kpTimer"><i style="width:${Math.min(100, restLeft() / t0.total * 100)}%"></i><b class="num">${fmt(Math.ceil(restLeft()))}</b></button>`;
}
setInterval(() => {
  const t0 = S.timer || S.tpause, bar = document.querySelector('.rbar');
  if (bar) { if (!t0) bar.remove(); else { bar.classList.toggle('paused', !S.timer); bar.querySelector('i').style.width = Math.min(100, restLeft() / t0.total * 100) + '%'; bar.querySelector('b').textContent = fmt(Math.ceil(restLeft())); } }
  if (kp && kp.mode === 'timer') { if (!t0) kpClose(); else { const el = $('#kpT'); if (el) el.textContent = fmt(Math.ceil(restLeft())); } }
}, 250);

let kp = null;
const kpItem = () => { const o = kp && cur(kp.m); return o && o.items[kp.x]; };
const kpSet = () => { const it = kpItem(); return it && it.sets[kp.y]; };
const kpInput = () => document.querySelector(kp.mode === 'rest' ? `.restb[data-m="${kp.m}"][data-x="${kp.x}"][data-y="${kp.y}"]` : `.sin[data-m="${kp.m}"][data-x="${kp.x}"][data-y="${kp.y}"][data-i="${kp.mode}"]`);
function kpMark(scroll) {
  document.querySelectorAll('.kpon').forEach(e => e.classList.remove('kpon'));
  if (!kp || kp.mode === 'timer') return;
  const el = kpInput(); if (!el) return; el.classList.add('kpon');
  if (scroll) { const r = el.getBoundingClientRect(), h = $('#kp').offsetHeight, max = innerHeight - h - 24; if (r.bottom > max) window.scrollBy(0, r.bottom - max); else if (r.top < 110) window.scrollBy(0, r.top - 110); }
}
function kpOpen(mode, m, x, y) {
  kp = { mode, m, x, y, fresh: true, str: '', rpe: false, all: false };
  let el = $('#kp'); if (!el) { el = document.createElement('div'); el.id = 'kp'; document.body.appendChild(el); }
  document.body.classList.add('kp'); kpDraw(); kpMark(mode !== 'timer');
}
function kpClose() { if (!kp) return; kp = null; const el = $('#kp'); if (el) el.remove(); document.body.classList.remove('kp'); document.querySelectorAll('.kpon').forEach(e => e.classList.remove('kpon')); }
function kpSync() { if (!kp || kp.mode === 'timer') return; if (!kpSet() || !kpInput()) kpClose(); else kpMark(false); }
const kb = (k, label, cls = '') => `<button class="kk ${cls}" data-a="kpKey" data-k="${k}">${label}</button>`;
const KP_HIDE = '<svg viewBox="0 0 24 24" class="ico"><path d="M4 5h16v9H4zM7 8h.5M11 8h.5M15 8h.5M8 11h8M9 18l3 3 3-3"/></svg>';
function kpDraw() {
  const el = $('#kp'); if (!el || !kp) return;
  if (kp.mode === 'timer') {
    const t0 = S.timer || S.tpause; if (!t0) return kpClose();
    el.innerHTML = `<div class="kphead"><span class="mut sm ell" dir="auto">${esc(t0.label || t('rest'))}</span>${kb('hide', KP_HIDE, 'side')}</div><div class="kptime num" id="kpT">${fmt(Math.ceil(restLeft()))}</div>
    <div class="kpgrid three">${kb('m15', '−15')}${kb('pause', S.timer ? X('إيقاف مؤقت', 'Pause') : X('استمرار', 'Resume'), 'txt')}${kb('p15', '+15')}${kb('reset', X('من الأول', 'Reset'), 'txt wide')}${kb('skip', X('تخطي', 'Skip'), 'go')}</div>`; return;
  }
  const s = kpSet(), it = kpItem(); if (!s) return kpClose();
  const rest = kp.mode === 'rest', nums = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  let side;
  const e = exOf(it.ex);
  if (rest) side = kb('all', X('لكل المجموعات', 'All sets'), 'side txt' + (kp.all ? ' on' : ''));
  else if (kp.mode === 'w') side = e.q === 'barbell' || /smith/.test(e.id) ? kb('plates', X('الطارات', 'Plates'), 'side txt') : '<span></span>';
  else side = kp.m === 'live' ? kb('rpe', 'RPE', 'side txt' + (kp.rpe ? ' on' : '')) : '<span></span>';
  const extra = rest ? !S.restChips ? '' : `<div class="kprow">${[30, 45, 60, 90, 120, 150, 180, 240, 300].map(v => kb('pre' + v, fmt(v), 'chipk' + (s.rest === v ? ' on' : ''))).join('')}</div>`
    : kp.rpe ? `<div class="kprow">${[6, 7, 8, 9, 10].map(v => kb('rp' + v, v, 'chipk' + (+s.rpe === v ? ' on' : ''))).join('')}${kb('rpehelp', '؟', 'chipk')}</div>` : '';
  const title = rest ? `${kp.all ? X('الراحة لكل المجموعات', 'Rest for all sets') : t('restFor') + ' ' + N(kp.y + 1)}: <b class="num g" id="kpV">${fmt(s.rest)}</b>` : `${kp.mode === 'w' ? `${t('weight')} (${t('kg')})` : t('reps')} · ${t('set')} ${N(kp.y + 1)}`;
  const last = !rest && kp.mode === 'r' && kp.y === it.sets.length - 1 && kp.x === cur(kp.m).items.length - 1;
  el.innerHTML = `<div class="kphead"><span class="mut sm" dir="auto">${title}</span></div>${extra}<div class="kpgrid">
    ${nums.slice(0, 3).map(n => kb(n, n)).join('')}${kb('hide', KP_HIDE, 'side')}
    ${nums.slice(3, 6).map(n => kb(n, n)).join('')}<span class="pm">${kb('minus', '−', 'side')}${kb('plus', '+', 'side')}</span>
    ${nums.slice(6).map(n => kb(n, n)).join('')}${side}
    ${kp.mode === 'w' ? kb('.', '.') : '<span></span>'}${kb(0, 0)}${kb('del', '⌫')}${kb('next', rest || last ? X('تم', 'Done') : X('التالي', 'Next'), 'go')}</div>`;
}
function kpStep() { if (kp.mode === 'r') return 1; const q = exOf(kpItem().ex).q; return q === 'dumbbell' || q === 'kettlebell' ? 1 : 2.5; }
function kpWrite(str) {
  const s = kpSet(), el = kpInput(); kp.str = str; kp.fresh = false;
  s[kp.mode] = str === '' ? 0 : +str || 0;
  if (kp.mode === 'w') { if (str === '') delete s.wt; else s.wt = 1; }
  if (el) el.value = str; save();
}
function kpRest(v) {
  const it = kpItem(); v = Math.max(0, Math.min(3600, v));
  (kp.all ? it.sets : [it.sets[kp.y]]).forEach(x => x.rest = v); save();
  document.querySelectorAll(`.restb[data-m="${kp.m}"][data-x="${kp.x}"]`).forEach(b => b.textContent = fmt(it.sets[+b.dataset.y].rest));
}
function kpTimerKey(k) {
  const t0 = S.timer || S.tpause; if (!t0) return kpClose();
  if (k === 'skip') { S.tpause = null; stopTimer(); kpClose(); const b = document.querySelector('.rbar'); if (b) b.remove(); return; }
  if (k === 'pause') {
    if (S.timer) { const keep = { left: restLeft(), total: S.timer.total, label: S.timer.label, at: S.timer.at }; stopTimer(); S.tpause = keep; }
    else { const p = S.tpause; startTimer(Math.ceil(p.left), p.label); S.timer.total = p.total; S.timer.at = p.at; }
  } else if (k === 'reset') { const { total, label, at } = t0; startTimer(total, label); S.timer.at = at; }
  else { const d = k === 'p15' ? 15 : -15; if (S.timer) { if (restLeft() + d > 0) addTimer(d); } else { S.tpause.left = Math.max(1, S.tpause.left + d); S.tpause.total = Math.max(S.tpause.total, S.tpause.left); } }
  save(); kpDraw();
}
function kpKey(k) {
  if (!kp) return; if (k === 'hide') return kpClose(); if (kp.mode === 'timer') return kpTimerKey(k);
  const s = kpSet(), it = kpItem(); if (!s) return kpClose();
  const rest = kp.mode === 'rest';
  if (/^\d$/.test(k)) {
    let str = kp.fresh ? '' : kp.str;
    if (rest) { str = (str + k).replace(/^0+/, '').slice(-4); kp.str = str; kp.fresh = false; const n = +str || 0; kpRest(Math.floor(n / 100) * 60 + n % 100); }
    else { if (kp.mode === 'r' ? str.length >= 3 : str.replace('.', '').length >= 4 || /\.\d\d$/.test(str)) return; kpWrite(str === '0' ? k : str + k); return; }
  } else if (k === '.') { const cv = String(+s.w || ''), str = kp.fresh ? (cv.includes('.') ? '' : cv) : kp.str; if (!str.includes('.')) kpWrite((str || '0') + '.'); return; }
  else if (k === 'del') { if (rest) { kp.str = kp.fresh ? '' : kp.str.slice(0, -1); kp.fresh = false; const n = +kp.str || 0; kpRest(Math.floor(n / 100) * 60 + n % 100); } else { kpWrite(kp.fresh ? '' : kp.str.slice(0, -1)); return; } }
  else if (k === 'minus' || k === 'plus') {
    const d = k === 'plus' ? 1 : -1;
    if (rest) kpRest(s.rest + d * 15);
    else { const g = kp.m === 'live' ? ghost(it, kp.y) : { w: 0, r: 0 }; const has = kp.mode === 'w' ? !emptyW(s) : s.r > 0; const base = has ? +s[kp.mode] || 0 : +g[kp.mode] || 0; kpWrite(String(Math.max(0, rnd(base + d * kpStep(), 2)))); kp.fresh = true; return; }
  }
  else if (k.startsWith('pre')) { kpRest(+k.slice(3)); kp.fresh = true; }
  else if (k === 'all') { kp.all = !kp.all; if (kp.all) kpRest(s.rest); }
  else if (k === 'rpe') kp.rpe = !kp.rpe;
  else if (k === 'rpehelp') { toast(X('١٠ = مفيش عدّة زيادة، ٨ = فاضل عدّتين', '10 = no reps left, 8 = two left')); return; }
  else if (k.startsWith('rp')) { const v = +k.slice(2); if (+s.rpe === v) delete s.rpe; else s.rpe = v; save(); const { m, x, y } = kp; refreshCard(m, x); kp.fresh = true; }
  else if (k === 'plates') { const w = +s.w || (kp.m === 'live' ? ghost(it, kp.y).w : 0); kpClose(); A.plates({ w }); return; }
  else if (k === 'next') {
    if (rest) return kpClose();
    if (kp.mode === 'w') return kpOpen('r', kp.m, kp.x, kp.y);
    if (kp.y < it.sets.length - 1) return kpOpen('w', kp.m, kp.x, kp.y + 1);
    if (kp.x < cur(kp.m).items.length - 1) return kpOpen('w', kp.m, kp.x + 1, 0);
    return kpClose();
  }
  kpDraw(); kpMark(false);
}
Object.assign(A, {
  kpOpen: d => kpOpen(d.i, d.m, +d.x, +d.y),
  rest: d => kpOpen('rest', d.m, +d.x, +d.y),
  kpTimer: () => kpOpen('timer'),
  kpKey: d => kpKey(d.k)
});
document.addEventListener('click', ev => { if (kp && ev.target.closest('#nav,#hdr,.back-row')) kpClose(); });

/* ---------- v2.1: exercise menu, notes, auto warm-up, replace, focus metric ---------- */
function noteHTML(it, i, mode) {
  const st = (S.notes || {})[it.ex], at = `data-m="${mode}" data-x="${i}"`;
  return (st !== undefined ? `<div class="exnote sticky"><span>📌</span><textarea class="inp" rows="1" dir="auto" data-i="snote" ${at} placeholder="${X('نوتة ثابتة للتمرين', 'Sticky note')}">${esc(st)}</textarea></div>` : '') +
    (mode === 'live' && it.note !== undefined ? `<div class="exnote"><span>📝</span><textarea class="inp" rows="1" dir="auto" data-i="xnote" ${at} placeholder="${X('اكتب نوتة', 'Write a note')}">${esc(it.note)}</textarea></div>` : '');
}
const FOCUS = {
  vol: ['مجموع الحجم (وزن × عدّات)', 'Total volume', s => s.reduce((a, x) => a + x.w * x.r, 0), ['كجم', 'kg']],
  top: ['أعلى وزن', 'Top weight', s => Math.max(0, ...s.map(x => +x.w || 0)), ['كجم', 'kg']],
  reps: ['مجموع العدّات', 'Total reps', s => s.reduce((a, x) => a + (+x.r || 0), 0), ['عدّة', 'reps']],
  avg: ['العدّات لكل مجموعة', 'Reps per set', s => s.length ? Math.round(s.reduce((a, x) => a + (+x.r || 0), 0) / s.length * 10) / 10 : 0, ['عدّة', 'reps']]
};
const focusLast = (ex, k) => FOCUS[k][2]((lastSets(ex) || []).filter(isWork));
const focusVal = (k, v) => `${N(Math.round(v * 10) / 10)} ${X(FOCUS[k][3][0], FOCUS[k][3][1])}`;
function focusHTML(it, mode) {
  const k = (S.focus || {})[it.ex]; if (mode !== 'live' || !FOCUS[k]) return '';
  const now = FOCUS[k][2](it.sets.filter(s => s.done && isWork(s))), last = focusLast(it.ex, k);
  return `<div class="focusl ${last && now > last ? 'win' : ''}"><div class="row between sm"><span>🎯 ${X(FOCUS[k][0], FOCUS[k][1])}</span><b class="num">${focusVal(k, now)}</b></div><div class="faint xs">${last ? X('آخر مرة: ', 'Last time: ') + focusVal(k, last) : X('مفيش مرة قبل كده تقارن بيها', 'No previous session yet')}</div><div class="fbar"><i style="width:${last ? Math.min(100, now / last * 100) : now ? 100 : 0}%"></i></div></div>`;
}
/* warm-up ramp: about 50% / 70% / 85% of the working weight with fewer reps each step */
function warmPlan(it, mode) {
  const i = it.sets.findIndex(s => !s.k || s.k === 'f'); if (i < 0) return null;
  const s = it.sets[i], work = +s.w || (mode === 'live' ? ghost(it, i).w : 0); if (!(work > 0)) return null;
  const q = exOf(it.ex).q, step = q === 'dumbbell' || q === 'kettlebell' ? 1 : 2.5, min = q === 'barbell' ? 20 : step;
  const out = [];
  [[0.5, 8], [0.7, 5], [0.85, 3]].forEach(([p, r]) => { const w = Math.max(min, rnd(Math.round(work * p / step) * step, 2)); if (w < work && !out.some(o => o.w === w)) out.push({ w, r }); });
  return { work, out };
}
function exMenu(mode, i) {
  const o = cur(mode), it = o && o.items[i]; if (!it) return;
  const at = `data-m="${mode}" data-i="${i}"`, st = (S.notes || {})[it.ex] !== undefined, nt = it.note !== undefined;
  const row = (k, ic2, label, cls = 'gb') => `<button class="optrow ${cls}" data-a="exDo" data-k="${k}" ${at}>${ic2} ${label}</button>`;
  openSheet(`<div class="grab"></div><h2 class="ell" style="margin:4px 0 12px">${esc(exName(exOf(it.ex)))}</h2>
  ${mode === 'live' ? row('note', '📝', nt ? X('امسح النوتة', 'Remove note') : X('ضيف نوتة (للتمرينة دي)', 'Add note (this workout)')) : ''}
  ${row('sticky', '📌', st ? X('امسح النوتة الثابتة', 'Remove sticky note') : X('ضيف نوتة ثابتة (تظهر كل مرة)', 'Add sticky note (every time)'))}
  ${row('warm', '🔥', X('ضيف مجموعات تسخين', 'Add warm-up sets'))}
  ${row('rest', '⏱', X('غيّر راحة كل المجموعات', 'Update all rest timers'))}
  ${row('swap', '🔁', X('بدّل التمرين', 'Replace exercise'))}
  ${i < o.items.length - 1 ? row('ss', '🔗', it.ss ? X('فك السوبر ست', 'Remove superset') : X('سوبر ست مع اللي تحت', 'Superset with next')) : ''}
  ${row('rm', I('trash'), X('امسح التمرين', 'Remove exercise'), 'btn danger')}`, 'exmenu');
}
function focusSheet(mode, i) {
  const it = cur(mode).items[i], on = (S.focus || {})[it.ex];
  openSheet(`<div class="grab"></div><div class="row between"><h2 style="margin:4px 0">${X('هدف التمرين', 'Focus metric')}</h2><button class="ibtn gb sm2" data-a="help" data-k="fm">؟</button></div>
  <div class="shelp" data-help="fm" hidden>${X('اختار رقم تتابعه وانت بتلعب. هيظهر تحت اسم التمرين ويقارنه بآخر مرة. دوس عليه تاني عشان تشيله.', 'Pick a number to follow while training. It shows under the exercise and is compared with last time. Tap it again to remove it.')}</div>
  ${Object.keys(FOCUS).map(k => `<button class="optrow gb ${on === k ? 'on' : ''}" data-a="focusSet" data-k="${k}" data-m="${mode}" data-i="${i}"><span class="grow">${X(FOCUS[k][0], FOCUS[k][1])}</span><span class="mut xs num">${focusVal(k, focusLast(it.ex, k))}</span></button>`).join('')}`, 'focus');
}
Object.assign(A, {
  exMenu: d => exMenu(d.m, +d.i),
  focus: d => focusSheet(d.m, +d.i),
  focusSet: d => { const it = cur(d.m).items[+d.i]; S.focus = S.focus || {}; if (S.focus[it.ex] === d.k) delete S.focus[it.ex]; else S.focus[it.ex] = d.k; save(); closeSheet(); refreshCard(d.m, +d.i); },
  exDo: d => {
    const i = +d.i, o = cur(d.m), it = o && o.items[i]; if (!it) return;
    if (d.k === 'note' || d.k === 'sticky') {
      let added = false;
      if (d.k === 'note') { if (it.note === undefined) { it.note = ''; added = true; } else delete it.note; }
      else { S.notes = S.notes || {}; if (S.notes[it.ex] === undefined) { S.notes[it.ex] = ''; added = true; } else delete S.notes[it.ex]; }
      save(); closeSheet(); refreshCard(d.m, i);
      if (added) { const el = document.querySelector(`[data-i="${d.k === 'note' ? 'xnote' : 'snote'}"][data-x="${i}"]`); if (el) el.focus(); }
    } else if (d.k === 'warm') {
      const p = warmPlan(it, d.m); if (!p || !p.out.length) { closeSheet(); toast(p ? X('وزنك خفيف، مش محتاج تسخين بأوزان', 'Weight is light, no warm-up sets needed') : X('اكتب وزن التمرين الأساسي الأول', 'Enter your working weight first')); return; }
      openSheet(`<div class="grab"></div><h2 style="margin:4px 0">${X('مجموعات التسخين', 'Warm-up sets')}</h2><p class="mut sm">${X('محسوبة من وزنك الأساسي', 'Based on your working weight')}: <b class="num">${N(p.work)} ${t('kg')}</b></p>${p.out.map((s, n) => `<div class="glass card tight row between"><span class="kb kw">W</span><b class="num">${N(s.w)} ${t('kg')} × ${N(s.r)}</b></div>`).join('')}<button class="btn pri block" style="margin-top:10px" data-a="exDo" data-k="warmOk" data-m="${d.m}" data-i="${i}">${X('ضيفهم', 'Add them')}</button>`, 'warm');
    } else if (d.k === 'warmOk') {
      const p = warmPlan(it, d.m); closeSheet(); if (!p || !p.out.length) return;
      const add = p.out.map(s => ({ w: s.w, r: s.r, pw: s.w, pr: s.r, aw: 1, wt: 1, k: 'w', rest: 60, done: false }));
      it.sets = add.concat(it.sets.filter(s => s.k !== 'w' || s.done)); save(); refreshCard(d.m, i);
    } else if (d.k === 'rest') {
      closeSheet(); kpOpen('rest', d.m, i, 0); if (kp) { kp.all = true; kpDraw(); }
    } else if (d.k === 'swap') {
      if (it.sets.some(s => s.done) && !confirm(X('المجموعات اللي علّمتها في التمرين ده هتتمسح. تبدّل؟', 'Ticked sets of this exercise will be removed. Replace?'))) return;
      openPicker(d.m); ui.swapAt = i; const h = document.querySelector('#sheet h2'); if (h) h.textContent = X('بدّل التمرين', 'Replace exercise');
    } else if (d.k === 'ss') { closeSheet(); A.superset({ m: d.m, i }); }
    else if (d.k === 'rm') { closeSheet(); A.rmEx({ m: d.m, i }); }
  }
});
/* swap keeps the place, superset link, set count and rest times */
function swapEx(id) {
  const o = cur(ui.pickMode), i = ui.swapAt, old = o.items[i]; const n = newItem(id);
  if (!lastSets(id)) n.sets = old.sets.map(s => Object.assign({ w: 0, r: s.r || s.pr || 10, rest: s.rest, done: false }, s.k ? { k: s.k } : {}));
  const it = ui.pickMode === 'live' ? ghostItem(n) : n; if (old.ss) it.ss = old.ss;
  o.items[i] = it; ui.swapAt = null; save(); closeSheet(); renderView(false); toast(X('اتبدّل بـ ', 'Replaced with ') + exName(exOf(id)));
}
document.addEventListener('input', ev => {
  const el = ev.target, k = el.dataset && el.dataset.i; if (k !== 'xnote' && k !== 'snote') return;
  const o = cur(el.dataset.m), it = o && o.items[+el.dataset.x]; if (!it) return;
  if (k === 'xnote') it.note = el.value; else { S.notes = S.notes || {}; S.notes[it.ex] = el.value; }
  save();
});
document.addEventListener('focusin', ev => { if (ev.target.closest && ev.target.closest('.exnote')) kpClose(); });

/* ---------- boot ---------- */
applyTheme(); buildSymbols();
if (S.timer && S.timer.end < Date.now() - 60000) S.timer = null;
document.documentElement.classList.add('booting'); setTimeout(() => document.documentElement.classList.remove('booting'), 2600);
render(); requestWake(); syncNotif(); idle(prebuildMore); setTimeout(() => idle(warmMore), 1800); setTimeout(() => { pullRoute(); pullWPending(); pullWSess(); pullWWater(); syncWidget(true); }, 700);
if (!S.onb) obShow(); else setTimeout(askNotifOnce, 3000);
setTimeout(updAuto, 1800); window.addEventListener('flutterInAppWebViewPlatformReady', () => setTimeout(updAuto, 800));
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
