/* Gymawy exercise guide: animated stick figure + common mistakes, grouped by movement pattern.
   Mistakes follow standard coaching cues (NSCA / ACE technique guidance). Drawings are simplified illustrations. */
(function () {
  /* ---- pose engine. Angles: 0 = down, 90 = right (facing), 180 = up, -90 = left ---- */
  const LEN = { torso: 36, ua: 20, fa: 19, th: 31, sh: 30 };
  const dir = a => [Math.sin(a * Math.PI / 180), Math.cos(a * Math.PI / 180)];
  const add = (p, a, l) => { const d = dir(a); return [p[0] + d[0] * l, p[1] + d[1] * l]; };
  function ik(p0, p1, l1, l2, hint) {
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1]; let d = Math.hypot(dx, dy) || .01;
    const ux = dx / d, uy = dy / d; d = Math.max(Math.abs(l1 - l2) + .01, Math.min(l1 + l2 - .01, d));
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const m = [p0[0] + ux * a, p0[1] + uy * a], n = [-uy, ux];
    const s = n[0] * hint[0] + n[1] * hint[1] >= 0 ? 1 : -1;
    return [[m[0] + n[0] * h * s, m[1] + n[1] * h * s], [p0[0] + ux * d, p0[1] + uy * d]];
  }
  const lerp = (a, b, t) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], t)) : typeof a === 'number' ? a + (b - a) * t : a;
  function solve(p, o) {
    const s = add(p.h, p.t, o.tl || LEN.torso), head = add(s, p.hd === undefined ? p.t : p.hd, 13);
    const limb = (root, tgt, ang, l1, l2, hint) => {
      if (tgt) { const [j, e] = ik(root, tgt, l1, l2, hint); return [root, j, e]; }
      const j = add(root, ang[0], l1); return [root, j, add(j, ang[1], l2)];
    };
    const f = o.front, ox = f ? 10 : 0, hx = f ? 6 : 0;
    const mir = x => x && [2 * p.h[0] - x[0], x[1]], mira = x => x && [-x[0], -x[1]], mirh = x => [-x[0], x[1]];
    const kh = o.kh || [1, 0], eh = o.eh || [-1, 1];
    const sr = [s[0] + ox, s[1]], hr = [p.h[0] + hx, p.h[1]];
    const out = { s, h: p.h, head };
    out.leg = limb(hr, p.l ? null : p.a, p.l, LEN.th, LEN.sh, kh);
    out.arm = limb(sr, p.w, p.r, LEN.ua, LEN.fa, eh);
    if (f) {
      out.leg2 = limb([p.h[0] - hx, p.h[1]], mir(p.a), mira(p.l), LEN.th, LEN.sh, mirh(kh));
      out.arm2 = limb([s[0] - ox, s[1]], mir(p.w), mira(p.r), LEN.ua, LEN.fa, mirh(eh));
      out.sb = [[s[0] - ox, s[1]], sr]; out.hb = [[p.h[0] - hx, p.h[1]], hr];
    } else {
      if (p.a2 || p.l2) out.leg2 = limb(p.h, p.l2 ? null : p.a2, p.l2, LEN.th, LEN.sh, o.kh2 || kh);
      if (p.w2 || p.r2) out.arm2 = limb(s, p.w2, p.r2, LEN.ua, LEN.fa, o.eh2 || eh);
    }
    return out;
  }
  const N = 8, n1 = v => Math.round(v * 10) / 10;
  const pts = a => a.map(p => n1(p[0]) + ',' + n1(p[1])).join(' ');
  function frames(spec) {
    const A = spec.A, B = Object.assign({}, A, spec.B), out = [];
    for (let i = 0; i <= N; i++) { const t = (1 - Math.cos(Math.PI * i / N)) / 2, p = {}; for (const k in A) p[k] = lerp(A[k], B[k], t); out.push(solve(p, spec)); }
    return out.concat(out.slice(0, -1).reverse());
  }
  const anim = (attr, vals) => vals.every(v => v === vals[0]) ? '' : `<animate attributeName="${attr}" dur="3s" repeatCount="indefinite" values="${vals.join(';')}"/>`;
  const line = (F, get, cls) => { const v = F.map(f => pts(get(f))); return `<polyline class="${cls}" points="${v[0]}">${anim('points', v)}</polyline>`; };
  const circ = (F, get, r, cls) => { const x = F.map(f => n1(get(f)[0])), y = F.map(f => n1(get(f)[1])); return `<circle class="${cls}" r="${r}" cx="${x[0]}" cy="${y[0]}">${anim('cx', x)}${anim('cy', y)}</circle>`; };
  function item(F, spec, it) {
    const hand = f => f.arm[2], hand2 = f => f.arm2 ? f.arm2[2] : f.arm[2];
    if (it === 'bar') return circ(F, hand, 11, 'gplate') + circ(F, hand, 2.5, 'gdot');
    if (it === 'bbhip') return circ(F, f => [f.h[0], f.h[1] - 6], 11, 'gplate') + circ(F, f => [f.h[0], f.h[1] - 6], 2.5, 'gdot');
    if (it === 'bbback') return circ(F, f => [f.s[0] - 4, f.s[1] + 2], 11, 'gplate') + circ(F, f => [f.s[0] - 4, f.s[1] + 2], 2.5, 'gdot');
    if (it === 'fbar') return line(F, f => { const a = hand(f), b = hand2(f); return [[Math.min(a[0], b[0]) - 16, a[1]], [Math.max(a[0], b[0]) + 16, a[1]]]; }, 'gplate');
    if (it === 'db') return circ(F, hand, 6, 'gdb') + (spec.front ? circ(F, hand2, 6, 'gdb') : '');
    if (it === 'kb') return circ(F, f => [f.arm[2][0], f.arm[2][1] + 6], 7, 'gdb');
    if (it === 'plat') return line(F, f => { const e = f.leg[2]; return [[e[0] - 9, e[1] - 12], [e[0] + 9, e[1] + 12]]; }, 'gplate');
    if (it === 'ball') return circ(F, hand, 10, 'gplate');
    if (Array.isArray(it)) return line(F, f => [it, hand(f)], 'gcable') + (it[2] ? line(F, f => [[2 * f.s[0] - it[0], it[1]], hand2(f)], 'gcable') : '') + circ(F, hand, 3.5, 'gdot');
    return '';
  }
  function svg(spec) {
    const F = frames(spec), items = spec.it && typeof spec.it[0] === 'number' ? [spec.it] : [].concat(spec.it || []);
    let s = `<svg class="gfig" viewBox="0 -8 200 168" role="img"><path class="gfloor" d="M20 146H180"/>${spec.bg ? `<path class="gprop" d="${spec.bg}"/>` : ''}`;
    if (F[0].leg2) s += line(F, f => f.leg2, spec.front ? 'gbody' : 'gfar');
    if (F[0].arm2) s += line(F, f => f.arm2, spec.front ? 'gbody' : 'gfar');
    if (spec.front) s += line(F, f => f.sb, 'gbody') + line(F, f => f.hb, 'gbody');
    s += line(F, f => [f.h, f.s], 'gbody') + line(F, f => f.leg, 'gbody') + line(F, f => f.arm, 'gbody') + circ(F, f => f.head, 9, 'ghead');
    items.forEach(it => s += item(F, spec, it));
    return s + '</svg>';
  }

  /* ---- base postures ---- */
  const STAND = { h: [100, 85], t: 180, a: [102, 143] };
  const S = (o) => Object.assign({}, STAND, o);
  const FRONT = (o) => Object.assign({ h: [100, 85], t: 180, a: [109, 143] }, o);
  const LIE = (o) => Object.assign({ h: [112, 104], t: -90, a: [148, 143] }, o);   /* on a flat bench, head left */
  const FLOOR = (o) => Object.assign({ h: [112, 139], t: -90, a: [152, 141] }, o);
  const SEAT = (o) => Object.assign({ h: [88, 108], t: 178, a: [122, 143] }, o);
  const BENCH = 'M55 110H125M62 110V146M118 110V146';
  const SEATBG = 'M72 114H104M82 114V146';
  const BACKSEAT = 'M72 114H104M82 114V146M76 112V60';
  const HIBAR = 'M55 14H150';

  /* ---- patterns: P[key] = [spec, mistakesAr, mistakesEn] ---- */
  const P = {};
  const def = (k, spec, ar, en) => { P[k] = { spec, ar: ar.split('|'), en: en.split('|') }; };

  def('bench', { bg: BENCH, it: 'bar', eh: [0, 1], A: LIE({ w: [78, 66] }), B: { w: [86, 95] } },
    'فتح الكوع على 90 درجة فالكتف بيتحمّل|الوزن بينط من على الصدر|الحوض بيترفع من على الدكة', 'Flaring elbows to 90° loads the shoulders|Bouncing the weight off the chest|Lifting the hips off the bench');
  def('inbench', { bg: 'M70 114H135M135 114V146M112 114L62 80M84 98V146', it: 'bar', eh: [0, 1], A: { h: [112, 106], t: -122, a: [148, 143], w: [84, 49] }, B: { w: [93, 82] } },
    'ميل الدكة عالي أوي فالكتف هو اللي بيشتغل|نزول البار على الرقبة بدل أعلى الصدر|قوس كبير في الضهر يلغي الميل', 'Bench too steep, so shoulders take over|Lowering toward the neck instead of upper chest|Over-arching the back and cancelling the incline');
  def('decbench', { bg: 'M55 100L135 124M70 105V146M122 120V146', it: 'bar', eh: [0, 1], A: { h: [114, 112], t: -74, a: [146, 134], w: [80, 64] }, B: { w: [90, 93] } },
    'رجلك مش متثبتة فبتتزحلق|نزول البار ناحية الرقبة|تحميل وزن تقيل من غير مساعد', 'Feet not secured so you slide|Lowering the bar toward the neck|Going heavy without a spotter');
  def('fly', { bg: BENCH, it: 'db', A: LIE({ r: [176, 180] }), B: { r: [260, 210] } },
    'فرد الكوع على الآخر فيضغط على المفصل|النزول تحت مستوى الكتف بزيادة|تحويل الحركة لضغط بثني الكوع أوي', 'Locking the elbows straight|Dropping far below shoulder level|Turning the fly into a press');
  def('cablefly', { front: 1, eh: [1, 1], it: [[182, 30, 1]], A: FRONT({ r: [105, 100] }), B: { r: [22, -30] } },
    'استخدام وزن تقيل فجسمك يتمرجح|ثني وفرد الكوع أثناء الحركة|رجوع الدراع ورا الكتف بعنف', 'Too much weight so the body swings|Bending and straightening the elbows|Letting arms snap back behind the shoulders');
  def('pecdeck', { front: 1, bg: 'M86 46H114V112H86Z', eh: [1, 1], A: FRONT({ h: [100, 108], a: [116, 143], r: [95, 178] }), B: { r: [15, 172] } },
    'الكرسي واطي أو عالي فالكوع مش في مستوى الصدر|رفع الكتف وتقديمه لقدام|ساب الوزن يرجع بسرعة', 'Seat height wrong, elbows not at chest level|Shrugging and rolling shoulders forward|Letting the stack slam back');
  def('chestmachine', { bg: BACKSEAT, eh: [-1, 1], A: SEAT({ w: [101, 80] }), B: { w: [127, 74] } },
    'المقعد مش مظبوط فالمقبض أعلى من الصدر|الضهر بيبعد عن المسند|قفل الكوع بعنف في الآخر', 'Seat not adjusted, handles above chest|Back leaving the pad|Slamming the elbows into lockout');
  def('pushup', { eh: [1, -1], kh: [0, -1], A: { h: [108, 112], t: -105, a: [163, 140], w: [72, 143] }, B: { h: [108, 133], t: -92, a: [163, 140] } },
    'الوسط بيقع أو المؤخرة مرفوعة|الكوع مفتوح للجنب على الآخر|نص مدى بس والصدر مش بينزل', 'Hips sagging or piked up|Elbows flared straight out|Half reps, chest never gets low');
  def('inpushup', { bg: 'M50 112H84V146', eh: [1, -1], kh: [0, -1], A: { h: [112, 95], t: -126, a: [155, 142], w: [68, 111] }, B: { h: [106, 108], t: -114 } },
    'الوسط بيقع|الرقبة بتنزل قبل الصدر|الإيد أعلى من الصدر', 'Sagging hips|Head reaching before the chest|Hands placed above chest line');
  def('decpushup', { bg: 'M145 120H180V146', eh: [1, -1], kh: [0, -1], A: { h: [112, 110], t: -96, a: [172, 116], w: [74, 143] }, B: { h: [110, 126], t: -78 } },
    'أسفل الضهر بيتقوس|الدفع بالرقبة لقدام|المدى ناقص', 'Arching the lower back|Jutting the neck forward|Partial range');
  def('dip', { bg: 'M84 88H124M90 88V146M118 88V146', eh: [-1, 0], kh: [1, 0], A: { h: [96, 86], t: 172, l: [20, -60], w: [105, 88] }, B: { h: [92, 104], t: 158 } },
    'النزول تحت أوي فيتأذى الكتف|الكتف طالع ناحية الودن|التمرجح بالرجل', 'Going too deep and straining shoulders|Shoulders shrugged to the ears|Swinging the legs');
  def('benchdip', { bg: 'M55 108H88M62 108V146', eh: [-1, 0], kh: [0, -1], A: { h: [96, 104], t: 182, a: [146, 142], w: [84, 108] }, B: { h: [96, 128] } },
    'الجسم بعيد عن الدكة فالكتف بيتشد|النزول أعمق من 90 درجة في الكوع|رفع الكتف للودن', 'Hips drifting far from the bench|Going well past 90° at the elbow|Shrugging');
  def('pullover', { bg: BENCH, it: 'db', A: LIE({ r: [180, 180] }), B: { r: [248, 260] } },
    'ثني وفرد الكوع طول الحركة|الحوض بيترفع أوي|النزول لمدى بيوجّع الكتف', 'Bending the elbows through the rep|Hips rising a lot|Forcing a painful shoulder range');
  def('landpress', { it: 'bar', bg: 'M175 146L140 80', eh: [-1, 1], A: S({ w: [112, 58] }), B: { w: [134, 34] } },
    'تقويس أسفل الضهر|الدفع بالرجل|الكوع بعيد عن الجسم', 'Arching the lower back|Using leg drive|Elbow drifting away from the body');

  def('deadlift', { it: 'bar', kh: [1, 0], eh: [-1, 0], A: { h: [82, 108], t: 118, a: [104, 143], w: [110, 130] }, B: { h: [100, 85], t: 180, w: [104, 88] } },
    'تدوير أسفل الضهر|البار بعيد عن الرجل|المؤخرة بتترفع قبل الصدر', 'Rounding the lower back|Bar drifting away from the legs|Hips shooting up first');
  def('sumo', { it: 'bar', kh: [1, -1], eh: [-1, 0], A: { h: [88, 112], t: 135, a: [104, 143], w: [108, 130] }, B: { h: [100, 85], t: 180, w: [103, 88] } },
    'الركبة بتقع لجوه|البار بعيد عن الجسم|الضهر بيتدور', 'Knees caving inward|Bar away from the body|Rounded back');
  def('rdl', { it: 'bar', eh: [-1, 0], A: S({ w: [103, 87] }), B: { h: [84, 90], t: 100, w: [108, 118] } },
    'تحويلها لسكوات بثني الركبة أوي|تدوير الضهر عشان توصل أبعد|البار بيبعد عن الفخذ', 'Bending the knees like a squat|Rounding to reach lower|Bar drifting off the thighs');
  def('rdl1', { it: 'db', A: S({ a: [101, 143], w: [103, 87], a2: [100, 141] }), B: { h: [92, 88], t: 96, w: [122, 110], a2: [40, 104] } },
    'الحوض بيلف لبرا|تدوير الضهر|فقد التوازن بسبب السرعة', 'Hips opening to the side|Rounding the back|Rushing and losing balance');
  def('rackpull', { bg: 'M122 120V146M112 120H132', it: 'bar', eh: [-1, 0], A: { h: [86, 94], t: 132, a: [104, 143], w: [110, 112] }, B: { h: [100, 85], t: 180, w: [104, 88] } },
    'الرجوع بالضهر لورا في الآخر|تدوير الضهر|شد البار بالدراع', 'Leaning back at lockout|Rounding the back|Pulling with bent arms');
  def('goodmorning', { it: 'bbback', eh: [0, 1], A: S({ w: [104, 54] }), B: { h: [82, 90], t: 98, w: [120, 98] } },
    'تدوير الضهر|وزن تقيل قبل ما تتقن الحركة|قفل الركبة على الآخر', 'Rounding the back|Loading heavy before mastering it|Locking the knees');
  def('backext', { bg: 'M90 101L112 119M101 110V146M101 146H144M132 141L146 129', A: { h: [100, 94], t: -25, a: [134, 134], r: [35, 140] }, B: { t: -138, r: [-20, 95] } },
    'فرد الضهر أعلى من خط الجسم|الطلوع بزخم|مسند الحوض مش مظبوط', 'Hyper-extending at the top|Using momentum|Pad set at the wrong height');
  def('superman', { eh: [0, -1], A: { h: [100, 140], t: 92, l: [-90, -90], r: [90, 90] }, B: { t: 108, l: [-104, -104], r: [112, 112] } },
    'رفع الرقبة لفوق بعنف|الحركة سريعة من غير ثبات|كتم النفس', 'Cranking the neck up|Flinging without a pause|Holding the breath');
  def('bentrow', { it: 'bar', eh: [-1, -1], A: { h: [88, 94], t: 112, a: [106, 143], w: [122, 116] }, B: { w: [106, 92] } },
    'رفع الجذع مع كل عدّة|تدوير الضهر|الشد بالباي بدل الضهر', 'Torso popping up each rep|Rounding the back|Pulling with arms instead of back');
  def('dbrow', { bg: 'M95 108H150M102 108V146M145 108V146', it: 'db', eh: [-1, -1], A: { h: [90, 94], t: 100, a: [92, 143], a2: [108, 143], w: [120, 116] }, B: { w: [103, 90] } },
    'لف الجذع عشان تطلع وزن أكبر|الكوع مفتوح للجنب|شد الدمبل للكتف بدل الوسط', 'Twisting the torso to cheat|Elbow flaring out|Pulling to the shoulder instead of the hip');
  def('seatedrow', { bg: 'M50 118H100M75 118V146M148 100V146', it: [178, 92], eh: [-1, 1], kh: [0, -1], A: { h: [78, 112], t: 170, a: [140, 124], w: [122, 86] }, B: { t: 184, w: [92, 92] } },
    'التمرجح بالضهر لورا وقدام|رفع الكتف للودن|المد من غير تحكم', 'Rocking the torso|Shrugging the shoulders|Losing control on the way out');
  def('machinerow', { bg: 'M70 114H104M82 114V146M106 66V100M106 84V146', eh: [-1, 1], A: SEAT({ t: 172, w: [128, 80] }), B: { w: [98, 84] } },
    'الصدر بيبعد عن المسند|الشد بالذراع بس من غير ضم اللوح|المدى ناقص', 'Chest leaving the pad|Arms only, no shoulder-blade squeeze|Partial range');
  def('invrow', { bg: 'M70 76H100M74 76V146', eh: [0, 1], kh: [0, -1], A: { h: [112, 128], t: -110, a: [166, 142], w: [80, 76] }, B: { h: [112, 112], t: -125 } },
    'الوسط بيقع|الرقبة بتوصل للبار قبل الصدر|المدى ناقص', 'Hips sagging|Reaching with the chin|Partial range');
  def('pulldown', { bg: 'M74 118H110M90 118V146M100 104H118', it: [100, 4], eh: [0, 1], A: SEAT({ h: [90, 112], t: 184, w: [100, 38] }), B: { t: 190, w: [98, 74] } },
    'الرجوع لورا أوي واستخدام الوزن|سحب البار ورا الرقبة|البدء بالباي من غير تنزيل الكتف', 'Leaning way back and heaving|Pulling behind the neck|Starting with the arms, not the shoulders');
  def('straightarm', { it: [172, 8], A: S({ h: [88, 87], t: 162, r: [125, 128] }), B: { r: [20, 18] } },
    'ثني الكوع وتحويله لتراي|تقويس الضهر|الوزن تقيل فالجسم بيتحرك', 'Bending elbows into a triceps press|Arching the back|So heavy the body moves');
  def('pullup', { bg: HIBAR, eh: [1, 1], A: { h: [96, 88], t: 180, l: [12, -30], w: [104, 14] }, B: { h: [92, 62], t: 172, w: [104, 14] } },
    'التمرجح والكيبينج|نص مدى من غير فرد الدراع تحت|رفع الكتف للودن', 'Swinging or kipping|Half reps without extending|Shoulders jammed to the ears');
  def('deadhang', { bg: HIBAR, A: { h: [100, 88], t: 180, l: [6, -10], w: [103, 14] }, B: { h: [101, 89], l: [10, -14] } },
    'الكتف مرتخي على الآخر|التمرجح|كتم النفس', 'Totally loose shoulders|Swinging|Holding the breath');

  def('ohp', { it: 'bar', eh: [1, 1], A: S({ w: [112, 46], hd: 180 }), B: { w: [102, 14], hd: 190 } },
    'تقويس أسفل الضهر|الدفع لقدام بدل لفوق|استخدام الرجل', 'Arching the lower back|Pressing forward instead of up|Using leg drive');
  def('dbpress', { bg: BACKSEAT, it: 'db', eh: [1, 1], A: SEAT({ w: [101, 66] }), B: { w: [92, 34] } },
    'الضهر بيبعد عن المسند|خبط الدمبلز فوق|النزول نص المسافة بس', 'Back leaving the pad|Clanking the dumbbells on top|Stopping halfway down');
  def('pushpress', { it: 'bar', eh: [1, 1], A: S({ h: [98, 94], w: [112, 56] }), B: { h: [100, 85], w: [102, 14] } },
    'تحويل الغطسة لسكوات عميق|الجذع بيميل لقدام|الدفع بالدراع قبل الرجل', 'Turning the dip into a squat|Torso tipping forward|Pressing before the legs finish');
  def('pikepush', { eh: [1, -1], kh: [1, 0], A: { h: [112, 80], t: -48, a: [146, 142], w: [68, 143] }, B: { h: [106, 90], t: -30 } },
    'الحوض واطي فتبقى ضغط عادي|الكوع مفتوح على الآخر|الرأس بتخبط في الأرض', 'Hips too low, turning it into a push-up|Elbows flared|Crashing the head down');
  def('handstand', { bg: 'M122 10V146', eh: [1, 0], A: { h: [108, 66], t: 2, hd: 0, l: [178, 180], w: [116, 143] }, B: { h: [106, 82] } },
    'تقويس الضهر كموزة|النزول من غير تحكم على الرقبة|محاولتها قبل ما تتقن البايك', 'Banana-shaped back|Dropping onto the neck|Trying it before pike push-ups are solid');
  def('lateral', { front: 1, it: 'db', A: FRONT({ r: [12, 8] }), B: { r: [92, 96] } },
    'التمرجح بالجسم|رفع الإيد أعلى من الكتف بالترابيس|الرسغ أعلى من الكوع أوي', 'Swinging the body|Going high by shrugging the traps|Hands far above the elbows');
  def('frontraise', { it: 'db', A: S({ r: [8, 14] }), B: { r: [95, 100] } },
    'الرجوع بالضهر لورا|رفع أعلى من اللازم|النزول وقوع حر', 'Leaning back|Lifting far past shoulder height|Dropping the weight');
  def('rearfly', { front: 1, tl: 15, it: 'db', A: FRONT({ h: [100, 98], t: 180, a: [112, 143], r: [6, 0] }), B: { r: [98, 92] } },
    'رفع الجذع مع كل عدّة|ضم الكتف للترابيس بدل الخلفي|وزن تقيل وزخم', 'Torso rising each rep|Shrugging instead of rear delts|Heavy weight and momentum');
  def('facepull', { it: [180, 40], eh: [-1, -1], A: S({ t: 184, w: [132, 46] }), B: { w: [104, 38] } },
    'الكوع واطي تحت الكتف|الرجوع بالضهر|الوزن تقيل فمفيش دوران خارجي', 'Elbows dropping below shoulders|Leaning back|Too heavy to externally rotate');
  def('upright', { front: 1, it: 'fbar', eh: [1, -1], A: FRONT({ w: [106, 90] }), B: { w: [105, 58] } },
    'مسكة ضيقة جدًا فتتعب الرسغ والكتف|رفع الكوع أعلى بكتير من الكتف|التمرجح', 'Very narrow grip straining wrists and shoulders|Elbows far above shoulders|Swinging');
  def('shrug', { front: 1, it: 'db', A: FRONT({ h: [100, 86], r: [10, 4] }), B: { h: [100, 81] } },
    'لف الكتف في دواير|ثني الكوع|مدى صغير وسرعة', 'Rolling the shoulders in circles|Bending the elbows|Tiny, rushed range');

  def('curl', { it: 'db', A: S({ r: [4, 12] }), B: { r: [-2, 148] } },
    'التمرجح بالضهر|الكوع بيتحرك لقدام|مش بتنزل لفرد كامل', 'Swinging with the back|Elbows drifting forward|Not lowering fully');
  def('barcurl', { it: 'bar', A: S({ r: [4, 14] }), B: { r: [-2, 145] } },
    'رمي الحوض لقدام|الرسغ بيتني لورا|الكوع بيبعد عن الجنب', 'Thrusting the hips|Wrists bending back|Elbows leaving your sides');
  def('cablecurl', { it: [150, 142], A: S({ r: [6, 30] }), B: { r: [0, 148] } },
    'الوقوف قريب أوي فيضيع الشد|الكوع بيطلع لقدام|الرجوع بالضهر', 'Standing so close tension is lost|Elbows moving forward|Leaning back');
  def('preacher', { bg: 'M76 114H108M88 114V146M100 76L126 100M116 92V146', it: 'bar', A: SEAT({ t: 165, r: [50, 55] }), B: { r: [50, 160] } },
    'رفع الدراع من على المسند|فرد الكوع بعنف تحت|الحوض بيقوم من الكرسي', 'Arms lifting off the pad|Snapping the elbows at the bottom|Hips leaving the seat');
  def('inclcurl', { bg: 'M72 118H112M92 118V146M90 116L64 60', it: 'db', A: { h: [94, 112], t: 210, a: [132, 143], r: [0, 6] }, B: { r: [4, 140] } },
    'الكوع بيتقدم مع الطلوع|الكتف بيبعد عن المسند|وزن تقيل يقلل المدى', 'Elbows coming forward|Shoulders leaving the pad|Weight so heavy range shrinks');
  def('conc', { bg: SEATBG, it: 'db', A: SEAT({ t: 140, r: [10, 25] }), B: { r: [6, 150] } },
    'تحريك الكتف مع الوزن|الكوع مش ثابت على الفخذ|السرعة', 'Shoulder moving with the weight|Elbow not braced on the thigh|Rushing');
  def('pushdown', { it: [128, 6], A: S({ t: 170, r: [6, 130] }), B: { r: [2, 12] } },
    'الكوع بيتحرك ويبعد عن الجنب|الميل على الوزن بالجسم|مش بتفرد للآخر', 'Elbows drifting from the sides|Leaning your body weight on it|No full extension');
  def('ohext', { it: 'db', A: S({ r: [178, -40] }), B: { r: [176, -182] } },
    'الكوع بيفتح للجنب|تقويس الضهر|مدى قصير', 'Elbows flaring wide|Arching the back|Short range');
  def('cableoh', { it: [32, 130], A: S({ h: [96, 86], t: 165, r: [155, -55] }), B: { r: [150, -210] } },
    'الكوع بينزل ويطلع|تقويس الضهر|الوزن بيسحبك لورا', 'Upper arms moving up and down|Arching the back|Weight pulling you backward');
  def('skull', { bg: BENCH, it: 'bar', A: LIE({ r: [188, 182] }), B: { r: [192, 280] } },
    'الكوع بيفتح للجنب|تحريك الكتف بدل الكوع|نزول سريع ناحية الوش', 'Elbows flaring|Moving at the shoulder instead of the elbow|Dropping fast toward the face');
  def('kickback', { it: 'db', A: { h: [90, 90], t: 106, a: [106, 143], r: [-78, 8] }, B: { r: [-78, -80] } },
    'العضد بينزل أثناء الحركة|التمرجح|وزن تقيل يمنع الفرد الكامل', 'Upper arm dropping|Swinging|Too heavy to lock out');
  def('cgbench', { bg: BENCH, it: 'bar', eh: [1, 1], A: LIE({ w: [80, 66] }), B: { w: [90, 96] } },
    'المسكة ضيقة أوي فالرسغ يتعب|الكوع مفتوح للجنب|البار بينط من الصدر', 'Grip so narrow the wrists hurt|Elbows flaring|Bouncing off the chest');
  def('jm', { bg: BENCH, it: 'bar', eh: [1, 1], A: LIE({ w: [80, 66] }), B: { w: [68, 84] } },
    'وزن تقيل قبل ما تتقنها|الكوع بيفتح|النزول على الرقبة', 'Going heavy before learning it|Elbows flaring|Lowering onto the neck');
  def('wrist', { bg: SEATBG, it: 'db', A: SEAT({ t: 150, w: [124, 108] }), B: { w: [123, 100] } },
    'رفع الساعد من على الفخذ|وزن تقيل ومدى صغير|السرعة', 'Forearms lifting off the thighs|Heavy weight, tiny range|Rushing');
  def('farmer', { it: 'db', A: S({ a: [118, 143], a2: [84, 140], w: [103, 89] }), B: { a: [86, 140], a2: [118, 143] } },
    'الميل لناحية أو لقدام|خطوات واسعة وسريعة|الكتف مرتخي لقدام', 'Leaning sideways or forward|Long, rushed steps|Rounded, slack shoulders');
  def('pinch', { it: 'ball', A: S({ w: [112, 90] }), B: { w: [112, 87] } },
    'سند الطارة على الفخذ|رفع الكتف|وقوف الطارة فوق رجلك وانت مش مسيطر', 'Resting plates on the thigh|Shrugging|Holding plates over your feet without control');

  def('crunch', { eh: [1, -1], kh: [0, -1], A: FLOOR({ a: [148, 143], w: [70, 128] }), B: { t: -125, w: [86, 108] } },
    'شد الرقبة بالإيد|طلوع الضهر كله من الأرض|كتم النفس', 'Yanking the neck|Lifting the whole back|Holding the breath');
  def('cablecrunch', { it: [128, 6], eh: [1, 1], kh: [1, 0], A: { h: [88, 112], t: 170, l: [50, -90], w: [112, 62] }, B: { t: 112, w: [134, 104] } },
    'تحريك الحوض بدل لف العمود الفقري|الشد بالدراع|وزن تقيل', 'Hinging at the hips instead of curling|Pulling with the arms|Too much weight');
  def('machcrunch', { bg: BACKSEAT, eh: [1, -1], A: SEAT({ t: 184, w: [100, 70] }), B: { t: 135, w: [130, 92] } },
    'الدفع بالرجل والدراع|مدى صغير|الرجوع بسرعة', 'Pushing with legs and arms|Tiny range|Snapping back');
  def('situp', { eh: [1, -1], kh: [0, -1], A: FLOOR({ a: [148, 143], w: [70, 130] }), B: { t: -165, w: [112, 92] } },
    'شد الرقبة|الطلوع بزخم الدراع|الرجلين بترتفع', 'Pulling on the neck|Throwing the arms|Feet lifting');
  def('vup', { kh: [0, -1], A: FLOOR({ a: [170, 134], w: [42, 136] }), B: { t: -140, a: [140, 82], w: [122, 92] } },
    'ثني الركبة أوي|الرجوع بخبطة|كتم النفس', 'Bending the knees a lot|Crashing back down|Holding the breath');
  def('revcrunch', { eh: [0, 1], A: FLOOR({ l: [120, 20], w: [106, 143] }), B: { h: [106, 128], l: [200, -60] } },
    'رمي الرجل بزخم|مش بترفع الحوض|خبط الرجل في الأرض', 'Swinging the legs|Hips never leaving the floor|Dropping the feet hard');
  def('bicycle', { eh: [1, -1], A: FLOOR({ t: -112, l: [160, 70], l2: [100, 100], w: [80, 108] }), B: { l: [100, 100], l2: [160, 70] } },
    'شد الرقبة|السرعة من غير لف حقيقي|أسفل الضهر بيفارق الأرض', 'Pulling the neck|Fast pedaling with no rotation|Lower back leaving the floor');
  def('twist', { kh: [0, -1], A: { h: [95, 138], t: 205, a: [138, 128], w: [104, 110] }, B: { w: [80, 126] }, it: 'ball' },
    'تحريك الدراع بس من غير لف الصدر|تدوير الضهر|السرعة', 'Moving only the arms|Slumping the back|Rushing');
  def('plank', { eh: [0, 1], kh: [0, 1], A: { h: [108, 122], t: -96, a: [165, 139], r: [0, -90] }, B: { h: [108, 124] } },
    'الوسط بيقع|المؤخرة مرفوعة|كتم النفس', 'Hips sagging|Hips piked up|Holding the breath');
  def('sideplank', { bg: '', A: { h: [110, 126], t: -105, a: [166, 141], r: [0, -90], r2: [178, 180] }, B: { h: [110, 122] } },
    'الحوض بينزل|الكوع مش تحت الكتف|الجسم بيلف لقدام', 'Hips dropping|Elbow not under the shoulder|Rolling forward');
  def('hangraise', { bg: HIBAR, A: { h: [100, 88], t: 180, l: [4, -4], w: [103, 14] }, B: { h: [102, 86], l: [95, 90] } },
    'التمرجح|رفع الرجل من غير لف الحوض|النزول وقوع', 'Swinging|No pelvic curl|Dropping the legs');
  def('kneeraise', { bg: HIBAR, A: { h: [100, 88], t: 180, l: [4, -4], w: [103, 14] }, B: { l: [120, 10] } },
    'التمرجح|الركبة مش بتعدي مستوى الحوض|رفع الكتف', 'Swinging|Knees stopping below hip height|Shrugging');
  def('legraise', { eh: [0, 1], A: FLOOR({ l: [92, 92], w: [106, 143] }), B: { l: [176, 176] } },
    'أسفل الضهر بيتقوس|نزول الرجل بسرعة|ثني الركبة أوي', 'Lower back arching|Lowering too fast|Bending the knees a lot');
  def('flutter', { eh: [0, 1], A: FLOOR({ l: [97, 97], l2: [125, 125], w: [106, 143] }), B: { l: [125, 125], l2: [97, 97] } },
    'أسفل الضهر بيفارق الأرض|رفع الرجل عالي أوي|كتم النفس', 'Lower back lifting|Legs too high|Holding the breath');
  def('rollout', { it: 'ball', eh: [0, 1], kh: [1, 1], A: { h: [112, 106], t: -125, l: [6, 90], w: [90, 136] }, B: { h: [96, 126], t: -100, w: [30, 136] } },
    'أسفل الضهر بيقع|المشي لمدى أكبر من قدرتك|سحب بالحوض الأول', 'Lower back collapsing|Rolling further than you control|Leading back with the hips');
  def('climber', { eh: [-1, 0], A: { h: [108, 110], t: -105, a: [163, 140], a2: [112, 134], w: [72, 143] }, B: { a: [112, 134], a2: [163, 140] } },
    'الحوض بينط لفوق|الكتف ورا الإيد|الرجل بتتسحل من غير تحكم', 'Hips bouncing high|Shoulders behind the hands|Sloppy feet');
  def('deadbug', { A: FLOOR({ r: [180, 180], r2: [180, 180], l: [180, 90], l2: [180, 90] }), B: { r2: [250, 255], l: [105, 100] } },
    'أسفل الضهر بيفارق الأرض|السرعة|كتم النفس', 'Lower back leaving the floor|Rushing|Holding the breath');
  def('birddog', { kh: [-1, 1], A: { h: [115, 110], t: -92, l: [4, 90], l2: [4, 90], r: [0, 0], r2: [0, 0] }, B: { l: [88, 90], r2: [-94, -92] } },
    'الحوض بيلف|رفع الرجل أعلى من الضهر|تقويس الضهر', 'Hips rotating|Leg lifted above back level|Arching');
  def('hollow', { eh: [0, -1], A: FLOOR({ h: [105, 139], t: -104, l: [103, 103], w: [32, 112] }), B: { t: -108, l: [108, 108] } },
    'أسفل الضهر بيفارق الأرض|الدقن مضمومة على الصدر أوي|كتم النفس', 'Lower back off the floor|Chin jammed to chest|Holding the breath');
  def('dragon', { bg: 'M40 140H120M46 140V146M112 140V146', A: { h: [96, 92], t: -52, l: [150, 150], w: [46, 138] }, B: { h: [108, 118], t: -68, l: [115, 115] } },
    'تني الحوض بدل ما الجسم يفضل خط|النزول بسرعة|محاولته قبل ما تتقن رفع الرجل', 'Breaking at the hips|Dropping fast|Attempting it before leg raises are solid');
  def('heeltouch', { kh: [0, -1], A: FLOOR({ t: -108, a: [146, 143], w: [112, 132] }), B: { w: [130, 138] } },
    'شد الرقبة|الكتف بيلمس الأرض|هز الحوض', 'Straining the neck|Shoulders resting down|Rocking the hips');
  def('toetouch', { A: FLOOR({ l: [176, 176], w: [88, 108] }), B: { t: -128, w: [112, 82] } },
    'الطلوع بزخم|شد الرقبة|مدى صغير', 'Swinging up|Yanking the neck|Tiny range');
  def('chop', { it: [30, 16], A: S({ w: [80, 50] }), B: { w: [126, 104], t: 172 } },
    'لف أسفل الضهر بدل الجذع كله|ثني الدراع والشد بيه|وزن تقيل', 'Twisting only the lower back|Pulling with bent arms|Too heavy');
  def('pallof', { it: [20, 58], A: S({ w: [108, 60] }), B: { w: [137, 54] } },
    'الجسم بيلف ناحية الكابل|تقويس الضهر|كتم النفس', 'Rotating toward the cable|Arching|Holding the breath');

  def('hipthrust', { bg: 'M50 108H82M58 108V146', it: 'bbhip', eh: [0, 1], kh: [0, -1], A: { h: [104, 134], t: -132, a: [140, 143], w: [108, 126] }, B: { h: [112, 108], t: -92, w: [112, 100] } },
    'تقويس أسفل الضهر فوق|الرجل بعيدة أو قريبة أوي|الدفع من مشط الرجل', 'Over-arching at the top|Feet too far or too close|Pushing through the toes');
  def('bridge', { eh: [0, 1], kh: [0, -1], A: FLOOR({ a: [142, 143], w: [108, 143] }), B: { h: [110, 116], t: -68 } },
    'الدفع من أسفل الضهر|الركبة بتقع لجوه|مفيش عصرة فوق', 'Lifting with the lower back|Knees caving|No squeeze at the top');
  def('donkey', { kh: [-1, 1], A: { h: [115, 110], t: -92, l: [4, 90], l2: [4, 90], r: [0, 0] }, B: { l: [95, 180] } },
    'تقويس أسفل الضهر|رفع الرجل بزخم|الحوض بيلف', 'Arching the lower back|Kicking with momentum|Hips rotating');
  def('hydrant', { kh: [-1, 1], A: { h: [115, 110], t: -92, l: [4, 90], l2: [4, 90], r: [0, 0] }, B: { l: [70, 130] } },
    'لف الجذع كله|ثقل الجسم على ناحية|السرعة', 'Rotating the whole torso|Shifting weight sideways|Rushing');
  def('cablekick', { it: 'none', bg: 'M165 20V146M165 136L120 140', A: S({ h: [98, 87], t: 150, w: [150, 70], a: [104, 143], a2: [110, 140] }), B: { a2: [48, 118] } },
    'تقويس الضهر عشان تعلي الرجل|التمرجح|ثني الركبة اللي بتشتغل', 'Arching to kick higher|Swinging|Bending the working knee');
  def('abduction', { front: 1, bg: 'M80 114H120M100 114V146', kh: [1, 0], A: FRONT({ h: [100, 108], a: [106, 143], r: [30, 0] }), B: { a: [134, 141] } },
    'الميل بالجسم بزخم|الرجوع بخبطة|مدى صغير بوزن تقيل', 'Rocking the body|Slamming back|Tiny range with heavy weight');
  def('pullthrough', { it: [18, 138], eh: [1, 0], A: S({ h: [88, 92], t: 108, w: [92, 118] }), B: { h: [102, 85], t: 180, w: [106, 90] } },
    'تحويلها لسكوات|الشد بالدراع|تقويس الضهر فوق', 'Squatting it|Pulling with the arms|Over-extending at the top');

  def('squat', { it: 'bbback', eh: [0, 1], A: S({ w: [104, 56] }), B: { h: [82, 114], t: 148, w: [106, 90] } },
    'الركبة بتقع لجوه|الكعب بيترفع|تدوير أسفل الضهر تحت', 'Knees caving in|Heels lifting|Lower back rounding at the bottom');
  def('frontsquat', { it: 'bar', eh: [1, 1], A: S({ w: [112, 50] }), B: { h: [86, 115], t: 165, w: [106, 82] } },
    'الكوع بينزل فالبار يقع|الجذع بيميل لقدام|الكعب بيترفع', 'Elbows dropping|Torso folding forward|Heels lifting');
  def('goblet', { it: 'db', eh: [0, 1], A: S({ w: [112, 58] }), B: { h: [84, 116], t: 160, w: [106, 92] } },
    'الوزن بعيد عن الصدر|الركبة لجوه|مدى ناقص', 'Weight drifting from the chest|Knees caving|Cutting depth');
  def('airsquat', { A: S({ r: [30, 40] }), B: { h: [82, 114], t: 150, r: [95, 95] } },
    'الكعب بيترفع|الركبة لجوه|نص مدى', 'Heels lifting|Knees caving|Half reps');
  def('boxsquat', { bg: 'M54 118H86V146H54Z', it: 'bbback', eh: [0, 1], A: S({ w: [104, 56] }), B: { h: [76, 112], t: 148, w: [100, 88] } },
    'الوقوع على الصندوق|ارتخاء الضهر وانت قاعد|الزق بالحوض لورا وقدام', 'Dropping onto the box|Relaxing the back while seated|Rocking to get up');
  def('sissy', { bg: 'M150 70V146', eh: [1, 0], A: S({ w: [146, 74] }), B: { h: [88, 108], t: 210, a: [102, 140], w: [146, 80] } },
    'تني الحوض بدل الجسم خط واحد|النزول أعمق من تحمل ركبتك|من غير سند', 'Breaking at the hips|Going deeper than knees tolerate|No support');
  def('jumpsquat', { A: S({ h: [84, 112], t: 148, r: [-40, -30] }), B: { h: [100, 70], t: 180, a: [102, 128], r: [160, 170] } },
    'النزول بركبة مفرودة|الركبة لجوه عند الهبوط|عدّات سريعة من غير تحكم', 'Stiff-legged landing|Knees caving on landing|Rushed, uncontrolled reps');
  def('pistol', { A: S({ a: [102, 143], a2: [130, 126], r: [90, 95] }), B: { h: [82, 118], t: 142, a2: [144, 116] } },
    'الكعب بيترفع|الركبة لجوه|تدوير الضهر', 'Heel lifting|Knee caving|Rounding');
  def('wallsit', { bg: 'M70 20V146', A: { h: [78, 112], t: 180, a: [108, 143], r: [20, 70] }, B: { h: [78, 113] } },
    'الركبة قدام مشط الرجل أوي|الضهر بيبعد عن الحيطة|سند الإيد على الفخذ', 'Feet too close to the wall|Back leaving the wall|Pushing on the thighs');
  def('hacksquat', { bg: 'M62 40L104 136M108 146H150', eh: [0, 1], A: { h: [92, 96], t: 202, a: [120, 140], w: [88, 62] }, B: { h: [100, 118], w: [96, 84] } },
    'الكعب بيترفع من المنصة|الحوض بيفارق المسند|قفل الركبة بعنف', 'Heels leaving the platform|Hips leaving the pad|Slamming knee lockout');
  def('legpress', { it: 'plat', bg: 'M40 92L76 140M76 140H100', kh: [0, -1], eh: [0, 1], A: { h: [82, 132], t: -148, a: [127, 93], w: [92, 134] }, B: { a: [110, 108] } },
    'أسفل الضهر بيتلف ويقوم من المسند|قفل الركبة بعنف|الركبة بتقع لجوه', 'Lower back rounding off the pad|Slamming the knees locked|Knees caving');
  def('legext', { bg: 'M70 114H112M82 114V146M76 112V60', A: SEAT({ h: [90, 108], l: [88, -10], r: [10, 30] }), B: { l: [88, 82] } },
    'رمي الوزن بزخم|الحوض بيقوم من الكرسي|محور الجهاز مش عند الركبة', 'Kicking with momentum|Hips lifting|Machine axis not at the knee');
  def('legcurl', { bg: 'M46 112H136M60 112V146M124 112V146', eh: [0, 1], A: { h: [108, 106], t: -92, l: [92, 92], w: [66, 118] }, B: { l: [92, 215] } },
    'الحوض بيترفع من على الدكة|مدى ناقص|رجوع الوزن وقوع', 'Hips lifting off the pad|Partial range|Dropping the weight back');
  def('seatcurl', { bg: 'M70 114H112M82 114V146M76 112V60', A: SEAT({ h: [90, 108], l: [88, 72], r: [10, 40] }), B: { l: [88, -35] } },
    'محور الجهاز مش عند الركبة|الضهر بيتقوس|السرعة', 'Machine axis not at the knee|Arching the back|Rushing');
  def('nordic', { bg: 'M140 134H160V146', eh: [-1, 1], kh: [1, 1], A: { h: [110, 110], t: 180, l: [0, 90], w: [112, 90] }, B: { h: [88, 118], t: 250, l: [42, 90], w: [52, 130] } },
    'تني الحوض بدل ما الجسم يفضل مفرود|الوقوع من غير مقاومة|رجلك مش متثبتة', 'Bending at the hips|Falling without resisting|Ankles not anchored');
  def('swisscurl', { bg: 'M132 132a12 12 0 1 0 24 0a12 12 0 1 0 -24 0', eh: [0, 1], kh: [0, -1], A: FLOOR({ h: [102, 128], t: -76, a: [160, 118], w: [108, 143] }), B: { a: [136, 120], h: [100, 118], t: -64 } },
    'الحوض بينزل|تقويس الضهر|السرعة', 'Hips dropping|Arching|Rushing');
  def('lunge', { it: 'db', kh: [1, 0], kh2: [1, 1], A: S({ a: [118, 143], a2: [80, 140], w: [103, 89] }), B: { h: [100, 108], w: [103, 112] } },
    'الركبة الأمامية بتقع لجوه|خطوة قصيرة فالكعب يترفع|الجذع بيميل أوي', 'Front knee caving|Step too short, heel lifts|Torso collapsing forward');
  def('split', { bg: 'M40 114H66M52 114V146', it: 'db', kh2: [1, 1], A: S({ h: [98, 92], a: [118, 143], a2: [58, 112], w: [101, 96] }), B: { h: [96, 112], t: 168, w: [103, 116] } },
    'الرجل الأمامية قريبة أوي من الدكة|الدفع بالرجل الخلفية|الركبة لجوه', 'Front foot too close to the bench|Pushing off the rear leg|Knee caving');
  def('stepup', { bg: 'M108 120H150V146H108Z', it: 'db', A: S({ h: [96, 88], a: [120, 118], a2: [88, 143], w: [99, 92] }), B: { h: [116, 62], a2: [112, 118], w: [119, 66] } },
    'النط بالرجل اللي تحت|الركبة لجوه|صندوق عالي فالضهر يتني', 'Pushing off the bottom foot|Knee caving|Box so high the back folds');
  def('calf', { bg: 'M96 143H124', it: 'db', A: S({ h: [100, 86], w: [103, 90] }), B: { h: [100, 77], a: [102, 134], w: [103, 81] } },
    'مدى صغير ونط|مفيش ثبات فوق|ثني الركبة', 'Small bouncy reps|No pause at the top|Bending the knees');
  def('seatcalf', { bg: 'M72 114H104M82 114V146M108 143H134', A: SEAT({ a: [118, 141], w: [116, 104] }), B: { a: [118, 133], w: [118, 98] } },
    'السرعة من غير مدى|مفيش نزول لتحت كفاية|الدفع بالإيد', 'Fast reps with no range|Not lowering the heels enough|Helping with the hands');
  def('donkeycalf', { bg: 'M50 96H80M58 96V146', eh: [0, 1], A: { h: [114, 86], t: -88, a: [116, 143], w: [70, 96] }, B: { h: [114, 78], a: [116, 135] } },
    'ثني الركبة|نط سريع|مدى ناقص', 'Bending the knees|Bouncing|Partial range');

  def('run', { kh2: [1, 0], eh: [-1, 0], eh2: [-1, 0], A: { h: [100, 84], t: 170, l: [40, 0], l2: [-30, -95], r: [-40, 45], r2: [45, 130] }, B: { l: [-30, -95], l2: [40, 0], r: [45, 130], r2: [-40, 45] } },
    'الخطوة طويلة والكعب بيخبط قدام|الكتف مشدود|سرعة عالية من غير تسخين', 'Over-striding and heel slamming|Tense shoulders|Sprinting without warming up');
  def('walk', { bg: 'M50 146L170 134', A: { h: [100, 84], t: 172, l: [24, 6], l2: [-20, -30], r: [-18, 0], r2: [20, 55] }, B: { l: [-20, -30], l2: [24, 6], r: [20, 55], r2: [-18, 0] } },
    'المسك في المشاية والميل لورا|خطوات قصيرة جدًا|النظر في الأرض', 'Hanging on the handrails|Very short steps|Looking down');
  def('bike', { bg: 'M70 98H92M82 98V140M132 60V140M60 143H150', A: { h: [82, 94], t: 145, a: [118, 130], a2: [106, 108], w: [132, 66] }, B: { a: [106, 108], a2: [118, 130] } },
    'الكرسي واطي فالركبة تتعب|تدوير الضهر|هز الحوض يمين وشمال', 'Saddle too low|Rounding the back|Hips rocking side to side');
  def('elliptical', { bg: 'M60 143H160M140 143L130 50', A: { h: [96, 84], t: 175, a: [118, 134], a2: [78, 138], w: [132, 54], w2: [112, 72] }, B: { a: [78, 138], a2: [118, 134], w: [112, 72], w2: [132, 54] } },
    'السند بوزنك على المقابض|الوقوف على المشط بس|الضهر محني', 'Leaning your weight on the handles|Staying on the toes|Slouching');
  def('rower', { bg: 'M50 126H170M160 90V146', it: [170, 96], kh: [0, -1], eh: [-1, 0], A: { h: [112, 118], t: 162, a: [145, 124], w: [142, 94] }, B: { h: [78, 118], t: 196, w: [88, 96] } },
    'الشد بالدراع قبل الرجل|تدوير الضهر|الرجوع أسرع من الشد', 'Arms pulling before legs drive|Rounding the back|Rushing the recovery');
  def('stairs', { bg: 'M90 146V132H110V118H130V104H150', A: S({ h: [100, 74], a: [120, 116], a2: [98, 132], r: [-20, 30] }), B: { a: [100, 132], a2: [122, 116], r: [30, 70] } },
    'السند على المقابض بوزنك|خطوات على المشط بس|انحناء لقدام', 'Resting weight on the rails|Tip-toe steps|Hunching forward');
  def('jumprope', { A: S({ h: [100, 84], r: [25, 75] }), B: { h: [100, 76], a: [102, 134] } },
    'النط عالي أوي|الهبوط على الكعب|لف الحبل بالكتف بدل الرسغ', 'Jumping too high|Landing on heels|Turning the rope from the shoulders');
  def('burpee', { eh: [-1, 0], A: { h: [108, 116], t: -102, a: [160, 141], w: [74, 143] }, B: { h: [100, 66], t: 180, a: [102, 126], w: [106, 2] } },
    'الوسط بيقع في وضع الضغط|الهبوط بركبة مفرودة|السرعة على حساب الشكل', 'Sagging in the plank|Stiff-legged landing|Speed over form');
  def('jacks', { front: 1, A: FRONT({ a: [106, 143], r: [15, 10] }), B: { h: [100, 82], a: [132, 140], r: [150, 195] } },
    'الهبوط بركبة مفرودة|الدراع مش بيطلع للآخر|الخبط على الكعب', 'Stiff knees on landing|Arms stopping halfway|Heel slamming');
  def('highknees', { kh2: [1, 0], A: { h: [100, 84], t: 180, l: [95, 5], l2: [0, -5], r: [-30, 50], r2: [40, 130] }, B: { l: [0, -5], l2: [95, 5], r: [40, 130], r2: [-30, 50] } },
    'الرجوع بالضهر لورا|الهبوط على الكعب|الركبة واطية', 'Leaning back|Landing on heels|Knees staying low');
  def('boxjump', { bg: 'M124 112H166V146H124Z', A: S({ h: [78, 108], t: 140, a: [88, 143], r: [-50, -40] }), B: { h: [138, 74], t: 160, a: [142, 112], r: [70, 80] } },
    'الهبوط والركبة لجوه|صندوق أعلى من قدرتك|النط لتحت بدل ما تنزل بخطوة', 'Knees caving on landing|Box too high|Jumping down instead of stepping');
  def('ropes', { it: [180, 144], A: S({ h: [88, 100], t: 160, a: [104, 143], w: [128, 64] }), B: { w: [122, 100] } },
    'الحركة من الرسغ بس|تدوير الضهر|الركبة مفرودة', 'Moving only the wrists|Rounded back|Straight, locked knees');
  def('swim', { bg: 'M20 104Q40 98 60 104T100 104T140 104T180 104', A: { h: [112, 112], t: -92, l: [85, 85], l2: [98, 98], r: [-90, -90], r2: [60, 30] }, B: { l: [98, 98], l2: [85, 85], r: [60, 30], r2: [-90, -90] } },
    'رفع الرأس كله للتنفس|ضرب رجل من الركبة|كتم النفس تحت الميه', 'Lifting the whole head to breathe|Kicking from the knees|Holding breath underwater');
  def('sled', { bg: 'M142 146V84M142 120H176V146H142', kh2: [1, 0], A: { h: [88, 102], t: 122, a: [96, 143], a2: [48, 138], w: [140, 90] }, B: { a: [56, 138], a2: [94, 143] } },
    'تدوير الضهر|خطوات قصيرة سريعة من غير دفع|الوقوف عالي', 'Rounding the back|Tiny choppy steps|Standing too upright');
  def('kbswing', { it: 'kb', eh: [-1, 0], A: S({ h: [82, 98], t: 112, w: [88, 112] }), B: { h: [101, 85], t: 182, w: [139, 52] } },
    'تحويلها لسكوات|الرفع بالدراع|تدوير الضهر', 'Squatting it|Lifting with the arms|Rounding the back');
  def('tgu', { it: 'kb', A: FLOOR({ a: [144, 143], w: [78, 100], r2: [60, 90] }), B: { h: [100, 85], t: 180, a: [104, 143], w: [102, 12] } },
    'العين بتسيب الوزن|الدراع بتتني|الاستعجال في المراحل', 'Taking your eyes off the weight|Bending the loaded arm|Rushing the stages');
  def('clean', { it: 'bar', eh: [1, 0], A: { h: [82, 108], t: 120, a: [104, 143], w: [110, 130] }, B: { h: [96, 92], t: 176, w: [112, 52] } },
    'الشد بالدراع بدري|البار بعيد عن الجسم|الهبوط بكوع واطي', 'Pulling early with the arms|Bar looping away|Catching with low elbows');
  def('snatch', { it: 'bar', eh: [-1, -1], A: { h: [82, 110], t: 122, a: [104, 143], w: [110, 130] }, B: { h: [96, 96], t: 176, w: [100, 22] } },
    'ثني الدراع بدري|البار بعيد|تجربته بوزن تقيل من غير مدرب', 'Bending arms early|Bar away from body|Loading it without coaching');
  def('thruster', { it: 'db', eh: [1, 1], A: S({ h: [82, 114], t: 160, w: [108, 86] }), B: { h: [100, 85], t: 180, w: [102, 14] } },
    'الدفع بالدراع قبل ما تقف|الكعب بيترفع|تقويس الضهر فوق', 'Pressing before standing up|Heels lifting|Arching at the top');
  def('crawl', { kh: [1, -1], kh2: [1, -1], A: { h: [120, 110], t: -96, a: [142, 138], a2: [122, 142], w: [78, 142], w2: [94, 130] }, B: { a: [122, 142], a2: [142, 138], w: [94, 130], w2: [78, 142] } },
    'الحوض عالي أوي|خطوات واسعة|كتم النفس', 'Hips too high|Big steps|Holding the breath');
  def('slam', { it: 'ball', A: S({ w: [104, 12] }), B: { h: [84, 104], t: 125, w: [126, 128] } },
    'تدوير الضهر|الوقوف قريب من الكورة وهي راجعة|الدفع بالدراع بس', 'Rounding the back|Face in the ball rebound|Arms only');
  def('wallball', { bg: 'M165 4V146', it: 'ball', eh: [1, 1], A: S({ h: [86, 114], t: 160, w: [112, 90] }), B: { h: [100, 85], t: 180, w: [132, 20] } },
    'الكعب بيترفع|الكورة بعيدة عن الصدر|استقبالها برجل مفرودة', 'Heels lifting|Ball held away from chest|Catching with straight legs');
  def('pullapart', { front: 1, it: 'fbar', A: FRONT({ r: [65, 110] }), B: { r: [95, 92] } },
    'رفع الكتف للودن|ثني الكوع|الرجوع بسرعة', 'Shrugging|Bending elbows|Snapping back');

  def('catcow', { kh: [-1, 1], A: { h: [115, 110], t: -84, hd: -130, l: [4, 90], r: [0, 0] }, B: { t: -100, hd: -55 } },
    'الحركة من الرقبة بس|السرعة|قفل الكوع بعنف', 'Moving only the neck|Rushing|Jamming the elbows');
  def('childpose', { kh: [1, 1], eh: [0, -1], A: { h: [122, 128], t: -100, hd: -80, l: [-70, 90], w: [52, 143] }, B: { h: [126, 132], w: [50, 143] } },
    'الضغط على ركبة بتوجعك|كتم النفس|شد الكتف', 'Forcing painful knees|Holding the breath|Tensing shoulders');
  def('hamstretch', { eh: [1, 0], A: { h: [78, 138], t: 165, a: [138, 141], w: [112, 120] }, B: { t: 118, w: [134, 134] } },
    'تدوير الضهر عشان توصل|الهز والنط|قفل الركبة بعنف', 'Rounding to reach|Bouncing|Forcing the knee locked');
  def('quadstretch', { A: S({ a: [102, 143], a2: [78, 92], w: [82, 92] }), B: { a2: [80, 86], w: [84, 86] } },
    'الركبة بتبعد عن التانية|تقويس الضهر|شد بعنف', 'Knee drifting out|Arching the back|Yanking');
  def('hipflexor', { kh: [1, 0], kh2: [1, 1], A: { h: [92, 112], t: 180, a: [122, 143], l2: [-10, -90], r: [10, 60] }, B: { h: [102, 116] } },
    'تقويس أسفل الضهر|الركبة قدام المشط أوي|من غير عصرة المؤخرة', 'Arching the lower back|Front knee far past toes|Not squeezing the glute');
  def('pigeon', { A: { h: [102, 134], t: 160, l: [70, -80], l2: [-84, -90], r: [20, 10] }, B: { t: 118, r: [60, 90] } },
    'الضغط على ركبة بتوجعك|الحوض مايل|الاستعجال', 'Forcing a painful knee|Hips tilted|Rushing');
  def('doorway', { bg: 'M84 20V146', eh: [-1, 0], A: S({ h: [98, 85], a: [112, 143], a2: [88, 142], w: [84, 44] }), B: { h: [106, 87], w: [84, 46] } },
    'الكوع أعلى بكتير من الكتف|تقويس الضهر|شد لحد الوجع', 'Elbow far above the shoulder|Arching|Stretching into pain');
  def('crossbody', { A: S({ w: [92, 56], w2: [110, 62] }), B: { w: [84, 54], w2: [100, 58] } },
    'الشد من الكوع نفسه بعنف|رفع الكتف|لف الجذع', 'Yanking on the elbow joint|Shrugging|Twisting the torso');
  def('tristretch', { A: S({ r: [170, -20], r2: [-170, 100] }), B: { r: [184, -8] } },
    'ضغط الرأس لقدام|تقويس الضهر|شد بعنف', 'Pushing the head forward|Arching|Yanking');
  def('calfstretch', { bg: 'M150 30V146', A: { h: [100, 94], t: 148, a: [112, 143], a2: [66, 143], w: [148, 62] }, B: { h: [110, 98] } },
    'كعب الرجل الخلفية بيترفع|المشط بيبص لبرا|الهز', 'Back heel lifting|Toes turned out|Bouncing');
  def('greatest', { kh: [1, 0], kh2: [0, 1], A: { h: [100, 122], t: 112, a: [132, 143], a2: [52, 140], w: [130, 143], w2: [136, 143] }, B: { w: [128, 58], t: 118 } },
    'الاستعجال|الركبة الأمامية لجوه|كتم النفس', 'Rushing|Front knee caving|Holding the breath');

  const MAP = {
    bench: 'barbell-bench-press dumbbell-bench-press smith-machine-bench-press band-chest-press', inbench: 'incline-barbell-bench-press incline-dumbbell-press smith-machine-incline-press',
    decbench: 'decline-barbell-bench-press decline-dumbbell-press', fly: 'dumbbell-fly incline-dumbbell-fly', cablefly: 'cable-crossover low-cable-fly high-cable-fly', pecdeck: 'pec-deck-fly',
    chestmachine: 'machine-chest-press incline-machine-press svend-press', pushup: 'push-up wide-push-up diamond-push-up archer-push-up', inpushup: 'incline-push-up', decpushup: 'decline-push-up',
    dip: 'chest-dip triceps-dip machine-dip', benchdip: 'bench-dip', pullover: 'dumbbell-pullover', landpress: 'landmine-press',
    deadlift: 'deadlift', sumo: 'sumo-deadlift', rdl: 'romanian-deadlift stiff-leg-deadlift dumbbell-romanian-deadlift', rdl1: 'single-leg-romanian-deadlift', rackpull: 'rack-pull', goodmorning: 'good-morning',
    backext: 'hyperextension', superman: 'superman', bentrow: 'barbell-row pendlay-row t-bar-row', dbrow: 'dumbbell-row meadows-row', seatedrow: 'seated-cable-row single-arm-cable-row',
    machinerow: 'machine-row chest-supported-row', invrow: 'inverted-row', pulldown: 'lat-pulldown close-grip-lat-pulldown reverse-grip-lat-pulldown', straightarm: 'straight-arm-pulldown',
    pullup: 'pull-up chin-up wide-grip-pull-up assisted-pull-up', deadhang: 'dead-hang', ohp: 'barbell-overhead-press', dbpress: 'dumbbell-shoulder-press arnold-press machine-shoulder-press',
    pushpress: 'push-press kettlebell-clean-and-press', pikepush: 'pike-push-up', handstand: 'handstand-push-up', lateral: 'lateral-raise cable-lateral-raise machine-lateral-raise',
    frontraise: 'front-raise plate-front-raise', rearfly: 'rear-delt-fly reverse-pec-deck', facepull: 'face-pull', upright: 'upright-row', shrug: 'barbell-shrug dumbbell-shrug smith-machine-shrug cable-shrug',
    barcurl: 'barbell-curl ez-bar-curl reverse-curl', curl: 'dumbbell-curl alternating-dumbbell-curl hammer-curl zottman-curl band-bicep-curl', inclcurl: 'incline-dumbbell-curl', preacher: 'preacher-curl machine-preacher-curl spider-curl',
    conc: 'concentration-curl', cablecurl: 'cable-curl bayesian-cable-curl', pushdown: 'triceps-pushdown rope-pushdown reverse-grip-pushdown band-triceps-pushdown', ohext: 'overhead-triceps-extension', cableoh: 'cable-overhead-extension',
    skull: 'skull-crusher', kickback: 'dumbbell-kickback', cgbench: 'close-grip-bench-press', jm: 'jm-press', wrist: 'wrist-curl reverse-wrist-curl', farmer: 'farmer-s-walk', pinch: 'plate-pinch',
    crunch: 'crunch', cablecrunch: 'cable-crunch', machcrunch: 'machine-crunch', situp: 'sit-up decline-sit-up', vup: 'v-up', revcrunch: 'reverse-crunch', bicycle: 'bicycle-crunch', twist: 'russian-twist',
    plank: 'plank', sideplank: 'side-plank', hangraise: 'hanging-leg-raise', kneeraise: 'hanging-knee-raise', legraise: 'lying-leg-raise', flutter: 'flutter-kicks', rollout: 'ab-wheel-rollout',
    climber: 'mountain-climber', deadbug: 'dead-bug', birddog: 'bird-dog', hollow: 'hollow-hold', dragon: 'dragon-flag', heeltouch: 'heel-touch', toetouch: 'toe-touch', chop: 'woodchopper', pallof: 'pallof-press',
    hipthrust: 'barbell-hip-thrust machine-hip-thrust single-leg-hip-thrust', bridge: 'glute-bridge frog-pump', cablekick: 'cable-kickback', donkey: 'donkey-kick', hydrant: 'fire-hydrant', abduction: 'hip-abduction-machine', pullthrough: 'cable-pull-through',
    squat: 'barbell-back-squat smith-machine-squat', frontsquat: 'front-squat', goblet: 'goblet-squat kettlebell-goblet-squat', airsquat: 'bodyweight-squat band-squat', boxsquat: 'box-squat', sissy: 'sissy-squat', jumpsquat: 'jump-squat', pistol: 'pistol-squat', wallsit: 'wall-sit',
    hacksquat: 'hack-squat', legpress: 'leg-press leg-press-calf-raise', legext: 'leg-extension', legcurl: 'lying-leg-curl glute-ham-raise', seatcurl: 'seated-leg-curl', nordic: 'nordic-hamstring-curl', swisscurl: 'swiss-ball-leg-curl',
    lunge: 'walking-lunge reverse-lunge barbell-lunge', split: 'bulgarian-split-squat', stepup: 'step-up', calf: 'standing-calf-raise single-leg-calf-raise smith-machine-calf-raise', seatcalf: 'seated-calf-raise', donkeycalf: 'donkey-calf-raise',
    run: 'treadmill-run outdoor-running sprint-intervals', walk: 'treadmill-incline-walk', bike: 'stationary-bike assault-bike', elliptical: 'elliptical', rower: 'rowing-machine', stairs: 'stair-climber', jumprope: 'jump-rope', burpee: 'burpee', jacks: 'jumping-jacks', highknees: 'high-knees', boxjump: 'box-jump', ropes: 'battle-ropes', swim: 'swimming', sled: 'sled-push',
    kbswing: 'kettlebell-swing', tgu: 'turkish-get-up', clean: 'power-clean hang-clean clean-and-jerk man-maker', snatch: 'snatch kettlebell-snatch', thruster: 'thruster', crawl: 'bear-crawl', slam: 'medicine-ball-slam', wallball: 'wall-ball', pullapart: 'resistance-band-pull-apart',
    catcow: 'cat-cow', childpose: 'child-s-pose', hamstretch: 'hamstring-stretch', quadstretch: 'quad-stretch', hipflexor: 'hip-flexor-stretch', pigeon: 'pigeon-stretch', doorway: 'chest-doorway-stretch', crossbody: 'shoulder-cross-body-stretch', tristretch: 'triceps-overhead-stretch', calfstretch: 'calf-stretch', greatest: 'world-s-greatest-stretch'
  };
  /* leg-press calf raise moves only the ankles */
  const BY = {}; Object.keys(MAP).forEach(k => MAP[k].split(' ').forEach(id => BY[id] = k));
  const get = id => P[BY[id]] || null;
  window.GYMGUIDE = { P, BY, MAP, get, svg: id => { const p = get(id); return p ? svg(p.spec) : ''; } };
})();
