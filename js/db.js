// ============================================================================
// سهل وبسيط — المحرك المشترك (قاعدة البيانات + الإعدادات + الملازم + Firebase)
// ============================================================================

// لتفعيل المزامنة السحابية بين موبايل الأمهات وموبايلك/لابتوبك:
// 1. انسخي إعدادات مشروعك من Firebase Console هنا
// 2. غيّري USE_FIREBASE إلى true
const USE_FIREBASE = true;

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDV1Vp-eDnM1TdbGVLaUctfxBz8kRaau9M",
  authDomain: "webify-eg.firebaseapp.com",
  projectId: "webify-eg",
  storageBucket: "webify-eg.firebasestorage.app",
  messagingSenderId: "728449578920",
  appId: "1:728449578920:web:c17e92414abdfd1cfc8f9d"
};

// نفس المفتاح عشان يحافظ على ألوانك وبياناتك اللي ظبطتيها
const LOCAL_KEY = 'sahl_w_baseet_live_v1';
const DEMO_SESSION_KEY = 'sahl_w_baseet_demo_session_v1';
window.IS_DEMO_MODE = new URLSearchParams(window.location.search).get('demo') === '1';

function generateRandomPin() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function withDemoParam(url) {
  if (!window.IS_DEMO_MODE) return url;
  if (url.includes('demo=1')) return url;
  return url + (url.includes('?') ? '&demo=1' : '?demo=1');
}

function buildStudentUrl(studentId) {
  const baseUrl = window.location.origin + window.location.pathname.replace(/admin\.html$/i, '');
  const cleanBase = baseUrl.endsWith('/') || baseUrl.endsWith('index.html') ? baseUrl : baseUrl + '/';
  let url = `${cleanBase}?student=${encodeURIComponent(studentId)}`;
  if (window.IS_DEMO_MODE) url += '&demo=1';
  return url;
}

const DEFAULT_SETTINGS = {
  siteName: 'سهل وبسيط',
  siteSlogan: 'تأسيس ومتابعة خطوة بخطوة',
  teacherName: 'ميس غادة',
  logo: '',
  heroTitle: 'أهلاً بكم في منصة «سهل وبسيط» 🌟',
  heroDesc: 'اضغطي على صورة البطل عشان تشوفي دروسه، الواجبات، الملازم والفيديوهات، ومواعيد الحصص أول بأول.',
  primaryColor: '#0EA5E9',
  secondaryColor: '#10B981',
  weeklyTipTitle: '💡 نصيحة الأسبوع للأمهات',
  weeklyTipText: '10 دقايق تدريب يومي باللعب والصلصال والتلوين بتفرق جداً في مسكة القلم وحب الطفل للمذاكرة!',
  showWeeklyTip: true,
  showHonorBoard: true,
  showWhiteboard: true,
  allowSelfRegister: true,
  subjects: [
    { name: 'عربي', icon: '📖', color: 'emerald' },
    { name: 'إنجليزي', icon: '🔠', color: 'sky' },
    { name: 'ماث', icon: '📐', color: 'purple' },
    { name: 'حساب', icon: '🔢', color: 'amber' },
    { name: 'قرآن', icon: '🕌', color: 'teal' }
  ],
  whatsapp: '',
  facebook: '',
  youtube: '',
  adminPin: '1234',
  defaultApproveStars: 2,
  defaultApproveMsg: 'تم ✅ ممتاز يا بطل!',
  telegramAlerts: true,
  telegramProxyUrl: 'https://azwetna-alerts.ghamdy82.workers.dev',
  requireChildPin: false
};

const COLOR_BADGE_MAP = {
  emerald: 'bg-emerald-100 text-emerald-800',
  sky: 'bg-sky-100 text-sky-800',
  purple: 'bg-purple-100 text-purple-800',
  amber: 'bg-amber-100 text-amber-800',
  teal: 'bg-teal-100 text-teal-800',
  rose: 'bg-rose-100 text-rose-800',
  indigo: 'bg-indigo-100 text-indigo-800',
  orange: 'bg-orange-100 text-orange-800'
};

const AVATAR_GRADIENTS = [
  'from-sky-400 to-blue-600',
  'from-rose-400 to-pink-600',
  'from-emerald-400 to-teal-600',
  'from-amber-400 to-orange-500',
  'from-purple-400 to-indigo-600'
];

const COLLECTIONS = ['students', 'lessons', 'homeworks', 'resources', 'notifications', 'challenges'];

function genId(prefix) {
  return prefix + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
}

function todayISO() {
  return new Date().toISOString().split('T')[0];
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function extractYouTubeId(url = '') {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m && m[1]) return m[1];
  }
  return null;
}

function getSeedData() {
  return {
    settings: JSON.parse(JSON.stringify(DEFAULT_SETTINGS)),
    students: [],
    lessons: [],
    homeworks: [],
    resources: [],
    notifications: [],
    challenges: []
  };
}

