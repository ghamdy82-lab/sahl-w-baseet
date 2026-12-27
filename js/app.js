// ============================================================================
// سهل وبسيط — واجهة الأمهات والأبطال (index.html)
// ============================================================================

let currentView = 'home';
let activeStudentId = null;
let activeProfileTab = 'lessons';
let activeSubjectFilter = 'all';
let activeResSubjectFilter = 'all';
let openLessonIds = new Set();
let closedSubjectGroups = new Set();
let didAutoOpenFirstLesson = false;

function renderPublicApp() {
  const s = window.appState.settings;
  document.title = `${s.siteName} | ${s.siteSlogan}`;

  document.getElementById('brandLogoSlot').innerHTML = renderBrandLogoHTML('w-10 h-10 text-lg');
  document.getElementById('brandTitleEl').textContent = s.siteName;
  document.getElementById('brandSloganEl').textContent = s.siteSlogan;

  // Toggle visibility from Admin settings
  document.getElementById('headerBoardBtn').classList.toggle('hidden', !s.showWhiteboard);
  document.getElementById('heroBoardBtn').classList.toggle('hidden', !s.showWhiteboard);
  document.getElementById('mobBoardBtn').classList.toggle('hidden', !s.showWhiteboard);

  document.getElementById('headerRegisterBtn').classList.toggle('hidden', !s.allowSelfRegister);
  document.getElementById('heroRegisterBtn').classList.toggle('hidden', !s.allowSelfRegister);
  document.getElementById('mobRegisterBtn').classList.toggle('hidden', !s.allowSelfRegister);

  // Sync badge
  const dot = document.getElementById('syncStatusDot');
  const txt = document.getElementById('syncStatusText');
  if (window.IS_DEMO_MODE) {
    dot.className = 'w-2 h-2 rounded-full bg-amber-300 animate-pulse';
    txt.textContent = 'نسخة عرض تفاعلية (Demo)';
    const fa = document.getElementById('footerAdminLink');
    const ma = document.getElementById('mobAdminLink');
    if (fa) fa.href = 'admin.html?demo=1';
    if (ma) ma.href = 'admin.html?demo=1';
  } else if (window.DB.isCloud) {
    dot.className = 'w-2 h-2 rounded-full bg-emerald-300 animate-pulse';
    txt.textContent = 'متصل مباشر (Firebase Cloud)';
  } else {
    dot.className = 'w-2 h-2 rounded-full bg-amber-300';
    txt.textContent = 'جاهز ومربوط بلوحة التحكم';
  }

  renderFooter();
  updateMobileBottomBar();

  if (currentView === 'home') renderHome();
  if (currentView === 'profile') renderProfile();
}

function updateMobileBottomBar() {
  const homeNav = document.getElementById('mobHomeBtn');
  if (homeNav) {
    homeNav.classList.toggle('active', currentView === 'home');
  }
}

function renderFooter() {
  const s = window.appState.settings;
  document.getElementById('footerCopyEl').textContent = `© 2026 ${s.siteName} — بإشراف ${s.teacherName}`;

  const links = [];
  if (s.whatsapp) {
    let phone = s.whatsapp.replace(/\D/g, '');
    if (phone.startsWith('0')) phone = '2' + phone;
    links.push(`<a href="https://wa.me/${phone}" target="_blank" class="w-9 h-9 rounded-full bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white flex items-center justify-center transition" title="واتساب"><i class="fa-brands fa-whatsapp"></i></a>`);
  }
  if (s.facebook) {
    links.push(`<a href="${escapeHtml(s.facebook)}" target="_blank" class="w-9 h-9 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white flex items-center justify-center transition" title="فيسبوك"><i class="fa-brands fa-facebook-f"></i></a>`);
  }
  if (s.youtube) {
    links.push(`<a href="${escapeHtml(s.youtube)}" target="_blank" class="w-9 h-9 rounded-full bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white flex items-center justify-center transition" title="يوتيوب"><i class="fa-brands fa-youtube"></i></a>`);
  }
  document.getElementById('footerSocialLinks').innerHTML = links.join('');
}

function showPublicView(name) {
  currentView = name;
  document.getElementById('homeView').classList.toggle('hidden', name !== 'home');
  document.getElementById('profileView').classList.toggle('hidden', name !== 'profile');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  renderPublicApp();
}

function goHome() {
  activeStudentId = null;
  showPublicView('home');
}

function isChildUnlocked(studentId) {
  try {
    const unlocked = JSON.parse(sessionStorage.getItem('swb_unlocked_kids') || '[]');
    return unlocked.includes(studentId);
  } catch { return false; }
}

function markChildUnlocked(studentId) {
  try {
    const unlocked = JSON.parse(sessionStorage.getItem('swb_unlocked_kids') || '[]');
    if (!unlocked.includes(studentId)) unlocked.push(studentId);
    sessionStorage.setItem('swb_unlocked_kids', JSON.stringify(unlocked));
  } catch (_) {}
}

function handleVerifyChildPin(e) {
  e.preventDefault();
  const sid = document.getElementById('pendingPinStudentId').value;
  const entered = document.getElementById('childPinInput').value.trim();
  const st = window.appState.students.find(x => x.id === sid);
  const adminPin = window.appState.settings.adminPin || '1234';
  if (!st) return;

  if (entered === String(st.accessPin || '') || entered === String(adminPin)) {
    markChildUnlocked(sid);
    closeModal('childPinModal');
    document.getElementById('childPinInput').value = '';
    openChildProfile(sid, true);
  } else {
    showToast('الكود السري غير صحيح، اتأكدي من المعلمة 🔒');
  }
}

function openChildProfile(studentId, bypassPin = false) {
  const st = window.appState.students.find(x => x.id === studentId);
  const requirePin = Boolean(window.appState.settings.requireChildPin);
  if (!bypassPin && requirePin && st && st.accessPin && !isChildUnlocked(studentId)) {
    document.getElementById('pendingPinStudentId').value = studentId;
    document.getElementById('childPinInput').value = '';
    document.getElementById('childPinModalTitle').textContent = `صفحة ${st.name} محمية بكود 🔒`;
    document.getElementById('childPinModalHint').textContent = window.IS_DEMO_MODE
      ? `في النسخة التجريبية، كود دخول ${st.name} هو: ${st.accessPin}`
      : 'دخّلي الكود السري الخاص بالبطل (اللي استلمتيه من المعلمة).';
    openModal('childPinModal');
    setTimeout(() => document.getElementById('childPinInput')?.focus(), 100);
    return;
  }

  activeStudentId = studentId;
  activeProfileTab = 'lessons';
  activeSubjectFilter = 'all';
  activeResSubjectFilter = 'all';
  openLessonIds = new Set();
  closedSubjectGroups = new Set();
  didAutoOpenFirstLesson = false;
  showPublicView('profile');
  switchProfileTab('lessons');
}

