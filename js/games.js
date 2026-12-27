// ============================================================================
// سهل وبسيط — ملعب الأبطال التفاعلي (بنك التحديات الجاهز + ألعاب الصور والتوصيل + السبورة المنقّطة)
// ============================================================================

function toArabicDigits(val) {
  const map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(val).replace(/\d/g, d => map[Number(d)]);
}

const MATH_NUMBERS_LIST = [
  { count: 1, emoji: '🍎', arName: 'واحد', enName: 'One' },
  { count: 2, emoji: '⭐', arName: 'اثنان', enName: 'Two' },
  { count: 3, emoji: '🎈', arName: 'ثلاثة', enName: 'Three' },
  { count: 4, emoji: '🍓', arName: 'أربعة', enName: 'Four' },
  { count: 5, emoji: '🦋', arName: 'خمسة', enName: 'Five' },
  { count: 6, emoji: '⚽', arName: 'ستة', enName: 'Six' },
  { count: 7, emoji: '🌸', arName: 'سبعة', enName: 'Seven' },
  { count: 8, emoji: '🐟', arName: 'ثمانية', enName: 'Eight' },
  { count: 9, emoji: '🍌', arName: 'تسعة', enName: 'Nine' },
  { count: 10, emoji: '🚗', arName: 'عشرة', enName: 'Ten' },
  { count: 11, emoji: '🐣', arName: 'أحد عشر', enName: 'Eleven' },
  { count: 12, emoji: '🍬', arName: 'اثنا عشر', enName: 'Twelve' },
  { count: 13, emoji: '🧁', arName: 'ثلاثة عشر', enName: 'Thirteen' },
  { count: 14, emoji: '🌼', arName: 'أربعة عشر', enName: 'Fourteen' },
  { count: 15, emoji: '🐝', arName: 'خمسة عشر', enName: 'Fifteen' },
  { count: 16, emoji: '🍒', arName: 'ستة عشر', enName: 'Sixteen' },
  { count: 17, emoji: '🍩', arName: 'سبعة عشر', enName: 'Seventeen' },
  { count: 18, emoji: '✏️', arName: 'ثمانية عشر', enName: 'Eighteen' },
  { count: 19, emoji: '🎁', arName: 'تسعة عشر', enName: 'Nineteen' },
  { count: 20, emoji: '🚀', arName: 'عشرون', enName: 'Twenty' }
];

const GAME_BANK = {
  ar: [
    { key: 'أ', label: 'ألف (أ)', words: [{ w: 'أسد', e: '🦁' }, { w: 'أرنب', e: '🐰' }, { w: 'أناناس', e: '🍍' }] },
    { key: 'ب', label: 'باء (ب)', words: [{ w: 'بطة', e: '🦆' }, { w: 'بيت', e: '🏠' }, { w: 'بقرة', e: '🐄' }] },
    { key: 'ت', label: 'تاء (ت)', words: [{ w: 'تفاحة', e: '🍎' }, { w: 'تاج', e: '👑' }, { w: 'تمساح', e: '🐊' }] },
    { key: 'ث', label: 'ثاء (ث)', words: [{ w: 'ثعلب', e: '🦊' }, { w: 'ثعبان', e: '🐍' }, { w: 'ثلج', e: '❄️' }] },
    { key: 'ج', label: 'جيم (ج)', words: [{ w: 'جمل', e: '🐪' }, { w: 'جزر', e: '🥕' }, { w: 'جرس', e: '🔔' }] },
    { key: 'ح', label: 'حاء (ح)', words: [{ w: 'حصان', e: '🐴' }, { w: 'حوت', e: '🐳' }, { w: 'حمامة', e: '🕊️' }] },
    { key: 'خ', label: 'خاء (خ)', words: [{ w: 'خروف', e: '🐑' }, { w: 'خبز', e: '🍞' }, { w: 'خيمة', e: '⛺' }] },
    { key: 'د', label: 'دال (د)', words: [{ w: 'دب', e: '🐻' }, { w: 'ديك', e: '🐓' }, { w: 'دراجة', e: '🚲' }] },
    { key: 'ذ', label: 'ذال (ذ)', words: [{ w: 'ذرة', e: '🌽' }, { w: 'ذئب', e: '🐺' }, { w: 'ذهب', e: '🪙' }] },
    { key: 'ر', label: 'راء (ر)', words: [{ w: 'رمان', e: '🍎' }, { w: 'ريشة', e: '🪶' }, { w: 'رجل آلي', e: '🤖' }] },
    { key: 'ز', label: 'زاي (ز)', words: [{ w: 'زرافة', e: '🦒' }, { w: 'زهرة', e: '🌸' }, { w: 'زيتون', e: '🫒' }] },
    { key: 'س', label: 'سين (س)', words: [{ w: 'سمكة', e: '🐟' }, { w: 'سيارة', e: '🚗' }, { w: 'ساعة', e: '⏰' }] },
    { key: 'ش', label: 'شين (ش)', words: [{ w: 'شمس', e: '☀️' }, { w: 'شجرة', e: '🌳' }, { w: 'شمعة', e: '🕯️' }] },
    { key: 'ص', label: 'صاد (ص)', words: [{ w: 'صاروخ', e: '🚀' }, { w: 'صقر', e: '🦅' }, { w: 'صندوق', e: '📦' }] },
    { key: 'ض', label: 'ضاد (ض)', words: [{ w: 'ضفدع', e: '🐸' }, { w: 'ضرس', e: '🦷' }, { w: 'ضابط', e: '👮' }] },
    { key: 'ط', label: 'طاء (ط)', words: [{ w: 'طائرة', e: '✈️' }, { w: 'طماطم', e: '🍅' }, { w: 'طاووس', e: '🦚' }] },
    { key: 'ظ', label: 'ظاء (ظ)', words: [{ w: 'ظرف', e: '✉️' }, { w: 'ظبي', e: '🦌' }, { w: 'ظل', e: '👤' }] },
    { key: 'ع', label: 'عين (ع)', words: [{ w: 'عنب', e: '🍇' }, { w: 'عصفور', e: '🐦' }, { w: 'عسل', e: '🍯' }] },
    { key: 'غ', label: 'غين (غ)', words: [{ w: 'غزالة', e: '🦌' }, { w: 'غراب', e: '🐦‍⬛' }, { w: 'غيمة', e: '☁️' }] },
    { key: 'ف', label: 'فاء (ف)', words: [{ w: 'فيل', e: '🐘' }, { w: 'فراشة', e: '🦋' }, { w: 'فراولة', e: '🍓' }] },
    { key: 'ق', label: 'قاف (ق)', words: [{ w: 'قمر', e: '🌙' }, { w: 'قطة', e: '🐱' }, { w: 'قلم', e: '✏️' }] },
    { key: 'ك', label: 'كاف (ك)', words: [{ w: 'كلب', e: '🐶' }, { w: 'كتاب', e: '📖' }, { w: 'كرة', e: '⚽' }] },
    { key: 'ل', label: 'لام (ل)', words: [{ w: 'ليمون', e: '🍋' }, { w: 'لعبة', e: '🧸' }, { w: 'لحم', e: '🥩' }] },
    { key: 'م', label: 'ميم (م)', words: [{ w: 'موز', e: '🍌' }, { w: 'مفتاح', e: '🔑' }, { w: 'مركب', e: '⛵' }] },
    { key: 'ن', label: 'نون (ن)', words: [{ w: 'نحلة', e: '🐝' }, { w: 'نجمة', e: '⭐' }, { w: 'نمر', e: '🐯' }] },
    { key: 'هـ', label: 'هاء (هـ)', words: [{ w: 'هدية', e: '🎁' }, { w: 'هلال', e: '🌙' }, { w: 'هاتف', e: '📱' }] },
    { key: 'و', label: 'واو (و)', words: [{ w: 'وردة', e: '🌹' }, { w: 'ولد', e: '👦' }, { w: 'ورقة', e: '🍃' }] },
    { key: 'ي', label: 'ياء (ي)', words: [{ w: 'يد', e: '✋' }, { w: 'يقطين', e: '🎃' }, { w: 'يمامة', e: '🕊️' }] }
  ],
  en: [
    { key: 'A', label: 'Letter A', words: [{ w: 'Apple', e: '🍎' }, { w: 'Ant', e: '🐜' }, { w: 'Airplane', e: '✈️' }] },
    { key: 'B', label: 'Letter B', words: [{ w: 'Ball', e: '⚽' }, { w: 'Bear', e: '🐻' }, { w: 'Banana', e: '🍌' }] },
    { key: 'C', label: 'Letter C', words: [{ w: 'Cat', e: '🐱' }, { w: 'Car', e: '🚗' }, { w: 'Cake', e: '🎂' }] },
    { key: 'D', label: 'Letter D', words: [{ w: 'Dog', e: '🐶' }, { w: 'Duck', e: '🦆' }, { w: 'Drum', e: '🥁' }] },
    { key: 'E', label: 'Letter E', words: [{ w: 'Elephant', e: '🐘' }, { w: 'Egg', e: '🥚' }, { w: 'Eye', e: '👁️' }] },
    { key: 'F', label: 'Letter F', words: [{ w: 'Fish', e: '🐟' }, { w: 'Frog', e: '🐸' }, { w: 'Flower', e: '🌸' }] },
    { key: 'G', label: 'Letter G', words: [{ w: 'Grapes', e: '🍇' }, { w: 'Giraffe', e: '🦒' }, { w: 'Gift', e: '🎁' }] },
    { key: 'H', label: 'Letter H', words: [{ w: 'House', e: '🏠' }, { w: 'Horse', e: '🐴' }, { w: 'Hat', e: '👒' }] },
    { key: 'I', label: 'Letter I', words: [{ w: 'Ice Cream', e: '🍦' }, { w: 'Igloo', e: '🧊' }, { w: 'Island', e: '🏝️' }] },
    { key: 'J', label: 'Letter J', words: [{ w: 'Juice', e: '🧃' }, { w: 'Jellyfish', e: '🪼' }, { w: 'Jacket', e: '🧥' }] },
    { key: 'K', label: 'Letter K', words: [{ w: 'Key', e: '🔑' }, { w: 'King', e: '👑' }, { w: 'Kite', e: '🪁' }] },
    { key: 'L', label: 'Letter L', words: [{ w: 'Lion', e: '🦁' }, { w: 'Lemon', e: '🍋' }, { w: 'Leaf', e: '🍃' }] },
    { key: 'M', label: 'Letter M', words: [{ w: 'Moon', e: '🌙' }, { w: 'Monkey', e: '🐵' }, { w: 'Milk', e: '🥛' }] },
    { key: 'N', label: 'Letter N', words: [{ w: 'Nose', e: '👃' }, { w: 'Nest', e: '🪺' }, { w: 'Nut', e: '🥜' }] },
    { key: 'O', label: 'Letter O', words: [{ w: 'Orange', e: '🍊' }, { w: 'Octopus', e: '🐙' }, { w: 'Owl', e: '🦉' }] },
    { key: 'P', label: 'Letter P', words: [{ w: 'Panda', e: '🐼' }, { w: 'Pizza', e: '🍕' }, { w: 'Pencil', e: '✏️' }] },
    { key: 'Q', label: 'Letter Q', words: [{ w: 'Queen', e: '👸' }, { w: 'Question', e: '❓' }] },
    { key: 'R', label: 'Letter R', words: [{ w: 'Rabbit', e: '🐰' }, { w: 'Rocket', e: '🚀' }, { w: 'Rose', e: '🌹' }] },
    { key: 'S', label: 'Letter S', words: [{ w: 'Sun', e: '☀️' }, { w: 'Star', e: '⭐' }, { w: 'Strawberry', e: '🍓' }] },
    { key: 'T', label: 'Letter T', words: [{ w: 'Tiger', e: '🐯' }, { w: 'Tree', e: '🌳' }, { w: 'Train', e: '🚂' }] },
    { key: 'U', label: 'Letter U', words: [{ w: 'Umbrella', e: '☂️' }, { w: 'Unicorn', e: '🦄' }] },
    { key: 'V', label: 'Letter V', words: [{ w: 'Van', e: '🚐' }, { w: 'Violin', e: '🎻' }, { w: 'Volcano', e: '🌋' }] },
    { key: 'W', label: 'Letter W', words: [{ w: 'Whale', e: '🐳' }, { w: 'Watermelon', e: '🍉' }, { w: 'Watch', e: '⌚' }] },
    { key: 'X', label: 'Letter X', words: [{ w: 'Xylophone', e: '🎹' }, { w: 'X-Ray', e: '🩻' }] },
    { key: 'Y', label: 'Letter Y', words: [{ w: 'Yacht', e: '⛵' }, { w: 'Yarn', e: '🧶' }, { w: 'Yo-Yo', e: '🪀' }] },
    { key: 'Z', label: 'Letter Z', words: [{ w: 'Zebra', e: '🦓' }, { w: 'Zipper', e: '🤐' }] }
  ],
  ar_math: MATH_NUMBERS_LIST.map(n => ({
    key: toArabicDigits(n.count),
    label: `رقم ${toArabicDigits(n.count)}`,
    count: n.count,
    emoji: n.emoji,
    arName: n.arName
  })),
  en_math: MATH_NUMBERS_LIST.map(n => ({
    key: String(n.count),
    label: `Number ${n.count}`,
    count: n.count,
    emoji: n.emoji,
    enName: n.enName,
    arName: n.arName
  }))
};