function getDemoSampleSketchSvg() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="320" viewBox="0 0 520 320">
    <rect width="520" height="320" fill="#FFFDF7" rx="16"/>
    <g stroke="#CBD5E1" stroke-width="1.5">
      <line x1="20" y1="80" x2="500" y2="80"/>
      <line x1="20" y1="150" x2="500" y2="150"/>
      <line x1="20" y1="220" x2="500" y2="220"/>
      <line x1="20" y1="290" x2="500" y2="290"/>
    </g>
    <text x="260" y="55" text-anchor="middle" font-family="Cairo, Arial, sans-serif" font-size="22" font-weight="bold" fill="#0EA5E9">نموذج واجب كراسة — حرف الدال (د)</text>
    <text x="410" y="142" text-anchor="middle" font-family="Cairo, Arial, sans-serif" font-size="68" font-weight="bold" fill="#1E293B">د</text>
    <text x="260" y="142" text-anchor="middle" font-family="Cairo, Arial, sans-serif" font-size="68" font-weight="bold" fill="#0284C7">د</text>
    <text x="110" y="142" text-anchor="middle" font-family="Cairo, Arial, sans-serif" font-size="68" font-weight="bold" fill="#059669">د</text>
    <text x="260" y="212" text-anchor="middle" font-family="Cairo, Arial, sans-serif" font-size="44" font-weight="bold" fill="#334155">دُب  •  دِيك  •  دَار</text>
    <text x="260" y="272" text-anchor="middle" font-family="Cairo, Arial, sans-serif" font-size="20" font-weight="bold" fill="#10B981">★ عينة تجريبية للعرض فقط ★</text>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function getRichDemoData() {
  const now = Date.now();
  const day = 86400000;
  const iso = (daysAgo) => new Date(now - daysAgo * day).toISOString().split('T')[0];

  return {
    settings: mergeSettings({
      siteName: 'سهل وبسيط',
      siteSlogan: 'تأسيس ومتابعة خطوة بخطوة (نسخة عرض تفاعلية)',
      teacherName: 'ميس غادة',
      heroTitle: 'أهلاً بكم في منصة «سهل وبسيط» 🌟',
      heroDesc: 'جرّبي الدخول على صفحة أي بطل لمشاهدة الدروس المنظمة، الملازم، الألعاب التفاعلية، والسبورة المنقّطة!',
      weeklyTipTitle: '💡 نصيحة الأسبوع للأمهات',
      weeklyTipText: '10 دقايق تدريب يومي باللعب والسبورة التفاعلية بتفرق جداً في حب الطفل للمذاكرة وثبات الحروف!',
      whatsapp: '01000000000',
      adminPin: '1234',
      telegramAlerts: false,
      requireChildPin: false
    }),
    students: [
      {
        id: 'demo_st_1',
        name: 'يوسف أحمد',
        age: 6,
        momName: 'ماما سارة',
        momPhone: '',
        photo: '',
        subjects: ['عربي', 'حساب', 'إنجليزي'],
        stars: 14,
        packageTotal: 8,
        sessionsUsed: 6,
        accessPin: '1111',
        privateNotes: 'ممتاز في قراءة الحروف بالفتح — نركز الحصة الجاية على التفرقة بين الدال والذال.',
        nextSession: { dateText: 'الأحد الساعة 5:00 مساءً', status: 'confirmed', note: 'معانا كراسة العربي والألوان 🎨' },
        createdAt: now - 5 * day
      },
      {
        id: 'demo_st_2',
        name: 'ليلى محمود',
        age: 5,
        momName: 'ماما هند',
        momPhone: '',
        photo: '',
        subjects: ['عربي', 'ماث', 'إنجليزي'],
        stars: 18,
        packageTotal: 8,
        sessionsUsed: 8,
        accessPin: '2222',
        privateNotes: 'شاطرة جداً في الـ Phonics وبتحب ألعاب التوصيل — الباقة الشهرية اكتملت ومحتاجة تجديد.',
        nextSession: { dateText: 'الاثنين الساعة 4:30 عصراً', status: 'rescheduled', note: 'تم تقديم الميعاد نص ساعة بالتنسيق مع ماما.' },
        createdAt: now - 4 * day
      },
      {
        id: 'demo_st_3',
        name: 'آدم كريم',
        age: 7,
        momName: 'ماما نور',
        momPhone: '',
        photo: '',
        subjects: ['حساب', 'إنجليزي', 'قرآن'],
        stars: 11,
        packageTotal: 8,
        sessionsUsed: 3,
        accessPin: '3333',
        privateNotes: 'تركيزه عالي جداً في الجمع — هنبدأ طرح الأرقام الصغيرة الأسبوع الجاي.',
        nextSession: { dateText: 'الثلاثاء الساعة 6:00 مساءً', status: 'confirmed', note: '' },
        createdAt: now - 3 * day
      }
    ],
    lessons: [
      {
        id: 'demo_ls_1',
        studentId: 'demo_st_1',
        subject: 'عربي',
        title: 'حرف الدال (د) — الصوت والكتابة والكلمات',
        details: 'اتعرفنا على صوت حرف الدال في أول ووسط الكلمة (دُب، دِيك، دَرّاجة)، وتدربنا على كتابته على السطر بخط جميل.',
        date: iso(0),
        attachments: [
          { id: 'da_1', type: 'video', title: 'أغنية حرف الدال للأطفال 🎵', url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ' },
          { id: 'da_2', type: 'link', title: 'ملزمة تدريبات وتلوين حرف الدال (PDF)', url: 'https://sahl-w-baseet.web.app/?demo=1' }
        ],
        createdAt: now - 1 * 3600000
      },
      {
        id: 'demo_ls_2',
        studentId: 'demo_st_1',
        subject: 'حساب',
        title: 'الأرقام العربي (١ – ٥) والجمع البسيط',
        details: 'عدّينا الأشياء وكتبنا الأرقام من ١ إلى ٥ بالعربي، وحلّينا مسائل جمع لذيذة زي ٢ + ٣ = ٥.',
        date: iso(2),
        attachments: [],
        createdAt: now - 2 * day
      },
      {
        id: 'demo_ls_3',
        studentId: 'demo_st_1',
        subject: 'إنجليزي',
        title: 'Letter B — Phonics & Tracing',
        details: 'أخدنا صوت حرف B مع كلمات (Ball ⚽, Bear 🐻, Banana 🍌).',
        date: iso(3),
        attachments: [],
        createdAt: now - 3 * day
      },
      {
        id: 'demo_ls_4',
        studentId: 'demo_st_2',
        subject: 'عربي',
        title: 'حرف الدال (د) — التمييز والتلوين',
        details: 'ليلى كانت متميزة جداً وكتبت الحرف لوحدها بالكامل!',
        date: iso(0),
        attachments: [
          { id: 'da_3', type: 'video', title: 'فيديو مراجعة حرف الدال 🎵', url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ' }
        ],
        createdAt: now - 2 * 3600000
      },
      {
        id: 'demo_ls_5',
        studentId: 'demo_st_3',
        subject: 'حساب',
        title: 'الجمع حتى ١٠ بالأرقام العربي',
        details: 'تدربنا على الجمع بالعد التصاعدي وحلّينا ٥ مسائل كاملة بدون مساعدة.',
        date: iso(1),
        attachments: [],
        createdAt: now - 1 * day
      }
    ],
    homeworks: [
      {
        id: 'demo_hw_1',
        studentId: 'demo_st_1',
        subject: 'عربي',
        title: 'كتابة حرف الدال (د) صفحة ١ وتلوين الدب 🐻',
        dueDate: iso(-1),
        status: 'submitted',
        submissionPhoto: getDemoSampleSketchSvg(),
        submissionNote: 'يوسف كتبه بنفسه وكان مبسوط جداً بالتحدي!',
        submittedAt: now - 30 * 60000,
        teacherFeedback: '',
        starsAwarded: 0,
        reviewedAt: null,
        createdAt: now - 3 * 3600000
      },
      {
        id: 'demo_hw_2',
        studentId: 'demo_st_1',
        subject: 'حساب',
        title: 'حل صفحة الجمع البسيط (٢+١ ، ٣+٢) في الكراسة',
        dueDate: iso(-2),
        status: 'pending',
        submissionPhoto: '',
        submissionNote: '',
        submittedAt: null,
        teacherFeedback: '',
        starsAwarded: 0,
        reviewedAt: null,
        createdAt: now - 2 * day
      },
      {
        id: 'demo_hw_3',
        studentId: 'demo_st_2',
        subject: 'عربي',
        title: 'تلوين وكتابة حرف الباء (ب)',
        dueDate: iso(1),
        status: 'reviewed',
        submissionPhoto: getDemoSampleSketchSvg(),
        submissionNote: 'خلصته في ١٠ دقايق!',
        submittedAt: now - 2 * day,
        teacherFeedback: 'خطك يجنن يا أشطر ليلى! ممتازة ✅🌟',
        starsAwarded: 3,
        reviewedAt: now - 1 * day,
        createdAt: now - 3 * day
      }
    ],
    resources: [
      {
        id: 'demo_res_1',
        title: 'ملزمة تأسيس الحروف العربي (أ – ي) للطباعة',
        description: 'مجموعة أوراق تلوين وتتبع منقّط مناسبة لـ KG1 و KG2.',
        subject: 'عربي',
        type: 'pdf',
        url: 'https://sahl-w-baseet.web.app/?demo=1',
        imageData: '',
        targetStudents: ['all'],
        createdAt: now - 2 * day
      },
      {
        id: 'demo_res_2',
        title: 'شيت تدريب الحساب العربي (١ – ١٠)',
        description: 'تمارين عدّ وتوصيل وجمع بسيط بالأرقام العربي.',
        subject: 'حساب',
        type: 'worksheet',
        url: '',
        imageData: getDemoSampleSketchSvg(),
        targetStudents: ['all'],
        createdAt: now - 1 * day
      }
    ],
    notifications: [
      {
        id: 'demo_nt_1',
        studentId: 'demo_st_1',
        type: 'info',
        title: '🎮 تحدي جديد في ملعب الأبطال!',
        message: 'تحدي حرف الدال وتحدي الحساب العربي مستنيينك يا يوسف — العب واكسب نجوم ⭐',
        read: false,
        createdAt: now - 20 * 60000
      },
      {
        id: 'demo_nt_2',
        studentId: 'demo_st_2',
        type: 'star',
        title: 'تمت مراجعة واجب عربي ✅',
        message: 'رد ميس غادة: خطك يجنن يا أشطر ليلى! ممتازة (+3 ⭐)',
        read: false,
        createdAt: now - 1 * day
      }
    ],
    challenges: [
      {
        id: 'demo_ch_1',
        type: 'quiz',
        subject: 'عربي',
        title: 'تحدي حرف دال (د) 🎯',
        starsReward: 2,
        targetStudents: ['all'],
        questions: [
          {
            prompt: 'أي صورة تبدأ بحرف «د»؟',
            options: [
              { label: 'دب', emoji: '🐻', isCorrect: true },
              { label: 'أسد', emoji: '🦁', isCorrect: false },
              { label: 'تفاحة', emoji: '🍎', isCorrect: false }
            ]
          },
          {
            prompt: 'اضغط على حرف «دال (د)»:',
            options: [
              { label: 'د', emoji: '🌟', isCorrect: true },
              { label: 'ب', emoji: '🌟', isCorrect: false },
              { label: 'س', emoji: '🌟', isCorrect: false }
            ]
          },
          {
            prompt: 'صورة تانية تبدأ بحرف «د»؟',
            options: [
              { label: 'دراجة', emoji: '🚲', isCorrect: true },
              { label: 'سمكة', emoji: '🐟', isCorrect: false },
              { label: 'قمر', emoji: '🌙', isCorrect: false }
            ]
          }
        ],
        results: { demo_st_2: { score: 3, total: 3, starsAwarded: 2, completedAt: now - 3 * 3600000 } },
        createdAt: now - 4 * 3600000
      },
      {
        id: 'demo_ch_2',
        type: 'quiz',
        subject: 'حساب',
        title: 'تحدي الحساب العربي (الجمع والأرقام) 🔢',
        starsReward: 3,
        targetStudents: ['all'],
        questions: [
          {
            prompt: 'عِدّ معايا يا بطل! كم عدد التفاحات؟\n🍎🍎🍎',
            options: [
              { label: '٣', emoji: '🔢', isCorrect: true },
              { label: '٥', emoji: '🔢', isCorrect: false },
              { label: '٢', emoji: '🔢', isCorrect: false }
            ]
          },
          {
            prompt: 'كم ناتج الجمع يا شطور؟\n٢ + ٣ = ؟',
            options: [
              { label: '٥', emoji: '⭐', isCorrect: true },
              { label: '٤', emoji: '⭐', isCorrect: false },
              { label: '٦', emoji: '⭐', isCorrect: false }
            ]
          },
          {
            prompt: 'أي رقم أكبر؟',
            options: [
              { label: '٧', emoji: '🏆', isCorrect: true },
              { label: '٣', emoji: '🏆', isCorrect: false },
              { label: '٢', emoji: '🏆', isCorrect: false }
            ]
          }
        ],
        results: {},
        createdAt: now - 3 * 3600000
      },
      {
        id: 'demo_ch_3',
        type: 'match',
        subject: 'عربي',
        title: 'لعبة وصّل الحرف بصورته 🧩',
        starsReward: 2,
        targetStudents: ['all'],
        pairs: [
          { left: 'د', right: '🐻 دب' },
          { left: 'أ', right: '🦁 أسد' },
          { left: 'ب', right: '🦆 بطة' },
          { left: 'س', right: '🐟 سمكة' }
        ],
        results: {},
        createdAt: now - 2 * 3600000
      },
      {
        id: 'demo_ch_4',
        type: 'trace',
        subject: 'عربي',
        title: 'كتابة حرف الدال (د) على السبورة المنقّطة ✍️',
        traceText: 'د',
        boardBg: 'arabic-bg',
        starsReward: 2,
        targetStudents: ['all'],
        results: {},
        createdAt: now - 1 * 3600000
      }
    ]
  };
}

let firestoreDb = null;
let onStateChangeCallback = null;

window.appState = {
  settings: JSON.parse(JSON.stringify(DEFAULT_SETTINGS)),
  students: [],
  lessons: [],
  homeworks: [],
  resources: [],
  notifications: [],
  challenges: []
};

function mergeSettings(rawSettings) {
  const merged = { ...DEFAULT_SETTINGS, ...(rawSettings || {}) };
  if (!Array.isArray(merged.subjects) || !merged.subjects.length) {
    merged.subjects = JSON.parse(JSON.stringify(DEFAULT_SETTINGS.subjects));
  }
  return merged;
}

window.applyThemeColors = function (settings) {
  const s = settings || window.appState.settings;
  document.documentElement.style.setProperty('--brand-primary', s.primaryColor || '#0EA5E9');
  document.documentElement.style.setProperty('--brand-secondary', s.secondaryColor || '#10B981');
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', s.primaryColor || '#0EA5E9');
};

window.DB = {
  isCloud: USE_FIREBASE && !window.IS_DEMO_MODE,
  isDemo: window.IS_DEMO_MODE,

  async init(callback) {
    onStateChangeCallback = callback;

    if (window.IS_DEMO_MODE) {
      this.loadDemo();
      window.applyThemeColors(window.appState.settings);
      if (typeof window.mountDemoBanner === 'function') window.mountDemoBanner();
      if (onStateChangeCallback) onStateChangeCallback();
      return;
    }

    if (USE_FIREBASE && typeof firebase !== 'undefined') {
      if (!firebase.apps.length) {
        firebase.initializeApp(FIREBASE_CONFIG);
      }
      firestoreDb = firebase.firestore();

      window.applyThemeColors(window.appState.settings);
      if (onStateChangeCallback) onStateChangeCallback();

      firestoreDb.collection('settings').doc('main').onSnapshot(doc => {
        window.appState.settings = doc.exists ? mergeSettings(doc.data()) : mergeSettings({});
        window.applyThemeColors(window.appState.settings);
        if (onStateChangeCallback) onStateChangeCallback();
      }, err => console.warn('Settings sync error:', err));

      COLLECTIONS.forEach(col => {
        firestoreDb.collection(col).orderBy('createdAt', 'desc').onSnapshot(snap => {
          window.appState[col] = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          if (onStateChangeCallback) onStateChangeCallback();
        }, err => console.warn(col + ' sync error:', err));
      });
    } else {
      this.loadLocal();
      window.applyThemeColors(window.appState.settings);
      if (onStateChangeCallback) onStateChangeCallback();

      window.addEventListener('storage', (e) => {
        if (e.key === LOCAL_KEY) {
          this.loadLocal();
          window.applyThemeColors(window.appState.settings);
          if (onStateChangeCallback) onStateChangeCallback();
        }
      });
    }
  },

  loadLocal() {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        window.appState = {
          settings: mergeSettings(parsed.settings),
          students: Array.isArray(parsed.students) ? parsed.students : [],
          lessons: Array.isArray(parsed.lessons) ? parsed.lessons : [],
          homeworks: Array.isArray(parsed.homeworks) ? parsed.homeworks : [],
          resources: Array.isArray(parsed.resources) ? parsed.resources : [],
          notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
          challenges: Array.isArray(parsed.challenges) ? parsed.challenges : []
        };
        return;
      } catch (err) {
        console.warn('Resetting corrupted local data', err);
      }
    }
    window.appState = getSeedData();
    localStorage.setItem(LOCAL_KEY, JSON.stringify(window.appState));
  },

  loadDemo() {
    const raw = sessionStorage.getItem(DEMO_SESSION_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.students)) {
          window.appState = {
            settings: mergeSettings(parsed.settings),
            students: parsed.students || [],
            lessons: parsed.lessons || [],
            homeworks: parsed.homeworks || [],
            resources: parsed.resources || [],
            notifications: parsed.notifications || [],
            challenges: parsed.challenges || []
          };
          return;
        }
      } catch (_) {}
    }
    window.appState = getRichDemoData();
    try { sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(window.appState)); } catch (_) {}
  },

  resetDemoSession() {
    sessionStorage.removeItem(DEMO_SESSION_KEY);
    window.appState = getRichDemoData();
    try { sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(window.appState)); } catch (_) {}
    window.applyThemeColors(window.appState.settings);
    if (onStateChangeCallback) onStateChangeCallback();
    showToast('تم إعادة ضبط بيانات العرض التجريبي ✨');
  },

  commitLocal() {
    if (window.IS_DEMO_MODE) {
      try { sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(window.appState)); } catch (_) {}
      window.applyThemeColors(window.appState.settings);
      if (onStateChangeCallback) onStateChangeCallback();
      return;
    }
    if (!USE_FIREBASE) {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(window.appState));
      window.applyThemeColors(window.appState.settings);
      if (onStateChangeCallback) onStateChangeCallback();
    }
  },

  async saveSettings(patch) {
    window.appState.settings = mergeSettings({ ...window.appState.settings, ...patch });
    if (!window.IS_DEMO_MODE && USE_FIREBASE && firestoreDb) {
      await firestoreDb.collection('settings').doc('main').set(window.appState.settings, { merge: true });
    } else {
      this.commitLocal();
    }
  },

  async set(col, id, data) {
    const record = { ...data, id };
    if (!window.IS_DEMO_MODE && USE_FIREBASE && firestoreDb) {
      await firestoreDb.collection(col).doc(id).set(record);
    } else {
      const idx = window.appState[col].findIndex(x => x.id === id);
      if (idx >= 0) window.appState[col][idx] = record;
      else window.appState[col].unshift(record);
      this.commitLocal();
    }
  },

  async update(col, id, patch) {
    if (!window.IS_DEMO_MODE && USE_FIREBASE && firestoreDb) {
      await firestoreDb.collection(col).doc(id).update(patch);
    } else {
      const item = window.appState[col].find(x => x.id === id);
      if (item) Object.assign(item, patch);
      this.commitLocal();
    }
  },

  async remove(col, id) {
    if (!window.IS_DEMO_MODE && USE_FIREBASE && firestoreDb) {
      await firestoreDb.collection(col).doc(id).delete();
    } else {
      window.appState[col] = window.appState[col].filter(x => x.id !== id);
      this.commitLocal();
    }
  },

  async saveFile(fileId, fileObj) {
    window._fileCache = window._fileCache || {};
    const payload = {
      id: fileId,
      data: fileObj.data || '',
      name: fileObj.name || '',
      mime: fileObj.mime || '',
      createdAt: Date.now()
    };
    window._fileCache[fileId] = payload;
    if (!window.IS_DEMO_MODE && USE_FIREBASE && firestoreDb) {
      await firestoreDb.collection('lessonFiles').doc(fileId).set(payload);
    } else {
      try {
        localStorage.setItem('swb_file_' + fileId, JSON.stringify(payload));
      } catch (err) {
        console.warn('Local file cache full:', err);
      }
    }
    return fileId;
  },

  async getFile(fileId) {
    if (!fileId) return null;
    window._fileCache = window._fileCache || {};
    if (window._fileCache[fileId]) return window._fileCache[fileId];

    if (!window.IS_DEMO_MODE && USE_FIREBASE && firestoreDb) {
      const snap = await firestoreDb.collection('lessonFiles').doc(fileId).get();
      if (snap.exists) {
        const d = snap.data();
        window._fileCache[fileId] = d;
        return d;
      }
      return null;
    } else {
      const raw = localStorage.getItem('swb_file_' + fileId);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          window._fileCache[fileId] = parsed;
          return parsed;
        } catch (_) {}
      }
      return null;
    }
  },

  exportBackupJSON() {
    return JSON.stringify(window.appState, null, 2);
  },

  async importBackupJSON(parsed) {
    if (!parsed || !Array.isArray(parsed.students)) {
      throw new Error('ملف النسخة الاحتياطية غير صالح');
    }
    const clean = {
      settings: mergeSettings(parsed.settings),
      students: parsed.students || [],
      lessons: parsed.lessons || [],
      homeworks: parsed.homeworks || [],
      resources: parsed.resources || [],
      notifications: parsed.notifications || [],
      challenges: parsed.challenges || []
    };
    if (!window.IS_DEMO_MODE && USE_FIREBASE && firestoreDb) {
      await firestoreDb.collection('settings').doc('main').set(clean.settings);
      for (const col of COLLECTIONS) {
        for (const item of clean[col]) {
          await firestoreDb.collection(col).doc(item.id || genId(col.slice(0, 2))).set(item);
        }
      }
    } else {
      window.appState = clean;
      this.commitLocal();
    }
  },

  async resetDemoData() {
    if (window.IS_DEMO_MODE) { this.resetDemoSession(); return; }
    const seed = getSeedData();
    if (USE_FIREBASE && firestoreDb) {
      await firestoreDb.collection('settings').doc('main').set(seed.settings);
      for (const col of COLLECTIONS) {
        for (const item of seed[col]) {
          await firestoreDb.collection(col).doc(item.id).set(item);
        }
      }
    } else {
      window.appState = seed;
      this.commitLocal();
    }
  }
};

