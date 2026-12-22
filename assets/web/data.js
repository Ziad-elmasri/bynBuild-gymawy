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
صدور فراخ مشوية|Grilled chicken breast|protein|🍗|165|31|0|3.6|150|صدر|breast
فخذ فراخ مشوي|Grilled chicken thigh|protein|🍗|209|26|0|11|120|فخذ|thigh
لحمة بقري مطبوخة|Cooked lean beef|protein|🥩|250|26|0|15|120|حصة|portion
كبدة مطبوخة|Cooked liver|protein|🥩|175|27|4|5|100|حصة|portion
كفتة مشوية|Grilled kofta|protein|🍖|250|18|3|18|100|حصة|portion
بيض كامل|Whole egg|protein|🥚|143|12.6|0.7|9.5|50|بيضة|egg
بياض بيض|Egg white|protein|🥚|52|11|0.7|0.2|33|بياضة|white
تونة معلبة بالمية|Canned tuna in water|protein|🐟|116|26|0|1|120|علبة|can
سلمون مطبوخ|Cooked salmon|protein|🐟|206|22|0|12|150|حصة|portion
بلطي مشوي|Grilled tilapia|protein|🐟|128|26|0|2.7|150|سمكة|fillet
جمبري مطبوخ|Cooked shrimp|protein|🦐|99|24|0.2|0.3|100|حصة|portion
سردين معلب|Canned sardines|protein|🐟|208|25|0|11|100|علبة|can
صدر ديك رومي|Turkey breast|protein|🦃|135|30|0|1|100|حصة|portion
بروتين مصل اللبن (واي)|Whey protein powder|protein|🥤|400|80|8|6|30|سكوب|scoop
زبادي يوناني|Greek yogurt|protein|🥛|59|10|3.6|0.4|170|علبة|cup
جبنة قريش|Cottage cheese|protein|🧀|98|11|3.4|4.3|100|حصة|portion
فول مدمس|Cooked fava beans (foul)|protein|🫘|110|7.6|19.6|0.4|200|طبق|plate
عدس مطبوخ|Cooked lentils|protein|🫘|116|9|20|0.4|200|طبق|plate
حمص مطبوخ|Cooked chickpeas|protein|🫘|164|8.9|27|2.6|150|طبق|plate
توفو|Tofu|protein|🧈|76|8|1.9|4.8|100|حصة|portion
رز أبيض مطبوخ|Cooked white rice|carbs|🍚|130|2.7|28|0.3|150|طبق|plate
رز بني مطبوخ|Cooked brown rice|carbs|🍚|112|2.3|23.5|0.8|150|طبق|plate
مكرونة مطبوخة|Cooked pasta|carbs|🍝|158|5.8|31|0.9|200|طبق|plate
عيش بلدي|Baladi bread|carbs|🫓|275|9|55|1.2|90|رغيف|loaf
عيش توست|Toast bread|carbs|🍞|265|9|49|3.2|30|شريحة|slice
شوفان|Oats (dry)|carbs|🥣|389|16.9|66|6.9|40|نص كوب|½ cup
بطاطس مسلوقة|Boiled potato|carbs|🥔|87|1.9|20|0.1|150|حبة|potato
بطاطا مشوية|Baked sweet potato|carbs|🍠|90|2|21|0.2|150|حبة|potato
كشري|Koshari|carbs|🍲|160|5|28|3|350|طبق|plate
ذرة مسلوقة|Boiled corn|carbs|🌽|96|3.4|21|1.5|150|كوز|cob
برغل مطبوخ|Cooked bulgur|carbs|🍚|83|3|19|0.2|150|طبق|plate
كورن فليكس|Corn flakes|carbs|🥣|357|7|84|0.4|30|حصة|serving
عسل نحل|Honey|carbs|🍯|304|0.3|82|0|20|معلقة|tbsp
بلح / تمر|Dates|carbs|🌴|282|2.5|75|0.4|24|تمرتين|2 dates
موز|Banana|fruit|🍌|89|1.1|23|0.3|120|موزة|banana
تفاح|Apple|fruit|🍎|52|0.3|14|0.2|180|تفاحة|apple
برتقال|Orange|fruit|🍊|47|0.9|12|0.1|150|برتقالة|orange
مانجو|Mango|fruit|🥭|60|0.8|15|0.4|200|حبة|mango
عنب|Grapes|fruit|🍇|69|0.7|18|0.2|100|حصة|portion
بطيخ|Watermelon|fruit|🍉|30|0.6|7.6|0.2|300|شريحة|slice
فراولة|Strawberry|fruit|🍓|32|0.7|7.7|0.3|100|حصة|portion
رمان|Pomegranate|fruit|🍎|83|1.7|19|1.2|100|حصة|portion
جوافة|Guava|fruit|🍈|68|2.6|14|1|100|حبة|guava
تين|Figs|fruit|🫐|74|0.8|19|0.3|50|حبة|fig
زيت زيتون|Olive oil|fat|🫒|884|0|0|100|14|معلقة|tbsp
زبدة فول سوداني|Peanut butter|fat|🥜|588|25|20|50|32|معلقتين|2 tbsp
لوز|Almonds|fat|🥜|579|21|22|50|28|حفنة|handful
عين جمل|Walnuts|fat|🌰|654|15|14|65|28|حفنة|handful
فول سوداني|Peanuts|fat|🥜|567|26|16|49|28|حفنة|handful
كاجو|Cashews|fat|🥜|553|18|30|44|28|حفنة|handful
أفوكادو|Avocado|fat|🥑|160|2|9|15|150|حبة|avocado
طحينة|Tahini|fat|🥣|595|17|21|54|15|معلقة|tbsp
زبدة|Butter|fat|🧈|717|0.9|0.1|81|10|معلقة صغيرة|tsp
سمنة|Ghee|fat|🧈|900|0|0|100|10|معلقة صغيرة|tsp
لبن كامل الدسم|Whole milk|dairy|🥛|61|3.2|4.8|3.3|250|كوب|cup
لبن خالي الدسم|Skim milk|dairy|🥛|34|3.4|5|0.1|250|كوب|cup
زبادي عادي|Plain yogurt|dairy|🥛|61|3.5|4.7|3.3|170|علبة|cup
جبنة بيضاء|White (feta) cheese|dairy|🧀|264|14|4|21|40|حصة|portion
جبنة رومي|Roumy cheese|dairy|🧀|380|26|1|30|30|شريحة|slice
جبنة موزاريلا|Mozzarella|dairy|🧀|280|28|3|17|30|حصة|portion
خيار|Cucumber|veg|🥒|15|0.7|3.6|0.1|100|حبة|cucumber
طماطم|Tomato|veg|🍅|18|0.9|3.9|0.2|120|حبة|tomato
خس|Lettuce|veg|🥬|15|1.4|2.9|0.2|50|حصة|portion
بروكلي|Broccoli|veg|🥦|34|2.8|7|0.4|100|حصة|portion
سبانخ|Spinach|veg|🥬|23|2.9|3.6|0.4|100|حصة|portion
جزر|Carrot|veg|🥕|41|0.9|10|0.2|80|حبة|carrot
بامية مطبوخة|Cooked okra|veg|🥗|22|1.9|4.5|0.2|150|طبق|plate
كوسة|Zucchini|veg|🥒|17|1.2|3.1|0.3|100|حصة|portion
باذنجان|Eggplant|veg|🍆|25|1|6|0.2|100|حصة|portion
ملوخية مطبوخة|Cooked molokhia|veg|🥬|40|4|5|1|200|طبق|plate
قرنبيط|Cauliflower|veg|🥦|25|1.9|5|0.3|100|حصة|portion
فلفل|Bell pepper|veg|🫑|31|1|6|0.3|100|حبة|pepper
طعمية (فلافل) مقلية|Fried taameya|egy|🧆|333|13.3|31.8|17.8|60|٣ أقراص|3 pieces
شاورما فراخ|Chicken shawarma|egy|🌯|190|18|8|9|200|ساندوتش|sandwich
محشي مشكل|Mahshi (stuffed veg)|egy|🥬|150|3|22|5|200|طبق|plate
فتة بالرز واللحمة|Fatta|egy|🍲|220|8|28|8|300|طبق|plate
حواوشي|Hawawshi|egy|🥙|290|14|22|16|200|رغيف|piece
مكرونة بشاميل|Macaroni bechamel|egy|🍝|190|8|18|9|250|حصة|portion
أم علي|Om Ali|egy|🍮|250|6|30|12|200|طبق|bowl
بسبوسة|Basbousa|egy|🍰|330|4|50|13|80|قطعة|piece
بطاطس مقلية|French fries|snack|🍟|312|3.4|41|15|150|حصة|portion
بيتزا|Pizza|snack|🍕|266|11|33|10|120|شريحة|slice
برجر|Burger|snack|🍔|250|13|24|11|200|ساندوتش|sandwich
شيبسي|Potato chips|snack|🥔|536|7|53|35|30|كيس صغير|small bag
شوكولاتة داكنة|Dark chocolate|snack|🍫|546|5|61|31|25|مربعين|2 squares
حمص بالطحينة|Hummus|snack|🥣|166|8|14|10|50|حصة|portion
بروتين بار|Protein bar|snack|🍫|350|33|35|10|60|قطعة|bar
مشروب غازي|Soft drink|snack|🥤|42|0|10.6|0|330|علبة|can
`.trim();

  const FOODS = FOOD_RAW.split('\n').map((l, i) => {
    const a = l.split('|');
    return { id: 'f' + i, ar: a[0], en: a[1], c: a[2], e: a[3], k: +a[4], p: +a[5], cb: +a[6], f: +a[7], sv: [+a[8], a[9], a[10]] };
  });

  const CATS = {
    protein: ['بروتين', 'Protein'], carbs: ['كربوهيدرات', 'Carbs'], fat: ['دهون', 'Fats'], fruit: ['فاكهة', 'Fruit'],
    veg: ['خضار', 'Veggies'], dairy: ['ألبان', 'Dairy'], egy: ['أكل مصري', 'Egyptian'], snack: ['سناكس', 'Snacks']
  };

  window.GYM = { MUSCLES, EQUIP, EX, TIPS, FOODS, CATS };
})();