// ============================================================================
// مؤثرات صوتية مبهجة بالـ Web Audio API + احتفالية النجوم (بدون ملفات خارجية)
// ============================================================================
let _swbAudioCtx = null;

window.playGameSound = function (type) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!_swbAudioCtx) _swbAudioCtx = new AudioCtx();
    if (_swbAudioCtx.state === 'suspended') _swbAudioCtx.resume();

    const now = _swbAudioCtx.currentTime;
    const playTone = (freq, start, dur, wave = 'sine', vol = 0.14) => {
      const osc = _swbAudioCtx.createOscillator();
      const gain = _swbAudioCtx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(vol, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(gain);
      gain.connect(_swbAudioCtx.destination);
      osc.start(start);
      osc.stop(start + dur);
    };

    if (type === 'correct') {
      playTone(523.25, now, 0.14, 'triangle', 0.16);
      playTone(659.25, now + 0.1, 0.22, 'triangle', 0.16);
    } else if (type === 'wrong') {
      playTone(260, now, 0.16, 'sine', 0.12);
      playTone(210, now + 0.12, 0.18, 'sine', 0.1);
    } else if (type === 'win') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        playTone(f, now + idx * 0.11, 0.28, 'triangle', 0.17);
      });
    }
  } catch (_) {}
};

window.launchStarConfetti = function () {
  const emojis = ['⭐', '🌟', '🎉', '✨', '🏆', '🎈'];
  for (let i = 0; i < 24; i++) {
    const el = document.createElement('div');
    el.className = 'swb-confetti-piece';
    el.textContent = emojis[i % emojis.length];
    el.style.left = (Math.random() * 94 + 3) + 'vw';
    el.style.animationDelay = (Math.random() * 0.55) + 's';
    el.style.animationDuration = (1.6 + Math.random() * 1.1) + 's';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }
};