// ============================================================================
// أدوات مساعدة مشتركة
// ============================================================================
function compressImageFile(file, maxWidth = 950, quality = 0.76) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = e => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width;
        let h = img.height;
        if (w > maxWidth) {
          h = Math.round((h * maxWidth) / w);
          w = maxWidth;
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function getSubjectMeta(subjectName) {
  const found = (window.appState.settings.subjects || []).find(s => s.name === subjectName);
  if (found) {
    return {
      icon: found.icon || '📘',
      classes: COLOR_BADGE_MAP[found.color] || 'bg-slate-100 text-slate-700'
    };
  }
  return { icon: '📘', classes: 'bg-slate-100 text-slate-700' };
}

function renderSubjectBadge(sub) {
  const meta = getSubjectMeta(sub);
  return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold ${meta.classes}">${meta.icon} ${escapeHtml(sub)}</span>`;
}

function renderAvatar(student, sizeClass = 'w-20 h-20 text-2xl') {
  if (student && student.photo) {
    return `<img src="${student.photo}" alt="${escapeHtml(student.name)}" class="${sizeClass} rounded-full object-cover border-4 border-white shadow-md" />`;
  }
  const name = (student && student.name) || 'ب';
  const colorIdx = Math.abs(name.charCodeAt(0)) % AVATAR_GRADIENTS.length;
  return `<div class="${sizeClass} rounded-full bg-gradient-to-br ${AVATAR_GRADIENTS[colorIdx]} text-white font-black flex items-center justify-center border-4 border-white shadow-md">${escapeHtml(name.trim().charAt(0))}</div>`;
}

function renderBrandLogoHTML(sizeClass = 'w-10 h-10 text-lg') {
  const logo = window.appState.settings.logo;
  if (logo) {
    return `<img src="${logo}" alt="Logo" class="${sizeClass} rounded-2xl object-cover shadow-md border border-slate-100" />`;
  }
  return `<div class="${sizeClass} rounded-2xl brand-gradient text-white flex items-center justify-center font-black shadow-md"><i class="fa-solid fa-star"></i></div>`;
}

function showToast(msg) {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.className = 'hidden fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl text-xs sm:text-sm font-extrabold max-w-[90vw] text-center';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => t.classList.add('hidden'), 3000);
}

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('hidden');
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('hidden');
}