function renderHome() {
  const s = window.appState.settings;
  document.getElementById('heroTitleEl').textContent = s.heroTitle;
  document.getElementById('heroDescEl').textContent = s.heroDesc;
  document.getElementById('kidsSectionTitle').textContent = `أبطال ${s.siteName} 👧👦`;

  // Weekly Tip
  const tipBox = document.getElementById('weeklyTipSection');
  if (s.showWeeklyTip && s.weeklyTipText) {
    tipBox.classList.remove('hidden');
    document.getElementById('weeklyTipTitleEl').textContent = s.weeklyTipTitle || '💡 نصيحة الأسبوع';
    document.getElementById('weeklyTipTextEl').textContent = s.weeklyTipText;
  } else {
    tipBox.classList.add('hidden');
  }

  const students = window.appState.students;
  const homeworks = window.appState.homeworks;
  const notifications = window.appState.notifications;

  document.getElementById('kidsCountBadge').textContent = `${students.length} أبطال`;
  const grid = document.getElementById('kidsGrid');

  if (!students.length) {
    grid.innerHTML = `
      <div class="col-span-full bg-white rounded-3xl border border-dashed border-slate-300 p-8 text-center">
        <p class="text-slate-500 font-bold mb-3">لسه مفيش أطفال مسجلين — سجلي أول بطل الآن!</p>
        ${s.allowSelfRegister ? `<button onclick="openStudentModal()" class="px-5 py-2.5 rounded-xl brand-bg text-white font-extrabold text-sm">تسجيل طفل جديد</button>` : ''}
      </div>`;
  } else {
    grid.innerHTML = students.map(st => {
      const pendingHw = homeworks.filter(h => h.studentId === st.id && h.status === 'pending').length;
      const unreadNotif = notifications.filter(n => n.studentId === st.id && !n.read).length;
      const sessionText = st.nextSession?.dateText || 'لم يُحدد ميعاد بعد';
      const isApology = st.nextSession?.status === 'apology';
      const isChanged = st.nextSession?.status === 'rescheduled';

      return `
        <article onclick="openChildProfile('${st.id}')" class="kid-card cursor-pointer bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm flex flex-col items-center text-center relative overflow-hidden">
          <div class="absolute top-3 left-3 flex items-center gap-1.5">
            ${unreadNotif > 0 ? `<span class="bg-rose-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">🔔 ${unreadNotif}</span>` : ''}
            ${(s.requireChildPin && st.accessPin) ? `<span class="bg-slate-100 text-slate-600 text-[10px] font-black px-2 py-0.5 rounded-full" title="محمية بكود">🔒</span>` : ''}
            <span class="bg-amber-100 text-amber-800 text-xs font-black px-2.5 py-1 rounded-full">⭐ ${st.stars || 0}</span>
          </div>

          <div class="mt-2 mb-3">
            ${renderAvatar(st, 'w-24 h-24 text-3xl')}
          </div>

          <h3 class="text-xl font-black text-slate-900">${escapeHtml(st.name)}</h3>
          <p class="text-xs text-slate-500 font-bold mb-3">${st.age} سنوات • ${escapeHtml(st.momName || '')}</p>

          <div class="flex flex-wrap justify-center gap-1.5 mb-4">
            ${(st.subjects || []).map(renderSubjectBadge).join('')}
          </div>

          <div class="w-full mt-auto pt-3 border-t border-slate-100 space-y-2">
            <div class="text-[11px] font-extrabold px-3 py-1.5 rounded-xl ${isApology ? 'bg-rose-50 text-rose-700' : isChanged ? 'bg-amber-50 text-amber-800' : 'bg-sky-50 text-sky-800'}">
              ${isApology ? '🙏 اعتذار: ' : isChanged ? '📅 ميعاد جديد: ' : '🗓️ الحصة: '} ${escapeHtml(sessionText)}
            </div>
            <div class="flex items-center justify-between text-xs font-extrabold pt-1">
              <span class="${pendingHw > 0 ? 'text-amber-600' : 'text-emerald-600'}">
                ${pendingHw > 0 ? `📝 ${pendingHw} واجب مطلوب` : '✅ لا يوجد واجب متأخر'}
              </span>
              <span class="brand-text">دخول الصفحة <i class="fa-solid fa-chevron-left text-[10px]"></i></span>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  // Honor Board
  const honorSec = document.getElementById('honorBoardSection');
  if (s.showHonorBoard && students.length) {
    honorSec.classList.remove('hidden');
    const sorted = [...students].sort((a, b) => (b.stars || 0) - (a.stars || 0));
    const medals = ['🥇', '🥈', '🥉'];
    document.getElementById('honorBoard').innerHTML = sorted.slice(0, 6).map((st, idx) => `
      <div onclick="openChildProfile('${st.id}')" class="cursor-pointer flex items-center gap-3 bg-amber-50/60 hover:bg-amber-50 border border-amber-200/70 rounded-2xl p-3 transition">
        <div class="text-2xl">${medals[idx] || '🌟'}</div>
        ${renderAvatar(st, 'w-11 h-11 text-base')}
        <div class="flex-1 min-w-0">
          <div class="font-black text-slate-900 truncate">${escapeHtml(st.name)}</div>
          <div class="text-[11px] text-slate-500 font-bold truncate">${(st.subjects || []).join(' • ')}</div>
        </div>
        <div class="bg-white border border-amber-200 text-amber-700 font-black text-xs px-2.5 py-1 rounded-xl shrink-0">
          ⭐ ${st.stars || 0}
        </div>
      </div>
    `).join('');
  } else {
    honorSec.classList.add('hidden');
  }
}

function switchProfileTab(tab) {
  activeProfileTab = tab;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.ptab === tab));
  ['lessons', 'homeworks', 'games', 'resources', 'notifications'].forEach(t => {
    const sec = document.getElementById('ptab-' + t);
    if (sec) sec.classList.toggle('hidden', t !== tab);
  });
  renderProfile();
}

function getStudentResources(student) {
  const allRes = window.appState.resources || [];
  const subs = student.subjects || [];
  return allRes.filter(r => {
    const targets = Array.isArray(r.targetStudents) ? r.targetStudents : ['all'];
    if (targets.includes(student.id)) return true;
    if (targets.includes('all')) {
      return !r.subject || r.subject === 'عام' || subs.includes(r.subject);
    }
    return false;
  });
}

function renderProfile() {
  const st = window.appState.students.find(x => x.id === activeStudentId);
  if (!st) { goHome(); return; }

  const myLessons = window.appState.lessons.filter(l => l.studentId === st.id);
  const myHws = window.appState.homeworks.filter(h => h.studentId === st.id);
  const myResources = getStudentResources(st);
  const myNotifs = window.appState.notifications.filter(n => n.studentId === st.id);

  const pendingHwCount = myHws.filter(h => h.status === 'pending').length;
  const unreadNotifCount = myNotifs.filter(n => !n.read).length;

  const hwBadge = document.getElementById('profilePendingHwBadge');
  hwBadge.textContent = pendingHwCount;
  hwBadge.classList.toggle('hidden', pendingHwCount === 0);

  const nBadge = document.getElementById('profileUnreadNotifBadge');
  nBadge.textContent = unreadNotifCount;
  nBadge.classList.toggle('hidden', unreadNotifCount === 0);

  const resBadge = document.getElementById('profileResourcesBadge');
  resBadge.textContent = myResources.length;
  resBadge.classList.toggle('hidden', myResources.length === 0);

  const myChallenges = typeof window.getStudentChallenges === 'function' ? window.getStudentChallenges(st) : [];
  const unsolvedGames = myChallenges.filter(c => !(c.results && c.results[st.id])).length;
  const gBadge = document.getElementById('profileGamesBadge');
  if (gBadge) {
    gBadge.textContent = unsolvedGames;
    gBadge.classList.toggle('hidden', unsolvedGames === 0);
  }

  // Header Card (Clean & Private — no phone number exposed)
  const reviewedCount = myHws.filter(h => h.status === 'reviewed').length;
  const progressPct = myHws.length ? Math.round((reviewedCount / myHws.length) * 100) : Math.min(100, (st.stars || 0) * 10);

  document.getElementById('profileHeaderCard').innerHTML = `
    <div class="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5">
      <div class="relative shrink-0">
        ${renderAvatar(st, 'w-24 h-24 sm:w-28 sm:h-28 text-4xl')}
        <span class="absolute -bottom-1 -left-1 bg-amber-400 text-slate-900 font-black text-xs px-2.5 py-1 rounded-full shadow border-2 border-white">
          ⭐ ${st.stars || 0}
        </span>
      </div>
      <div class="flex-1 text-center sm:text-right w-full">
        <h1 class="text-2xl sm:text-3xl font-black text-slate-900">${escapeHtml(st.name)} 🌟</h1>
        <p class="text-xs sm:text-sm text-slate-500 font-bold mt-0.5">${st.age} سنوات • ولي الأمر: ${escapeHtml(st.momName || '-')}</p>
        <div class="flex flex-wrap justify-center sm:justify-start gap-1.5 mt-3">
          ${(st.subjects || []).map(renderSubjectBadge).join('')}
        </div>
        <div class="mt-4 max-w-md mx-auto sm:mx-0">
          <div class="flex justify-between text-xs font-extrabold text-slate-600 mb-1">
            <span>تقدم البطل في الواجبات</span>
            <span class="text-emerald-600">${progressPct}% (${reviewedCount}/${myHws.length})</span>
          </div>
          <div class="h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div class="h-full brand-gradient rounded-full transition-all duration-500" style="width:${progressPct}%"></div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Next Session Card
  const ns = st.nextSession || { dateText: 'لم يُحدد ميعاد بعد', status: 'confirmed', note: '' };
  let nsClasses = 'bg-sky-50 border-sky-200 text-sky-950';
  let nsTitle = '🗓️ ميعاد الحصة الجاية';
  if (ns.status === 'rescheduled') {
    nsClasses = 'bg-amber-50 border-amber-300 text-amber-950';
    nsTitle = '📅 تنبيه: تم تعديل ميعاد الحصة الجاية';
  } else if (ns.status === 'apology') {
    nsClasses = 'bg-rose-50 border-rose-300 text-rose-950';
    nsTitle = '🙏 اعتذار عن الحصة';
  }
  const nextCard = document.getElementById('nextSessionCard');
  nextCard.className = `rounded-2xl p-4 sm:p-5 border shadow-sm ${nsClasses}`;
  nextCard.innerHTML = `
    <div class="text-xs font-extrabold opacity-80">${nsTitle}</div>
    <div class="text-base sm:text-lg font-black mt-0.5">${escapeHtml(ns.dateText)}</div>
    ${ns.note ? `<p class="text-xs sm:text-sm font-semibold mt-1 opacity-90">${escapeHtml(ns.note)}</p>` : ''}
  `;

  // 1. LESSONS TAB (مجمّعة حسب المادة + حصص قابلة للفتح والطي بضغطة)
  const subs = st.subjects || [];
  // Include any extra subject present in lessons even if removed from student list
  const allLessonSubs = Array.from(new Set([...subs, ...myLessons.map(l => l.subject).filter(Boolean)]));
  if (activeSubjectFilter !== 'all' && !allLessonSubs.includes(activeSubjectFilter)) activeSubjectFilter = 'all';

  const sortedLessons = [...myLessons].sort((a, b) => {
    const dCmp = String(b.date || '').localeCompare(String(a.date || ''));
    if (dCmp !== 0) return dCmp;
    return (b.createdAt || 0) - (a.createdAt || 0);
  });

  if (!didAutoOpenFirstLesson && sortedLessons.length > 0) {
    openLessonIds.add(sortedLessons[0].id);
    didAutoOpenFirstLesson = true;
  }

  document.getElementById('profileSubjectFilters').innerHTML = [
    `<button onclick="setSubjectFilter('all')" class="px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition shrink-0 ${activeSubjectFilter === 'all' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200'}">كل المواد (${sortedLessons.length})</button>`,
    ...allLessonSubs.map(sub => {
      const cnt = sortedLessons.filter(l => l.subject === sub).length;
      const active = activeSubjectFilter === sub;
      const meta = getSubjectMeta(sub);
      return `<button onclick="setSubjectFilter('${escapeHtml(sub)}')" class="px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition shrink-0 ${active ? 'brand-bg text-white brand-border' : 'bg-white text-slate-600 border-slate-200'}">${meta.icon} ${escapeHtml(sub)} (${cnt})</button>`;
    })
  ].join('');

  const filteredLessons = activeSubjectFilter === 'all'
    ? sortedLessons
    : sortedLessons.filter(l => l.subject === activeSubjectFilter);

  const lessonsEl = document.getElementById('profileLessonsList');
  if (!filteredLessons.length) {
    lessonsEl.innerHTML = `<div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400 font-bold text-sm">مفيش دروس مسجلة في القسم ده لسه.</div>`;
  } else {
    if (activeSubjectFilter === 'all') {
      // Group lessons neatly by subject folder
      const groupedMap = new Map();
      allLessonSubs.forEach(sName => groupedMap.set(sName, []));
      filteredLessons.forEach(ls => {
        const key = ls.subject || 'عام';
        if (!groupedMap.has(key)) groupedMap.set(key, []);
        groupedMap.get(key).push(ls);
      });

      const sectionsHtml = [];
      for (const [subName, subLessons] of groupedMap.entries()) {
        if (!subLessons.length) continue;
        const meta = getSubjectMeta(subName);
        const isGroupClosed = closedSubjectGroups.has(subName);
        const jsSafeSub = String(subName).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

        sectionsHtml.push(`
          <div class="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
            <button type="button" onclick="toggleSubjectGroup('${escapeHtml(jsSafeSub)}')" class="w-full px-4 py-3 bg-slate-50/90 hover:bg-slate-100/80 border-b border-slate-200/70 flex items-center justify-between gap-2 text-right transition cursor-pointer">
              <div class="flex items-center gap-2.5">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black ${meta.classes}">${meta.icon} ${escapeHtml(subName)}</span>
                <span class="text-xs font-extrabold text-slate-500">${subLessons.length} ${subLessons.length === 1 ? 'حصة' : subLessons.length === 2 ? 'حصتين' : 'حصص'}</span>
              </div>
              <i class="fa-solid fa-chevron-down text-slate-400 text-xs transition-transform duration-200 ${isGroupClosed ? '' : 'rotate-180'}"></i>
            </button>
            <div class="${isGroupClosed ? 'hidden' : ''} divide-y divide-slate-100">
              ${subLessons.map((ls, idx) => renderLessonAccordionItem(ls, idx === 0 && subLessons.length > 0)).join('')}
            </div>
          </div>
        `);
      }
      lessonsEl.innerHTML = sectionsHtml.join('');
    } else {
      // Single subject selected: show sleek list directly
      lessonsEl.innerHTML = `
        <div class="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden divide-y divide-slate-100">
          ${filteredLessons.map((ls, idx) => renderLessonAccordionItem(ls, idx === 0)).join('')}
        </div>
      `;
    }

    // Hydrate any lazy-loaded images inside currently open lessons
    filteredLessons.forEach(ls => {
      if (openLessonIds.has(ls.id)) {
        hydrateLessonImages(ls.id);
      }
    });
  }

  // 2. HOMEWORKS TAB
  const hwEl = document.getElementById('profileHomeworksList');
  if (!myHws.length) {
    hwEl.innerHTML = `<div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400 font-bold text-sm">مفيش واجبات مطلوبة حالياً 🎉</div>`;
  } else {
    hwEl.innerHTML = myHws.map(hw => {
      let statusBadge = '<span class="px-2.5 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-800">🟡 مطلوب</span>';
      if (hw.status === 'submitted') statusBadge = '<span class="px-2.5 py-1 rounded-full text-xs font-black bg-sky-100 text-sky-800">🔵 تم التسليم — بانتظار المراجعة</span>';
      if (hw.status === 'reviewed') statusBadge = '<span class="px-2.5 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800">🟢 تمت المراجعة</span>';

      return `
        <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              ${renderSubjectBadge(hw.subject)}
              ${statusBadge}
            </div>
            ${hw.dueDate ? `<span class="text-xs font-bold text-slate-400">التسليم: ${escapeHtml(hw.dueDate)}</span>` : ''}
          </div>
          <h3 class="text-base font-black text-slate-900">${escapeHtml(hw.title)}</h3>

          ${hw.submissionPhoto ? `
            <div class="flex items-center gap-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <img src="${hw.submissionPhoto}" onclick="openHwLightbox('${hw.id}')" class="w-16 h-16 rounded-lg object-cover cursor-pointer border border-slate-300 shrink-0" title="اضغطي للتكبير" />
              <div class="text-xs text-slate-600">
                <div class="font-extrabold text-slate-800">صورة الكراسة المرفوعة (اضغطي للتكبير)</div>
                ${hw.submissionNote ? `<p class="mt-0.5">${escapeHtml(hw.submissionNote)}</p>` : ''}
              </div>
            </div>` : (hw.submissionNote ? `<p class="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl">💬 ملاحظة الأم: ${escapeHtml(hw.submissionNote)}</p>` : '')}

          ${hw.status === 'reviewed' ? `
            <div class="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center justify-between gap-2">
              <div class="text-sm font-extrabold text-emerald-900">
                <i class="fa-solid fa-circle-check text-emerald-600 ml-1"></i>
                رد ${escapeHtml(window.appState.settings.teacherName)}: ${escapeHtml(hw.teacherFeedback || 'تم ✅')}
              </div>
              ${hw.starsAwarded ? `<span class="bg-white border border-emerald-200 text-amber-600 font-black text-xs px-2.5 py-1 rounded-lg shrink-0">+${hw.starsAwarded} ⭐</span>` : ''}
            </div>` : ''}

          ${hw.status !== 'reviewed' ? `
            <button onclick="openSubmitHwModal('${hw.id}')" class="w-full sm:w-auto px-5 py-3 sm:py-2.5 rounded-xl ${hw.status === 'pending' ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200'} text-xs sm:text-sm font-extrabold transition">
              <i class="fa-solid fa-camera ml-1"></i>
              ${hw.status === 'pending' ? 'تصوير / رفع صورة الواجب' : 'تغيير صورة الواجب المسلّم'}
            </button>` : ''}
        </div>
      `;
    }).join('');
  }

  // 2.5 GAMES / PLAYGROUND TAB
  if (typeof window.renderProfileGamesTab === 'function') {
    window.renderProfileGamesTab(st);
  }

  // 3. RESOURCES / LIBRARY TAB (الملازم والورق والفيديوهات)
  const resSubs = ['all', ...subs];
  if (!resSubs.includes(activeResSubjectFilter)) activeResSubjectFilter = 'all';

  document.getElementById('profileResFilters').innerHTML = resSubs.map(sub => {
    const label = sub === 'all' ? `الكل (${myResources.length})` : `${getSubjectMeta(sub).icon} ${sub}`;
    const active = activeResSubjectFilter === sub;
    return `<button onclick="setResSubjectFilter('${escapeHtml(sub)}')" class="px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition shrink-0 ${active ? 'brand-bg text-white brand-border' : 'bg-white text-slate-600 border-slate-200'}">${escapeHtml(label)}</button>`;
  }).join('');

  const filteredRes = activeResSubjectFilter === 'all' ? myResources : myResources.filter(r => r.subject === activeResSubjectFilter);
  const resEl = document.getElementById('profileResourcesList');
  if (!filteredRes.length) {
    resEl.innerHTML = `<div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400 font-bold text-sm">مفيش ملازم أو فيديوهات مرفوعة في القسم ده لسه 📁</div>`;
  } else {
    resEl.innerHTML = filteredRes.map(r => {
      const ytId = extractYouTubeId(r.url || '');
      const typeLabel = r.type === 'video' ? '🎬 فيديو' : r.type === 'worksheet' ? '📄 ورقة تمرين' : '📚 ملزمة / ملف';
      return `
        <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              ${r.subject && r.subject !== 'عام' ? renderSubjectBadge(r.subject) : '<span class="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-slate-100 text-slate-700">📌 عام</span>'}
              <span class="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-amber-50 text-amber-800">${typeLabel}</span>
            </div>
          </div>
          <div>
            <h3 class="text-base font-black text-slate-900">${escapeHtml(r.title)}</h3>
            ${r.description ? `<p class="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">${escapeHtml(r.description)}</p>` : ''}
          </div>

          ${r.imageData ? `
            <div class="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-2.5">
              <img src="${r.imageData}" onclick="openResourceLightbox('${r.id}')" class="max-h-64 w-auto mx-auto rounded-xl cursor-pointer shadow-sm" title="اضغطي للتكبير" />
              <div class="flex flex-wrap justify-center gap-2">
                <button onclick="openResourceLightbox('${r.id}')" class="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-extrabold">🔍 تكبير الورقة</button>
                <a href="${r.imageData}" download="${escapeHtml(r.title)}.jpg" class="px-4 py-2 rounded-xl brand-bg text-white text-xs font-extrabold">⬇️ حفظ على الموبايل</a>
              </div>
            </div>` : ''}

          ${r.pdfData ? `
            <div class="bg-rose-50/70 border border-rose-200 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2.5">
              <div class="flex items-center gap-2.5 min-w-0">
                <div class="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center text-lg shrink-0"><i class="fa-solid fa-file-pdf"></i></div>
                <div class="min-w-0">
                  <div class="text-xs font-black text-rose-950 truncate">${escapeHtml(r.pdfName || (r.title + '.pdf'))}</div>
                  <div class="text-[11px] font-bold text-rose-700">ملزمة PDF جاهزة للفتح والتحميل</div>
                </div>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <button onclick="openResourcePdf('${r.id}')" class="px-3.5 py-2 rounded-xl bg-white border border-rose-200 text-rose-700 hover:bg-rose-100 text-xs font-extrabold transition">👁️ فتح</button>
                <a href="${r.pdfData}" download="${escapeHtml(r.pdfName || (r.title + '.pdf'))}" class="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold transition">⬇️ تحميل PDF</a>
              </div>
            </div>` : ''}

          ${ytId ? renderCompactVideoCard(ytId, r.title || 'فيديو تعليمي') : (r.url ? `
            <a href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer" class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl brand-bg text-white text-xs sm:text-sm font-extrabold shadow-sm transition">
              <i class="fa-solid ${r.type === 'video' ? 'fa-play' : 'fa-file-arrow-down'}"></i>
              ${r.type === 'video' ? 'مشاهدة الفيديو' : 'فتح / تحميل الملزمة'}
            </a>` : '')}
        </div>
      `;
    }).join('');
  }

  // 4. NOTIFICATIONS TAB
  const notifsEl = document.getElementById('profileNotifsList');
  if (!myNotifs.length) {
    notifsEl.innerHTML = `<div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400 font-bold text-sm">مفيش إشعارات جديدة حالياً.</div>`;
  } else {
    notifsEl.innerHTML = myNotifs.map(n => {
      const borderCol = n.type === 'apology' ? 'border-r-rose-500' : n.type === 'schedule' ? 'border-r-amber-500' : n.type === 'star' ? 'border-r-emerald-500' : 'border-r-sky-500';
      return `
        <div class="bg-white rounded-2xl border border-slate-200 border-r-4 ${borderCol} p-4 shadow-sm ${n.read ? 'opacity-80' : 'ring-1 ring-sky-200'}">
          <div class="flex items-center justify-between gap-2 mb-1">
            <h4 class="font-black text-sm text-slate-900">${escapeHtml(n.title)}</h4>
            ${!n.read ? '<span class="text-[10px] font-black bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full">جديد</span>' : ''}
          </div>
          <p class="text-sm text-slate-600 leading-relaxed">${escapeHtml(n.message)}</p>
        </div>
      `;
    }).join('');
  }
}

function setSubjectFilter(sub) {
  activeSubjectFilter = sub;
  renderProfile();
}

function setResSubjectFilter(sub) {
  activeResSubjectFilter = sub;
  renderProfile();
}

async function markAllNotifsRead() {
  const unread = window.appState.notifications.filter(n => n.studentId === activeStudentId && !n.read);
  for (const n of unread) {
    await window.DB.update('notifications', n.id, { read: true });
  }
  showToast('تم تحديد كل الإشعارات كمقروءة ✓');
}

// ============================================================================
// تسجيل طفل جديد (من شاشة الأمهات — التعديل لاحقاً محصور بلوحة المعلمة للخصوصية)
// ============================================================================
function renderSubjectCheckboxesInModal(selectedList = []) {
  const container = document.getElementById('studentSubjectsContainer');
  const allSubs = window.appState.settings.subjects || [];
  container.innerHTML = allSubs.map(sub => {
    const checked = selectedList.includes(sub.name) ? 'checked' : '';
    return `
      <label class="pill-check cursor-pointer">
        <input type="checkbox" name="stSubjects" value="${escapeHtml(sub.name)}" ${checked} class="hidden" />
        <span class="inline-block px-3.5 py-1.5 rounded-full border border-slate-300 bg-white text-slate-700 text-xs font-extrabold transition">${sub.icon || '📘'} ${escapeHtml(sub.name)}</span>
      </label>
    `;
  }).join('');
}

function openStudentModal() {
  document.getElementById('studentForm').reset();
  document.getElementById('studentPhotoData').value = '';
  document.getElementById('studentPhotoPreviewWrap').innerHTML = '<i class="fa-solid fa-child-reaching"></i>';
  renderSubjectCheckboxesInModal(['عربي', 'إنجليزي']);
  openModal('studentModal');
}

async function handleStudentPhotoPick(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const compressed = await compressImageFile(file, 320, 0.78);
    document.getElementById('studentPhotoData').value = compressed;
    document.getElementById('studentPhotoPreviewWrap').innerHTML = `<img src="${compressed}" class="w-full h-full object-cover" />`;
  } catch {
    showToast('حصلت مشكلة في تحميل الصورة، جربي صورة تانية.');
  }
}

async function handleSaveStudent(e) {
  e.preventDefault();
  const name = document.getElementById('stName').value.trim();
  const age = parseInt(document.getElementById('stAge').value, 10) || 5;
  const momName = document.getElementById('stMomName').value.trim();
  const momPhone = document.getElementById('stMomPhone').value.trim();
  const photo = document.getElementById('studentPhotoData').value;
  const subjects = Array.from(document.querySelectorAll('input[name="stSubjects"]:checked')).map(cb => cb.value);

  if (!subjects.length) {
    showToast('اختاري مادة واحدة على الأقل للبطل!');
    return;
  }

  const newId = genId('st');
  await window.DB.set('students', newId, {
    name, age, momName, momPhone, photo, subjects,
    stars: 1,
    packageTotal: 8,
    sessionsUsed: 0,
    accessPin: generateRandomPin(),
    privateNotes: '',
    nextSession: { dateText: 'سيتم تحديد الميعاد قريباً', status: 'confirmed', note: '' },
    createdAt: Date.now()
  });

  // تنبيه تليجرام فوري للمعلمة
  sendTelegramAlert(
    `🌟 بطل جديد سجّل في «${window.appState.settings.siteName}»!\n` +
    `👧👦 الاسم: ${name} (${age} سنوات)\n` +
    `👩 الأم: ${momName}` + (momPhone ? ` (${momPhone})` : '') + `\n` +
    `📚 المواد: ${subjects.join('، ')}`
  );
  await window.DB.set('notifications', genId('nt'), {
    studentId: newId,
    type: 'star',
    title: `أهلاً بيك يا ${name} في ${window.appState.settings.siteName}! 🌟`,
    message: `نورت المنصة وهديتك أول نجمة تشجيعية ⭐ (${subjects.join('، ')})`,
    read: false,
    createdAt: Date.now()
  });
  closeModal('studentModal');
  showToast(`تم تسجيل ${name} بنجاح 🎉`);
  markChildUnlocked(newId);
  openChildProfile(newId, true);
}

// ============================================================================
// تسليم صورة الواجب من الموبايل
// ============================================================================
function openSubmitHwModal(hwId) {
  const hw = window.appState.homeworks.find(h => h.id === hwId);
  if (!hw) return;
  document.getElementById('submitHwId').value = hwId;
  document.getElementById('submitHwSubtitle').textContent = `${hw.subject} — ${hw.title}`;
  document.getElementById('submitHwNote').value = hw.submissionNote || '';
  document.getElementById('submitHwPhotoData').value = hw.submissionPhoto || '';
  document.getElementById('hwPhotoInput').value = '';

  if (hw.submissionPhoto) {
    document.getElementById('hwPhotoPreviewImg').src = hw.submissionPhoto;
    document.getElementById('hwPhotoPreviewBox').classList.remove('hidden');
  } else {
    document.getElementById('hwPhotoPreviewBox').classList.add('hidden');
  }
  openModal('submitHwModal');
}

async function handleHwPhotoPick(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    showToast('جاري ضغط وتجهيز الصورة...');
    const compressed = await compressImageFile(file, 950, 0.74);
    document.getElementById('submitHwPhotoData').value = compressed;
    document.getElementById('hwPhotoPreviewImg').src = compressed;
    document.getElementById('hwPhotoPreviewBox').classList.remove('hidden');
  } catch {
    showToast('مشكلة في قراءة الصورة، جربي تاني.');
  }
}

async function handleConfirmSubmitHw(e) {
  e.preventDefault();
  const hwId = document.getElementById('submitHwId').value;
  const photo = document.getElementById('submitHwPhotoData').value;
  const note = document.getElementById('submitHwNote').value.trim();

  if (!photo && !note) {
    showToast('ارفعي صورة الواجب أو اكتبي ملاحظة قبل الإرسال!');
    return;
  }

  const hwObj = window.appState.homeworks.find(h => h.id === hwId);
  const stObj = hwObj ? window.appState.students.find(s => s.id === hwObj.studentId) : null;

  await window.DB.update('homeworks', hwId, {
    status: 'submitted',
    submissionPhoto: photo,
    submissionNote: note,
    submittedAt: Date.now()
  });

  // تنبيه تليجرام فوري للمعلمة
  sendTelegramAlert(
    `📥 تم تسليم واجب جديد على «${window.appState.settings.siteName}»!\n` +
    `👧👦 البطل: ${stObj?.name || 'طالب'}\n` +
    `📚 المادة: ${hwObj?.subject || '—'}\n` +
    `📝 الواجب: ${hwObj?.title || '—'}` +
    (note ? `\n💬 ملاحظة الأم: ${note}` : '') +
    `\n🔗 افتحي لوحة التحكم للتصحيح السريع: https://sahl-w-baseet.web.app/admin.html`
  );

  closeModal('submitHwModal');
  showToast('تم إرسال الواجب للمراجعة بنجاح ✅');
}

// ============================================================================
// INIT
// ============================================================================
window.addEventListener('DOMContentLoaded', () => {
  window.DB.init(() => {
    renderPublicApp();
  });

  const params = new URLSearchParams(window.location.search);
  const stParam = params.get('student');
  if (stParam) {
    setTimeout(() => {
      if (window.appState.students.some(s => s.id === stParam)) {
        openChildProfile(stParam);
      }
    }, 150);
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});

// ============================================================================
// فتح ملفات الـ PDF المرفوعة مباشرة بسلاسة على الموبايل والكمبيوتر
// ============================================================================
function openPdfDataUrl(dataUrl, fileName = 'ملزمة.pdf') {
  if (!dataUrl) return;
  try {
    const parts = dataUrl.split(',');
    const binStr = atob(parts[1] || '');
    const len = binStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = binStr.charCodeAt(i);
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const blobUrl = URL.createObjectURL(blob);
    const win = window.open(blobUrl, '_blank', 'noopener,noreferrer');
    if (!win) {
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = fileName;
      a.click();
    }
    setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
  } catch {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = fileName;
    a.click();
  }
}

function openLessonPdf(lsId) {
  const ls = window.appState.lessons.find(x => x.id === lsId);
  if (ls && ls.pdfData) openPdfDataUrl(ls.pdfData, ls.pdfName || `ملزمة_${ls.subject || 'الدرس'}.pdf`);
}

function openResourcePdf(resId) {
  const r = window.appState.resources.find(x => x.id === resId);
  if (r && r.pdfData) openPdfDataUrl(r.pdfData, r.pdfName || `${r.title || 'ملزمة'}.pdf`);
}

// ============================================================================
// كارت الفيديو المصغّر + نافذة تشغيل الفيديو المنبثقة (تفتح عند الضغط فقط)
// ============================================================================
function renderCompactVideoCard(ytId, title = 'فيديو الحصة') {
  const safeId = escapeHtml(ytId);
  const safeTitle = escapeHtml(title);
  const jsSafeTitle = String(title || 'فيديو الحصة').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n/g, ' ');
  return `
    <div onclick="openVideoModal('${safeId}', '${escapeHtml(jsSafeTitle)}')" class="cursor-pointer group bg-red-50/60 hover:bg-red-50 border border-red-200/90 rounded-2xl p-2.5 sm:p-3 flex items-center justify-between gap-3 transition">
      <div class="flex items-center gap-3 min-w-0">
        <div class="relative w-20 h-12 sm:w-24 sm:h-14 rounded-xl overflow-hidden bg-slate-900 shrink-0 shadow-sm border border-slate-200">
          <img src="https://img.youtube.com/vi/${safeId}/mqdefault.jpg" alt="${safeTitle}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
          <div class="absolute inset-0 bg-black/25 flex items-center justify-center">
            <span class="w-7 h-7 rounded-full bg-red-600 text-white flex items-center justify-center text-[11px] shadow-md group-hover:scale-110 transition">
              <i class="fa-solid fa-play"></i>
            </span>
          </div>
        </div>
        <div class="min-w-0">
          <div class="text-xs sm:text-sm font-black text-slate-900 truncate">🎬 ${safeTitle}</div>
          <div class="text-[11px] font-bold text-red-700 mt-0.5">اضغطي لتشغيل الفيديو في نافذة شيك</div>
        </div>
      </div>
      <span class="shrink-0 px-3 sm:px-3.5 py-2 rounded-xl bg-red-600 group-hover:bg-red-700 text-white text-xs font-extrabold shadow-sm transition inline-flex items-center gap-1.5">
        <i class="fa-solid fa-play text-[10px]"></i>
        <span class="hidden sm:inline">تشغيل</span>
      </span>
    </div>
  `;
}

function openVideoModal(ytId, title = 'فيديو تعليمي') {
  if (!ytId) return;
  let modal = document.getElementById('videoPlayerModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'videoPlayerModal';
    modal.className = 'hidden fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5';
    modal.onclick = () => closeVideoModal();
    modal.innerHTML = `
      <div class="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl" onclick="event.stopPropagation()">
        <div class="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-800">
          <h3 id="videoModalTitle" class="text-white font-black text-sm sm:text-base truncate">🎬 فيديو تعليمي</h3>
          <button type="button" onclick="closeVideoModal()" class="w-9 h-9 rounded-full bg-white/10 hover:bg-rose-600 text-white font-black flex items-center justify-center transition shrink-0" aria-label="إغلاق">✕</button>
        </div>
        <div class="p-2 sm:p-3 bg-black">
          <div class="video-embed-box">
            <iframe id="videoModalIframe" src="" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
        closeVideoModal();
      }
    });
  }

  const titleEl = document.getElementById('videoModalTitle');
  const iframe = document.getElementById('videoModalIframe');
  if (titleEl) titleEl.textContent = `🎬 ${title}`;
  if (iframe) iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(ytId)}?autoplay=1&rel=0`;
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeVideoModal() {
  const modal = document.getElementById('videoPlayerModal');
  const iframe = document.getElementById('videoModalIframe');
  if (iframe) iframe.src = '';
  if (modal) modal.classList.add('hidden');
  document.body.style.overflow = '';
}

// ============================================================================
// عرض الحصص كأكورديون أنيق (مقفول افتراضياً ويفتح بضغطة) + تحميل المرفقات عند الطلب
// ============================================================================
function renderLessonAccordionItem(ls, isLatestInGroup = false) {
  const isOpen = openLessonIds.has(ls.id);
  const { counts, atts } = summarizeLessonAttachments(ls);

  const badges = [];
  if (counts.pdf) badges.push(`<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200/80 text-[10px] font-black">📄 ${counts.pdf}</span>`);
  if (counts.video) badges.push(`<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200/80 text-[10px] font-black">🎬 ${counts.video}</span>`);
  if (counts.image) badges.push(`<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200/80 text-[10px] font-black">🖼️ ${counts.image}</span>`);
  if (counts.link) badges.push(`<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/80 text-[10px] font-black">🔗 ${counts.link}</span>`);

  const pdfAtts = atts.filter(a => a.type === 'pdf');
  const vidAtts = atts.filter(a => a.type === 'video');
  const imgAtts = atts.filter(a => a.type === 'image');
  const linkAtts = atts.filter(a => a.type === 'link');

  return `
    <div class="transition ${isOpen ? 'bg-sky-50/20' : 'bg-white'}">
      <!-- Slim Clickable Row Header -->
      <button type="button" onclick="toggleLessonAccordion('${ls.id}')" class="w-full px-4 py-3.5 hover:bg-slate-50/90 flex items-center justify-between gap-3 text-right transition cursor-pointer">
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-1.5 mb-1">
            <span class="inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-lg">
              <i class="fa-regular fa-calendar text-[10px]"></i>${escapeHtml(ls.date || '')}
            </span>
            ${isLatestInGroup ? `<span class="text-[10px] font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">الأحدث</span>` : ''}
            ${badges.join('')}
          </div>
          <div class="font-black text-sm sm:text-base text-slate-900 leading-snug">${escapeHtml(ls.title)}</div>
        </div>
        <div class="w-8 h-8 rounded-full ${isOpen ? 'bg-sky-100 text-sky-700' : 'bg-slate-100 text-slate-500'} flex items-center justify-center shrink-0 transition">
          <i class="fa-solid fa-chevron-down text-xs transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}"></i>
        </div>
      </button>

      <!-- Collapsible Body (Shows all PDFs, Videos, Images & Links inside this Lesson) -->
      <div class="${isOpen ? '' : 'hidden'} px-4 pb-4 pt-1 space-y-3 border-t border-slate-100/80">
        ${ls.details ? `<p class="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50/80 rounded-xl p-3 border border-slate-100">${escapeHtml(ls.details)}</p>` : ''}

        ${pdfAtts.length ? `
          <div class="space-y-2">
            ${pdfAtts.map(att => `
              <div class="bg-rose-50/70 border border-rose-200 rounded-2xl p-2.5 sm:p-3 flex flex-wrap items-center justify-between gap-2.5">
                <div class="flex items-center gap-2.5 min-w-0 flex-1">
                  <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center text-base shrink-0"><i class="fa-solid fa-file-pdf"></i></div>
                  <div class="min-w-0">
                    <div class="text-xs sm:text-sm font-black text-rose-950 truncate">${escapeHtml(att.title || att.fileName || 'ملزمة الحصة')}</div>
                    <div class="text-[10px] sm:text-[11px] font-bold text-rose-700">ملزمة PDF جاهزة للفتح أو الطباعة${att.sizeKB ? ` (${att.sizeKB} KB)` : ''}</div>
                  </div>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <button type="button" onclick="openLessonAttachmentPdf('${ls.id}', '${att.id}', false)" class="px-3 py-1.5 sm:py-2 rounded-xl bg-white border border-rose-200 text-rose-700 hover:bg-rose-100 text-xs font-extrabold transition">👁️ فتح</button>
                  <button type="button" onclick="openLessonAttachmentPdf('${ls.id}', '${att.id}', true)" class="px-3 py-1.5 sm:py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold transition">⬇️ تحميل</button>
                </div>
              </div>
            `).join('')}
          </div>` : ''}

        ${vidAtts.length ? `
          <div class="space-y-2">
            ${vidAtts.map(att => {
              const ytId = extractYouTubeId(att.url || '');
              return ytId
                ? renderCompactVideoCard(ytId, att.title || ls.title || 'فيديو الحصة')
                : `<a href="${escapeHtml(att.url)}" target="_blank" rel="noopener noreferrer" class="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-800 text-xs font-extrabold transition"><span>🎬 ${escapeHtml(att.title || 'مشاهدة الفيديو')}</span><i class="fa-solid fa-arrow-up-right-from-square"></i></a>`;
            }).join('')}
          </div>` : ''}

        ${linkAtts.length ? `
          <div class="space-y-2">
            ${linkAtts.map(att => `
              <a href="${escapeHtml(att.url)}" target="_blank" rel="noopener noreferrer" class="flex items-center justify-between gap-2.5 p-2.5 sm:p-3 rounded-2xl bg-indigo-50/70 hover:bg-indigo-100/70 border border-indigo-200 text-indigo-900 transition">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center text-sm shrink-0"><i class="fa-solid fa-link"></i></div>
                  <div class="min-w-0">
                    <div class="text-xs sm:text-sm font-black truncate">${escapeHtml(att.title || 'فتح الرابط المرفق')}</div>
                    <div class="text-[10px] font-bold text-indigo-600 truncate">اضغطي للفتح</div>
                  </div>
                </div>
                <span class="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold shrink-0">فتح ↗</span>
              </a>
            `).join('')}
          </div>` : ''}

        ${imgAtts.length ? `
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            ${imgAtts.map(att => {
              const immediateSrc = att.inlineData || (att.fileId && window._fileCache?.[att.fileId]?.data) || '';
              return `
                <div class="bg-slate-50 border border-slate-200 rounded-2xl p-2 flex flex-col gap-1.5">
                  <div onclick="openLessonAttachmentImage('${ls.id}', '${att.id}')" class="cursor-pointer h-28 rounded-xl bg-white border border-slate-100 overflow-hidden flex items-center justify-center">
                    ${immediateSrc
                      ? `<img src="${immediateSrc}" alt="${escapeHtml(att.title || 'ورقة')}" class="w-full h-full object-cover hover:scale-105 transition" />`
                      : `<img data-lazy-file="${escapeHtml(att.fileId || '')}" alt="${escapeHtml(att.title || 'ورقة')}" class="hidden w-full h-full object-cover" /><span data-lazy-placeholder="${escapeHtml(att.fileId || '')}" class="text-[11px] font-bold text-slate-400">🖼️ جاري التحميل...</span>`}
                  </div>
                  <div class="text-[11px] font-extrabold text-slate-700 truncate text-center">${escapeHtml(att.title || 'ورقة تمرين')}</div>
                  <div class="flex gap-1">
                    <button type="button" onclick="openLessonAttachmentImage('${ls.id}', '${att.id}')" class="flex-1 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 text-[10px] font-extrabold">🔍 تكبير</button>
                    <button type="button" onclick="downloadLessonAttachmentImage('${ls.id}', '${att.id}')" class="flex-1 py-1 rounded-lg brand-bg text-white text-[10px] font-extrabold">⬇️ حفظ</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>` : ''}

        ${!ls.details && !atts.length ? `<p class="text-xs text-slate-400 font-bold text-center py-2">تم تسجيل الحصة بنجاح ✅</p>` : ''}
      </div>
    </div>
  `;
}

function toggleLessonAccordion(lessonId) {
  if (openLessonIds.has(lessonId)) {
    openLessonIds.delete(lessonId);
  } else {
    openLessonIds.add(lessonId);
  }
  renderProfile();
}

function toggleSubjectGroup(subjectName) {
  if (closedSubjectGroups.has(subjectName)) {
    closedSubjectGroups.delete(subjectName);
  } else {
    closedSubjectGroups.add(subjectName);
  }
  renderProfile();
}

async function hydrateLessonImages(lessonId) {
  const ls = window.appState.lessons.find(x => x.id === lessonId);
  if (!ls) return;
  const imgAtts = getLessonAttachments(ls).filter(a => a.type === 'image' && a.fileId);
  for (const att of imgAtts) {
    const fileRec = await window.DB.getFile(att.fileId);
    if (fileRec && fileRec.data) {
      document.querySelectorAll(`img[data-lazy-file="${att.fileId}"]`).forEach(img => {
        img.src = fileRec.data;
        img.classList.remove('hidden');
      });
      document.querySelectorAll(`[data-lazy-placeholder="${att.fileId}"]`).forEach(ph => {
        ph.classList.add('hidden');
      });
    }
  }
}

async function resolveAttachmentData(lessonId, attId) {
  const ls = window.appState.lessons.find(x => x.id === lessonId);
  if (!ls) return null;
  const att = getLessonAttachments(ls).find(a => a.id === attId);
  if (!att) return null;

  if (att.inlineData) return { att, data: att.inlineData };
  if (att.fileId) {
    const cached = window._fileCache?.[att.fileId];
    if (!cached) showToast('جاري تجهيز الملف...');
    const rec = await window.DB.getFile(att.fileId);
    if (rec && rec.data) return { att, data: rec.data };
  }
  return null;
}

async function openLessonAttachmentPdf(lessonId, attId, forceDownload = false) {
  const res = await resolveAttachmentData(lessonId, attId);
  if (!res) {
    showToast('تعذّر تحميل ملف الـ PDF، جربي مرة تانية.');
    return;
  }
  const fileName = res.att.fileName || `${res.att.title || 'ملزمة'}.pdf`;
  if (forceDownload) {
    const a = document.createElement('a');
    a.href = res.data;
    a.download = fileName.endsWith('.pdf') ? fileName : fileName + '.pdf';
    a.click();
    showToast('تم بدء تحميل الملزمة ⬇️');
  } else {
    openPdfDataUrl(res.data, fileName);
  }
}

async function openLessonAttachmentImage(lessonId, attId) {
  const res = await resolveAttachmentData(lessonId, attId);
  if (res && res.data) openLightbox(res.data);
}

async function downloadLessonAttachmentImage(lessonId, attId) {
  const res = await resolveAttachmentData(lessonId, attId);
  if (!res || !res.data) return;
  const a = document.createElement('a');
  a.href = res.data;
  a.download = res.att.fileName || `${res.att.title || 'ورقة'}.jpg`;
  a.click();
  showToast('تم حفظ الصورة على جهازك ⬇️');
}