function shuffleArr(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ============================================================================
// تسجيل نتيجة حل التحدي + منح النجوم أوتوماتيك (مرة واحدة فقط لكل طفل/تحدي)
// ============================================================================
window.recordChallengeCompletion = async function (challengeId, studentId, score, total, skipTelegram = false) {
  const ch = (window.appState.challenges || []).find(c => c.id === challengeId);
  const st = (window.appState.students || []).find(s => s.id === studentId);
  if (!ch || !st) return { alreadyCompleted: false, starsAwarded: 0 };

  const prevResults = { ...(ch.results || {}) };
  const alreadyCompleted = Boolean(prevResults[studentId]);
  const reward = alreadyCompleted ? 0 : (Number(ch.starsReward) || 2);

  prevResults[studentId] = {
    score,
    total,
    starsAwarded: alreadyCompleted ? (prevResults[studentId].starsAwarded || 0) : reward,
    completedAt: Date.now()
  };

  await window.DB.update('challenges', challengeId, { results: prevResults });

  if (!alreadyCompleted && reward > 0) {
    await window.DB.update('students', studentId, { stars: (st.stars || 0) + reward });
    await window.DB.set('notifications', genId('nt'), {
      studentId,
      type: 'star',
      title: `🏆 أحسنت في تحدي «${ch.title}»!`,
      message: `بطلنا ${st.name} خلّص التحدي بنتيجة ${score}/${total} وكسب +${reward} ⭐`,
      read: false,
      createdAt: Date.now()
    });
  }

  if (!skipTelegram && !alreadyCompleted && typeof sendTelegramAlert === 'function') {
    sendTelegramAlert(
      `🎮 بطل خلّص تحدي تفاعلي في «${window.appState.settings.siteName}»!\n` +
      `👧👦 البطل: ${st.name}\n` +
      `🏆 التحدي: ${ch.title}\n` +
      `✅ النتيجة: ${score} من ${total} (+${reward} ⭐)`
    );
  }

  return { alreadyCompleted, starsAwarded: reward };
};

// ============================================================================
// أولاً: لوحة تحكم المعلمة — إنشاء التحديات من البنك الجاهز أو المخصص
// ============================================================================
let adminGameBuilderMode = 'bank'; // 'bank' | 'trace' | 'custom'
let adminBankCat = 'ar'; // 'ar' | 'en' | 'num'
let adminSelectedBankKey = 'د';
let adminBankGameType = 'quiz'; // 'quiz' | 'match' | 'trace'
let adminCustomQuizDraft = [];
let adminCustomMatchDraft = [];
let gamesStudentsRenderedKey = '';

window.renderAdminGamesTab = function () {
  const students = window.appState.students || [];
  const subs = window.appState.settings.subjects || [];

  const key = students.map(s => s.id + ':' + s.name).join('|');
  const targetBox = document.getElementById('gameTargetStudentsList');
  if (targetBox && (key !== gamesStudentsRenderedKey || !targetBox.innerHTML.trim())) {
    targetBox.innerHTML = [
      `<label class="pill-check cursor-pointer">
        <input type="checkbox" name="gameTarget" value="all" checked onchange="handleGameTargetAllToggle(this)" class="hidden" />
        <span class="inline-block px-3.5 py-2 rounded-2xl border border-slate-300 bg-white text-slate-700 text-xs font-extrabold transition">🌟 كل الأبطال</span>
      </label>`,
      ...students.map(st => `
        <label class="pill-check cursor-pointer">
          <input type="checkbox" name="gameTarget" value="${st.id}" onchange="handleGameTargetSingleToggle()" class="hidden" />
          <span class="inline-block px-3.5 py-2 rounded-2xl border border-slate-300 bg-white text-slate-700 text-xs font-extrabold transition">${escapeHtml(st.name)}</span>
        </label>
      `)
    ].join('');
    gamesStudentsRenderedKey = key;
  }

  ['traceSubjectSelect', 'customGameSubjectSelect'].forEach(selId => {
    const sel = document.getElementById(selId);
    if (!sel) return;
    const prev = sel.value;
    sel.innerHTML = subs.map(s => `<option value="${escapeHtml(s.name)}">${s.icon || '📘'} ${escapeHtml(s.name)}</option>`).join('');
    if (prev && subs.some(s => s.name === prev)) sel.value = prev;
  });

  renderBankPickerGrid();
  renderCustomQuizDraftList();
  renderCustomMatchDraftList();
  renderAdminChallengesList();
};

window.handleGameTargetAllToggle = function (allBox) {
  if (allBox.checked) {
    document.querySelectorAll('input[name="gameTarget"]:not([value="all"])').forEach(b => b.checked = false);
  }
};

window.handleGameTargetSingleToggle = function () {
  const singles = Array.from(document.querySelectorAll('input[name="gameTarget"]:not([value="all"])'));
  const anySingle = singles.some(b => b.checked);
  const allBox = document.querySelector('input[name="gameTarget"][value="all"]');
  if (allBox) allBox.checked = !anySingle;
};

function getSelectedGameTargets() {
  const checked = Array.from(document.querySelectorAll('input[name="gameTarget"]:checked')).map(c => c.value);
  return checked.length ? checked : ['all'];
}

window.switchGameBuilderMode = function (mode) {
  adminGameBuilderMode = mode;
  document.querySelectorAll('.gmode-btn').forEach(btn => {
    const active = btn.dataset.gmode === mode;
    btn.className = active
      ? 'gmode-btn px-3 py-2.5 rounded-xl border-2 border-purple-500 bg-purple-50 text-purple-900 text-xs font-black transition'
      : 'gmode-btn px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-xs font-extrabold transition';
  });
  ['bank', 'trace', 'custom'].forEach(m => {
    const box = document.getElementById('gameBuilder-' + m);
    if (box) box.classList.toggle('hidden', m !== mode);
  });
};

window.selectBankCategory = function (cat) {
  adminBankCat = cat;
  const items = GAME_BANK[cat] || [];
  if (!items.some(i => i.key === adminSelectedBankKey)) {
    adminSelectedBankKey = items[0]?.key || '';
  }
  document.querySelectorAll('.bcat-btn').forEach(btn => {
    const active = btn.dataset.bcat === cat;
    btn.className = active
      ? 'bcat-btn px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-extrabold transition'
      : 'bcat-btn px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold transition';
  });
  renderBankPickerGrid();
};

window.selectBankItem = function (key) {
  adminSelectedBankKey = key;
  renderBankPickerGrid();
};

window.selectBankGameType = function (gtype) {
  adminBankGameType = gtype;
  const qWrap = document.getElementById('gameQuestionCountWrap');
  if (qWrap) qWrap.classList.toggle('hidden', gtype !== 'quiz');
  document.querySelectorAll('.bgtype-btn').forEach(btn => {
    const active = btn.dataset.bgtype === gtype;
    btn.className = active
      ? 'bgtype-btn px-3 py-2.5 rounded-xl border-2 border-emerald-500 bg-emerald-50 text-emerald-900 text-xs font-black transition'
      : 'bgtype-btn px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-extrabold transition';
  });
};

function renderBankPickerGrid() {
  const grid = document.getElementById('bankItemsGrid');
  const previewEl = document.getElementById('bankSelectedPreview');
  if (!grid) return;

  const items = GAME_BANK[adminBankCat] || [];
  grid.innerHTML = items.map(item => {
    const active = item.key === adminSelectedBankKey;
    const sampleEmoji = item.emoji || item.words?.[0]?.e || '⭐';
    return `
      <button type="button" onclick="selectBankItem('${escapeHtml(item.key)}')" class="p-2 rounded-xl border text-center transition ${active ? 'border-purple-600 bg-purple-600 text-white shadow-md scale-105' : 'border-slate-200 bg-white hover:bg-purple-50 text-slate-800'}">
        <div class="text-lg font-black leading-none">${escapeHtml(item.key)}</div>
        <div class="text-xs mt-1">${sampleEmoji}</div>
      </button>
    `;
  }).join('');

  const cur = items.find(i => i.key === adminSelectedBankKey);
  if (previewEl && cur) {
    if (adminBankCat === 'ar_math') {
      const visual = cur.count <= 10 ? cur.emoji.repeat(cur.count) : `${cur.emoji.repeat(10)} + ${toArabicDigits(cur.count - 10)}`;
      previewEl.innerHTML = `<span class="font-black text-purple-900">حساب عربي — ${escapeHtml(cur.label)} (${cur.arName}):</span> ${visual} • شامل العدّ والجمع والطرح والأكبر والأصغر بالعربي!`;
    } else if (adminBankCat === 'en_math') {
      const visual = cur.count <= 10 ? cur.emoji.repeat(cur.count) : `${cur.emoji.repeat(10)} + ${cur.count - 10}`;
      previewEl.innerHTML = `<span class="font-black text-purple-900">Math — ${escapeHtml(cur.label)} (${cur.enName}):</span> ${visual} • Includes counting, addition, subtraction & comparison!`;
    } else {
      const wStr = (cur.words || []).map(x => `${x.e} ${x.w}`).join('  •  ');
      previewEl.innerHTML = `<span class="font-black text-purple-900">${escapeHtml(cur.label)}:</span> ${escapeHtml(wStr)}`;
    }
  }
}

function findMatchingSubjectName(cat) {
  const subs = (window.appState.settings.subjects || []).map(s => s.name);
  if (cat === 'ar') return subs.find(s => s.includes('عرب')) || subs[0] || 'عربي';
  if (cat === 'en') return subs.find(s => s.includes('إنجليز') || s.toLowerCase().includes('eng')) || subs[0] || 'إنجليزي';
  if (cat === 'ar_math') return subs.find(s => s.includes('حساب')) || subs.find(s => s.includes('ماث')) || subs[0] || 'حساب';
  return subs.find(s => s.includes('ماث') || s.toLowerCase().includes('math')) || subs.find(s => s.includes('حساب')) || subs[0] || 'ماث';
}

function makeUniqueNumChoices(correctVal, maxVal = 20) {
  const set = new Set([correctVal]);
  const deltas = shuffleArr([-3, -2, -1, 1, 2, 3, 4, -4, 5]);
  for (const d of deltas) {
    if (set.size >= 3) break;
    const cand = correctVal + d;
    if (cand >= 0 && cand <= Math.max(maxVal, correctVal + 4)) set.add(cand);
  }
  while (set.size < 3) set.add(set.size + correctVal + 1);
  return Array.from(set);
}

function buildAutoBankChallenge(cat, key, gtype, qCount = 5) {
  const list = GAME_BANK[cat] || [];
  const item = list.find(x => x.key === key) || list[0];
  if (!item) return null;

  const subject = findMatchingSubjectName(cat);
  const others = shuffleArr(list.filter(x => x.key !== item.key));
  const targetQCount = Math.max(3, Math.min(7, parseInt(qCount, 10) || 5));

  if (gtype === 'trace') {
    const bgMap = { ar: 'arabic-bg', en: 'english-bg', ar_math: 'math-bg', en_math: 'math-bg' };
    return {
      type: 'trace',
      subject,
      title: `كتابة ${item.label}`,
      traceText: item.key,
      boardBg: bgMap[cat] || 'arabic-bg'
    };
  }

  // ==================== MATH (ARABIC ١-٢٠ & ENGLISH 1-20) ====================
  if (cat === 'ar_math' || cat === 'en_math') {
    const isAr = cat === 'ar_math';
    const fmt = (n) => isAr ? toArabicDigits(n) : String(n);
    const n = item.count;

    if (gtype === 'match') {
      const sample = [item, ...others.slice(0, 3)];
      const pairs = sample.map(x => ({
        left: fmt(x.count),
        right: x.count <= 7
          ? x.emoji.repeat(x.count)
          : (isAr ? `${x.emoji} × ${fmt(x.count)} (${x.arName})` : `${x.emoji} × ${x.count} (${x.enName})`)
      }));
      return {
        type: 'match',
        subject,
        title: isAr ? `وصّل الأرقام العربي (${item.label} وأصحابه) 🧩` : `Match Numbers (${item.label} & Friends) 🧩`,
        pairs
      };
    }

    // Build rich pool of up to 7 varied math questions (counting + identity + addition + subtraction + next/prev + compare)
    const pool = [];
    const distA = others[0];
    const distB = others[1];
    const distC = others[2];

    // Q1: Count visual items (or grouped tens + ones for >10)
    const countVisual = n <= 10
      ? item.emoji.repeat(n)
      : `${item.emoji.repeat(10)}\n${item.emoji.repeat(n - 10)}`;
    pool.push({
      prompt: isAr
        ? `عِدّ معايا يا بطل! كم عدد الصور دي؟\n${countVisual}`
        : `Count carefully! How many are there?\n${countVisual}`,
      options: shuffleArr(makeUniqueNumChoices(n, 20).map(val => ({
        label: fmt(val), emoji: '🔢', isCorrect: val === n
      })))
    });

    // Q2: Identify number by name
    pool.push({
      prompt: isAr
        ? `أين ${item.label} (${item.arName})؟`
        : `Tap on ${item.label} (${item.enName}):`,
      options: shuffleArr([
        { label: fmt(n), emoji: '⭐', isCorrect: true },
        { label: fmt(distA.count), emoji: '⭐', isCorrect: false },
        { label: fmt(distB.count), emoji: '⭐', isCorrect: false }
      ])
    });

    // Q3: Addition yielding n (or n + small)
    const addA = n >= 2 ? Math.max(1, Math.floor(n / 2)) : 1;
    const addB = n >= 2 ? (n - addA) : 1;
    const addSum = addA + addB;
    pool.push({
      prompt: isAr
        ? `كم ناتج الجمع يا شطور؟\n${fmt(addA)} + ${fmt(addB)} = ؟`
        : `Solve this addition:\n${addA} + ${addB} = ?`,
      options: shuffleArr(makeUniqueNumChoices(addSum, 20).map(val => ({
        label: fmt(val), emoji: '➕', isCorrect: val === addSum
      })))
    });

    // Q4: Subtraction
    const subFrom = Math.min(20, n + (n <= 15 ? 2 : 0));
    const subMinus = subFrom === n ? Math.max(1, Math.min(3, n - 1)) : 2;
    const subAns = subFrom - subMinus;
    pool.push({
      prompt: isAr
        ? `كم ناتج الطرح يا بطل؟\n${fmt(subFrom)} - ${fmt(subMinus)} = ؟`
        : `Solve this subtraction:\n${subFrom} - ${subMinus} = ?`,
      options: shuffleArr(makeUniqueNumChoices(subAns, 20).map(val => ({
        label: fmt(val), emoji: '➖', isCorrect: val === subAns
      })))
    });

    // Q5: What comes NEXT after n?
    const nextNum = n < 20 ? n + 1 : n - 1;
    const nextPrompt = n < 20
      ? (isAr ? `إيه الرقم اللي بيجي بعد «${fmt(n)}» مباشرة؟` : `Which number comes right AFTER ${n}?`)
      : (isAr ? `إيه الرقم اللي قبل «${fmt(n)}» مباشرة؟` : `Which number comes right BEFORE ${n}?`);
    pool.push({
      prompt: nextPrompt,
      options: shuffleArr(makeUniqueNumChoices(nextNum, 21).map(val => ({
        label: fmt(val), emoji: '🚀', isCorrect: val === nextNum
      })))
    });

    // Q6: Greater number comparison
    const cmpNums = shuffleArr([n, distA.count, distC.count]);
    const biggest = Math.max(...cmpNums);
    pool.push({
      prompt: isAr ? `أي رقم هو الأكبر؟ 🏆` : `Which number is the BIGGEST? 🏆`,
      options: cmpNums.map(val => ({
        label: fmt(val), emoji: '🏆', isCorrect: val === biggest
      }))
    });

    // Q7: Second fun addition with n
    const add2B = n <= 15 ? 3 : 1;
    const add2Sum = n + add2B;
    pool.push({
      prompt: isAr
        ? `تحدي الأبطال! كم ناتج:\n${fmt(n)} + ${fmt(add2B)} = ؟`
        : `Champion Bonus! What is:\n${n} + ${add2B} = ?`,
      options: shuffleArr(makeUniqueNumChoices(add2Sum, 25).map(val => ({
        label: fmt(val), emoji: '🌟', isCorrect: val === add2Sum
      })))
    });

    return {
      type: 'quiz',
      subject,
      title: isAr ? `تحدي حساب عربي: ${item.label} 🎯` : `Math Challenge: ${item.label} 🎯`,
      questions: pool.slice(0, targetQCount)
    };
  }

  // ==================== LETTERS (ARABIC أ-ي & ENGLISH A-Z) ====================
  const isAr = cat === 'ar';
  const itemWords = item.words || [{ w: item.key, e: '⭐' }];

  if (gtype === 'match') {
    const sample = [item, ...others.slice(0, 3)];
    const pairs = sample.map(x => ({
      left: x.key,
      right: `${x.words[0].e} ${x.words[0].w}`
    }));
    return {
      type: 'match',
      subject,
      title: isAr ? `لعبة وصّل: حرف ${item.key} وأصحابه 🧩` : `Match ${item.label} & Friends 🧩`,
      pairs
    };
  }

  const pool = [];
  const w1 = itemWords[0];
  const w2 = itemWords[1] || itemWords[0];
  const w3 = itemWords[2] || itemWords[0];

  // Q1: Pick picture starting with this letter (word 1)
  pool.push({
    prompt: isAr
      ? `أي صورة تبدأ بحرف «${item.key}»؟`
      : `Which picture starts with letter "${item.key}"?`,
    options: shuffleArr([
      { label: w1.w, emoji: w1.e, isCorrect: true },
      { label: others[0].words[0].w, emoji: others[0].words[0].e, isCorrect: false },
      { label: others[1].words[0].w, emoji: others[1].words[0].e, isCorrect: false }
    ])
  });

  // Q2: Tap the letter itself
  pool.push({
    prompt: isAr
      ? `اضغط على حرف «${item.label}»:`
      : `Tap on ${item.label}:`,
    options: shuffleArr([
      { label: item.key, emoji: '🌟', isCorrect: true },
      { label: others[2].key, emoji: '🌟', isCorrect: false },
      { label: others[3].key, emoji: '🌟', isCorrect: false }
    ])
  });

  // Q3: Second word starting with this letter
  pool.push({
    prompt: isAr
      ? `صورة تانية تبدأ بحرف «${item.key}»؟`
      : `Find another picture for "${item.key}":`,
    options: shuffleArr([
      { label: w2.w, emoji: w2.e, isCorrect: true },
      { label: others[4].words[0].w, emoji: others[4].words[0].e, isCorrect: false },
      { label: others[5].words[0].w, emoji: others[5].words[0].e, isCorrect: false }
    ])
  });

  // Q4: Reverse question — Which letter does [w1] start with?
  pool.push({
    prompt: isAr
      ? `بأي حرف تبدأ كلمة «${w1.w}» ${w1.e}؟`
      : `Which letter starts the word "${w1.w}" ${w1.e}?`,
    options: shuffleArr([
      { label: item.key, emoji: w1.e, isCorrect: true },
      { label: others[6].key, emoji: '🔤', isCorrect: false },
      { label: others[7].key, emoji: '🔤', isCorrect: false }
    ])
  });

  // Q5: Third word starting with this letter
  pool.push({
    prompt: isAr
      ? `فين الكلمة اللي بتبدأ بحرف «${item.key}»؟`
      : `Which word starts with "${item.key}"?`,
    options: shuffleArr([
      { label: w3.w, emoji: w3.e, isCorrect: true },
      { label: others[8].words[0].w, emoji: others[8].words[0].e, isCorrect: false },
      { label: others[9].words[0].w, emoji: others[9].words[0].e, isCorrect: false }
    ])
  });

  // Q6: Reverse question with word 2
  pool.push({
    prompt: isAr
      ? `الصورة دي (${w2.e} ${w2.w}) بتبدأ بأي حرف؟`
      : `What letter does (${w2.e} ${w2.w}) start with?`,
    options: shuffleArr([
      { label: item.key, emoji: '🎯', isCorrect: true },
      { label: others[10].key, emoji: '🎯', isCorrect: false },
      { label: others[11].key, emoji: '🎯', isCorrect: false }
    ])
  });

  // Q7: Friend letter quick review (keeps kids sharp!)
  const friend = others[12];
  pool.push({
    prompt: isAr
      ? `سؤال مراجعة سريع! أي صورة تبدأ بحرف «${friend.key}»؟`
      : `Quick Review! Which picture starts with "${friend.key}"?`,
    options: shuffleArr([
      { label: friend.words[0].w, emoji: friend.words[0].e, isCorrect: true },
      { label: others[13].words[0].w, emoji: others[13].words[0].e, isCorrect: false },
      { label: others[14].words[0].w, emoji: others[14].words[0].e, isCorrect: false }
    ])
  });

  return {
    type: 'quiz',
    subject,
    title: isAr ? `تحدي حرف ${item.label} 🎯` : `${item.label} Quiz 🎯`,
    questions: pool.slice(0, targetQCount)
  };
}

window.publishBankChallenge = async function () {
  const qCount = parseInt(document.getElementById('gameQuestionCount')?.value || '5', 10) || 5;
  const built = buildAutoBankChallenge(adminBankCat, adminSelectedBankKey, adminBankGameType, qCount);
  if (!built) return;
  const targetStudents = getSelectedGameTargets();
  const starsReward = parseInt(document.getElementById('gameStarsReward')?.value || '2', 10) || 2;

  await saveAndNotifyChallenge({
    ...built,
    targetStudents,
    starsReward
  });
};

window.publishCustomTraceChallenge = async function (e) {
  e.preventDefault();
  const traceText = (document.getElementById('traceTextInput')?.value || '').trim();
  const title = (document.getElementById('traceTitleInput')?.value || '').trim() || `كتابة: ${traceText}`;
  const subject = document.getElementById('traceSubjectSelect')?.value || 'عربي';
  const boardBg = document.getElementById('traceBgSelect')?.value || 'arabic-bg';
  const starsReward = parseInt(document.getElementById('gameStarsReward')?.value || '2', 10) || 2;

  if (!traceText) {
    showToast('اكتبي الحرف أو الكلمة اللي هيكتب عليها البطل!');
    return;
  }

  await saveAndNotifyChallenge({
    type: 'trace',
    subject,
    title,
    traceText,
    boardBg,
    targetStudents: getSelectedGameTargets(),
    starsReward
  });

  document.getElementById('gameBuilder-trace')?.reset();
};

// Custom Quiz & Match Builders
window.switchCustomSubType = function (subType) {
  document.getElementById('customGameType').value = subType;
  document.querySelectorAll('.csub-btn').forEach(b => {
    const active = b.dataset.csub === subType;
    b.className = active
      ? 'csub-btn px-3 py-2 rounded-xl bg-sky-600 text-white text-xs font-extrabold transition'
      : 'csub-btn px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-extrabold transition';
  });
  document.getElementById('customQuizBuilderArea').classList.toggle('hidden', subType !== 'quiz');
  document.getElementById('customMatchBuilderArea').classList.toggle('hidden', subType !== 'match');
};

window.addCustomQuizQuestion = function () {
  const prompt = (document.getElementById('cqPrompt')?.value || '').trim();
  const opt1 = (document.getElementById('cqOpt1')?.value || '').trim();
  const opt2 = (document.getElementById('cqOpt2')?.value || '').trim();
  const opt3 = (document.getElementById('cqOpt3')?.value || '').trim();
  const correctIdx = parseInt(document.getElementById('cqCorrectIdx')?.value || '0', 10);

  if (!prompt || !opt1 || !opt2) {
    showToast('اكتبي السؤال واختيارين على الأقل!');
    return;
  }

  const rawOpts = [opt1, opt2, ...(opt3 ? [opt3] : [])];
  const options = rawOpts.map((txt, idx) => ({
    label: txt,
    emoji: '',
    isCorrect: idx === correctIdx
  }));
  if (!options.some(o => o.isCorrect)) options[0].isCorrect = true;

  adminCustomQuizDraft.push({ prompt, options });
  ['cqPrompt', 'cqOpt1', 'cqOpt2', 'cqOpt3'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('cqCorrectIdx').value = '0';
  renderCustomQuizDraftList();
  showToast('تم إضافة السؤال للقائمة ✅');
};

function renderCustomQuizDraftList() {
  const box = document.getElementById('customQuizDraftList');
  if (!box) return;
  if (!adminCustomQuizDraft.length) {
    box.innerHTML = `<div class="text-center py-2 text-[11px] font-bold text-slate-400">لسه مفيش أسئلة — اكتبي أول سؤال واضغطي «➕ إضافة سؤال»</div>`;
    return;
  }
  box.innerHTML = adminCustomQuizDraft.map((q, idx) => `
    <div class="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs">
      <div class="min-w-0">
        <div class="font-black text-slate-800">${idx + 1}. ${escapeHtml(q.prompt)}</div>
        <div class="text-[11px] text-slate-500 mt-0.5">${q.options.map(o => o.isCorrect ? `<span class="text-emerald-700 font-black">✅ ${escapeHtml(o.label)}</span>` : escapeHtml(o.label)).join(' • ')}</div>
      </div>
      <button type="button" onclick="removeCustomQuizQ(${idx})" class="text-rose-600 font-black px-2">✕</button>
    </div>
  `).join('');
}

window.removeCustomQuizQ = function (idx) {
  adminCustomQuizDraft.splice(idx, 1);
  renderCustomQuizDraftList();
};

window.addCustomMatchPair = function () {
  const left = (document.getElementById('cmLeft')?.value || '').trim();
  const right = (document.getElementById('cmRight')?.value || '').trim();
  if (!left || !right) {
    showToast('اكتبي العنصر وما يوصّله!');
    return;
  }
  adminCustomMatchDraft.push({ left, right });
  document.getElementById('cmLeft').value = '';
  document.getElementById('cmRight').value = '';
  renderCustomMatchDraftList();
};

function renderCustomMatchDraftList() {
  const box = document.getElementById('customMatchDraftList');
  if (!box) return;
  if (!adminCustomMatchDraft.length) {
    box.innerHTML = `<div class="text-center py-2 text-[11px] font-bold text-slate-400">ضيفي 3 أو 4 أزواج للتوصيل (مثلاً: د ⬅️ 🐻 دب)</div>`;
    return;
  }
  box.innerHTML = adminCustomMatchDraft.map((p, idx) => `
    <div class="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-extrabold">
      <span>${escapeHtml(p.left)} <span class="text-sky-600 mx-1">⬅️</span> ${escapeHtml(p.right)}</span>
      <button type="button" onclick="removeCustomMatchPair(${idx})" class="text-rose-600 font-black px-2">✕</button>
    </div>
  `).join('');
}

window.removeCustomMatchPair = function (idx) {
  adminCustomMatchDraft.splice(idx, 1);
  renderCustomMatchDraftList();
};

window.publishCustomGameChallenge = async function () {
  const subType = document.getElementById('customGameType')?.value || 'quiz';
  const title = (document.getElementById('customGameTitle')?.value || '').trim();
  const subject = document.getElementById('customGameSubjectSelect')?.value || 'عربي';
  const starsReward = parseInt(document.getElementById('gameStarsReward')?.value || '2', 10) || 2;

  if (!title) {
    showToast('اكتبي اسم التحدي الأول!');
    return;
  }

  if (subType === 'quiz') {
    if ((document.getElementById('cqPrompt')?.value || '').trim() && (document.getElementById('cqOpt1')?.value || '').trim()) {
      addCustomQuizQuestion();
    }
    if (!adminCustomQuizDraft.length) {
      showToast('ضيفي سؤال واحد على الأقل للتحدي!');
      return;
    }
    await saveAndNotifyChallenge({
      type: 'quiz',
      subject,
      title,
      questions: [...adminCustomQuizDraft],
      targetStudents: getSelectedGameTargets(),
      starsReward
    });
    adminCustomQuizDraft = [];
    renderCustomQuizDraftList();
  } else {
    if ((document.getElementById('cmLeft')?.value || '').trim() && (document.getElementById('cmRight')?.value || '').trim()) {
      addCustomMatchPair();
    }
    if (adminCustomMatchDraft.length < 2) {
      showToast('ضيفي زوجين على الأقل للعبة التوصيل!');
      return;
    }
    await saveAndNotifyChallenge({
      type: 'match',
      subject,
      title,
      pairs: [...adminCustomMatchDraft],
      targetStudents: getSelectedGameTargets(),
      starsReward
    });
    adminCustomMatchDraft = [];
    renderCustomMatchDraftList();
  }

  document.getElementById('customGameTitle').value = '';
};

async function saveAndNotifyChallenge(payload) {
  const chId = genId('ch');
  await window.DB.set('challenges', chId, {
    ...payload,
    results: {},
    createdAt: Date.now()
  });

  const targets = payload.targetStudents || ['all'];
  const students = window.appState.students || [];
  const notifyList = targets.includes('all')
    ? students
    : students.filter(st => targets.includes(st.id));

  const emoji = payload.type === 'trace' ? '✍️' : payload.type === 'match' ? '🧩' : '🎯';
  for (const st of notifyList) {
    await window.DB.set('notifications', genId('nt'), {
      studentId: st.id,
      type: 'info',
      title: `${emoji} تحدي جديد في ملعب الأبطال!`,
      message: `تحدي «${payload.title}» مستنيك يا ${st.name} — العبه واكسب +${payload.starsReward || 2} ⭐`,
      read: false,
      createdAt: Date.now()
    });
  }

  // Show instant WhatsApp nudge buttons for moms with saved phone numbers
  const waBox = document.getElementById('gameWaNudgeBox');
  const waBtns = document.getElementById('gameWaNudgeButtons');
  if (waBox && waBtns) {
    const siteName = window.appState.settings.siteName;
    const btns = notifyList.filter(st => formatEgyptWaPhone(st.momPhone || '')).map(st => {
      const phone = formatEgyptWaPhone(st.momPhone);
      const childLink = buildStudentUrl(st.id);
      const msg = `أهلاً يا ${st.momName || 'ماما'} ★\nفي تحدي جديد للبطل ${st.name} على منصة «${siteName}»: ${payload.title} (+${payload.starsReward || 2} نجوم)\nرابط صفحة البطل المباشر:\n${childLink}`;
      return `<a href="https://wa.me/${phone}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition"><i class="fa-brands fa-whatsapp"></i> نغزة لمامة ${escapeHtml(st.name)}</a>`;
    });
    if (btns.length) {
      waBtns.innerHTML = btns.join('');
      waBox.classList.remove('hidden');
    } else {
      waBox.classList.add('hidden');
    }
  }

  showToast(`تم إرسال التحدي «${payload.title}» لملعب الأبطال 🎮🚀`);
}

function renderAdminChallengesList() {
  const listEl = document.getElementById('adminChallengesList');
  if (!listEl) return;
  const challenges = window.appState.challenges || [];
  const students = window.appState.students || [];

  if (!challenges.length) {
    listEl.innerHTML = `<div class="text-center py-6 text-slate-400 text-xs font-bold">لسه مفيش تحديات منشورة — اختاري حرف من البنك فوق وابعتي أول لعبة في 3 ثواني! 🎮</div>`;
    return;
  }

  listEl.innerHTML = challenges.map(ch => {
    const typeInfo = ch.type === 'trace'
      ? { badge: '✍️ سبورة منقّطة', cls: 'bg-amber-100 text-amber-900' }
      : ch.type === 'match'
      ? { badge: '🧩 وصّل الصح', cls: 'bg-purple-100 text-purple-900' }
      : { badge: '🎯 تحدي الأسئلة', cls: 'bg-sky-100 text-sky-900' };

    const targets = Array.isArray(ch.targetStudents) ? ch.targetStudents : ['all'];
    const assignedStudents = targets.includes('all')
      ? students
      : students.filter(s => targets.includes(s.id));

    const results = ch.results || {};
    const statusPills = assignedStudents.map(st => {
      const r = results[st.id];
      if (r) {
        return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black">✅ ${escapeHtml(st.name)}${ch.type !== 'trace' ? ` (${r.score}/${r.total})` : ' (أرسل خطه)'}</span>`;
      }
      return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[11px] font-bold">⏳ ${escapeHtml(st.name)}</span>`;
    }).join('');

    return `
      <div class="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 flex items-start justify-between gap-3">
        <div class="min-w-0 space-y-1.5">
          <div class="flex flex-wrap items-center gap-1.5">
            ${renderSubjectBadge(ch.subject || 'عربي')}
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black ${typeInfo.cls}">${typeInfo.badge}</span>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-50 text-amber-700 border border-amber-200">+${ch.starsReward || 2} ⭐</span>
          </div>
          <div class="font-black text-sm text-slate-900">${escapeHtml(ch.title)}</div>
          ${statusPills ? `<div class="flex flex-wrap gap-1.5 pt-1">${statusPills}</div>` : ''}
        </div>
        <button type="button" onclick="deleteChallenge('${ch.id}')" class="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold shrink-0" title="حذف التحدي">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>
    `;
  }).join('');
}

window.deleteChallenge = async function (chId) {
  if (!confirm('متأكدة من حذف التحدي ده؟')) return;
  await window.DB.remove('challenges', chId);
  showToast('تم حذف التحدي');
};

// ============================================================================
// ثانياً: ملعب الأبطال في صفحة الطفل (index.html) + مشغّل الألعاب التفاعلي
// ============================================================================
window.getStudentChallenges = function (student) {
  if (!student) return [];
  const all = window.appState.challenges || [];
  return all.filter(ch => {
    const targets = Array.isArray(ch.targetStudents) ? ch.targetStudents : ['all'];
    return targets.includes('all') || targets.includes(student.id);
  });
};

window.renderProfileGamesTab = function (student) {
  const container = document.getElementById('profileGamesList');
  if (!container || !student) return;

  const list = window.getStudentChallenges(student);
  if (!list.length) {
    container.innerHTML = `
      <div class="bg-white rounded-3xl border border-dashed border-purple-200 p-8 text-center space-y-2">
        <div class="text-4xl">🎮</div>
        <div class="font-black text-slate-800 text-sm">ملعب الأبطال جاهز!</div>
        <p class="text-xs text-slate-500 font-semibold">أول ما ${escapeHtml(window.appState.settings.teacherName)} تبعتلك لعبة أو تحدي كتابة هيظهر هنا فوراً 🌟</p>
      </div>`;
    return;
  }

  container.innerHTML = list.map(ch => {
    const res = ch.results && ch.results[student.id];
    const isDone = Boolean(res);

    const cardMeta = ch.type === 'trace'
      ? { icon: '✍️', label: 'تحدي الكتابة على السبورة', grad: 'from-amber-400 to-orange-500', btnText: isDone ? '✍️ اكتب تاني للتدريب' : '✍️ افتح السبورة واكتب!' }
      : ch.type === 'match'
      ? { icon: '🧩', label: 'لعبة وصّل الصح', grad: 'from-purple-500 to-pink-500', btnText: isDone ? '🔄 العب تاني للتسلية' : '🧩 ابدأ لعبة التوصيل!' }
      : { icon: '🎯', label: 'تحدي الصور والأسئلة', grad: 'from-sky-500 to-emerald-500', btnText: isDone ? '🔄 العب تاني للتسلية' : '🎮 ابدأ التحدي الآن!' };

    return `
      <div class="bg-white rounded-3xl border ${isDone ? 'border-emerald-200 bg-emerald-50/20' : 'border-purple-200/80'} p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-start gap-3.5 min-w-0">
          <div class="w-14 h-14 rounded-2xl bg-gradient-to-br ${cardMeta.grad} text-white flex items-center justify-center text-2xl shadow-md shrink-0">
            ${cardMeta.icon}
          </div>
          <div class="min-w-0 space-y-1">
            <div class="flex flex-wrap items-center gap-1.5">
              ${renderSubjectBadge(ch.subject || 'عربي')}
              <span class="text-[11px] font-black text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">⭐ +${ch.starsReward || 2}</span>
              ${isDone
                ? `<span class="text-[11px] font-black bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">🏆 تم الحل${ch.type !== 'trace' ? ` (${res.score}/${res.total})` : ''}</span>`
                : `<span class="text-[11px] font-black bg-rose-100 text-rose-700 px-2.5 py-0.5 rounded-full animate-pulse">🆕 تحدي جديد</span>`}
            </div>
            <h3 class="text-base sm:text-lg font-black text-slate-900">${escapeHtml(ch.title)}</h3>
            <p class="text-xs font-bold text-slate-500">${cardMeta.label}${ch.type === 'trace' && ch.traceText ? ` — الحرف: «${escapeHtml(ch.traceText)}»` : ''}</p>
          </div>
        </div>

        <button type="button" onclick="launchStudentChallenge('${ch.id}', '${student.id}')" class="w-full sm:w-auto shrink-0 px-5 py-3 rounded-2xl bg-gradient-to-l ${cardMeta.grad} hover:opacity-95 text-white font-black text-sm shadow-md transition">
          ${cardMeta.btnText}
        </button>
      </div>
    `;
  }).join('');
};

// ============================================================================
// مشغّل الألعاب المنبثق (Quiz & Tap-to-Match)
// ============================================================================
let activePlaySession = null;

function ensureGamePlayerModal() {
  if (document.getElementById('gamePlayerModal')) return;
  const modal = document.createElement('div');
  modal.id = 'gamePlayerModal';
  modal.className = 'hidden fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5';
  modal.innerHTML = `
    <div class="bg-[#FFFDF7] rounded-3xl w-full max-w-xl max-h-[92vh] overflow-y-auto shadow-2xl border-4 border-sky-200 overflow-hidden">
      <div class="brand-gradient px-4 py-3.5 text-white flex items-center justify-between gap-2">
        <div class="min-w-0">
          <div id="gpModalTitle" class="font-black text-base sm:text-lg truncate">🎮 ملعب الأبطال</div>
          <div id="gpModalSub" class="text-[11px] font-bold text-white/90"></div>
        </div>
        <button type="button" onclick="closeGamePlayer()" class="w-9 h-9 rounded-full bg-white/20 hover:bg-rose-500 text-white font-black flex items-center justify-center shrink-0 transition">✕</button>
      </div>
      <div id="gpModalBody" class="p-4 sm:p-6"></div>
    </div>
  `;
  document.body.appendChild(modal);
}

window.closeGamePlayer = function () {
  const m = document.getElementById('gamePlayerModal');
  if (m) m.classList.add('hidden');
  activePlaySession = null;
};

window.launchStudentChallenge = function (challengeId, studentId) {
  const ch = (window.appState.challenges || []).find(c => c.id === challengeId);
  const st = (window.appState.students || []).find(s => s.id === studentId);
  if (!ch || !st) return;

  if (ch.type === 'trace') {
    window.openTraceChallenge(ch, st);
    return;
  }

  ensureGamePlayerModal();
  document.getElementById('gpModalTitle').textContent = ch.title;
  document.getElementById('gpModalSub').textContent = `البطل: ${st.name} • مكافأة الفوز: +${ch.starsReward || 2} ⭐`;
  document.getElementById('gamePlayerModal').classList.remove('hidden');

  if (ch.type === 'quiz') {
    activePlaySession = {
      type: 'quiz',
      challenge: ch,
      student: st,
      qIndex: 0,
      firstTryCorrect: 0,
      hadWrongOnCurrent: false,
      locked: false
    };
    renderQuizStep();
  } else if (ch.type === 'match') {
    const pairs = (ch.pairs || []).map((p, i) => ({ ...p, pid: i }));
    activePlaySession = {
      type: 'match',
      challenge: ch,
      student: st,
      leftItems: shuffleArr(pairs),
      rightItems: shuffleArr(pairs),
      selectedLeft: null,
      matchedIds: new Set(),
      mistakes: 0
    };
    renderMatchBoard();
  }
};

function renderQuizStep() {
  const s = activePlaySession;
  if (!s) return;
  const questions = s.challenge.questions || [];
  const q = questions[s.qIndex];
  const body = document.getElementById('gpModalBody');

  if (!q) {
    finishGameSession(s.firstTryCorrect, questions.length);
    return;
  }

  const pct = Math.round((s.qIndex / Math.max(1, questions.length)) * 100);
  body.innerHTML = `
    <div class="space-y-5 swb-pop">
      <div>
        <div class="flex justify-between text-xs font-extrabold text-slate-500 mb-1.5">
          <span>السؤال ${s.qIndex + 1} من ${questions.length}</span>
          <span>⭐ ${s.firstTryCorrect} صح من أول مرة</span>
        </div>
        <div class="h-3 bg-slate-100 rounded-full overflow-hidden">
          <div class="h-full brand-gradient rounded-full transition-all duration-300" style="width:${pct}%"></div>
        </div>
      </div>

      <div class="bg-sky-50 border-2 border-sky-200 rounded-3xl p-5 text-center">
        <div class="text-xl sm:text-2xl font-black text-slate-900 whitespace-pre-line leading-relaxed">${escapeHtml(q.prompt)}</div>
      </div>

      <div id="gpFeedbackMsg" class="min-h-[28px] text-center text-sm font-black"></div>

      <div class="grid grid-cols-1 sm:grid-cols-${q.options.length <= 3 ? q.options.length : 2} gap-3">
        ${q.options.map((opt, idx) => `
          <button type="button" id="gpOpt_${idx}" onclick="handleQuizOptionClick(${idx})" class="game-choice-btn p-4 sm:p-5 rounded-3xl border-2 border-slate-200 hover:border-sky-400 bg-white hover:bg-sky-50 shadow-sm flex flex-col items-center justify-center gap-1.5 min-h-[104px]">
            ${opt.emoji ? `<span class="text-4xl sm:text-5xl leading-none">${escapeHtml(opt.emoji)}</span>` : ''}
            <span class="text-lg sm:text-xl font-black text-slate-900">${escapeHtml(opt.label)}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;
}

window.handleQuizOptionClick = function (optIdx) {
  const s = activePlaySession;
  if (!s || s.locked) return;
  const q = s.challenge.questions[s.qIndex];
  const opt = q.options[optIdx];
  const btn = document.getElementById('gpOpt_' + optIdx);
  const fb = document.getElementById('gpFeedbackMsg');

  if (opt.isCorrect) {
    s.locked = true;
    if (!s.hadWrongOnCurrent) s.firstTryCorrect++;
    window.playGameSound('correct');
    if (btn) btn.className = 'game-choice-btn p-4 sm:p-5 rounded-3xl border-4 border-emerald-500 bg-emerald-50 shadow-md flex flex-col items-center justify-center gap-1.5 min-h-[104px] swb-pop';
    if (fb) fb.innerHTML = `<span class="text-emerald-600">🎉 برافو يا ${escapeHtml(s.student.name)}! إجابة ممتازة 🌟</span>`;
    setTimeout(() => {
      if (!activePlaySession) return;
      s.qIndex++;
      s.hadWrongOnCurrent = false;
      s.locked = false;
      renderQuizStep();
    }, 950);
  } else {
    s.hadWrongOnCurrent = true;
    window.playGameSound('wrong');
    if (btn) {
      btn.classList.add('swb-shake', 'border-rose-400', 'bg-rose-50');
      setTimeout(() => btn.classList.remove('swb-shake'), 420);
    }
    if (fb) fb.innerHTML = `<span class="text-amber-600">💪 قريب أوي! جرب اختيار تاني يا بطل</span>`;
  }
};

function renderMatchBoard() {
  const s = activePlaySession;
  if (!s) return;
  const total = s.leftItems.length;
  const doneCount = s.matchedIds.size;
  const body = document.getElementById('gpModalBody');

  if (doneCount >= total) {
    const score = Math.max(1, total - Math.min(total - 1, Math.floor(s.mistakes / 2)));
    finishGameSession(score, total);
    return;
  }

  body.innerHTML = `
    <div class="space-y-4">
      <div class="text-center bg-purple-50 border border-purple-200 rounded-2xl p-3">
        <div class="text-xs sm:text-sm font-black text-purple-900">🧩 اضغط على كارت من اليمين وبعدين اضغط على صاحبه من الشمال!</div>
        <div class="text-xs font-extrabold text-purple-600 mt-1">تم توصيل ${doneCount} من ${total} ⭐</div>
      </div>

      <div id="gpMatchFeedback" class="min-h-[24px] text-center text-xs sm:text-sm font-black"></div>

      <div class="grid grid-cols-2 gap-3 sm:gap-4">
        <div class="space-y-2.5">
          ${s.leftItems.map(item => {
            const matched = s.matchedIds.has(item.pid);
            const selected = s.selectedLeft === item.pid;
            return `
              <button type="button" ${matched ? 'disabled' : ''} onclick="tapMatchLeft(${item.pid})" class="w-full p-4 rounded-2xl border-2 font-black text-xl sm:text-2xl transition min-h-[74px] flex items-center justify-center ${
                matched ? 'border-emerald-400 bg-emerald-50 text-emerald-700 opacity-75'
                : selected ? 'border-sky-500 bg-sky-100 text-sky-900 ring-4 ring-sky-200 scale-[1.03]'
                : 'border-slate-200 bg-white hover:border-sky-300 text-slate-900 shadow-sm'
              }">
                ${matched ? '✅ ' : ''}${escapeHtml(item.left)}
              </button>
            `;
          }).join('')}
        </div>

        <div class="space-y-2.5">
          ${s.rightItems.map(item => {
            const matched = s.matchedIds.has(item.pid);
            return `
              <button type="button" id="mRight_${item.pid}" ${matched ? 'disabled' : ''} onclick="tapMatchRight(${item.pid})" class="w-full p-3.5 rounded-2xl border-2 font-black text-base sm:text-lg transition min-h-[74px] flex items-center justify-center text-center ${
                matched ? 'border-emerald-400 bg-emerald-50 text-emerald-700 opacity-75'
                : 'border-slate-200 bg-white hover:border-purple-400 text-slate-800 shadow-sm'
              }">
                ${matched ? '✅ ' : ''}${escapeHtml(item.right)}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

window.tapMatchLeft = function (pid) {
  const s = activePlaySession;
  if (!s || s.matchedIds.has(pid)) return;
  s.selectedLeft = pid;
  renderMatchBoard();
};

window.tapMatchRight = function (pid) {
  const s = activePlaySession;
  if (!s || s.matchedIds.has(pid)) return;
  const fb = document.getElementById('gpMatchFeedback');
  if (s.selectedLeft === null) {
    if (fb) fb.innerHTML = `<span class="text-sky-600">👈 اختار كارت من العمود اليمين الأول يا بطل!</span>`;
    return;
  }

  if (s.selectedLeft === pid) {
    s.matchedIds.add(pid);
    s.selectedLeft = null;
    window.playGameSound('correct');
    renderMatchBoard();
  } else {
    s.mistakes++;
    window.playGameSound('wrong');
    const rBtn = document.getElementById('mRight_' + pid);
    if (rBtn) {
      rBtn.classList.add('swb-shake', 'border-rose-400', 'bg-rose-50');
      setTimeout(() => rBtn.classList.remove('swb-shake', 'border-rose-400', 'bg-rose-50'), 420);
    }
    if (fb) fb.innerHTML = `<span class="text-amber-600">💪 مش ده صاحبه — جرب كارت تاني يا شطور!</span>`;
  }
};

async function finishGameSession(score, total) {
  const s = activePlaySession;
  if (!s) return;
  window.playGameSound('win');
  window.launchStarConfetti();

  const { alreadyCompleted, starsAwarded } = await window.recordChallengeCompletion(
    s.challenge.id, s.student.id, score, total, false
  );

  const body = document.getElementById('gpModalBody');
  if (!body) return;
  body.innerHTML = `
    <div class="text-center py-5 space-y-4 swb-pop">
      <div class="text-6xl">🏆</div>
      <h3 class="text-2xl sm:text-3xl font-black text-slate-900">عاش يا ${escapeHtml(s.student.name)}! 🎉</h3>
      <p class="text-sm sm:text-base font-bold text-slate-600">خلّصت التحدي بنجاح وجبت <span class="text-emerald-600 font-black">${score} من ${total}</span></p>
      ${!alreadyCompleted && starsAwarded > 0
        ? `<div class="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-amber-100 border-2 border-amber-300 text-amber-900 font-black text-base">⭐ مبروك! كسبت +${starsAwarded} نجوم جديدة في رصيدك</div>`
        : `<div class="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-sky-50 border border-sky-200 text-sky-800 font-extrabold text-xs">🌟 تدريب رائع! (خدت نجوم التحدي ده قبل كده)</div>`}
      <div class="pt-2">
        <button type="button" onclick="closeGamePlayer()" class="px-8 py-3 rounded-2xl brand-gradient text-white font-black text-sm shadow-lg transition">
          الرجوع لصفحة البطل ✨
        </button>
      </div>
    </div>
  `;
}