function openLightbox(src) {
  if (!src) return;
  let lb = document.getElementById('lightboxModal');
  if (!lb) {
    lb = document.createElement('div');
    lb.id = 'lightboxModal';
    lb.className = 'hidden fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4';
    lb.onclick = () => closeModal('lightboxModal');
    lb.innerHTML = `
      <button onclick="closeModal('lightboxModal')" class="fixed top-5 left-5 w-11 h-11 rounded-full bg-white text-slate-900 font-black text-lg shadow-lg">✕</button>
      <img id="lightboxImg" src="" alt="تكبير الصورة" class="max-w-full max-h-[85vh] rounded-2xl shadow-2xl" onclick="event.stopPropagation()" />
    `;
    document.body.appendChild(lb);
  }
  document.getElementById('lightboxImg').src = src;
  openModal('lightboxModal');
}

function openHwLightbox(hwId) {
  const hw = window.appState.homeworks.find(h => h.id === hwId);
  if (hw && hw.submissionPhoto) openLightbox(hw.submissionPhoto);
}

function openResourceLightbox(resId) {
  const r = window.appState.resources.find(x => x.id === resId);
  if (r && r.imageData) openLightbox(r.imageData);
}

function openLessonLightbox(lsId) {
  const ls = window.appState.lessons.find(x => x.id === lsId);
  if (ls && ls.imageData) openLightbox(ls.imageData);
}

