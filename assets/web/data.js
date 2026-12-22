/* Gymawy data: exercises + foods. Format per line is documented in each block. */
(function () {
  const MUSCLES = {
    chest: ['الصدر', 'Chest'], back: ['الضهر', 'Back'], shoulders: ['الكتف', 'Shoulders'],
    biceps: ['الباي', 'Biceps'], triceps: ['التراي', 'Triceps'], forearms: ['الساعد', 'Forearms'],
    abs: ['البطن', 'Abs / Core'], glutes: ['المؤخرة', 'Glutes'], quads: ['الفخذ الأمامي', 'Quads'],
    hamstrings: ['الفخذ الخلفي', 'Hamstrings'], calves: ['السمانة', 'Calves'], traps: ['الترابيس', 'Traps'],
    cardio: ['كارديو', 'Cardio'], full: ['جسم كامل', 'Full body'], stretch: ['إطالة ومرونة', 'Stretch']
  };
  const EQUIP = {
    barbell: ['بار', 'Barbell'], dumbbell: ['دمبل', 'Dumbbell'], machine: ['جهاز', 'Machine'],
    cable: ['كابل', 'Cable'], body: ['وزن الجسم', 'Bodyweight'], kettlebell: ['كيتل بيل', 'Kettlebell'],
    band: ['استك', 'Band'], other: ['أخرى', 'Other']
  };

  // en | ar | muscle | equipment | secondary muscles (comma)
  const EX_RAW = `
Barbell Bench Press|بنش بريس بالبار|chest|barbell|triceps,shoulders
Incline Barbell Bench Press|بنش بريس مائل بالبار|chest|barbell|shoulders,triceps
Decline Barbell Bench Press|بنش بريس سفلي بالبار|chest|barbell|triceps
Dumbbell Bench Press|ضغط صدر بالدمبل|chest|dumbbell|triceps,shoulders
Incline Dumbbell Press|ضغط صدر مائل بالدمبل|chest|dumbbell|shoulders,triceps
Decline Dumbbell Press|ضغط صدر سفلي بالدمبل|chest|dumbbell|triceps
Dumbbell Fly|فتح صدر بالدمبل|chest|dumbbell|shoulders
Incline Dumbbell Fly|فتح صدر مائل بالدمبل|chest|dumbbell|shoulders
Cable Crossover|كروس أوفر بالكابل|chest|cable|shoulders
Low Cable Fly|فتح كابل من تحت|chest|cable|shoulders
High Cable Fly|فتح كابل من فوق|chest|cable|
Pec Deck Fly|بيك ديك (فتح بالجهاز)|chest|machine|
Machine Chest Press|ضغط صدر بالجهاز|chest|machine|triceps,shoulders
Incline Machine Press|ضغط صدر مائل بالجهاز|chest|machine|shoulders,triceps
Smith Machine Bench Press|بنش بريس سميث|chest|machine|triceps,shoulders
Smith Machine Incline Press|بنش مائل سميث|chest|machine|shoulders,triceps
Push-Up|ضغط (بوش أب)|chest|body|triceps,shoulders,abs
Wide Push-Up|ضغط واسع|chest|body|shoulders
Diamond Push-Up|ضغط ماسي|triceps|body|chest
Decline Push-Up|ضغط بالرجلين مرفوعة|chest|body|shoulders,triceps
Incline Push-Up|ضغط بإيدين مرفوعة|chest|body|triceps
Archer Push-Up|ضغط الرامي|chest|body|triceps,shoulders
Chest Dip|متوازي للصدر|chest|body|triceps,shoulders
Svend Press|سفند بريس|chest|other|
Landmine Press|لاند ماين بريس|chest|barbell|shoulders,triceps
Dumbbell Pullover|بُل أوفر بالدمبل|chest|dumbbell|back,triceps
Band Chest Press|ضغط صدر بالاستك|chest|band|triceps
Deadlift|ديدليفت|back|barbell|hamstrings,glutes,traps
Sumo Deadlift|ديدليفت سومو|glutes|barbell|hamstrings,back,quads
Romanian Deadlift|ديدليفت روماني|hamstrings|barbell|glutes,back
Rack Pull|راك بول|back|barbell|traps,glutes
Barbell Row|تجديف بالبار|back|barbell|biceps,traps
Pendlay Row|تجديف بندلي|back|barbell|biceps,traps
Dumbbell Row|تجديف دمبل ذراع واحد|back|dumbbell|biceps
T-Bar Row|تجديف تي بار|back|barbell|biceps,traps
Seated Cable Row|تجديف كابل جلوس|back|cable|biceps,traps
Single-Arm Cable Row|تجديف كابل ذراع واحد|back|cable|biceps
Machine Row|تجديف بالجهاز|back|machine|biceps
Chest-Supported Row|تجديف بسند الصدر|back|machine|biceps,traps
Meadows Row|تجديف ميدوز|back|barbell|biceps
Inverted Row|تجديف مقلوب|back|body|biceps
Lat Pulldown|سحب أمامي (لات بول داون)|back|cable|biceps
Close-Grip Lat Pulldown|سحب أمامي قبضة ضيقة|back|cable|biceps
Reverse-Grip Lat Pulldown|سحب أمامي قبضة عكسية|back|cable|biceps
Straight-Arm Pulldown|سحب بذراع مفرودة|back|cable|triceps
Pull-Up|عقلة|back|body|biceps,forearms
Chin-Up|عقلة قبضة عكسية|back|body|biceps
Wide-Grip Pull-Up|عقلة قبضة واسعة|back|body|biceps
Assisted Pull-Up|عقلة بمساعدة جهاز|back|machine|biceps
Hyperextension|هايبر اكستنشن (أسفل الضهر)|back|body|glutes,hamstrings
Good Morning|جود مورنينج|back|barbell|hamstrings,glutes
Superman|سوبرمان|back|body|glutes
Barbell Overhead Press|ضغط كتف بالبار|shoulders|barbell|triceps,traps
Dumbbell Shoulder Press|ضغط كتف بالدمبل|shoulders|dumbbell|triceps
Arnold Press|أرنولد بريس|shoulders|dumbbell|triceps
Machine Shoulder Press|ضغط كتف بالجهاز|shoulders|machine|triceps
Push Press|بوش بريس|shoulders|barbell|triceps,quads
Lateral Raise|رفرفة جانبي|shoulders|dumbbell|traps
Cable Lateral Raise|رفرفة جانبي كابل|shoulders|cable|
Machine Lateral Raise|رفرفة جانبي بالجهاز|shoulders|machine|
Front Raise|رفرفة أمامي|shoulders|dumbbell|chest
Plate Front Raise|رفع أمامي بالقرص|shoulders|other|chest
Rear Delt Fly|رفرفة خلفي|shoulders|dumbbell|back,traps
Reverse Pec Deck|بيك ديك عكسي|shoulders|machine|back,traps
Face Pull|فيس بول|shoulders|cable|back,traps
Upright Row|سحب عمودي|shoulders|barbell|traps,biceps
Pike Push-Up|ضغط بايك (كتف)|shoulders|body|triceps
Handstand Push-Up|ضغط وقوف على اليدين|shoulders|body|triceps,traps
Barbell Shrug|شراجز بالبار|traps|barbell|forearms
Dumbbell Shrug|شراجز بالدمبل|traps|dumbbell|forearms
Smith Machine Shrug|شراجز سميث|traps|machine|
Cable Shrug|شراجز كابل|traps|cable|
Barbell Curl|بايسبس بالبار|biceps|barbell|forearms
EZ-Bar Curl|بايسبس بار مكسور|biceps|barbell|forearms
Dumbbell Curl|بايسبس بالدمبل|biceps|dumbbell|forearms
Alternating Dumbbell Curl|بايسبس دمبل بالتبادل|biceps|dumbbell|forearms
Hammer Curl|هامر كيرل|biceps|dumbbell|forearms
Incline Dumbbell Curl|بايسبس دمبل على مائل|biceps|dumbbell|
Preacher Curl|بريتشر كيرل|biceps|barbell|
Machine Preacher Curl|بريتشر بالجهاز|biceps|machine|
Concentration Curl|كونسنتريشن كيرل|biceps|dumbbell|
Cable Curl|بايسبس كابل|biceps|cable|forearms
Spider Curl|سبايدر كيرل|biceps|dumbbell|
Reverse Curl|ريفرس كيرل|forearms|barbell|biceps
Zottman Curl|زوتمان كيرل|biceps|dumbbell|forearms
Bayesian Cable Curl|بايزيان كيرل كابل|biceps|cable|
Close-Grip Bench Press|بنش بقبضة ضيقة|triceps|barbell|chest,shoulders
Triceps Pushdown|ترايسبس بوش داون|triceps|cable|
Rope Pushdown|ترايسبس بالحبل|triceps|cable|
Reverse-Grip Pushdown|ترايسبس قبضة عكسية|triceps|cable|forearms
Overhead Triceps Extension|ترايسبس فوق الراس بالدمبل|triceps|dumbbell|
Cable Overhead Extension|ترايسبس فوق الراس كابل|triceps|cable|
Skull Crusher|سكل كراشر|triceps|barbell|
Dumbbell Kickback|كيك باك دمبل|triceps|dumbbell|
Bench Dip|متوازي على البنش|triceps|body|chest,shoulders
Triceps Dip|متوازي للترايسبس|triceps|body|chest,shoulders
Machine Dip|متوازي بالجهاز|triceps|machine|chest
JM Press|جي إم بريس|triceps|barbell|chest
Wrist Curl|رسغ (ريست كيرل)|forearms|barbell|
Reverse Wrist Curl|رسغ عكسي|forearms|barbell|
Farmer's Walk|مشي الفلاح|forearms|dumbbell|traps,abs
Plate Pinch|قرص بنش بالأصابع|forearms|other|
Dead Hang|تعليق على البار|forearms|body|back
Crunch|كرنش|abs|body|
Cable Crunch|كرنش كابل|abs|cable|
Machine Crunch|كرنش بالجهاز|abs|machine|
Sit-Up|سيت أب|abs|body|
Decline Sit-Up|سيت أب مائل|abs|body|
V-Up|في أب|abs|body|
Reverse Crunch|ريفرس كرنش|abs|body|
Bicycle Crunch|كرنش دراجة|abs|body|
Russian Twist|روسي تويست|abs|body|
Plank|بلانك|abs|body|shoulders,glutes
Side Plank|بلانك جانبي|abs|body|
Hanging Leg Raise|رفع رجل معلق|abs|body|forearms
Hanging Knee Raise|رفع ركب معلق|abs|body|forearms
Lying Leg Raise|رفع رجل نايم|abs|body|
Flutter Kicks|رفرفة الرجلين|abs|body|
Ab Wheel Rollout|عجلة البطن|abs|other|shoulders
Mountain Climber|متسلق الجبل|abs|body|shoulders,quads
Dead Bug|ديد باج|abs|body|
Bird Dog|بيرد دوج|abs|body|back,glutes
Hollow Hold|هولو هولد|abs|body|
Dragon Flag|دراجون فلاج|abs|body|
Heel Touch|لمس الكعب|abs|body|
Toe Touch|لمس أصابع القدم|abs|body|
Woodchopper|وود تشوبر كابل|abs|cable|shoulders
Pallof Press|بالوف بريس|abs|cable|shoulders
Barbell Hip Thrust|هيب ثرست بالبار|glutes|barbell|hamstrings
Machine Hip Thrust|هيب ثرست بالجهاز|glutes|machine|hamstrings
Single-Leg Hip Thrust|هيب ثرست رجل واحدة|glutes|body|hamstrings
Glute Bridge|جلوت بريدج|glutes|body|hamstrings
Frog Pump|فروج بمب|glutes|body|
Cable Kickback|كيك باك كابل|glutes|cable|hamstrings
Donkey Kick|ركلة الحمار|glutes|body|
Fire Hydrant|فاير هيدرانت|glutes|body|
Hip Abduction Machine|ابداكشن بالجهاز|glutes|machine|
Cable Pull-Through|بول ثرو كابل|glutes|cable|hamstrings
Barbell Back Squat|سكوات بالبار|quads|barbell|glutes,hamstrings,abs
Front Squat|سكوات أمامي|quads|barbell|glutes,abs
Goblet Squat|جوبلت سكوات|quads|dumbbell|glutes
Smith Machine Squat|سكوات سميث|quads|machine|glutes
Hack Squat|هاك سكوات|quads|machine|glutes
Leg Press|ليج بريس|quads|machine|glutes,hamstrings
Leg Extension|ليج اكستنشن|quads|machine|
Bodyweight Squat|سكوات بوزن الجسم|quads|body|glutes
Box Squat|سكوات على بوكس|quads|barbell|glutes,hamstrings
Sissy Squat|سيسي سكوات|quads|body|
Jump Squat|سكوات بقفز|quads|body|glutes,calves
Pistol Squat|بيستول سكوات|quads|body|glutes
Wall Sit|جلسة الحيط|quads|body|glutes
Walking Lunge|لنج بالمشي|quads|dumbbell|glutes,hamstrings
Reverse Lunge|لنج للخلف|quads|dumbbell|glutes,hamstrings
Barbell Lunge|لنج بالبار|quads|barbell|glutes,hamstrings
Bulgarian Split Squat|سبليت سكوات بلغاري|quads|dumbbell|glutes,hamstrings
Step-Up|ستيب أب|quads|dumbbell|glutes
Lying Leg Curl|ليج كيرل نايم|hamstrings|machine|calves
Seated Leg Curl|ليج كيرل جلوس|hamstrings|machine|calves
Stiff-Leg Deadlift|ديدليفت رجل مفرودة|hamstrings|barbell|glutes,back
Dumbbell Romanian Deadlift|ديدليفت روماني دمبل|hamstrings|dumbbell|glutes,back
Single-Leg Romanian Deadlift|ديدليفت روماني رجل واحدة|hamstrings|dumbbell|glutes
Nordic Hamstring Curl|نورديك كيرل|hamstrings|body|glutes
Glute-Ham Raise|جلوت هام ريز|hamstrings|machine|glutes,back
Swiss Ball Leg Curl|ليج كيرل بالكرة|hamstrings|other|glutes
Standing Calf Raise|سمانة وقوف|calves|machine|
Seated Calf Raise|سمانة جلوس|calves|machine|
Donkey Calf Raise|سمانة حمار|calves|machine|
Leg Press Calf Raise|سمانة على الليج بريس|calves|machine|
Single-Leg Calf Raise|سمانة رجل واحدة|calves|body|
Smith Machine Calf Raise|سمانة سميث|calves|machine|
Treadmill Run|جري على المشاية|cardio|machine|quads,calves
Treadmill Incline Walk|مشي مائل على المشاية|cardio|machine|glutes,calves
Outdoor Running|جري بره|cardio|body|quads,calves
Sprint Intervals|جري سريع متقطع|cardio|body|quads,hamstrings
Stationary Bike|عجلة ثابتة|cardio|machine|quads
Assault Bike|عجلة هوائية (أساولت)|cardio|machine|full
Elliptical|إليبتكال|cardio|machine|quads
Rowing Machine|ماكينة تجديف|cardio|machine|back,quads
Stair Climber|سلم كهربائي|cardio|machine|glutes,quads
Jump Rope|نط الحبل|cardio|other|calves,shoulders
Burpee|بيربي|cardio|body|chest,quads,abs
Jumping Jacks|جامبينج جاكس|cardio|body|calves,shoulders
High Knees|رفع الركب بالجري|cardio|body|quads,abs
Box Jump|قفز على بوكس|cardio|body|quads,glutes,calves
Battle Ropes|حبال المعركة|cardio|other|shoulders,abs
Swimming|سباحة|cardio|body|full
Sled Push|دفع الزحافة|full|other|quads,glutes
Kettlebell Swing|كيتل بيل سوينج|full|kettlebell|glutes,hamstrings,back
Kettlebell Goblet Squat|جوبلت سكوات كيتل بيل|quads|kettlebell|glutes
Turkish Get-Up|تركش جيت أب|full|kettlebell|shoulders,abs
Kettlebell Clean and Press|كلين وبريس كيتل بيل|full|kettlebell|shoulders
Kettlebell Snatch|سناتش كيتل بيل|full|kettlebell|shoulders,glutes
Power Clean|باور كلين|full|barbell|back,traps,quads
Hang Clean|هانج كلين|full|barbell|traps,quads
Clean and Jerk|كلين آند جيرك|full|barbell|shoulders,quads
Snatch|سناتش|full|barbell|shoulders,quads,traps
Thruster|ثراستر|full|barbell|quads,shoulders
Man Maker|مان ميكر|full|dumbbell|chest,shoulders
Bear Crawl|زحف الدب|full|body|shoulders,abs
Medicine Ball Slam|ضرب كرة طبية|full|other|abs,shoulders
Wall Ball|وول بول|full|other|quads,shoulders
Resistance Band Pull-Apart|فتح الاستك|shoulders|band|back,traps
Band Squat|سكوات بالاستك|quads|band|glutes
Band Bicep Curl|بايسبس بالاستك|biceps|band|
Band Triceps Pushdown|ترايسبس بالاستك|triceps|band|
Cat-Cow|قطة-بقرة|stretch|body|back,abs
Child's Pose|وضعية الطفل|stretch|body|back
Hamstring Stretch|إطالة الفخذ الخلفي|stretch|body|hamstrings
Quad Stretch|إطالة الفخذ الأمامي|stretch|body|quads
Hip Flexor Stretch|إطالة مثنيات الورك|stretch|body|quads,glutes
Pigeon Stretch|وضعية الحمامة|stretch|body|glutes
Chest Doorway Stretch|إطالة الصدر عالباب|stretch|body|chest,shoulders
Shoulder Cross-Body Stretch|إطالة الكتف|stretch|body|shoulders
Triceps Overhead Stretch|إطالة الترايسبس|stretch|body|triceps
Calf Stretch|إطالة السمانة|stretch|body|calves
World's Greatest Stretch|أحسن إطالة في العالم|stretch|body|full
`.trim();

  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const EX = EX_RAW.split('\n').map(l => {
    const [en, ar, m, q, s] = l.split('|');
    return { id: slug(en), en, ar, m, q, s: s ? s.split(',') : [] };
  });

  // Form tips per muscle group [ar, en]
  const TIPS = {
    chest: [['ثبّت لوح الكتف لورا وأنزل الوزن ببطء لحد مستوى الصدر', 'Pin shoulder blades back, lower under control to chest level', ], ['اطلع بقوة من غير ما تقفل المرفق بالكامل', 'Press up hard without locking the elbows out'], ['نفس: شهيق في النزول وزفير في الطلوع', 'Breathe in on the way down, out on the way up']],
    back: [['ابدأ الحركة بشد لوح الكتف مش بالدراع بس', 'Start the pull from the shoulder blades, not just the arms'], ['خلّي ضهرك مفرود وبطنك مشدودة طول الوقت', 'Keep a flat back and braced core throughout'], ['استنى ثانية فوق وانزل ببطء', 'Squeeze at the top, lower slowly']],
    shoulders: [['خلّي المرفق قدام الجسم شوية مش على الجنب بالظبط', 'Keep elbows slightly forward of the body'], ['متستخدمش زخم من الضهر، وزن أخف وتحكم أحسن', 'No back swing — lighter weight, better control'], ['ما ترفعش فوق مستوى الكتف في الرفرفة', 'Raise only to shoulder height on raises']],
    biceps: [['ثبّت المرفق جنبك ومتتحركش بيه', 'Keep the elbow pinned to your side'], ['انزل ببطء ٣ ثواني، ده اللي بيبني العضل', 'Lower for ~3 seconds — that is where growth happens'], ['من غير تأرجح بالجسم', 'No body swinging']],
    triceps: [['المرفق ثابت والحركة من الدراع بس', 'Elbows fixed, only the forearm moves'], ['فرد كامل في الآخر وشدّ العضلة', 'Full extension and squeeze at the end'], ['ابدأ بوزن خفيف عشان الكوع', 'Start light to protect the elbows']],
    forearms: [['حركة بطيئة بمدى كامل', 'Slow, full range of motion'], ['الساعد على البنش والإيد برة', 'Rest forearms on a bench, wrists off the edge'], ['وزن خفيف وعدّات كتير', 'Light weight, higher reps']],
    abs: [['اشدّ بطنك وخلّي اللوم الأسفل ملزوق في الأرض', 'Brace your abs, keep lower back flat'], ['حركة بطيئة بدل السرعة والزخم', 'Go slow instead of using momentum'], ['متشدش رقبتك بإيدك', 'Do not pull on your neck']],
    glutes: [['اعصر المؤخرة فوق ثانية كاملة', 'Squeeze the glutes for a full second at the top'], ['الضغط من الكعب مش من الأصابع', 'Drive through the heels'], ['متقوّسش أسفل الضهر فوق', 'Do not over-arch the lower back']],
    quads: [['الركب في نفس اتجاه صوابع القدم', 'Knees track over the toes'], ['انزل لحد ما الفخذ يبقى موازي للأرض على الأقل', 'Go to at least parallel'], ['الضهر مفرود والصدر لقدام', 'Keep chest up and back flat']],
    hamstrings: [['الورك يرجع لورا والركبة مرنة شوية', 'Hinge at the hips, soft knees'], ['حس بالشد ورا الفخذ قبل ما ترجع', 'Feel the stretch behind the thigh before returning'], ['الضهر مفرود طول الحركة', 'Keep the back flat']],
    calves: [['مدى كامل: انزل تحت لحد الشد واطلع على أطراف الصوابع', 'Full range: deep stretch down, high on the toes up'], ['استنى ثانية فوق', 'Pause one second at the top'], ['عدّات أكتر (١٢-٢٠)', 'Higher reps (12–20) work well']],
    traps: [['اشدّ كتفك لفوق ناحية ودنك مش بتلف', 'Shrug straight up — do not roll the shoulders'], ['استنى ثانية فوق', 'Hold for a second at the top'], ['خلّي الدراع مفرود', 'Keep arms straight']],
    cardio: [['ابدأ بإحماء ٣-٥ دقايق', 'Warm up for 3–5 minutes'], ['اختار سرعة تقدر تتكلم فيها بصعوبة', 'Pick a pace where talking is slightly hard'], ['اشرب مية وبرّد تدريجيًا في الآخر', 'Hydrate and cool down gradually']],
    full: [['اتعلم الحركة بوزن خفيف الأول', 'Learn the movement light first'], ['الجسم كله مشدود وبطنك متثبتة', 'Whole body tight, core braced'], ['الجودة قبل الوزن', 'Quality before load']],
    stretch: [['اثبت ٢٠-٤٠ ثانية من غير ألم', 'Hold 20–40 seconds without pain'], ['تنفس بعمق وبهدوء', 'Breathe deeply and slowly'], ['متعملش ارتداد في الشد', 'No bouncing']]
  };

  // ar | en | cat | emoji | kcal | protein | carbs | fat (per 100g) | serving grams | serving ar | serving en
  const FOOD_RAW = `
صدور فراخ مشوية|Grilled chicken breast|protein|🍗|165|31|0|3.6|150|صدر|breast|0
فخذ فراخ مشوي|Grilled chicken thigh|protein|🍗|209|26|0|11|120|فخذ|thigh|0
لحمة مفرومة مطبوخة (٨٥٪)|Cooked ground beef 85%|protein|🥩|250|26|0|15|120|حصة|portion|1
كبدة مطبوخة|Cooked liver|protein|🥩|175|27|4|5|100|حصة|portion|0
كفتة مشوية|Grilled kofta|protein|🍖|250|18|3|18|100|حصة|portion|1
بيض كامل نيء|Raw whole egg|protein|🥚|143|12.6|0.7|9.5|50|بيضة|egg|0
بياض بيض|Egg white|protein|🥚|52|11|0.7|0.2|33|بياضة|white|0
تونة معلبة بالمية|Canned tuna in water|protein|🐟|116|25.5|0|0.8|120|علبة|can|0
سلمون مطبوخ|Cooked salmon|protein|🐟|206|22|0|12|150|حصة|portion|0
بلطي مشوي|Grilled tilapia|protein|🐟|128|26|0|2.7|150|سمكة|fillet|0
جمبري مطبوخ|Cooked shrimp|protein|🦐|99|24|0.2|0.3|100|حصة|portion|0
سردين معلب|Canned sardines|protein|🐟|208|25|0|11|100|علبة|can|0
صدر ديك رومي|Turkey breast|protein|🦃|135|30|0|1|100|حصة|portion|0
بروتين مصل اللبن (واي)|Whey protein powder|protein|🥤|400|80|8|6|30|سكوب|scoop|1
زبادي يوناني|Greek yogurt|protein|🥛|59|10|3.6|0.4|170|علبة|cup|0
جبنة قريش|Cottage cheese|protein|🧀|98|11|3.4|4.3|100|حصة|portion|0
فول مدمس|Cooked fava beans (foul)|protein|🫘|110|7.6|19.6|0.4|200|طبق|plate|0
عدس مطبوخ|Cooked lentils|protein|🫘|116|9|20|0.4|200|طبق|plate|0
حمص مطبوخ|Cooked chickpeas|protein|🫘|164|8.9|27|2.6|150|طبق|plate|0
توفو|Tofu|protein|🧈|76|8|1.9|4.8|100|حصة|portion|0
رز أبيض مطبوخ|Cooked white rice|carbs|🍚|130|2.7|28|0.3|150|طبق|plate|0
رز بني مطبوخ|Cooked brown rice|carbs|🍚|123|2.7|25.6|1|150|طبق|plate|0
مكرونة مطبوخة|Cooked pasta|carbs|🍝|158|5.8|31|0.9|200|طبق|plate|0
عيش بلدي|Baladi bread|carbs|🫓|270|10|55|1.7|90|رغيف|loaf|1
عيش توست|Toast bread|carbs|🍞|265|9|49|3.2|30|شريحة|slice|0
شوفان|Oats (dry)|carbs|🥣|389|16.9|66|6.9|40|نص كوب|½ cup|0
بطاطس مسلوقة|Boiled potato|carbs|🥔|87|1.9|20|0.1|150|حبة|potato|0
بطاطا مشوية|Baked sweet potato|carbs|🍠|90|2|21|0.2|150|حبة|potato|0
كشري|Koshari|carbs|🍲|160|5|28|3|350|طبق|plate|1
ذرة مسلوقة|Boiled corn|carbs|🌽|96|3.4|21|1.5|90|كوز|cob|0
برغل مطبوخ|Cooked bulgur|carbs|🍚|83|3|19|0.2|150|طبق|plate|0
كورن فليكس|Corn flakes|carbs|🥣|357|7|84|0.4|30|حصة|serving|0
عسل نحل|Honey|carbs|🍯|304|0.3|82|0|20|معلقة|tbsp|0
بلح / تمر|Dates|carbs|🌴|282|2.5|75|0.4|24|تمرتين|2 dates|0
موز|Banana|fruit|🍌|89|1.1|23|0.3|120|موزة|banana|0
تفاح|Apple|fruit|🍎|52|0.3|14|0.2|180|تفاحة|apple|0
برتقال|Orange|fruit|🍊|47|0.9|12|0.1|150|برتقالة|orange|0
مانجو|Mango|fruit|🥭|60|0.8|15|0.4|200|حبة|mango|0
عنب|Grapes|fruit|🍇|69|0.7|18|0.2|100|حصة|portion|0
بطيخ|Watermelon|fruit|🍉|30|0.6|7.6|0.2|300|شريحة|slice|0
فراولة|Strawberry|fruit|🍓|32|0.7|7.7|0.3|100|حصة|portion|0
رمان|Pomegranate|fruit|🍎|83|1.7|19|1.2|100|حصة|portion|0
جوافة|Guava|fruit|🍈|68|2.6|14|1|100|حبة|guava|0
تين|Figs|fruit|🫐|74|0.8|19|0.3|50|حبة|fig|0
زيت زيتون|Olive oil|fat|🫒|884|0|0|100|14|معلقة|tbsp|0
زبدة فول سوداني|Peanut butter|fat|🥜|588|25|20|50|32|معلقتين|2 tbsp|0
لوز|Almonds|fat|🥜|579|21|22|50|28|حفنة|handful|0
عين جمل|Walnuts|fat|🌰|654|15|14|65|28|حفنة|handful|0
فول سوداني|Peanuts|fat|🥜|567|26|16|49|28|حفنة|handful|0
كاجو|Cashews|fat|🥜|553|18|30|44|28|حفنة|handful|0
أفوكادو|Avocado|fat|🥑|160|2|9|15|150|حبة|avocado|0
طحينة|Tahini|fat|🥣|595|17|21|54|15|معلقة|tbsp|0
زبدة|Butter|fat|🧈|717|0.9|0.1|81|5|معلقة صغيرة|tsp|0
سمنة|Ghee|fat|🧈|876|0.3|0|99.5|5|معلقة صغيرة|tsp|0
لبن كامل الدسم|Whole milk|dairy|🥛|61|3.2|4.8|3.3|250|كوب|cup|0
لبن خالي الدسم|Skim milk|dairy|🥛|34|3.4|5|0.1|250|كوب|cup|0
زبادي عادي|Plain yogurt|dairy|🥛|61|3.5|4.7|3.3|170|علبة|cup|0
جبنة بيضاء|White (feta) cheese|dairy|🧀|264|14|4|21|40|حصة|portion|0
جبنة رومي|Roumy cheese|dairy|🧀|380|26|1|30|30|شريحة|slice|1
جبنة موزاريلا (قليلة الدسم)|Part-skim mozzarella|dairy|🧀|254|24.3|2.8|15.9|30|حصة|portion|0
خيار|Cucumber|veg|🥒|15|0.7|3.6|0.1|100|حبة|cucumber|0
طماطم|Tomato|veg|🍅|18|0.9|3.9|0.2|120|حبة|tomato|0
خس|Lettuce|veg|🥬|15|1.4|2.9|0.2|50|حصة|portion|0
بروكلي|Broccoli|veg|🥦|34|2.8|7|0.4|100|حصة|portion|0
سبانخ|Spinach|veg|🥬|23|2.9|3.6|0.4|100|حصة|portion|0
جزر|Carrot|veg|🥕|41|0.9|10|0.2|80|حبة|carrot|0
بامية مطبوخة|Cooked okra|veg|🥗|22|1.9|4.5|0.2|150|طبق|plate|0
كوسة|Zucchini|veg|🥒|17|1.2|3.1|0.3|100|حصة|portion|0
باذنجان|Eggplant|veg|🍆|25|1|6|0.2|100|حصة|portion|0
ملوخية مطبوخة|Cooked molokhia|veg|🥬|40|4|5|1|200|طبق|plate|1
قرنبيط|Cauliflower|veg|🥦|25|1.9|5|0.3|100|حصة|portion|0
فلفل ألوان (أحمر)|Red bell pepper|veg|🫑|31|1|6|0.3|100|حبة|pepper|0
طعمية (فلافل) مقلية|Fried taameya|egy|🧆|333|13.3|31.8|17.8|60|٣ أقراص|3 pieces|0
شاورما فراخ|Chicken shawarma|egy|🌯|190|18|8|9|200|ساندوتش|sandwich|1
محشي مشكل|Mahshi (stuffed veg)|egy|🥬|150|3|22|5|200|طبق|plate|1
فتة بالرز واللحمة|Fatta|egy|🍲|220|8|28|8|300|طبق|plate|1
حواوشي|Hawawshi|egy|🥙|290|14|22|16|200|رغيف|piece|1
مكرونة بشاميل|Macaroni bechamel|egy|🍝|190|8|18|9|250|حصة|portion|1
أم علي|Om Ali|egy|🍮|250|6|30|12|200|طبق|bowl|1
بسبوسة|Basbousa|egy|🍰|330|4|50|13|80|قطعة|piece|1
بطاطس مقلية|French fries|snack|🍟|312|3.4|41|15|150|حصة|portion|0
بيتزا|Pizza|snack|🍕|266|11|33|10|120|شريحة|slice|0
برجر|Burger|snack|🍔|250|13|28|10|200|ساندوتش|sandwich|1
شيبسي|Potato chips|snack|🥔|536|7|53|35|30|كيس صغير|small bag|0
شوكولاتة داكنة ٤٥–٥٩٪|Dark chocolate 45–59%|snack|🍫|546|5|61|31|25|مربعين|2 squares|0
حمص بالطحينة|Hummus|snack|🥣|166|8|14|10|50|حصة|portion|0
بروتين بار|Protein bar|snack|🍫|350|33|35|10|60|قطعة|bar|1
مشروب غازي|Soft drink|snack|🥤|42|0|10.6|0|330|علبة|can|0
عيش شامي (أبيض)|Shami pita (white)|carbs|🫓|275|9.1|55.7|1.2|60|رغيف|loaf|0
عيش فينو|Fino bread|carbs|🥖|285|9|54|3.5|70|رغيف|loaf|1
عيش توست أسمر|Whole wheat toast|carbs|🍞|252|12.4|42.7|3.5|28|شريحة|slice|0
رغيف عيش فرنسي صغير|French bread roll|carbs|🥖|290|9|54|3.5|60|رغيفة|roll|1
خبز برجر|Burger bun|carbs|🍔|279|9.5|50|4.2|50|واحدة|bun|0
بيجل|Bagel|carbs|🥯|257|10|50|1.6|90|واحدة|bagel|0
كرواسون|Croissant|carbs|🥐|406|8.2|45.8|21|57|واحدة|piece|0
تورتيلا قمح|Flour tortilla|carbs|🌯|310|8.5|51|8|45|واحدة|tortilla|1
فطير مشلتت|Feteer meshaltet|egy|🥞|430|8|45|24|150|ربع فطيرة|quarter|1
رايس كيك|Rice cakes|carbs|🍘|387|8.2|81.5|2.8|9|قطعة|cake|0
بوشار (فشار)|Popcorn (air-popped)|snack|🍿|387|12.9|77.8|4.5|20|كوب كبير|large cup|0
سلمون نيء|Raw salmon|protein|🐟|208|20.4|0|13.4|150|شريحة|fillet|0
سلمون بري مطبوخ|Cooked wild salmon|protein|🐟|182|25.4|0|8.1|150|شريحة|fillet|0
سلمون مدخن|Smoked salmon|protein|🐟|117|18.3|0|4.3|50|٣ شرائح|3 slices|0
تونة معلبة بالزيت|Canned tuna in oil|protein|🐟|198|29.1|0|8.2|100|علبة|can|0
تونة طازجة مطبوخة|Cooked fresh tuna|protein|🐟|184|29.9|0|6.3|150|شريحة|steak|0
سمك قد مطبوخ|Cooked cod|protein|🐟|105|22.8|0|0.9|150|شريحة|fillet|0
سمك قاروص مطبوخ|Cooked sea bass|protein|🐟|124|23.6|0|2.6|150|سمكة|fillet|0
ماكريل مطبوخ|Cooked mackerel|protein|🐟|262|23.9|0|17.8|120|شريحة|fillet|0
سمك سيلفر ترووت مطبوخ|Cooked rainbow trout|protein|🐟|168|23.8|0|7.2|150|سمكة|fillet|0
أنشوجة معلبة|Canned anchovies|protein|🐟|210|28.9|0|9.7|30|حصة|portion|0
سبيط (كالاماري) مقلي|Fried squid|protein|🦑|175|17.9|7.8|7.5|100|حصة|portion|0
كابوريا مطبوخة|Cooked crab|protein|🦀|87|18.1|0|1.1|100|حصة|portion|0
بلح البحر مطبوخ|Cooked mussels|protein|🐚|172|23.8|7.4|4.5|100|حصة|portion|0
بيض مسلوق|Boiled egg|protein|🥚|155|12.6|1.1|10.6|50|بيضة|egg|0
بيض مقلي|Fried egg|protein|🍳|196|13.6|0.8|14.8|46|بيضة|egg|0
بيض سكرامبل|Scrambled eggs|protein|🍳|149|10|1.6|11|100|حصة|portion|0
صفار بيض نيء|Raw egg yolk|protein|🥚|322|15.9|3.6|26.5|17|صفار|yolk|0
صدر فراخ نيء|Raw chicken breast|protein|🍗|120|22.5|0|2.6|150|صدر|breast|0
صدر فراخ بالجلد مشوي|Roasted chicken breast with skin|protein|🍗|197|29.8|0|7.8|150|صدر|breast|0
درامستيك فراخ مشوي (بدون جلد)|Roasted chicken drumstick (no skin)|protein|🍗|172|28.3|0|5.7|80|وركة|drumstick|0
كبدة فراخ مطبوخة|Cooked chicken liver|protein|🍗|167|24.5|0.9|6.5|100|حصة|portion|0
بانيه فراخ مقرمش|Crispy breaded chicken|protein|🍗|250|20|12|13|120|قطعة|piece|1
ناجتس فراخ|Chicken nuggets|snack|🍗|290|16|17|18|100|٥ قطع|5 pieces|1
بط مشوي (بدون جلد)|Roasted duck (no skin)|protein|🦆|201|23.5|0|11.2|100|حصة|portion|0
أرنب مشوي|Roasted rabbit|protein|🐇|173|33|0|3.5|100|حصة|portion|0
لحمة مفرومة ٩٠٪ قليلة الدهن مطبوخة|Cooked ground beef 90% lean|protein|🥩|217|26.1|0|11.7|100|حصة|portion|0
سجق بلدي|Egyptian sausage (sogoq)|protein|🌭|300|15|3|26|80|حصة|portion|1
فول بالزيت والليمون|Foul with oil & lemon|egy|🫘|157|7.1|18.4|6.8|200|طبق|plate|1
فاصوليا حمرا مسلوقة|Boiled kidney beans|protein|🫘|127|8.7|22.8|0.5|150|طبق|plate|0
فاصوليا سودا مسلوقة|Boiled black beans|protein|🫘|132|8.9|23.7|0.5|150|طبق|plate|0
فاصوليا بيضا مسلوقة|Boiled white (navy) beans|protein|🫘|140|8.2|26.1|0.6|150|طبق|plate|0
بسلة خضرا مسلوقة|Boiled green peas|carbs|🟢|84|5.4|15.6|0.2|100|حصة|portion|0
ترمس مسلوق|Boiled lupini beans|protein|🫘|119|15.6|9.9|2.9|100|حصة|portion|0
فول صويا مسلوق|Boiled soybeans|protein|🫘|173|16.6|9.9|9|100|حصة|portion|0
إدامامي|Edamame|protein|🫘|121|11.9|8.9|5.2|100|حصة|portion|0
كينوا مطبوخة|Cooked quinoa|carbs|🍚|120|4.4|21.3|1.9|150|طبق|plate|0
كسكسي مطبوخ|Cooked couscous|carbs|🍚|112|3.8|23.2|0.2|150|طبق|plate|0
شعير مطبوخ|Cooked pearl barley|carbs|🍚|123|2.3|28.2|0.4|150|طبق|plate|0
دخن مطبوخ|Cooked millet|carbs|🍚|119|3.5|23.7|1|150|طبق|plate|0
مكرونة قمح كامل مطبوخة|Cooked whole-wheat pasta|carbs|🍝|124|5.3|26.5|0.5|200|طبق|plate|0
رز أبيض نيء|Raw white rice|carbs|🍚|365|7.1|80|0.7|50|كوب صغير|small cup|0
رز بني نيء|Raw brown rice|carbs|🍚|370|7.9|77.2|2.9|50|كوب صغير|small cup|0
عدس أصفر/بني نيء|Raw lentils|carbs|🫘|352|24.6|63.4|1.1|50|حصة|portion|0
مكرونة نيئة (سباجيتي)|Raw pasta (dry)|carbs|🍝|371|13|74.7|1.5|80|حصة|portion|0
لسان عصفور نيء|Raw orzo (lisan asfour, dry)|carbs|🍝|371|13|74.7|1.5|50|كوب صغير|small cup|0
لسان عصفور مطبوخ|Cooked orzo (lisan asfour)|carbs|🍝|158|5.8|30.9|0.9|150|طبق|plate|0
لسان عصفور بالسمنة|Orzo with ghee (lisan asfour)|egy|🍝|192|5.5|29.4|5.6|150|طبق|plate|1
رز بلسان عصفور|Rice with orzo (Egyptian)|egy|🍚|174|3.4|27.3|5.4|200|طبق|plate|1
شوفان مطبوخ بالماء|Cooked oatmeal (water)|carbs|🥣|71|2.5|12|1.5|240|طبق|bowl|0
سميد|Semolina (dry)|carbs|🌾|360|12.7|72.8|1.1|30|حصة|portion|0
دقيق أبيض|White flour|carbs|🌾|364|10.3|76.3|1|30|حصة|portion|0
دقيق قمح كامل|Whole-wheat flour|carbs|🌾|340|13.2|72|2.5|30|حصة|portion|0
نشا ذرة|Cornstarch|carbs|🌽|381|0.3|91.3|0.1|10|معلقة|tbsp|0
سكر أبيض|White sugar|carbs|🍬|387|0|100|0|4|معلقة صغيرة|tsp|0
رز بالشعرية|Rice with vermicelli|egy|🍚|150|3|27|3|150|طبق|plate|1
مكرونة إندومي (نشف)|Instant noodles (dry)|snack|🍜|450|9|62|18|75|باكو|pack|1
جبنة شيدر|Cheddar cheese|dairy|🧀|403|24.9|1.3|33.1|30|شريحة|slice|0
جبنة بارميزان|Parmesan|dairy|🧀|431|38.5|4.1|28.6|10|معلقة|tbsp|0
جبنة كريمي|Cream cheese|dairy|🧀|342|5.9|4.1|34.2|20|معلقة|tbsp|0
جبنة ريكوتا|Ricotta (whole milk)|dairy|🧀|174|11.3|3|13|100|حصة|portion|0
موزاريلا كاملة الدسم|Whole-milk mozzarella|dairy|🧀|300|22.2|2.2|22.4|30|حصة|portion|0
جبنة دمياطي|Domiati cheese|dairy|🧀|275|15|2|23|40|حصة|portion|1
جبنة قريش مصرية|Egyptian kareish cheese|dairy|🧀|75|12|4|1|100|حصة|portion|1
جبنة مثلثات|Processed cheese triangle|dairy|🧀|240|9|6|20|17|مثلث|triangle|1
جبنة حلوم|Halloumi|dairy|🧀|321|21|2.2|25|50|شريحتين|2 slices|1
لبنة|Labneh|dairy|🥛|170|7|4|14|30|معلقة كبيرة|tbsp|1
لبن ٢٪|2% milk|dairy|🥛|50|3.3|4.8|1.9|250|كوب|cup|0
لبن بالشوكولاتة|Chocolate milk|dairy|🥛|83|3.2|10.3|3.4|250|كوب|cup|0
لبن مكثف محلى|Sweetened condensed milk|dairy|🥛|321|7.9|54.4|8.7|20|معلقة|tbsp|0
قشطة / كريمة خفق|Heavy cream|dairy|🥛|340|2.8|2.8|36.1|15|معلقة|tbsp|0
لبن بودرة كامل الدسم|Whole milk powder|dairy|🥛|496|26.3|38.4|26.7|30|٣ معالق|3 tbsp|0
لبن رايب (حليب مخيض)|Buttermilk|dairy|🥛|40|3.3|4.8|0.9|250|كوب|cup|0
زبادي قليل الدسم|Low-fat yogurt|dairy|🥛|63|5.3|7|1.6|170|علبة|cup|0
زبادي يوناني كامل الدسم|Whole Greek yogurt|dairy|🥛|97|9|3.9|5|170|علبة|cup|0
آيس كريم فانيليا|Vanilla ice cream|snack|🍨|207|3.5|23.6|11|70|كرة|scoop|0
حليب صويا بدون سكر|Unsweetened soy milk|dairy|🥛|33|2.9|1.7|1.6|250|كوب|cup|0
حليب لوز بدون سكر|Unsweetened almond milk|dairy|🥛|15|0.6|0.6|1.2|250|كوب|cup|0
فستق|Pistachios|fat|🥜|560|20.2|27.2|45.3|28|حفنة|handful|0
بندق|Hazelnuts|fat|🌰|628|15|16.7|60.8|28|حفنة|handful|0
بيكان|Pecans|fat|🌰|691|9.2|13.9|72|28|حفنة|handful|0
مكاداميا|Macadamia|fat|🥜|718|7.9|13.8|75.8|28|حفنة|handful|0
جوز برازيلي|Brazil nuts|fat|🥜|659|14.3|12.3|67.1|28|٦ حبات|6 nuts|0
صنوبر|Pine nuts|fat|🌰|673|13.7|13.1|68.4|15|معلقة|tbsp|0
لب عباد الشمس|Sunflower seeds|fat|🌻|584|20.8|20|51.5|28|حفنة|handful|0
لب قرع|Pumpkin seeds|fat|🎃|559|30.2|10.7|49|28|حفنة|handful|0
بذور شيا|Chia seeds|fat|🌱|486|16.5|42.1|30.7|15|معلقة|tbsp|0
بذور كتان|Flax seeds|fat|🌱|534|18.3|28.9|42.2|10|معلقة|tbsp|0
سمسم|Sesame seeds|fat|🌱|573|17.7|23.5|49.7|9|معلقة|tbsp|0
جوز هند طازج|Fresh coconut|fat|🥥|354|3.3|15.2|33.5|45|قطعة|piece|0
جوز هند مبشور|Desiccated coconut|fat|🥥|660|6.9|23.7|64.5|20|معلقتين|2 tbsp|0
زيت جوز هند|Coconut oil|fat|🥥|862|0|0|100|14|معلقة|tbsp|0
زيت عباد الشمس / ذرة|Sunflower / corn oil|fat|🛢️|884|0|0|100|14|معلقة|tbsp|0
مايونيز|Mayonnaise|fat|🥫|680|1|0.6|75|14|معلقة|tbsp|0
مارجرين|Margarine|fat|🧈|717|0.2|0.9|80.5|10|معلقة|tbsp|0
زبدة لوز|Almond butter|fat|🥜|614|21|19|55.5|32|معلقتين|2 tbsp|0
نوتيلا|Nutella|snack|🍫|539|6.3|57.5|30.9|15|معلقة|tbsp|0
حلاوة طحينية|Halva|snack|🍬|469|12.5|51.8|21.5|30|حصة|portion|0
زيتون أخضر|Green olives|fat|🫒|145|1|3.8|15.3|30|١٠ حبات|10 olives|0
زيتون أسود|Black olives|fat|🫒|115|0.8|6|10.7|30|١٠ حبات|10 olives|0
زبيب|Raisins|fruit|🍇|299|3.1|79.2|0.5|30|حفنة|handful|0
مشمش مجفف (قمر الدين)|Dried apricots|fruit|🍑|241|3.4|62.6|0.5|30|حصة|portion|0
برقوق مجفف|Prunes|fruit|🍑|240|2.2|63.9|0.4|30|٣ حبات|3 prunes|0
تين مجفف|Dried figs|fruit|🫐|249|3.3|63.9|0.9|30|٢ حبة|2 figs|0
أناناس|Pineapple|fruit|🍍|50|0.5|13.1|0.1|165|كوب|cup|0
خوخ|Peach|fruit|🍑|39|0.9|9.5|0.3|150|حبة|peach|0
كمثرى|Pear|fruit|🍐|57|0.4|15.2|0.1|180|حبة|pear|0
كرز|Cherries|fruit|🍒|63|1.1|16|0.2|100|حصة|portion|0
كيوي|Kiwi|fruit|🥝|61|1.1|14.7|0.5|75|حبة|kiwi|0
مشمش|Apricot|fruit|🍑|48|1.4|11.1|0.4|35|حبة|apricot|0
برقوق|Plum|fruit|🍑|46|0.7|11.4|0.3|65|حبة|plum|0
شمام|Cantaloupe|fruit|🍈|34|0.8|8.2|0.2|150|شريحة|slice|0
كانتلوب أخضر (هني ديو)|Honeydew|fruit|🍈|36|0.5|9.1|0.1|150|شريحة|slice|0
ليمون|Lemon|fruit|🍋|29|1.1|9.3|0.3|60|حبة|lemon|0
جريب فروت|Grapefruit|fruit|🍊|42|0.8|10.7|0.1|230|نص حبة|half|0
يوسفي / مندلينا|Mandarin|fruit|🍊|53|0.8|13.3|0.3|90|حبة|mandarin|0
بابايا|Papaya|fruit|🍈|43|0.5|10.8|0.3|150|حصة|portion|0
توت أزرق|Blueberries|fruit|🫐|57|0.7|14.5|0.3|100|حصة|portion|0
توت أحمر (راسبري)|Raspberries|fruit|🍓|52|1.2|11.9|0.7|100|حصة|portion|0
توت أسود|Blackberries|fruit|🫐|43|1.4|9.6|0.5|100|حصة|portion|0
فاكهة العاطفة|Passion fruit|fruit|🍈|97|2.2|23.4|0.7|18|حبة|fruit|0
تين شوكي|Prickly pear|fruit|🌵|41|0.7|9.6|0.5|100|حبة|pear|0
كاكا|Persimmon|fruit|🍅|70|0.6|18.6|0.2|170|حبة|persimmon|0
عصير برتقال|Orange juice|fruit|🧃|45|0.7|10.4|0.2|250|كوب|cup|0
عصير تفاح|Apple juice|fruit|🧃|46|0.1|11.3|0.1|250|كوب|cup|0
ماء جوز هند|Coconut water|fruit|🥥|19|0.7|3.7|0.2|250|كوب|cup|0
بصل|Onion|veg|🧅|40|1.1|9.3|0.1|110|حبة|onion|0
ثوم|Garlic|veg|🧄|149|6.4|33.1|0.5|3|فص|clove|0
فاصوليا خضرا مسلوقة|Boiled green beans|veg|🫛|35|1.9|7.9|0.3|100|حصة|portion|0
كرنب|Cabbage|veg|🥬|25|1.3|5.8|0.1|100|حصة|portion|0
بنجر|Beetroot|veg|🥬|43|1.6|9.6|0.2|100|حصة|portion|0
فجل|Radish|veg|🥬|16|0.7|3.4|0.1|50|حصة|portion|0
مشروم|Mushrooms|veg|🍄|22|3.1|3.3|0.3|100|حصة|portion|0
هليون|Asparagus|veg|🥬|20|2.2|3.9|0.1|100|حصة|portion|0
كرفس|Celery|veg|🥬|14|0.7|3|0.2|40|عود|stalk|0
قرع عسلي|Pumpkin|veg|🎃|26|1|6.5|0.1|100|حصة|portion|0
لفت|Turnip|veg|🥬|28|0.9|6.4|0.1|100|حصة|portion|0
جرجير|Arugula|veg|🥬|25|2.6|3.7|0.7|30|حصة|portion|0
بقدونس|Parsley|veg|🌿|36|3|6.3|0.8|10|حصة|portion|0
بصل أخضر (كرات)|Green onion|veg|🧅|32|1.8|7.3|0.2|15|عود|stalk|0
قلقاس مطبوخ|Cooked taro|veg|🥔|142|0.5|34.6|0.1|100|حصة|portion|0
بطاطا مسلوقة (بدون قشر)|Boiled sweet potato|carbs|🍠|76|1.4|17.7|0.1|150|حبة|potato|0
ورق عنب|Grape leaves|veg|🍃|93|5.6|17.3|2.1|20|١٠ ورقات|10 leaves|0
بامية نيئة|Raw okra|veg|🥗|33|1.9|7.5|0.2|100|حصة|portion|0
فلفل أخضر|Green pepper|veg|🫑|20|0.9|4.6|0.2|120|حبة|pepper|0
معجون طماطم|Tomato paste|veg|🍅|82|4.3|18.9|0.5|15|معلقة|tbsp|0
مخلل خيار|Pickled cucumber|veg|🥒|11|0.3|2.3|0.2|35|حبة|pickle|0
طرشي مشكل|Mixed pickles|veg|🥒|20|0.8|4|0.2|50|حصة|portion|1
جزر مطبوخ|Cooked carrots|veg|🥕|35|0.8|8.2|0.2|100|حصة|portion|0
بامية باللحمة والصلصة|Okra stew with meat|egy|🍲|95|6|7|5|250|طبق|plate|1
مسقعة|Moussaka (eggplant)|egy|🍆|100|1.5|8|7|200|طبق|plate|1
ورق عنب محشي|Stuffed grape leaves|egy|🍃|150|3|20|6|120|٦ حبات|6 pieces|1
كبدة إسكندراني|Alexandrian liver|egy|🥩|190|22|4|9|120|ساندوتش|sandwich|1
شوربة عدس|Lentil soup|egy|🥣|55|3.5|9|1|250|طبق|bowl|1
أرز باللبن|Rice pudding|egy|🍮|120|3|20|3|200|طبق|bowl|1
مهلبية|Mahalabia|egy|🍮|100|3|16|3|150|طبق|bowl|1
كنافة بالقشطة|Kunafa|egy|🍰|370|6|45|19|100|قطعة|piece|1
بقلاوة|Baklava|egy|🍰|430|6|50|23|50|قطعة|piece|1
قطايف بالمكسرات|Qatayef|egy|🥞|300|6|40|13|60|قطعة|piece|1
بسكويت سادة|Plain biscuits|snack|🍪|430|7|74|11|30|٤ قطع|4 pieces|1
كيك سادة|Plain cake|snack|🍰|370|5|52|16|60|شريحة|slice|1
شوكولاتة بالحليب|Milk chocolate|snack|🍫|535|7.7|59.4|29.7|40|لوح صغير|small bar|0
شوكولاتة داكنة ٧٠–٨٥٪|Dark chocolate 70–85%|snack|🍫|598|7.8|45.9|42.6|25|مربعين|2 squares|0
قهوة سادة|Black coffee|snack|☕|1|0.1|0|0|240|فنجان كبير|mug|0
شاي سادة|Plain tea|snack|🍵|1|0|0.3|0|240|كوب|cup|0
مشروب طاقة|Energy drink|snack|🥤|45|0|11|0|250|علبة|can|0
`.trim();

  const FOODS = FOOD_RAW.split('\n').map((l, i) => {
    const a = l.split('|');
    return { id: 'f' + i, ar: a[0], en: a[1], c: a[2], e: a[3], k: +a[4], p: +a[5], cb: +a[6], f: +a[7], sv: [+a[8], a[9], a[10]], ap: a[11] === '1' };
  });

  const CATS = {
    protein: ['بروتين', 'Protein'], carbs: ['كربوهيدرات', 'Carbs'], fat: ['دهون', 'Fats'], fruit: ['فاكهة', 'Fruit'],
    veg: ['خضار', 'Veggies'], dairy: ['ألبان', 'Dairy'], egy: ['أكل مصري', 'Egyptian'], snack: ['سناكس', 'Snacks']
  };

  window.GYM = { MUSCLES, EQUIP, EX, TIPS, FOODS, CATS };
})();