// ============================================================================
// تنبيهات تليجرام الفورية وتنسيق أرقام الواتساب
// ============================================================================
function formatEgyptWaPhone(rawPhone = '') {
  let digits = String(rawPhone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0020')) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = '2' + digits;
  else if (!digits.startsWith('20') && digits.length === 10) digits = '20' + digits;
  return digits;
}

async function sendTelegramAlert(text, { force = false } = {}) {
  if (window.IS_DEMO_MODE) return { ok: false, skipped: 'demo' };
  try {
    const s = window.appState?.settings || {};
    if (!force && s.telegramAlerts === false) return { ok: false, skipped: true };
    const url = (s.telegramProxyUrl || 'https://azwetna-alerts.ghamdy82.workers.dev').trim();
    if (!url) return { ok: false, skipped: true };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    return { ok: res.ok, status: res.status };
  } catch (err) {
    console.warn('Telegram alert skipped:', err?.message || err);
    return { ok: false, error: err?.message || 'network' };
  }
}

// ============================================================================
// توحيد مرفقات الحصة (دعم المرفقات المتعددة + التوافق الكامل مع الحصص القديمة)
// ============================================================================
function getLessonAttachments(ls) {
  if (!ls) return [];
  if (Array.isArray(ls.attachments)) {
    return ls.attachments;
  }
  // تحويل تلقائي للحصص القديمة بدون تعديل قاعدة البيانات
  const list = [];
  if (ls.pdfData) {
    list.push({
      id: 'legacy_pdf_' + ls.id,
      type: 'pdf',
      title: (ls.pdfName || `ملزمة ${ls.subject || 'الدرس'}`).replace(/\.pdf$/i, ''),
      fileName: ls.pdfName || `ملزمة_${ls.subject || 'الدرس'}.pdf`,
      inlineData: ls.pdfData
    });
  }
  const videoSource = ls.videoUrl || (extractYouTubeId(ls.resourceUrl || '') ? ls.resourceUrl : '');
  if (videoSource) {
    list.push({
      id: 'legacy_vid_' + ls.id,
      type: extractYouTubeId(videoSource) ? 'video' : 'link',
      title: ls.title || 'فيديو الحصة',
      url: videoSource
    });
  }
  const extPdfLink = ls.pdfUrl || (!extractYouTubeId(ls.resourceUrl || '') && ls.resourceUrl && ls.resourceUrl !== videoSource ? ls.resourceUrl : '');
  if (extPdfLink) {
    list.push({
      id: 'legacy_link_' + ls.id,
      type: 'link',
      title: 'ملزمة / رابط الحصة',
      url: extPdfLink
    });
  }
  if (ls.imageData) {
    list.push({
      id: 'legacy_img_' + ls.id,
      type: 'image',
      title: `ورقة ${ls.subject || 'الحصة'}`,
      fileName: `ورقة_${ls.subject || 'الحصة'}.jpg`,
      inlineData: ls.imageData
    });
  }
  return list;
}

function summarizeLessonAttachments(ls) {
  const atts = getLessonAttachments(ls);
  const counts = { pdf: 0, video: 0, image: 0, link: 0 };
  atts.forEach(a => {
    if (a.type === 'pdf') counts.pdf++;
    else if (a.type === 'video') counts.video++;
    else if (a.type === 'image') counts.image++;
    else counts.link++;
  });
  return { total: atts.length, counts, atts };
}

// ============================================================================
// شريط النسخة التجريبية للعرض (Demo Ribbon)
// ============================================================================
window.mountDemoBanner = function () {
  if (!window.IS_DEMO_MODE || document.getElementById('demoModeRibbon')) return;
  const isAdminPage = /admin\.html/i.test(window.location.pathname);
  const switchHref = isAdminPage ? 'index.html?demo=1' : 'admin.html?demo=1';
  const switchLabel = isAdminPage ? '👧👦 معاينة صفحة الأمهات والأبطال' : '👑 جرّبي لوحة تحكم المعلمة (كود: 1234)';

  const bar = document.createElement('div');
  bar.id = 'demoModeRibbon';
  bar.className = 'bg-gradient-to-l from-indigo-700 via-purple-700 to-sky-700 text-white text-xs font-extrabold px-3 py-2 shadow-md relative z-50';
  bar.innerHTML = `
    <div class="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <span class="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">DEMO</span>
        <span>نسخة تجريبية للعرض فقط — جرّبي كل المميزات بحرية بدون التأثير على البيانات الحقيقية ✨</span>
      </div>
      <div class="flex items-center gap-2">
        <a href="${switchHref}" class="px-3 py-1 rounded-xl bg-white text-indigo-900 hover:bg-amber-50 text-[11px] font-black shadow-sm transition">${switchLabel}</a>
        <button type="button" onclick="window.DB.resetDemoSession()" class="px-2.5 py-1 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold transition">🔄 إعادة ضبط</button>
      </div>
    </div>
  `;
  document.body.prepend(bar);
};

// ============================================================================
// محرك تثبيت التطبيق على الموبايل (PWA Install — Android / Desktop / iOS)
// ============================================================================
(function () {
  let deferredInstallPrompt = null;
  const isStandalone = () =>
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(window.navigator.userAgent || '');

  function updateInstallButtonsVisibility() {
    const installed = isStandalone();
    document.querySelectorAll('.pwa-install-btn').forEach(btn => {
      if (installed) {
        btn.classList.add('hidden');
      } else if (deferredInstallPrompt || isIOS()) {
        btn.classList.remove('hidden');
      }
    });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    updateInstallButtonsVisibility();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    updateInstallButtonsVisibility();
    if (typeof showToast === 'function') showToast('تم تثبيت تطبيق سهل وبسيط على جهازك بنجاح 🎉📲');
  });

  window.addEventListener('DOMContentLoaded', () => {
    updateInstallButtonsVisibility();
  });

  function showManualInstallGuide() {
    let modal = document.getElementById('pwaInstallGuideModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'pwaInstallGuideModal';
      modal.className = 'hidden fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4';
      modal.onclick = () => closeModal('pwaInstallGuideModal');
      modal.innerHTML = `
        <div class="bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-md p-6 shadow-2xl space-y-4 relative" onclick="event.stopPropagation()">
          <button type="button" onclick="closeModal('pwaInstallGuideModal')" class="absolute top-4 left-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-rose-100 text-slate-600 font-black">✕</button>
          <div class="flex items-center gap-3">
            <img src="icons/icon-192.png" alt="سهل وبسيط" class="w-12 h-12 rounded-2xl shadow-md" />
            <div>
              <h3 class="text-lg font-black text-slate-900">📲 تثبيت التطبيق على الموبايل</h3>
              <p class="text-xs text-slate-500 font-bold">هيظهر بأيقونة مستقلة زي أي تطبيق على شاشتك!</p>
            </div>
          </div>
          <div id="pwaGuideSteps" class="bg-sky-50/70 border border-sky-200 rounded-2xl p-4 text-xs sm:text-sm font-bold text-slate-700 space-y-2 leading-relaxed"></div>
          <button type="button" onclick="closeModal('pwaInstallGuideModal')" class="w-full py-3 rounded-2xl brand-gradient text-white font-black text-sm shadow-md">فهمت، شكراً ✨</button>
        </div>
      `;
      document.body.appendChild(modal);
    }

    const stepsEl = document.getElementById('pwaGuideSteps');
    if (isIOS()) {
      stepsEl.innerHTML = `
        <div>1️⃣ اضغطي على زر <b>المشاركة (Share ⬆️)</b> الموجود في أسفل متصفح Safari.</div>
        <div>2️⃣ انزلي لتحت واختاري <b>«إضافة إلى الشاشة الرئيسية» (Add to Home Screen)</b>.</div>
        <div>3️⃣ اضغطي <b>إضافة (Add)</b> — وهتلاقي تطبيق «سهل وبسيط» نزل على موبايلك فوراً 🌟</div>
      `;
    } else {
      stepsEl.innerHTML = `
        <div>1️⃣ اضغطي على الثلاث نقط <b>(⋮)</b> فوق في متصفح Chrome.</div>
        <div>2️⃣ اختاري <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية» (Install app)</b>.</div>
        <div>3️⃣ اضغطي <b>تثبيت</b> — وهينزل على موبايلك كأيقونة تطبيق جاهزة على طول 🌟</div>
      `;
    }
    openModal('pwaInstallGuideModal');
  }

  window.triggerAppInstall = async function () {
    if (isStandalone()) {
      if (typeof showToast === 'function') showToast('التطبيق مثبّت بالفعل على جهازك ✅');
      return;
    }
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      if (choice && choice.outcome === 'accepted') {
        deferredInstallPrompt = null;
        updateInstallButtonsVisibility();
      }
    } else {
      showManualInstallGuide();
    }
  };
})();
