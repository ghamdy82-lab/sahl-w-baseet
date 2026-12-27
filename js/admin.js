// ============================================================================
// سهل وبسيط — منطق لوحة التحكم المستقلة (admin.html)
// ============================================================================

let isAdminAuthed = sessionStorage.getItem('swb_admin_auth') === '1';
let activeAdminTab = 'review';
let brandingFormHydrated = false;

const PRESET_THEMES = [
  { name: 'كحلي وأزرق', primary: '#1E3A8A', secondary: '#0284C7' },
  { name: 'سماوي وزمردي', primary: '#0EA5E9', secondary: '#10B981' },
  { name: 'بنفسجي ووردي', primary: '#8B5CF6', secondary: '#EC4899' },
  { name: 'برتقالي دافئ', primary: '#F59E0B', secondary: '#EF4444' },
  { name: 'أخضر هادئ', primary: '#059669', secondary: '#14B8A6' }
];

function checkAdminAuth() {
  if (window.IS_DEMO_MODE) {
    const qBtn = document.getElementById('demoQuickLoginBtn');
    if (qBtn) qBtn.classList.remove('hidden');
    const pinInp = document.getElementById('adminPinInput');
    if (pinInp && !pinInp.value) pinInp.value = '1234';
    const bLink = document.getElementById('adminLoginBackLink');
    if (bLink) bLink.href = 'index.html?demo=1';
    const hLink = document.getElementById('adminHeaderSiteLink');
    if (hLink) hLink.href = 'index.html?demo=1';
  }
  document.getElementById('adminLoginScreen').classList.toggle('hidden', isAdminAuthed);
  document.getElementById('adminShell').classList.toggle('hidden', !isAdminAuthed);
  if (isAdminAuthed) {
    renderAdminApp();
  }
}

function quickDemoAdminLogin() {
  isAdminAuthed = true;
  sessionStorage.setItem('swb_admin_auth', '1');
  checkAdminAuth();
  showToast('أهلاً بك في لوحة التحكم التجريبية! جرّب كل المميزات بحرية ✨👑');
}

function handleAdminLogin(e) {
  e.preventDefault();
  const entered = document.getElementById('adminPinInput').value.trim();
  const actualPin = window.appState.settings.adminPin || '1234';
  if (entered === actualPin) {
    isAdminAuthed = true;
    sessionStorage.setItem('swb_admin_auth', '1');
    checkAdminAuth();
    showToast(`أهلاً بيكي يا ${window.appState.settings.teacherName} 👑`);
  } else {
    showToast('الرقم السري غير صحيح، جربي تاني!');
  }
}

function logoutAdmin() {
  isAdminAuthed = false;
  sessionStorage.removeItem('swb_admin_auth');
  document.getElementById('adminPinInput').value = '';
  checkAdminAuth();
}

function switchAdminTab(tab) {
  activeAdminTab = tab;
  document.querySelectorAll('.admin-nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  document.querySelectorAll('.admin-mob-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  ['review', 'lessons', 'games', 'resources', 'notify', 'students', 'branding', 'system'].forEach(t => {
    const sec = document.getElementById('tab-' + t);
    if (sec) sec.classList.toggle('hidden', t !== tab);
  });
  if (tab === 'branding') hydrateBrandingForm();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  renderAdminApp();
}

function renderAdminApp() {
  const s = window.appState.settings;
  document.title = `لوحة التحكم | ${s.siteName}`;
  document.getElementById('adminBrandLogo').innerHTML = renderBrandLogoHTML('w-9 h-9 text-base');
  document.getElementById('adminBrandTitle').textContent = `لوحة تحكم ${s.siteName}`;
  document.getElementById('adminTeacherWelcome').textContent = `أهلاً يا ${s.teacherName}`;

  if (!isAdminAuthed) return;

  const submittedHws = window.appState.homeworks.filter(h => h.status === 'submitted');
  const pendingHws = window.appState.homeworks.filter(h => h.status === 'pending');
  const reviewedHws = window.appState.homeworks.filter(h => h.status === 'reviewed');
  const totalStars = window.appState.students.reduce((sum, st) => sum + (st.stars || 0), 0);

  ['reviewTabBadge', 'mobReviewBadge'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = submittedHws.length;
      el.classList.toggle('hidden', submittedHws.length === 0);
    }
  });

  document.getElementById('adminStats').innerHTML = `
    <div class="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4">
      <div class="text-xl sm:text-2xl font-black text-sky-600">${window.appState.students.length}</div>
      <div class="text-[11px] sm:text-xs font-bold text-slate-500">الأبطال</div>
    </div>
    <div class="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4">
      <div class="text-xl sm:text-2xl font-black text-rose-600">${submittedHws.length}</div>
      <div class="text-[11px] sm:text-xs font-bold text-slate-500">تنتظر التصحيح</div>
    </div>
    <div class="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4">
      <div class="text-xl sm:text-2xl font-black text-emerald-600">${(window.appState.resources || []).length}</div>
      <div class="text-[11px] sm:text-xs font-bold text-slate-500">الملازم والفيديوهات</div>
    </div>
    <div class="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4">
      <div class="text-xl sm:text-2xl font-black text-amber-500">⭐ ${totalStars}</div>
      <div class="text-[11px] sm:text-xs font-bold text-slate-500">مجموع النجوم</div>
    </div>
  `;

  if (activeAdminTab === 'review') renderReviewTab(submittedHws, pendingHws, reviewedHws);
  if (activeAdminTab === 'lessons') renderLessonsTab();
  if (activeAdminTab === 'games' && typeof window.renderAdminGamesTab === 'function') window.renderAdminGamesTab();
  if (activeAdminTab === 'resources') renderResourcesTab();
  if (activeAdminTab === 'notify') renderNotifyTab();
  if (activeAdminTab === 'students') renderStudentsTab();
  if (activeAdminTab === 'branding' && !brandingFormHydrated) hydrateBrandingForm();
  if (activeAdminTab === 'system') renderSystemTab();
}

// ============================================================================
// TAB 1: REVIEW HOMEWORKS
// ============================================================================
function renderReviewTab(submittedHws, pendingHws, reviewedHws) {
  const s = window.appState.settings;
  const defStars = s.defaultApproveStars || 2;
  const subList = document.getElementById('adminSubmittedHwList');

  if (!submittedHws.length) {
    subList.innerHTML = `<div class="text-center py-6 text-slate-400 font-bold text-sm">مفيش واجبات جديدة مستنية المراجعة دلوقتي 🎉</div>`;
  } else {
    subList.innerHTML = submittedHws.map(hw => {
      const st = window.appState.students.find(x => x.id === hw.studentId) || { name: 'طالب' };
      return `
        <div class="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2.5">
              ${renderAvatar(st, 'w-11 h-11 text-base')}
              <div>
                <div class="font-black text-slate-900 text-sm">${escapeHtml(st.name)}</div>
                <div class="text-xs font-bold text-slate-500">${escapeHtml(hw.subject)} • ${escapeHtml(hw.title)}</div>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <button onclick="quickApproveHw('${hw.id}')" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black shadow-sm transition">
                ✅ تم (+${defStars} ⭐)
              </button>
              <button onclick="deleteHomework('${hw.id}')" class="px-2.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold" title="حذف الواجب">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </div>

          ${hw.submissionPhoto ? `
            <div class="bg-white p-2 rounded-xl border border-slate-200 inline-block">
              <img src="${hw.submissionPhoto}" onclick="openHwLightbox('${hw.id}')" class="max-h-52 rounded-lg cursor-pointer" title="اضغطي للتكبير" />
              <div class="text-[11px] text-center text-sky-600 font-bold mt-1">🔍 اضغطي على الصورة لتكبيرها</div>
            </div>` : '<p class="text-xs text-slate-500 font-bold">تم التسليم بدون صورة.</p>'}

          ${hw.submissionNote ? `<p class="text-xs bg-white p-2.5 rounded-xl border border-slate-200 text-slate-700">💬 ملاحظة الأم: ${escapeHtml(hw.submissionNote)}</p>` : ''}

          <div class="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-200">
            <input type="text" id="fb_${hw.id}" placeholder="أو اكتبي ملاحظة مخصصة للأم..." class="flex-1 px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold outline-none" />
            <div class="flex gap-2">
              <select id="stars_${hw.id}" class="flex-1 sm:flex-none px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold outline-none">
                <option value="1">+1 ⭐</option>
                <option value="2" ${defStars === 2 ? 'selected' : ''}>+2 ⭐</option>
                <option value="3" ${defStars === 3 ? 'selected' : ''}>+3 ⭐</option>
                <option value="5" ${defStars === 5 ? 'selected' : ''}>+5 ⭐</option>
              </select>
              <button onclick="customReviewHw('${hw.id}')" class="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold transition">حفظ الرد</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  const pendList = document.getElementById('adminPendingHwList');
  if (!pendingHws.length) {
    pendList.innerHTML = `<div class="text-center py-4 text-slate-400 font-bold text-xs">كل الواجبات اتسلّمت! 👏</div>`;
  } else {
    pendList.innerHTML = pendingHws.map(hw => {
      const st = window.appState.students.find(x => x.id === hw.studentId) || { name: 'طالب' };
      return `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-amber-50/50 border border-amber-200 rounded-2xl p-3.5">
          <div>
            <span class="font-black text-sm text-slate-900">${escapeHtml(st.name)}</span>
            <span class="text-xs font-bold text-slate-500 mx-1">• ${escapeHtml(hw.subject)}</span>
            <div class="text-xs text-slate-700 font-semibold mt-0.5">${escapeHtml(hw.title)}</div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button onclick="sendQuickHwReminder('${hw.id}')" class="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold transition">
              ⏰ تذكير بالواجب
            </button>
            <button onclick="deleteHomework('${hw.id}')" class="px-2.5 py-2 rounded-xl bg-white border border-rose-200 text-rose-600 text-xs font-bold" title="حذف">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  const revList = document.getElementById('adminReviewedHwList');
  if (!reviewedHws.length) {
    revList.innerHTML = `<div class="text-center py-4 text-slate-400 font-bold text-xs">لا توجد واجبات مصححة بعد.</div>`;
  } else {
    revList.innerHTML = reviewedHws.slice(0, 12).map(hw => {
      const st = window.appState.students.find(x => x.id === hw.studentId) || { name: 'طالب' };
      return `
        <div class="flex items-center justify-between gap-2 bg-emerald-50/50 border border-emerald-200 rounded-2xl p-3 text-xs">
          <div>
            <span class="font-black text-slate-900">${escapeHtml(st.name)}</span>
            <span class="text-slate-500 mx-1">(${escapeHtml(hw.subject)})</span>:
            <span class="font-bold text-slate-700">${escapeHtml(hw.title)}</span>
            <div class="text-emerald-800 font-bold mt-0.5">الرد: ${escapeHtml(hw.teacherFeedback)} (+${hw.starsAwarded || 0} ⭐)</div>
          </div>
          <button onclick="deleteHomework('${hw.id}')" class="px-2.5 py-1.5 rounded-lg text-rose-600 hover:bg-rose-100 shrink-0" title="حذف">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      `;
    }).join('');
  }
}

async function quickApproveHw(hwId) {
  const s = window.appState.settings;
  await finishHwReview(hwId, s.defaultApproveMsg || 'تم ✅ ممتاز يا بطل!', s.defaultApproveStars || 2);
}

async function customReviewHw(hwId) {
  const fb = document.getElementById('fb_' + hwId).value.trim() || window.appState.settings.defaultApproveMsg || 'تم ✅';
  const stars = parseInt(document.getElementById('stars_' + hwId).value, 10) || 2;
  await finishHwReview(hwId, fb, stars);
}

async function finishHwReview(hwId, feedback, stars) {
  const hw = window.appState.homeworks.find(h => h.id === hwId);
  if (!hw) return;
  const st = window.appState.students.find(s => s.id === hw.studentId);

  await window.DB.update('homeworks', hwId, {
    status: 'reviewed',
    teacherFeedback: feedback,
    starsAwarded: stars,
    reviewedAt: Date.now()
  });

  if (st) {
    await window.DB.update('students', st.id, { stars: (st.stars || 0) + stars });
    await window.DB.set('notifications', genId('nt'), {
      studentId: st.id,
      type: 'star',
      title: `تمت مراجعة واجب ${hw.subject} ✅`,
      message: `رد ${window.appState.settings.teacherName}: ${feedback} (+${stars} ⭐)`,
      read: false,
      createdAt: Date.now()
    });
  }
  // Show quick WhatsApp nudge to send feedback & stars to mom
  const waBox = document.getElementById('reviewWaNudgeBox');
  const waBtns = document.getElementById('reviewWaNudgeButtons');
  const waTxt = document.getElementById('reviewWaNudgeText');
  if (waBox && waBtns && st) {
    const phone = formatEgyptWaPhone(st.momPhone || '');
    if (phone) {
      const siteName = window.appState.settings.siteName;
      const teacher = window.appState.settings.teacherName;
      const msg = `أهلاً يا ${st.momName || 'ماما'} ★\nتم مراجعة واجب ${hw.subject} للبطل ${st.name} على منصة «${siteName}»:\n✅ رد ${teacher}: ${feedback} (+${stars} نجوم)\nرابط صفحة البطل:\n${buildStudentUrl(st.id)}`;
      if (waTxt) waTxt.textContent = `✅ تم تصحيح واجب ${st.name}! ابعتي النتيجة للأم على واتساب:`;
      waBtns.innerHTML = `<a href="https://wa.me/${phone}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition"><i class="fa-brands fa-whatsapp"></i> إرسال النتيجة لمامة ${escapeHtml(st.name)}</a>`;
      waBox.classList.remove('hidden');
    } else {
      waBox.classList.add('hidden');
    }
  }

  showToast(`تم التصحيح وإضافة +${stars} ⭐`);
}

async function sendQuickHwReminder(hwId) {
  const hw = window.appState.homeworks.find(h => h.id === hwId);
  if (!hw) return;
  await window.DB.set('notifications', genId('nt'), {
    studentId: hw.studentId,
    type: 'homework',
    title: '⏰ تذكير بالواجب',
    message: `تذكير لطيف نخلّص واجب: «${hw.title}» ونرفعه على المنصة قبل الحصة الجاية 🌟`,
    read: false,
    createdAt: Date.now()
  });
  showToast('تم إرسال تذكير الواجب بنجاح ⏰');
}

async function deleteHomework(hwId) {
  if (!confirm('متأكدة من حذف الواجب ده؟')) return;
  await window.DB.remove('homeworks', hwId);
  showToast('تم حذف الواجب');
}

// ============================================================================
// TAB 2: ADD, EDIT & MANAGE LESSONS (Multi-Attachments + Cloud Lazy Files)
// ============================================================================
let lessonDraftAttachments = [];
let lessonsStudentsRenderedKey = '';

function readPdfFileAsDataUrl(file, maxKB = 700) {
  return new Promise((resolve, reject) => {
    const isPdf = (file.type && file.type.includes('pdf')) || /\.pdf$/i.test(file.name || '');
    if (!isPdf) {
      reject(new Error('NOT_PDF'));
      return;
    }
    if (file.size > maxKB * 1024) {
      reject(new Error('TOO_LARGE:' + Math.round(file.size / 1024)));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('READ_ERR'));
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}

function renderLessonsTab() {
  const students = window.appState.students;
  const subs = window.appState.settings.subjects || [];

  // Preserve checked student boxes so live snapshots don't disrupt typing
  const prevChecked = new Set(
    Array.from(document.querySelectorAll('input[name="lessonStudent"]:checked')).map(c => c.value)
  );
  const newKey = students.map(s => s.id + ':' + s.name + ':' + (s.subjects || []).join(',')).join('|');
  const studentsBox = document.getElementById('lessonStudentsList');
  if (studentsBox && (newKey !== lessonsStudentsRenderedKey || !studentsBox.innerHTML.trim())) {
    const hasPrev = prevChecked.size > 0;
    studentsBox.innerHTML = students.map(st => `
      <label class="pill-check cursor-pointer">
        <input type="checkbox" name="lessonStudent" value="${st.id}" ${(!hasPrev || prevChecked.has(st.id)) ? 'checked' : ''} class="hidden" />
        <span class="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl border border-slate-300 bg-white text-slate-700 text-xs font-extrabold transition">
          ${escapeHtml(st.name)} <small class="opacity-75">(${(st.subjects || []).join('، ')})</small>
        </span>
      </label>
    `).join('');
    lessonsStudentsRenderedKey = newKey;
  }

  const sel = document.getElementById('lessonSubject');
  const prevVal = sel.value;
  sel.innerHTML = subs.map(s => `<option value="${escapeHtml(s.name)}">${s.icon || '📘'} ${escapeHtml(s.name)}</option>`).join('');
  if (prevVal && subs.some(s => s.name === prevVal)) sel.value = prevVal;

  if (!document.getElementById('lessonDate').value) {
    document.getElementById('lessonDate').value = todayISO();
  }

  // Populate archive filters preserving selection
  const stFilter = document.getElementById('archiveStudentFilter');
  if (stFilter) {
    const prevSt = stFilter.value || 'all';
    stFilter.innerHTML = `<option value="all">كل الأبطال (${students.length})</option>` +
      students.map(s => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join('');
    stFilter.value = students.some(s => s.id === prevSt) ? prevSt : 'all';
  }

  const subFilter = document.getElementById('archiveSubjectFilter');
  if (subFilter) {
    const prevSub = subFilter.value || 'all';
    subFilter.innerHTML = `<option value="all">كل المواد</option>` +
      subs.map(s => `<option value="${escapeHtml(s.name)}">${s.icon || '📘'} ${escapeHtml(s.name)}</option>`).join('');
    subFilter.value = subs.some(s => s.name === prevSub) ? prevSub : 'all';
  }

  renderLessonDraftAttachments();
  renderAdminLessonsArchive();
}

function renderAdminLessonsArchive() {
  const listEl = document.getElementById('adminLessonsArchive');
  if (!listEl) return;
  const students = window.appState.students;
  const stVal = document.getElementById('archiveStudentFilter')?.value || 'all';
  const subVal = document.getElementById('archiveSubjectFilter')?.value || 'all';

  let lessons = [...window.appState.lessons].sort((a, b) => {
    const dCmp = String(b.date || '').localeCompare(String(a.date || ''));
    if (dCmp !== 0) return dCmp;
    return (b.createdAt || 0) - (a.createdAt || 0);
  });

  if (stVal !== 'all') lessons = lessons.filter(l => l.studentId === stVal);
  if (subVal !== 'all') lessons = lessons.filter(l => l.subject === subVal);

  if (!lessons.length) {
    listEl.innerHTML = `<div class="text-center py-5 text-slate-400 text-xs font-bold">مفيش حصص مسجلة مطابقة للبحث ده لسه.</div>`;
    return;
  }

  listEl.innerHTML = lessons.slice(0, 40).map(ls => {
    const st = students.find(x => x.id === ls.studentId) || { name: 'طالب' };
    const { counts } = summarizeLessonAttachments(ls);
    const pills = [];
    if (counts.pdf) pills.push(`<span class="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-extrabold">📄 ${counts.pdf} ملزمة</span>`);
    if (counts.video) pills.push(`<span class="px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-[10px] font-extrabold">🎬 ${counts.video} فيديو</span>`);
    if (counts.image) pills.push(`<span class="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-extrabold">🖼️ ${counts.image} صورة</span>`);
    if (counts.link) pills.push(`<span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-extrabold">🔗 ${counts.link} رابط</span>`);

    return `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-1.5 mb-1">
            <span class="font-black text-xs text-slate-900">${escapeHtml(st.name)}</span>
            ${renderSubjectBadge(ls.subject)}
            <span class="text-[11px] font-bold text-slate-400">${escapeHtml(ls.date || '')}</span>
          </div>
          <div class="font-extrabold text-sm text-slate-800">${escapeHtml(ls.title)}</div>
          ${ls.details ? `<p class="text-xs text-slate-500 mt-0.5 line-clamp-1">${escapeHtml(ls.details)}</p>` : ''}
          ${pills.length ? `<div class="flex flex-wrap gap-1.5 mt-2">${pills.join('')}</div>` : ''}
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" onclick="startEditLesson('${ls.id}')" class="px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs font-extrabold transition">
            ✏️ تعديل / مرفقات
          </button>
          <button type="button" onclick="deleteLesson('${ls.id}')" class="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold" title="حذف الحصة">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function renderLessonDraftAttachments() {
  const listEl = document.getElementById('lessonAttachmentsList');
  const badge = document.getElementById('lessonAttCountBadge');
  if (!listEl) return;

  if (badge) {
    badge.textContent = `${lessonDraftAttachments.length} مرفقات`;
    badge.classList.toggle('hidden', lessonDraftAttachments.length === 0);
  }

  if (!lessonDraftAttachments.length) {
    listEl.innerHTML = `<div class="text-center py-2.5 px-3 rounded-xl border border-dashed border-sky-200 bg-white/60 text-[11px] font-bold text-slate-400">لسه مفيش مرفقات — استخدمي الأزرار تحت لإضافة ملازم PDF أو فيديوهات أو صور أو روابط 📎</div>`;
    return;
  }

  listEl.innerHTML = lessonDraftAttachments.map((att, idx) => {
    const metaMap = {
      pdf: { icon: '📄', cls: 'border-rose-200 bg-rose-50/50', tag: att.sizeKB ? `PDF • ${att.sizeKB} KB` : 'ملف PDF' },
      video: { icon: '🎬', cls: 'border-red-200 bg-red-50/50', tag: 'فيديو يوتيوب' },
      image: { icon: '🖼️', cls: 'border-sky-200 bg-sky-50/50', tag: 'صورة ورقة' },
      link: { icon: '🔗', cls: 'border-indigo-200 bg-indigo-50/50', tag: 'رابط خارجي' }
    };
    const m = metaMap[att.type] || metaMap.link;
    const thumb = att.type === 'image' && (att.pendingData || att.inlineData)
      ? `<img src="${att.pendingData || att.inlineData}" class="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0" />`
      : `<div class="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-base shrink-0">${m.icon}</div>`;

    return `
      <div class="flex items-center gap-2.5 p-2 rounded-xl border ${m.cls}">
        ${thumb}
        <div class="flex-1 min-w-0 space-y-0.5">
          <input type="text" value="${escapeHtml(att.title || '')}" onchange="updateDraftAttachmentTitle(${idx}, this.value)" placeholder="اسم المرفق" class="w-full px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-extrabold text-slate-800 outline-none focus:border-sky-400" />
          <div class="text-[10px] font-bold text-slate-500 truncate px-1" dir="auto">${escapeHtml(m.tag)}${att.url ? ' • ' + escapeHtml(att.url) : (att.fileName ? ' • ' + escapeHtml(att.fileName) : '')}</div>
        </div>
        <button type="button" onclick="removeDraftAttachment(${idx})" class="w-8 h-8 rounded-lg bg-white hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-black shrink-0 transition" title="حذف المرفق">✕</button>
      </div>
    `;
  }).join('');
}

function updateDraftAttachmentTitle(index, newTitle) {
  if (lessonDraftAttachments[index]) {
    lessonDraftAttachments[index].title = String(newTitle || '').trim() || 'مرفق';
  }
}

function removeDraftAttachment(index) {
  lessonDraftAttachments.splice(index, 1);
  renderLessonDraftAttachments();
}

async function handleLessonMultiPdfPick(e) {
  const files = Array.from(e.target.files || []);
  if (!files.length) return;
  let added = 0;
  for (const file of files) {
    try {
      const dataUrl = await readPdfFileAsDataUrl(file, 700);
      const cleanTitle = file.name.replace(/\.pdf$/i, '');
      lessonDraftAttachments.push({
        id: genId('att'),
        type: 'pdf',
        title: cleanTitle,
        fileName: file.name,
        sizeKB: Math.max(1, Math.round(file.size / 1024)),
        pendingData: dataUrl,
        mime: 'application/pdf'
      });
      added++;
    } catch (err) {
      if (err.message === 'NOT_PDF') {
        showToast(`الملف (${file.name}) مش بصيغة PDF!`);
      } else if (err.message.startsWith('TOO_LARGE:')) {
        const kb = err.message.split(':')[1];
        alert(`الملف "${file.name}" حجمه (${kb} كيلوبايت) أكبر من الحد المباشر (700 كيلوبايت).\n\nالحل السريع: ارفعيه على Google Drive وضيفي الرابط بتاعه في خانة «إضافة رابط خارجي»!`);
      } else {
        showToast('تعذّر قراءة ملف PDF.');
      }
    }
  }
  e.target.value = '';
  renderLessonDraftAttachments();
  if (added > 0) showToast(`تم تجهيز ${added} ملف PDF لإضافته للحصة 📄✅`);
}

async function handleLessonMultiPhotoPick(e) {
  const files = Array.from(e.target.files || []);
  if (!files.length) return;
  showToast('جاري ضغط وتجهيز الصور...');
  let added = 0;
  for (const file of files) {
    try {
      const compressed = await compressImageFile(file, 950, 0.76);
      const imgNum = lessonDraftAttachments.filter(a => a.type === 'image').length + 1;
      lessonDraftAttachments.push({
        id: genId('att'),
        type: 'image',
        title: `ورقة تمرين ${imgNum}`,
        fileName: file.name || `ورقة_${imgNum}.jpg`,
        pendingData: compressed,
        mime: 'image/jpeg'
      });
      added++;
    } catch (_) {
      showToast('حصلت مشكلة في قراءة صورة.');
    }
  }
  e.target.value = '';
  renderLessonDraftAttachments();
  if (added > 0) showToast(`تم إضافة ${added} صورة للمرفقات 🖼️✅`);
}

function addLessonVideoAttachment() {
  const titleEl = document.getElementById('newLessonVidTitle');
  const urlEl = document.getElementById('newLessonVidUrl');
  const url = (urlEl?.value || '').trim();
  const customTitle = (titleEl?.value || '').trim();

  if (!url) {
    showToast('حطي رابط فيديو اليوتيوب الأول!');
    return;
  }
  const ytId = extractYouTubeId(url);
  if (!ytId) {
    showToast('الرابط ده مش رابط يوتيوب صحيح — لو رابط موقع تاني حطيه في خانة الروابط تحت!');
    return;
  }

  const vidNum = lessonDraftAttachments.filter(a => a.type === 'video').length + 1;
  lessonDraftAttachments.push({
    id: genId('att'),
    type: 'video',
    title: customTitle || (document.getElementById('lessonTitle')?.value.trim() ? `فيديو: ${document.getElementById('lessonTitle').value.trim()}` : `فيديو الحصة ${vidNum}`),
    url
  });
  titleEl.value = '';
  urlEl.value = '';
  renderLessonDraftAttachments();
  showToast('تم إضافة الفيديو لمرفقات الحصة 🎬✅');
}

function addLessonLinkAttachment() {
  const titleEl = document.getElementById('newLessonLinkTitle');
  const urlEl = document.getElementById('newLessonLinkUrl');
  let url = (urlEl?.value || '').trim();
  const customTitle = (titleEl?.value || '').trim();

  if (!url) {
    showToast('حطي الرابط الأول!');
    return;
  }
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;

  const isYt = Boolean(extractYouTubeId(url));
  lessonDraftAttachments.push({
    id: genId('att'),
    type: isYt ? 'video' : 'link',
    title: customTitle || (isYt ? 'فيديو الحصة' : 'ملزمة / رابط إضافي'),
    url
  });
  titleEl.value = '';
  urlEl.value = '';
  renderLessonDraftAttachments();
  showToast('تم إضافة الرابط لمرفقات الحصة 🔗✅');
}

function startEditLesson(lsId) {
  const ls = window.appState.lessons.find(x => x.id === lsId);
  if (!ls) return;
  const st = window.appState.students.find(x => x.id === ls.studentId);

  document.getElementById('editingLessonId').value = ls.id;
  document.getElementById('lessonSubject').value = ls.subject || '';
  document.getElementById('lessonDate').value = ls.date || todayISO();
  document.getElementById('lessonTitle').value = ls.title || '';
  document.getElementById('lessonDetails').value = ls.details || '';

  // Load existing attachments (works for both new & legacy lessons!)
  lessonDraftAttachments = getLessonAttachments(ls).map(a => ({ ...a }));
  renderLessonDraftAttachments();

  // Toggle Edit UI
  document.getElementById('editLessonBanner').classList.remove('hidden');
  document.getElementById('editLessonBannerText').textContent = `جاري تعديل حصة «${ls.title}» — البطل: ${st?.name || 'طالب'}`;
  document.getElementById('lessonFormHeading').textContent = '✏️ تعديل الحصة وإضافة/حذف المرفقات';
  document.getElementById('lessonFormSubheading').textContent = 'تقدري تزوّدي ملازم PDF أو أغاني يوتيوب أو صور جديدة على نفس الحصة وتضغطي حفظ.';
  document.getElementById('lessonStudentsPickerWrap').classList.add('hidden');
  document.getElementById('lessonNewOnlyFields').classList.add('hidden');
  document.getElementById('lessonSubmitBtn').innerHTML = '<i class="fa-solid fa-floppy-disk ml-1"></i> حفظ التعديلات على الحصة';

  document.getElementById('adminLessonFormCard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function cancelEditLesson() {
  document.getElementById('editingLessonId').value = '';
  document.getElementById('adminLessonForm').reset();
  lessonDraftAttachments = [];
  renderLessonDraftAttachments();
  document.getElementById('lessonDate').value = todayISO();

  document.getElementById('editLessonBanner').classList.add('hidden');
  document.getElementById('lessonFormHeading').textContent = '📖 تسجيل حصة جديدة (بمرفقات متعددة: ملازم + فيديوهات + صور)';
  document.getElementById('lessonFormSubheading').textContent = 'اختاري طفل أو أكتر لو أخدوا نفس الدرس سوا، وضيفي أي عدد من الملازم والأغاني جوه نفس الحصة.';
  document.getElementById('lessonStudentsPickerWrap').classList.remove('hidden');
  document.getElementById('lessonNewOnlyFields').classList.remove('hidden');
  document.getElementById('includeHomeworkToggle').checked = true;
  document.getElementById('homeworkFieldsBox').classList.remove('hidden');
  const countToggle = document.getElementById('countSessionToggle');
  if (countToggle) countToggle.checked = true;
  document.getElementById('lessonSubmitBtn').innerHTML = '<i class="fa-solid fa-paper-plane ml-1"></i> حفظ الحصة وإرسالها لصفحة الأبطال';
}

async function persistDraftAttachmentsToCloud() {
  const finalAttachments = [];
  for (const att of lessonDraftAttachments) {
    const clean = {
      id: att.id || genId('att'),
      type: att.type,
      title: (att.title || 'مرفق').trim()
    };
    if (att.url) clean.url = att.url;
    if (att.fileName) clean.fileName = att.fileName;
    if (att.sizeKB) clean.sizeKB = att.sizeKB;

    if (att.pendingData) {
      // Upload heavy PDF/Image to dedicated lessonFiles doc (shared across students if batch!)
      const fileId = genId('lf');
      await window.DB.saveFile(fileId, {
        data: att.pendingData,
        name: att.fileName || att.title,
        mime: att.mime || (att.type === 'pdf' ? 'application/pdf' : 'image/jpeg')
      });
      clean.fileId = fileId;
    } else if (att.fileId) {
      clean.fileId = att.fileId;
    } else if (att.inlineData) {
      // Migrate legacy inlineData to separate lessonFiles doc automatically on edit!
      const fileId = genId('lf');
      await window.DB.saveFile(fileId, {
        data: att.inlineData,
        name: att.fileName || att.title,
        mime: att.type === 'pdf' ? 'application/pdf' : 'image/jpeg'
      });
      clean.fileId = fileId;
    }
    finalAttachments.push(clean);
  }
  return finalAttachments;
}

async function handleAddLesson(e) {
  e.preventDefault();
  const submitBtn = document.getElementById('lessonSubmitBtn');
  const editingId = (document.getElementById('editingLessonId')?.value || '').trim();

  // Auto-add any video or link the teacher typed in the input boxes without clicking "➕ إضافة"
  const strayVidUrl = (document.getElementById('newLessonVidUrl')?.value || '').trim();
  if (strayVidUrl && extractYouTubeId(strayVidUrl)) {
    addLessonVideoAttachment();
  }
  const strayLinkUrl = (document.getElementById('newLessonLinkUrl')?.value || '').trim();
  if (strayLinkUrl) {
    addLessonLinkAttachment();
  }

  const subject = document.getElementById('lessonSubject').value;
  const date = document.getElementById('lessonDate').value || todayISO();
  const title = document.getElementById('lessonTitle').value.trim();
  const details = document.getElementById('lessonDetails').value.trim();

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin ml-1"></i> جاري حفظ الحصة والمرفقات...';
  }

  try {
    const savedAttachments = await persistDraftAttachmentsToCloud();

    if (editingId) {
      await window.DB.update('lessons', editingId, {
        subject,
        date,
        title,
        details,
        attachments: savedAttachments,
        // Clear legacy heavy inline fields now that they live in lessonFiles
        pdfData: '',
        imageData: '',
        pdfUrl: '',
        videoUrl: '',
        resourceUrl: '',
        updatedAt: Date.now()
      });
      cancelEditLesson();
      showToast('تم حفظ التعديلات والمرفقات على الحصة بنجاح ✅');
      return;
    }

    const selectedIds = Array.from(document.querySelectorAll('input[name="lessonStudent"]:checked')).map(c => c.value);
    if (!selectedIds.length) {
      showToast('اختاري طفل واحد على الأقل!');
      return;
    }

    const includeHw = document.getElementById('includeHomeworkToggle').checked;
    const hwTitle = document.getElementById('hwTitle').value.trim();
    const hwDueDate = document.getElementById('hwDueDate').value;
    const stars = parseInt(document.getElementById('lessonStars').value, 10) || 0;
    const countSession = document.getElementById('countSessionToggle')?.checked !== false;

    const finishedPkgNames = [];

    for (const sid of selectedIds) {
      const st = window.appState.students.find(s => s.id === sid);
      await window.DB.set('lessons', genId('ls'), {
        studentId: sid,
        subject,
        title,
        details,
        date,
        attachments: savedAttachments,
        createdAt: Date.now()
      });

      if (st) {
        const studentPatch = {};
        if (!(st.subjects || []).includes(subject)) {
          studentPatch.subjects = [...(st.subjects || []), subject];
        }
        if (stars > 0) {
          studentPatch.stars = (st.stars || 0) + stars;
        }
        if (countSession) {
          const nextUsed = (Number(st.sessionsUsed) || 0) + 1;
          studentPatch.sessionsUsed = nextUsed;
          const pkgTotal = Number(st.packageTotal) || 0;
          if (pkgTotal > 0 && nextUsed >= pkgTotal) {
            finishedPkgNames.push(st.name);
          }
        }
        if (Object.keys(studentPatch).length) {
          await window.DB.update('students', sid, studentPatch);
        }
      }

      if (includeHw && hwTitle) {
        await window.DB.set('homeworks', genId('hw'), {
          studentId: sid, subject, title: hwTitle, dueDate: hwDueDate || '',
          status: 'pending', submissionPhoto: '', submissionNote: '', submittedAt: null,
          teacherFeedback: '', starsAwarded: 0, reviewedAt: null, createdAt: Date.now()
        });
      }

      await window.DB.set('notifications', genId('nt'), {
        studentId: sid,
        type: 'info',
        title: `📖 تم تسجيل حصة ${subject}`,
        message: `أخدنا النهاردة: ${title}` + (includeHw && hwTitle ? ` • والواجب: ${hwTitle}` : ''),
        read: false,
        createdAt: Date.now()
      });
    }

    // Build quick WhatsApp nudges for moms of selected students
    const waBox = document.getElementById('lessonWaNudgeBox');
    const waBtns = document.getElementById('lessonWaNudgeButtons');
    if (waBox && waBtns) {
      const siteName = window.appState.settings.siteName;
      const btns = selectedIds.map(sid => window.appState.students.find(x => x.id === sid)).filter(st => st && formatEgyptWaPhone(st.momPhone || '')).map(st => {
        const phone = formatEgyptWaPhone(st.momPhone);
        const msg = `أهلاً يا ${st.momName || 'ماما'} ★\nتم إضافة حصة ${subject} جديدة للبطل ${st.name} على منصة «${siteName}»:\n📖 الدرس: ${title}` +
          (includeHw && hwTitle ? `\n📝 الواجب: ${hwTitle}` : '') +
          `\nرابط صفحة البطل المباشر:\n${buildStudentUrl(st.id)}`;
        return `<a href="https://wa.me/${phone}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition"><i class="fa-brands fa-whatsapp"></i> نغزة لمامة ${escapeHtml(st.name)}</a>`;
      });
      if (btns.length) {
        waBtns.innerHTML = btns.join('');
        waBox.classList.remove('hidden');
      } else {
        waBox.classList.add('hidden');
      }
    }

    cancelEditLesson();
    if (finishedPkgNames.length) {
      showToast(`تم تسجيل الحصة 🎉 — تنبيه: باقة (${finishedPkgNames.join('، ')}) اكتملت!`);
    } else {
      showToast(`تم تسجيل الحصة لـ ${selectedIds.length} أبطال 🎉`);
    }
  } catch (err) {
    console.error('Save lesson error:', err);
    alert('حصلت مشكلة أثناء الحفظ (تأكدي من نشر firestore.rules الجديدة):\n' + (err?.message || err));
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      const isEditNow = Boolean((document.getElementById('editingLessonId')?.value || '').trim());
      submitBtn.innerHTML = isEditNow
        ? '<i class="fa-solid fa-floppy-disk ml-1"></i> حفظ التعديلات على الحصة'
        : '<i class="fa-solid fa-paper-plane ml-1"></i> حفظ الحصة وإرسالها لصفحة الأبطال';
    }
  }
}

async function deleteLesson(lsId) {
  if (!confirm('متأكدة من حذف الحصة دي؟')) return;
  if (document.getElementById('editingLessonId')?.value === lsId) {
    cancelEditLesson();
  }
  await window.DB.remove('lessons', lsId);
  showToast('تم حذف الحصة');
}

// ============================================================================
// TAB 3: LIBRARY / RESOURCES (الملازم + ورق التمارين + فيديوهات يوتيوب)
// ============================================================================
function renderResourcesTab() {
  const subs = window.appState.settings.subjects || [];
  const students = window.appState.students;

  const subSel = document.getElementById('resSubject');
  const prevSub = subSel.value;
  subSel.innerHTML = [
    `<option value="عام">📌 عام (لكل المواد)</option>`,
    ...subs.map(s => `<option value="${escapeHtml(s.name)}">${s.icon || '📘'} ${escapeHtml(s.name)}</option>`)
  ].join('');
  if (prevSub) subSel.value = prevSub;

  document.getElementById('resTargetStudentsList').innerHTML = [
    `<label class="pill-check cursor-pointer">
      <input type="checkbox" name="resTarget" value="all" checked onchange="handleResTargetAllToggle(this)" class="hidden" />
      <span class="inline-block px-3.5 py-2 rounded-2xl border border-slate-300 bg-white text-slate-700 text-xs font-extrabold transition">🌟 كل الأبطال</span>
    </label>`,
    ...students.map(st => `
      <label class="pill-check cursor-pointer">
        <input type="checkbox" name="resTarget" value="${st.id}" onchange="handleResTargetSingleToggle()" class="hidden" />
        <span class="inline-block px-3.5 py-2 rounded-2xl border border-slate-300 bg-white text-slate-700 text-xs font-extrabold transition">${escapeHtml(st.name)}</span>
      </label>
    `)
  ].join('');

  const listEl = document.getElementById('adminResourcesList');
  const resources = window.appState.resources || [];
  if (!resources.length) {
    listEl.innerHTML = `<div class="text-center py-6 text-slate-400 text-xs font-bold">لسه مفيش ملازم أو فيديوهات مرفوعة — ضيفي أول واحد فوق!</div>`;
  } else {
    listEl.innerHTML = resources.map(r => {
      const typeTag = r.type === 'video' ? '🎬 فيديو' : r.type === 'worksheet' ? '📄 ورقة تمرين' : '📚 ملزمة PDF';
      const targets = Array.isArray(r.targetStudents) ? r.targetStudents : ['all'];
      const targetNames = targets.includes('all')
        ? 'كل الأبطال'
        : targets.map(id => students.find(s => s.id === id)?.name || 'طالب').join('، ');

      return `
        <div class="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 flex items-start justify-between gap-3">
          <div class="flex items-start gap-3 min-w-0">
            ${r.imageData ? `<img src="${r.imageData}" onclick="openResourceLightbox('${r.id}')" class="w-14 h-14 rounded-xl object-cover cursor-pointer border border-slate-300 shrink-0" />` : `<div class="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-xl shrink-0">${r.type === 'video' ? '🎬' : r.type === 'worksheet' ? '📄' : '📚'}</div>`}
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-1.5 mb-1">
                ${r.subject && r.subject !== 'عام' ? renderSubjectBadge(r.subject) : '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-200 text-slate-700">📌 عام</span>'}
                <span class="text-[10px] font-extrabold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">${typeTag}</span>
                <span class="text-[10px] font-bold text-slate-500">👥 ${escapeHtml(targetNames)}</span>
              </div>
              <div class="font-black text-sm text-slate-900 truncate">${escapeHtml(r.title)}</div>
              ${r.pdfData ? `<div class="text-[11px] font-extrabold text-rose-600 mt-0.5">📄 ملف PDF مرفوع: ${escapeHtml(r.pdfName || 'ملزمة.pdf')}</div>` : ''}
              ${r.url ? `<a href="${escapeHtml(r.url)}" target="_blank" class="text-[11px] font-bold text-sky-600 hover:underline break-all">${escapeHtml(r.url)}</a>` : ''}
            </div>
          </div>
          <button onclick="deleteResource('${r.id}')" class="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold shrink-0" title="حذف">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      `;
    }).join('');
  }
}

function handleResTargetAllToggle(allBox) {
  if (allBox.checked) {
    document.querySelectorAll('input[name="resTarget"]:not([value="all"])').forEach(b => b.checked = false);
  }
}

function handleResTargetSingleToggle() {
  const singles = Array.from(document.querySelectorAll('input[name="resTarget"]:not([value="all"])'));
  const anySingle = singles.some(b => b.checked);
  const allBox = document.querySelector('input[name="resTarget"][value="all"]');
  if (allBox) allBox.checked = !anySingle;
}

function selectResType(type) {
  document.getElementById('resType').value = type;
  document.querySelectorAll('.rtype-btn').forEach(btn => {
    const active = btn.dataset.rtype === type;
    btn.className = active
      ? 'rtype-btn px-3 py-2.5 rounded-xl border-2 border-sky-500 bg-sky-50 text-sky-800 text-xs font-extrabold transition'
      : 'rtype-btn px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-xs font-extrabold transition';
  });

  document.getElementById('resPhotoUploadBox').classList.toggle('hidden', type !== 'worksheet');
  const pdfBox = document.getElementById('resPdfUploadBox');
  if (pdfBox) pdfBox.classList.toggle('hidden', type !== 'pdf');
  const urlLabel = document.getElementById('resUrlLabel');
  const urlInput = document.getElementById('resUrl');
  if (type === 'video') {
    urlLabel.textContent = 'رابط فيديو اليوتيوب (هيشتغل جوه المنصة مباشرة) *';
    urlInput.placeholder = 'https://www.youtube.com/watch?v=... أو https://youtu.be/...';
  } else if (type === 'pdf') {
    urlLabel.textContent = 'أو رابط الملزمة (Google Drive — اختياري لو رفعتي ملف PDF فوق)';
    urlInput.placeholder = 'https://drive.google.com/file/d/...';
  } else {
    urlLabel.textContent = 'رابط إضافي (اختياري لو هترفعي صورة الورقة فوق)';
    urlInput.placeholder = 'اختياري';
  }
}

async function handleResPdfPick(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    showToast('جاري تجهيز ملف الـ PDF...');
    const dataUrl = await readPdfFileAsDataUrl(file, 650);
    document.getElementById('resPdfData').value = dataUrl;
    document.getElementById('resPdfName').value = file.name;
    document.getElementById('resPdfPreviewName').textContent = `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`;
    document.getElementById('resPdfPreviewWrap').classList.remove('hidden');
    showToast('تم تجهيز ملف الملزمة بنجاح 📄✅');
  } catch (err) {
    e.target.value = '';
    if (err.message === 'NOT_PDF') {
      showToast('من فضلك اختاري ملف بصيغة PDF فقط!');
    } else if (err.message.startsWith('TOO_LARGE:')) {
      const kb = err.message.split(':')[1];
      alert(`حجم ملف الـ PDF (${kb} كيلوبايت) أكبر من الحد المباشر (650 كيلوبايت).

ارفعي الملف على Google Drive وحطي الرابط بتاعه في خانة الرابط تحت!`);
    } else {
      showToast('حصلت مشكلة في قراءة ملف الـ PDF.');
    }
  }
}

function clearResPdf() {
  document.getElementById('resPdfData').value = '';
  document.getElementById('resPdfName').value = '';
  document.getElementById('resPdfInput').value = '';
  document.getElementById('resPdfPreviewWrap').classList.add('hidden');
}

async function handleResPhotoPick(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    showToast('جاري ضغط وتجهيز الورقة...');
    const compressed = await compressImageFile(file, 1000, 0.78);
    document.getElementById('resImageData').value = compressed;
    document.getElementById('resPhotoPreviewImg').src = compressed;
    document.getElementById('resPhotoPreviewBox').classList.remove('hidden');
  } catch {
    showToast('حصلت مشكلة في تحميل الصورة.');
  }
}

async function handleAddResource(e) {
  e.preventDefault();
  const type = document.getElementById('resType').value;
  const subject = document.getElementById('resSubject').value;
  const title = document.getElementById('resTitle').value.trim();
  const description = document.getElementById('resDesc').value.trim();
  const url = document.getElementById('resUrl').value.trim();
  const imageData = document.getElementById('resImageData').value;
  const pdfData = document.getElementById('resPdfData')?.value || '';
  const pdfName = document.getElementById('resPdfName')?.value || '';
  const targets = Array.from(document.querySelectorAll('input[name="resTarget"]:checked')).map(c => c.value);

  if (type === 'worksheet' && !imageData && !url) {
    showToast('ارفعي صورة الورقة من الموبايل أو حطي رابطها!');
    return;
  }
  if (type === 'video' && !url) {
    showToast('اكتبي رابط الفيديو الأول!');
    return;
  }
  if (type === 'pdf' && !pdfData && !url) {
    showToast('ارفعي ملف الـ PDF من جهازك أو حطي رابط Google Drive!');
    return;
  }

  const targetStudents = targets.length ? targets : ['all'];
  await window.DB.set('resources', genId('res'), {
    title, description, subject, type, url, imageData, pdfData, pdfName, targetStudents, createdAt: Date.now()
  });

  // Notify relevant students
  const notifyList = targetStudents.includes('all')
    ? window.appState.students.filter(st => subject === 'عام' || (st.subjects || []).includes(subject))
    : window.appState.students.filter(st => targetStudents.includes(st.id));

  const emoji = type === 'video' ? '🎬' : type === 'worksheet' ? '📄' : '📚';
  for (const st of notifyList) {
    await window.DB.set('notifications', genId('nt'), {
      studentId: st.id,
      type: 'info',
      title: `${emoji} تم إضافة محتوى جديد في الملازم`,
      message: `${title} (${subject}) — افتحي تبويب «الملازم» عشان تشوفيه 🌟`,
      read: false,
      createdAt: Date.now()
    });
  }

  document.getElementById('adminResourceForm').reset();
  document.getElementById('resImageData').value = '';
  document.getElementById('resPhotoPreviewBox').classList.add('hidden');
  clearResPdf();
  selectResType('worksheet');
  showToast('تم نشر الملزمة / الفيديو في المكتبة بنجاح 📚✅');
}

async function deleteResource(resId) {
  if (!confirm('متأكدة من حذف العنصر ده من المكتبة؟')) return;
  await window.DB.remove('resources', resId);
  showToast('تم الحذف من المكتبة');
}

// ============================================================================
// TAB 4: NOTIFICATIONS & SCHEDULE / APOLOGY
// ============================================================================
function renderNotifyTab() {
  const students = window.appState.students;
  document.getElementById('notifyStudentsList').innerHTML = students.map(st => `
    <label class="pill-check cursor-pointer">
      <input type="checkbox" name="notifyStudent" value="${st.id}" checked class="hidden" />
      <span class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl border border-slate-300 bg-white text-slate-700 text-xs font-extrabold transition">
        ${escapeHtml(st.name)}
      </span>
    </label>
  `).join('');

  const logEl = document.getElementById('adminNotifsLog');
  const notifs = window.appState.notifications;
  if (!notifs.length) {
    logEl.innerHTML = `<div class="text-center py-4 text-slate-400 text-xs font-bold">مفيش إشعارات مرسلة بعد.</div>`;
  } else {
    logEl.innerHTML = notifs.slice(0, 15).map(n => {
      const st = students.find(x => x.id === n.studentId) || { name: 'طالب' };
      return `
        <div class="flex items-start justify-between gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs">
          <div>
            <span class="font-black text-slate-900">${escapeHtml(st.name)}</span>
            <span class="text-slate-400 mx-1">•</span>
            <span class="font-extrabold text-sky-700">${escapeHtml(n.title)}</span>
            <p class="text-slate-600 mt-0.5">${escapeHtml(n.message)}</p>
          </div>
          <button onclick="deleteNotif('${n.id}')" class="px-2 py-1 rounded-lg text-rose-600 hover:bg-rose-100 shrink-0" title="حذف">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      `;
    }).join('');
  }
}

function selectNotifType(type) {
  document.getElementById('notifyType').value = type;
  document.querySelectorAll('.ntype-btn').forEach(btn => {
    const active = btn.dataset.ntype === type;
    btn.className = active
      ? 'ntype-btn px-3 py-2.5 rounded-xl border-2 border-sky-500 bg-sky-50 text-sky-800 text-xs font-extrabold transition'
      : 'ntype-btn px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-xs font-extrabold transition';
  });

  document.getElementById('scheduleFieldsBox').classList.toggle('hidden', type !== 'schedule' && type !== 'apology');
  document.getElementById('bonusStarsBox').classList.toggle('hidden', type !== 'star');

  const msgBox = document.getElementById('notifyMessage');
  const teacher = window.appState.settings.teacherName;
  if (type === 'homework') {
    msgBox.value = 'أهلاً يا ماما، تذكير لطيف نخلص الواجب ونصوره على المنصة قبل الحصة الجاية 🌟';
  } else if (type === 'schedule') {
    msgBox.value = 'أهلاً يا ماما، تم تحديث ميعاد الحصة الجاية زي ما هو موضح فوق، في انتظار البطل 📅';
  } else if (type === 'apology') {
    msgBox.value = 'أعتذر جداً يا ماما عن حصة النهاردة لظرف طارئ، وهنعوّضها في الميعاد الموضح فوق 🙏';
  } else if (type === 'star') {
    msgBox.value = `عاش يا بطل! أداءك كان رائع جداً و${teacher} فخورة بيك ⭐`;
  }
}

async function handleSendNotify(e) {
  e.preventDefault();
  const selectedIds = Array.from(document.querySelectorAll('input[name="notifyStudent"]:checked')).map(c => c.value);
  if (!selectedIds.length) { showToast('اختاري طفل واحد على الأقل!'); return; }

  const type = document.getElementById('notifyType').value;
  const message = document.getElementById('notifyMessage').value.trim();
  const newSessionTime = document.getElementById('newSessionTime').value.trim();
  const bonusStars = type === 'star' ? (parseInt(document.getElementById('notifyBonusStars').value, 10) || 1) : 0;

  const titles = {
    homework: '⏰ تذكير بالواجب',
    schedule: '📅 تحديث ميعاد الحصة',
    apology: '🙏 اعتذار عن الحصة',
    star: `⭐ رسالة تشجيعية (+${bonusStars} نجوم)`
  };

  const waButtons = [];
  const siteName = window.appState.settings.siteName;

  for (const sid of selectedIds) {
    const st = window.appState.students.find(s => s.id === sid);
    await window.DB.set('notifications', genId('nt'), {
      studentId: sid,
      type,
      title: titles[type] || '🔔 إشعار جديد',
      message: newSessionTime && (type === 'schedule' || type === 'apology')
        ? `${message} — (${newSessionTime})`
        : message,
      read: false,
      createdAt: Date.now()
    });

    if (type === 'schedule' || type === 'apology') {
      await window.DB.update('students', sid, {
        nextSession: {
          dateText: newSessionTime || (type === 'apology' ? 'تم تأجيل حصة اليوم' : st?.nextSession?.dateText || ''),
          status: type === 'apology' ? 'apology' : 'rescheduled',
          note: message
        }
      });
    }

    if (bonusStars > 0 && st) {
      await window.DB.update('students', sid, { stars: (st.stars || 0) + bonusStars });
    }

    if (st && st.momPhone) {
      let phone = st.momPhone.replace(/\D/g, '');
      if (phone.startsWith('0')) phone = '2' + phone;
      const waText = encodeURIComponent(`أهلاً يا ${st.momName || 'ماما'}، في إشعار جديد على منصة «${siteName}» بخصوص ${st.name}: ${message}`);
      waButtons.push(`<a href="https://wa.me/${phone}?text=${waText}" target="_blank" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition"><i class="fa-brands fa-whatsapp"></i> نغزة لمامة ${escapeHtml(st.name)}</a>`);
    }
  }

  const pingBox = document.getElementById('waPingBox');
  if (waButtons.length) {
    document.getElementById('waPingButtons').innerHTML = waButtons.join('');
    pingBox.classList.remove('hidden');
  } else {
    pingBox.classList.add('hidden');
  }

  showToast('تم إرسال الإشعار للمنصة بنجاح 🔔');
}

async function deleteNotif(ntId) {
  await window.DB.remove('notifications', ntId);
  showToast('تم حذف الإشعار');
}

// ============================================================================
// TAB 5: STUDENTS MANAGEMENT (عدّاد الباقة + المفكرة السرية + تقرير واتساب + الشهادة)
// ============================================================================
function renderStudentsTab() {
  const students = window.appState.students;
  const listEl = document.getElementById('adminStudentsList');
  if (!students.length) {
    listEl.innerHTML = `<div class="col-span-full bg-white rounded-3xl border border-dashed border-slate-300 p-8 text-center text-slate-400 font-bold text-sm">لسه مفيش أبطال مسجلين — اضغطي «إضافة بطل» فوق 🌟</div>`;
    return;
  }

  listEl.innerHTML = students.map(st => {
    const pkgTotal = Number(st.packageTotal) || 0;
    const used = Number(st.sessionsUsed) || 0;
    const remaining = pkgTotal > 0 ? Math.max(0, pkgTotal - used) : null;
    const pct = pkgTotal > 0 ? Math.min(100, Math.round((used / pkgTotal) * 100)) : 0;

    let pkgBoxClass = 'bg-slate-50 border-slate-200';
    let pkgBarClass = 'bg-sky-500';
    let pkgStatusTag = pkgTotal > 0
      ? `<span class="text-[10px] font-black bg-sky-100 text-sky-800 px-2 py-0.5 rounded-full">باقي ${remaining}</span>`
      : `<span class="text-[10px] font-bold bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full">مفتوح</span>`;

    if (pkgTotal > 0 && used >= pkgTotal) {
      pkgBoxClass = 'bg-rose-50/70 border-rose-200';
      pkgBarClass = 'bg-rose-500';
      pkgStatusTag = `<span class="text-[10px] font-black bg-rose-600 text-white px-2 py-0.5 rounded-full">🔴 خلصت الباقة</span>`;
    } else if (pkgTotal > 0 && remaining === 1) {
      pkgBoxClass = 'bg-amber-50/70 border-amber-200';
      pkgBarClass = 'bg-amber-500';
      pkgStatusTag = `<span class="text-[10px] font-black bg-amber-500 text-white px-2 py-0.5 rounded-full">⚠️ آخر حصة</span>`;
    }

    return `
    <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between gap-3">
      <div class="flex items-start gap-3">
        ${renderAvatar(st, 'w-14 h-14 text-xl shrink-0')}
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between gap-2">
            <h3 class="font-black text-slate-900 truncate">${escapeHtml(st.name)} (${st.age} س)</h3>
            <div class="flex items-center gap-1 shrink-0">
              <button onclick="adjustStars('${st.id}', -1)" class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-rose-100 text-slate-700 text-xs font-black">-</button>
              <span class="text-xs font-black text-amber-700 bg-amber-50 px-2 py-0.5 rounded-lg">⭐ ${st.stars || 0}</span>
              <button onclick="adjustStars('${st.id}', 1)" class="w-7 h-7 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-black">+</button>
            </div>
          </div>
          <p class="text-xs text-slate-500 font-bold">${escapeHtml(st.momName || '')} ${st.momPhone ? '• ' + escapeHtml(st.momPhone) : ''}</p>
          <div class="flex flex-wrap gap-1 mt-1.5">${(st.subjects || []).map(renderSubjectBadge).join('')}</div>
          <div class="flex flex-wrap items-center gap-2 mt-1.5">
            <span class="text-[11px] font-bold text-sky-700">🗓️ ${escapeHtml(st.nextSession?.dateText || 'لم يُحدد ميعاد')}</span>
            ${(window.appState.settings.requireChildPin && st.accessPin) ? `<span class="text-[10px] font-black bg-purple-100 text-purple-900 px-2 py-0.5 rounded-lg">🔑 كود: ${escapeHtml(st.accessPin)}</span>` : ''}
          </div>
        </div>
      </div>

      <!-- Session Package Counter -->
      <div class="rounded-xl border p-2.5 space-y-1.5 ${pkgBoxClass}">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="flex items-center gap-1.5">
            <span class="text-xs font-black text-slate-800">📊 الحصص: ${used}${pkgTotal > 0 ? ' / ' + pkgTotal : ''}</span>
            ${pkgStatusTag}
          </div>
          <div class="flex items-center gap-1">
            <button onclick="adjustSessions('${st.id}', -1)" class="w-6 h-6 rounded-md bg-white border border-slate-200 text-slate-700 text-xs font-black hover:bg-slate-100" title="إنقاص حصة">-</button>
            <button onclick="adjustSessions('${st.id}', 1)" class="w-6 h-6 rounded-md bg-white border border-slate-200 text-slate-700 text-xs font-black hover:bg-sky-50" title="زيادة حصة">+</button>
            <button onclick="renewStudentPackage('${st.id}')" class="px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-900 text-white text-[10px] font-extrabold transition" title="تصفير العدّاد لشهر جديد">🔄 تجديد</button>
          </div>
        </div>
        ${pkgTotal > 0 ? `
          <div class="h-1.5 bg-white/80 rounded-full overflow-hidden border border-slate-200/60">
            <div class="h-full ${pkgBarClass} rounded-full transition-all" style="width:${pct}%"></div>
          </div>` : ''}
      </div>

      <!-- Private Teacher Note -->
      ${st.privateNotes ? `
        <div onclick="openAdminStudentModal('${st.id}')" class="cursor-pointer bg-amber-50/70 border border-amber-200/80 rounded-xl px-3 py-2 text-[11px] text-amber-950 font-semibold leading-relaxed" title="اضغطي لتعديل الملاحظة">
          <span class="font-black">🔒 ملاحظتك السرية:</span> ${escapeHtml(st.privateNotes)}
        </div>` : ''}

      <!-- Quick Actions -->
      <div class="space-y-1.5 pt-2 border-t border-slate-100">
        <div class="grid grid-cols-2 gap-1.5">
          <button onclick="sendWeeklyWhatsAppReport('${st.id}')" class="py-2 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition inline-flex items-center justify-center gap-1.5">
            <i class="fa-brands fa-whatsapp text-sm"></i> تقرير للأم
          </button>
          <button onclick="openCertificateModal('${st.id}')" class="py-2 px-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-black transition inline-flex items-center justify-center gap-1.5">
            <i class="fa-solid fa-award"></i> شهادة تقدير
          </button>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <a href="${withDemoParam('index.html?student=' + st.id)}" target="_blank" class="flex-1 text-center py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-extrabold transition">👁️ معاينة صفحته</a>
          <button onclick="openAdminStudentModal('${st.id}')" class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition">✏️ تعديل</button>
          <button onclick="deleteStudent('${st.id}')" class="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold transition">🗑️</button>
        </div>
      </div>
    </div>
  `;
  }).join('');
}

async function adjustStars(studentId, delta) {
  const st = window.appState.students.find(s => s.id === studentId);
  if (!st) return;
  const nextVal = Math.max(0, (st.stars || 0) + delta);
  await window.DB.update('students', studentId, { stars: nextVal });
  if (delta > 0) {
    await window.DB.set('notifications', genId('nt'), {
      studentId,
      type: 'star',
      title: 'نجمة جديدة للبطل! ⭐',
      message: `عاش يا ${st.name}! ${window.appState.settings.teacherName} أدّتك نجمة جديدة 🌟`,
      read: false,
      createdAt: Date.now()
    });
  }
  showToast(delta > 0 ? `تم إضافة نجمة لـ ${st.name} ⭐` : `تم تعديل النجوم`);
}

async function adjustSessions(studentId, delta) {
  const st = window.appState.students.find(s => s.id === studentId);
  if (!st) return;
  const nextVal = Math.max(0, (Number(st.sessionsUsed) || 0) + delta);
  await window.DB.update('students', studentId, { sessionsUsed: nextVal });
  const pkgTotal = Number(st.packageTotal) || 0;
  if (delta > 0 && pkgTotal > 0 && nextVal >= pkgTotal) {
    showToast(`تنبيه: باقة ${st.name} (${nextVal}/${pkgTotal}) اكتملت!`);
  } else {
    showToast(`تم تحديث عدّاد حصص ${st.name} (${nextVal}${pkgTotal > 0 ? '/' + pkgTotal : ''})`);
  }
}

async function renewStudentPackage(studentId) {
  const st = window.appState.students.find(s => s.id === studentId);
  if (!st) return;
  if (!confirm(`تجديد باقة ${st.name} وتصفير عدّاد الحصص المحضورة لبداية شهر جديد؟`)) return;
  await window.DB.update('students', studentId, { sessionsUsed: 0 });
  showToast(`تم تجديد باقة ${st.name} بنجاح 🔄✅`);
}

// ============================================================================
// تقرير أسبوعي جاهز للواتساب بضغطة زر
// ============================================================================
function sendWeeklyWhatsAppReport(studentId) {
  const st = window.appState.students.find(x => x.id === studentId);
  if (!st) return;
  const s = window.appState.settings;

  const myLessons = window.appState.lessons.filter(l => l.studentId === st.id);
  const weekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
  const recentLessons = myLessons.filter(l => (l.createdAt || 0) >= weekAgo);
  const displayLessons = recentLessons.length ? recentLessons.slice(0, 5) : myLessons.slice(0, 3);

  const myHws = window.appState.homeworks.filter(h => h.studentId === st.id);
  const reviewedCount = myHws.filter(h => h.status === 'reviewed').length;
  const pendingCount = myHws.filter(h => h.status === 'pending').length;

  const pkgTotal = Number(st.packageTotal) || 0;
  const used = Number(st.sessionsUsed) || 0;

  const childLink = buildStudentUrl(st.id);

  const lines = [
    `أهلاً بحضرتك يا ${st.momName || 'ماما'} ★`,
    `تقرير متابعة البطل *${st.name}* من منصة «${s.siteName}» بإشراف ${s.teacherName}:`,
    ``,
    `• إجمالي النجوم: ${st.stars || 0} نجمة ★`,
    `• الواجبات المكتملة: ${reviewedCount}` + (pendingCount > 0 ? ` (وفيه ${pendingCount} واجب متبقي)` : ' (ممتاز! مفيش واجبات متأخرة ✓)')
  ];

  if (pkgTotal > 0) {
    const rem = Math.max(0, pkgTotal - used);
    lines.push(`• عدّاد الباقة: حضر ${used} من ${pkgTotal} حصص` + (rem > 0 ? ` (باقي ${rem})` : ' (الباقة اكتملت ✓)'));
  }

  if (displayLessons.length) {
    lines.push(``);
    lines.push(recentLessons.length ? `* أحدث الدروس هذا الأسبوع:` : `* أحدث الدروس المسجلة:`);
    displayLessons.forEach(ls => {
      lines.push(`- (${ls.subject}) ${ls.title}`);
    });
  }

  if (st.nextSession?.dateText) {
    lines.push(``);
    lines.push(`* ميعاد الحصة القادمة: ${st.nextSession.dateText}`);
  }

  lines.push(``);
  lines.push(`* رابط صفحة ${st.name} المباشر لمتابعة الدروس والملازم:`);
  lines.push(childLink);
  if (s.requireChildPin && st.accessPin) {
    lines.push(`* كود الدخول السري للصفحة: ${st.accessPin}`);
  }
  lines.push(``);
  lines.push(`بالتوفيق دائماً للبطل — ${s.teacherName}`);

  const msg = lines.join('\n');
  const waPhone = formatEgyptWaPhone(st.momPhone || '');

  if (waPhone) {
    window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  } else {
    navigator.clipboard?.writeText(msg).then(() => {
      showToast('تم نسخ التقرير! الصقيه في واتساب الأم (أضيفي رقمها في التعديل للفتح المباشر) 📋');
    }).catch(() => {
      prompt('انسخي التقرير ده وابعتيه للأم على واتساب:', msg);
    });
  }
}

// ============================================================================
// مولّد شهادة التقدير التلقائية (Canvas 1200x850 PNG)
// ============================================================================
function loadImgHelper(src) {
  return new Promise((resolve) => {
    if (!src) { resolve(null); return; }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function openCertificateModal(studentId) {
  const st = window.appState.students.find(x => x.id === studentId);
  if (!st) return;
  document.getElementById('certStudentId').value = studentId;
  document.getElementById('certTitleInput').value = 'شهادة تقدير وتفوق';
  const stars = st.stars || 0;
  document.getElementById('certReasonInput').value = `لتفوقه الرائع والتزامه الجميل في المذاكرة وحصوله على ${stars} نجمة`;

  const waBtn = document.getElementById('certWaBtn');
  if (waBtn) waBtn.classList.toggle('hidden', !formatEgyptWaPhone(st.momPhone || ''));

  openModal('certificateModal');
  renderCertificateCanvas();
}

async function renderCertificateCanvas() {
  const studentId = document.getElementById('certStudentId')?.value;
  const st = window.appState.students.find(x => x.id === studentId);
  const canvas = document.getElementById('certCanvas');
  if (!st || !canvas) return;

  if (document.fonts && document.fonts.ready) {
    try { await document.fonts.ready; } catch (_) {}
  }

  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const s = window.appState.settings;
  const primary = s.primaryColor || '#0EA5E9';
  const secondary = s.secondaryColor || '#10B981';
  const gold = '#D97706';
  const goldLight = '#F59E0B';

  const certTitle = (document.getElementById('certTitleInput')?.value || 'شهادة تقدير وتفوق').trim();
  const certReason = (document.getElementById('certReasonInput')?.value || '').trim();

  // Soft Cream Background
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative corner glows
  const gradTop = ctx.createRadialGradient(W, 0, 20, W, 0, 460);
  gradTop.addColorStop(0, primary + '22');
  gradTop.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradTop;
  ctx.fillRect(0, 0, W, H);

  const gradBot = ctx.createRadialGradient(0, H, 20, 0, H, 460);
  gradBot.addColorStop(0, secondary + '22');
  gradBot.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradBot;
  ctx.fillRect(0, 0, W, H);

  // Outer brand frame
  const borderGrad = ctx.createLinearGradient(0, 0, W, H);
  borderGrad.addColorStop(0, primary);
  borderGrad.addColorStop(1, secondary);
  ctx.lineWidth = 18;
  ctx.strokeStyle = borderGrad;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  // Inner Gold Ornamental Frame
  ctx.lineWidth = 4;
  ctx.strokeStyle = goldLight;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  // Corner Gold Medallions
  const corners = [[68, 68], [W - 68, 68], [68, H - 68], [W - 68, H - 68]];
  corners.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fillStyle = goldLight;
    ctx.fill();
  });

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = 'rtl';

  // Top Platform Logo & Name
  const logoImg = await loadImgHelper(s.logo || '');
  if (logoImg) {
    ctx.save();
    drawRoundedRectPath(ctx, W / 2 - 36, 74, 72, 72, 16);
    ctx.clip();
    ctx.drawImage(logoImg, W / 2 - 36, 74, 72, 72);
    ctx.restore();
  } else {
    ctx.fillStyle = borderGrad;
    drawRoundedRectPath(ctx, W / 2 - 34, 76, 68, 68, 18);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 34px Cairo, sans-serif';
    ctx.fillText('★', W / 2, 112);
  }

  ctx.fillStyle = '#0F172A';
  ctx.font = '900 28px Cairo, sans-serif';
  ctx.fillText(`منصة ${s.siteName}`, W / 2, 174);

  // Main Certificate Title
  ctx.fillStyle = primary;
  ctx.font = '900 56px Cairo, sans-serif';
  ctx.fillText(certTitle, W / 2, 238);

  // Gold Divider Line
  ctx.strokeStyle = goldLight;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 190, 278);
  ctx.lineTo(W / 2 + 190, 278);
  ctx.stroke();

  // Student Circular Photo / Avatar
  const avY = 360;
  const avR = 64;
  ctx.save();
  ctx.beginPath();
  ctx.arc(W / 2, avY, avR + 6, 0, Math.PI * 2);
  ctx.fillStyle = goldLight;
  ctx.fill();
  ctx.restore();

  const stImg = await loadImgHelper(st.photo || '');
  if (stImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, avY, avR, 0, Math.PI * 2);
    ctx.clip();
    const minSide = Math.min(stImg.width, stImg.height);
    const sx = (stImg.width - minSide) / 2;
    const sy = (stImg.height - minSide) / 2;
    ctx.drawImage(stImg, sx, sy, minSide, minSide, W / 2 - avR, avY - avR, avR * 2, avR * 2);
    ctx.restore();
  } else {
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, avY, avR, 0, Math.PI * 2);
    ctx.fillStyle = borderGrad;
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 54px Cairo, sans-serif';
    ctx.fillText((st.name || 'ب').trim().charAt(0), W / 2, avY + 4);
  }

  // "تُمنح للبطل"
  ctx.fillStyle = '#475569';
  ctx.font = '700 24px Cairo, sans-serif';
  ctx.fillText('تُمنح بكل فخر واعتزاز للبطل المتميز', W / 2, 464);

  // Student Name
  ctx.fillStyle = '#0F172A';
  ctx.font = '900 52px Cairo, sans-serif';
  ctx.fillText(st.name, W / 2, 526);

  // Stars Ribbon
  ctx.fillStyle = gold;
  ctx.font = '900 26px Cairo, sans-serif';
  ctx.fillText(`★  ★  ★  (${st.stars || 0} نجمة)  ★  ★  ★`, W / 2, 582);

  // Reason text (auto-wrap up to 2 lines)
  ctx.fillStyle = '#334155';
  ctx.font = '700 27px Cairo, sans-serif';
  const maxTextW = W - 220;
  const words = certReason.split(/\s+/);
  let line1 = '';
  let line2 = '';
  for (const w of words) {
    const test = line1 ? line1 + ' ' + w : w;
    if (ctx.measureText(test).width <= maxTextW) {
      line1 = test;
    } else {
      line2 = line2 ? line2 + ' ' + w : w;
    }
  }
  if (line2) {
    ctx.fillText(line1, W / 2, 634);
    ctx.fillText(line2, W / 2, 672);
  } else {
    ctx.fillText(line1, W / 2, 646);
  }

  // Footer: Teacher Signature & Date
  const footerY = 746;
  const dateStr = new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });

  ctx.fillStyle = '#64748B';
  ctx.font = '700 20px Cairo, sans-serif';
  ctx.fillText('التاريخ', 260, footerY - 22);
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 24px Cairo, sans-serif';
  ctx.fillText(dateStr, 260, footerY + 14);

  ctx.fillStyle = '#64748B';
  ctx.font = '700 20px Cairo, sans-serif';
  ctx.fillText('إشراف وتوقيع', W - 260, footerY - 22);
  ctx.fillStyle = primary;
  ctx.font = '900 28px Cairo, sans-serif';
  ctx.fillText(s.teacherName || 'ميس غادة', W - 260, footerY + 14);

  // Center Gold Seal
  ctx.beginPath();
  ctx.arc(W / 2, footerY - 4, 34, 0, Math.PI * 2);
  ctx.fillStyle = '#FEF3C7';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = goldLight;
  ctx.stroke();
  ctx.fillStyle = gold;
  ctx.font = '900 32px Cairo, sans-serif';
  ctx.fillText('★', W / 2, footerY - 1);
}

function downloadCertificatePng() {
  const canvas = document.getElementById('certCanvas');
  const studentId = document.getElementById('certStudentId')?.value;
  const st = window.appState.students.find(x => x.id === studentId);
  if (!canvas || !st) return;

  const link = document.createElement('a');
  const safeName = (st.name || 'بطل').replace(/\s+/g, '_');
  link.download = `شهادة_تقدير_${safeName}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  showToast('تم تحميل شهادة التقدير! ابعتيها للأم على واتساب 🏆');
}

function openCertMomWhatsApp() {
  const studentId = document.getElementById('certStudentId')?.value;
  const st = window.appState.students.find(x => x.id === studentId);
  if (!st) return;
  const waPhone = formatEgyptWaPhone(st.momPhone || '');
  if (!waPhone) return showToast('مفيش رقم واتساب مسجل للأم.');
  const s = window.appState.settings;
  const msg = `ألف مبروك يا ${st.momName || 'ماما'} ★\nدي شهادة تقدير للبطل ${st.name} من منصة «${s.siteName}» لتفوقه الرائع!\nفخورة بيه جداً — ${s.teacherName}`;
  window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
}

function openAdminStudentModal(studentId = null) {
  document.getElementById('adminStudentForm').reset();
  document.getElementById('aEditStudentId').value = studentId || '';
  document.getElementById('aStudentPhotoData').value = '';
  document.getElementById('aStudentPhotoPreview').innerHTML = '<i class="fa-solid fa-child-reaching"></i>';

  const allSubs = window.appState.settings.subjects || [];
  const renderChecks = (selected) => {
    document.getElementById('aStudentSubjectsBox').innerHTML = allSubs.map(sub => `
      <label class="pill-check cursor-pointer">
        <input type="checkbox" name="aStSubjects" value="${escapeHtml(sub.name)}" ${selected.includes(sub.name) ? 'checked' : ''} class="hidden" />
        <span class="inline-block px-3.5 py-1.5 rounded-full border border-slate-300 bg-white text-slate-700 text-xs font-extrabold transition">${sub.icon || '📘'} ${escapeHtml(sub.name)}</span>
      </label>
    `).join('');
  };

  if (studentId) {
    const st = window.appState.students.find(x => x.id === studentId);
    if (!st) return;
    document.getElementById('aStudentModalTitle').textContent = `تعديل بيانات ${st.name} ✏️`;
    document.getElementById('aStName').value = st.name || '';
    document.getElementById('aStAge').value = st.age || '';
    document.getElementById('aStMomName').value = st.momName || '';
    document.getElementById('aStMomPhone').value = st.momPhone || '';
    document.getElementById('aStNextSession').value = st.nextSession?.dateText || '';
    document.getElementById('aStPkgTotal').value = st.packageTotal !== undefined ? st.packageTotal : 8;
    document.getElementById('aStSessionsUsed').value = st.sessionsUsed !== undefined ? st.sessionsUsed : 0;
    document.getElementById('aStAccessPin').value = st.accessPin || generateRandomPin();
    document.getElementById('aStPrivateNotes').value = st.privateNotes || '';
    document.getElementById('aStudentPhotoData').value = st.photo || '';
    if (st.photo) {
      document.getElementById('aStudentPhotoPreview').innerHTML = `<img src="${st.photo}" class="w-full h-full object-cover" />`;
    }
    renderChecks(st.subjects || []);
  } else {
    document.getElementById('aStudentModalTitle').textContent = 'إضافة بطل جديد 🌟';
    document.getElementById('aStPkgTotal').value = 8;
    document.getElementById('aStSessionsUsed').value = 0;
    document.getElementById('aStAccessPin').value = generateRandomPin();
    document.getElementById('aStPrivateNotes').value = '';
    renderChecks(['عربي', 'إنجليزي']);
  }
  openModal('adminStudentModal');
}

async function handleAdminStudentPhoto(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const compressed = await compressImageFile(file, 320, 0.78);
  document.getElementById('aStudentPhotoData').value = compressed;
  document.getElementById('aStudentPhotoPreview').innerHTML = `<img src="${compressed}" class="w-full h-full object-cover" />`;
}

async function handleAdminSaveStudent(e) {
  e.preventDefault();
  const editId = document.getElementById('aEditStudentId').value;
  const name = document.getElementById('aStName').value.trim();
  const age = parseInt(document.getElementById('aStAge').value, 10) || 5;
  const momName = document.getElementById('aStMomName').value.trim();
  const momPhone = document.getElementById('aStMomPhone').value.trim();
  const nextSessionText = document.getElementById('aStNextSession').value.trim();
  const packageTotal = Math.max(0, parseInt(document.getElementById('aStPkgTotal').value, 10) || 0);
  const sessionsUsed = Math.max(0, parseInt(document.getElementById('aStSessionsUsed').value, 10) || 0);
  const accessPin = (document.getElementById('aStAccessPin')?.value || '').trim() || generateRandomPin();
  const privateNotes = document.getElementById('aStPrivateNotes').value.trim();
  const photo = document.getElementById('aStudentPhotoData').value;
  const subjects = Array.from(document.querySelectorAll('input[name="aStSubjects"]:checked')).map(c => c.value);

  if (!subjects.length) { showToast('اختاري مادة واحدة على الأقل!'); return; }

  if (editId) {
    const existing = window.appState.students.find(x => x.id === editId);
    const nextSession = {
      ...(existing?.nextSession || { status: 'confirmed', note: '' }),
      dateText: nextSessionText || existing?.nextSession?.dateText || 'لم يُحدد ميعاد بعد'
    };
    await window.DB.update('students', editId, {
      name, age, momName, momPhone, photo, subjects, nextSession,
      packageTotal, sessionsUsed, accessPin, privateNotes
    });
    showToast(`تم تحديث بيانات ${name} ✅`);
  } else {
    await window.DB.set('students', genId('st'), {
      name, age, momName, momPhone, photo, subjects,
      stars: 1,
      packageTotal, sessionsUsed, accessPin, privateNotes,
      nextSession: { dateText: nextSessionText || 'سيتم تحديد الميعاد قريباً', status: 'confirmed', note: '' },
      createdAt: Date.now()
    });
    showToast(`تم إضافة ${name} بنجاح 🎉`);
  }
  closeModal('adminStudentModal');
}

async function deleteStudent(id) {
  const st = window.appState.students.find(x => x.id === id);
  if (!st || !confirm(`متأكدة من حذف ملف ${st.name}؟`)) return;
  await window.DB.remove('students', id);
  showToast(`تم حذف ملف ${st.name}`);
}

// ============================================================================
// TAB 6: BRANDING & FULL CUSTOMIZATION
// ============================================================================
function hydrateBrandingForm() {
  const s = window.appState.settings;
  document.getElementById('setSiteName').value = s.siteName || '';
  document.getElementById('setSiteSlogan').value = s.siteSlogan || '';
  document.getElementById('setTeacherName').value = s.teacherName || '';
  document.getElementById('setHeroTitle').value = s.heroTitle || '';
  document.getElementById('setHeroDesc').value = s.heroDesc || '';
  document.getElementById('setPrimaryColor').value = s.primaryColor || '#0EA5E9';
  document.getElementById('setSecondaryColor').value = s.secondaryColor || '#10B981';
  document.getElementById('setLogoData').value = s.logo || '';
  document.getElementById('setWeeklyTipTitle').value = s.weeklyTipTitle || '';
  document.getElementById('setWeeklyTipText').value = s.weeklyTipText || '';
  document.getElementById('setShowWeeklyTip').checked = !!s.showWeeklyTip;
  document.getElementById('setShowHonorBoard').checked = !!s.showHonorBoard;
  document.getElementById('setShowWhiteboard').checked = !!s.showWhiteboard;
  document.getElementById('setAllowSelfRegister').checked = !!s.allowSelfRegister;
  document.getElementById('setWhatsapp').value = s.whatsapp || '';
  document.getElementById('setFacebook').value = s.facebook || '';
  document.getElementById('setYoutube').value = s.youtube || '';
  document.getElementById('setDefaultApproveMsg').value = s.defaultApproveMsg || 'تم ✅ ممتاز يا بطل!';
  document.getElementById('setDefaultApproveStars').value = String(s.defaultApproveStars || 2);

  updateLogoPreviewBox(s.logo || '');

  document.getElementById('presetThemesContainer').innerHTML = PRESET_THEMES.map(p => `
    <button type="button" onclick="applyPresetTheme('${p.primary}', '${p.secondary}')" class="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white text-xs font-extrabold transition">
      <span class="w-4 h-4 rounded-full" style="background:linear-gradient(135deg,${p.primary},${p.secondary})"></span>
      ${p.name}
    </button>
  `).join('');

  brandingFormHydrated = true;
}

function updateLogoPreviewBox(logoData) {
  const box = document.getElementById('logoPreviewBox');
  const removeBtn = document.getElementById('removeLogoBtn');
  if (logoData) {
    box.innerHTML = `<img src="${logoData}" class="w-full h-full object-cover" />`;
    removeBtn.classList.remove('hidden');
  } else {
    box.innerHTML = `<i class="fa-solid fa-star text-white text-2xl"></i>`;
    removeBtn.classList.add('hidden');
  }
}

async function handleLogoUpload(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const compressed = await compressImageFile(file, 300, 0.85);
    document.getElementById('setLogoData').value = compressed;
    updateLogoPreviewBox(compressed);
    showToast('تم تجهيز اللوجو — اضغطي حفظ الإعدادات لتطبيقه 🎨');
  } catch {
    showToast('حصلت مشكلة في تحميل اللوجو.');
  }
}

function removeLogo() {
  document.getElementById('setLogoData').value = '';
  document.getElementById('logoFileInput').value = '';
  updateLogoPreviewBox('');
}

function applyPresetTheme(primary, secondary) {
  document.getElementById('setPrimaryColor').value = primary;
  document.getElementById('setSecondaryColor').value = secondary;
  window.applyThemeColors({ primaryColor: primary, secondaryColor: secondary });
}

async function handleSaveBranding(e) {
  e.preventDefault();
  const patch = {
    siteName: document.getElementById('setSiteName').value.trim() || 'سهل وبسيط',
    siteSlogan: document.getElementById('setSiteSlogan').value.trim(),
    teacherName: document.getElementById('setTeacherName').value.trim() || 'ميس غادة',
    heroTitle: document.getElementById('setHeroTitle').value.trim(),
    heroDesc: document.getElementById('setHeroDesc').value.trim(),
    primaryColor: document.getElementById('setPrimaryColor').value,
    secondaryColor: document.getElementById('setSecondaryColor').value,
    logo: document.getElementById('setLogoData').value,
    weeklyTipTitle: document.getElementById('setWeeklyTipTitle').value.trim(),
    weeklyTipText: document.getElementById('setWeeklyTipText').value.trim(),
    showWeeklyTip: document.getElementById('setShowWeeklyTip').checked,
    showHonorBoard: document.getElementById('setShowHonorBoard').checked,
    showWhiteboard: document.getElementById('setShowWhiteboard').checked,
    allowSelfRegister: document.getElementById('setAllowSelfRegister').checked,
    whatsapp: document.getElementById('setWhatsapp').value.trim(),
    facebook: document.getElementById('setFacebook').value.trim(),
    youtube: document.getElementById('setYoutube').value.trim(),
    defaultApproveMsg: document.getElementById('setDefaultApproveMsg').value.trim() || 'تم ✅',
    defaultApproveStars: parseInt(document.getElementById('setDefaultApproveStars').value, 10) || 2
  };

  await window.DB.saveSettings(patch);
  showToast('تم حفظ وتطبيق كل الإعدادات بنجاح 🎨✅');
}

// ============================================================================
// TAB 7: SUBJECTS, SECURITY & BACKUP
// ============================================================================
function renderSystemTab() {
  const subs = window.appState.settings.subjects || [];
  document.getElementById('subjectsManagerList').innerHTML = subs.map((sub, idx) => `
    <div class="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5">
      <div class="flex items-center gap-2">${renderSubjectBadge(sub.name)}</div>
      <button onclick="removeSubject(${idx})" class="text-xs font-extrabold text-rose-600 hover:bg-rose-100 px-2.5 py-1 rounded-lg transition">حذف</button>
    </div>
  `).join('');

  const tgToggle = document.getElementById('setTelegramAlerts');
  if (tgToggle) tgToggle.checked = window.appState.settings.telegramAlerts !== false;

  const pinToggle = document.getElementById('setRequireChildPin');
  if (pinToggle) pinToggle.checked = Boolean(window.appState.settings.requireChildPin);
}

async function toggleRequireChildPin(enabled) {
  await window.DB.saveSettings({ requireChildPin: Boolean(enabled) });
  // Ensure every existing student has a 4-digit PIN when turning privacy lock on
  if (enabled) {
    for (const st of window.appState.students) {
      if (!st.accessPin) {
        await window.DB.update('students', st.id, { accessPin: generateRandomPin() });
      }
    }
  }
  showToast(enabled ? 'تم تفعيل قفل خصوصية صفحات الأبطال 🔒 (الكود ظاهر على كارت كل بطل)' : 'تم إيقاف قفل الخصوصية (دخول مباشر لصفحات الأبطال)');
}

function copyDemoShowcaseLink() {
  const baseUrl = window.location.origin + window.location.pathname.replace(/admin\.html$/i, '');
  const cleanBase = baseUrl.endsWith('/') ? baseUrl : baseUrl + '/';
  const demoUrl = cleanBase + '?demo=1';
  navigator.clipboard?.writeText(demoUrl).then(() => {
    showToast('تم نسخ رابط النسخة التجريبية للعرض! 📋✨');
  }).catch(() => {
    prompt('انسخي رابط النسخة التجريبية:', demoUrl);
  });
}

async function toggleTelegramAlerts(enabled) {
  await window.DB.saveSettings({ telegramAlerts: Boolean(enabled) });
  showToast(enabled ? 'تم تفعيل تنبيهات تليجرام الفورية ✈️' : 'تم إيقاف تنبيهات تليجرام');
}

async function testTelegramAlert() {
  const btn = document.getElementById('testTgBtn');
  const statusEl = document.getElementById('testTgStatus');
  if (btn) btn.disabled = true;
  if (statusEl) { statusEl.textContent = 'جارٍ الإرسال...'; statusEl.className = 'text-[11px] font-bold text-slate-500'; }

  const siteName = window.appState.settings.siteName || 'سهل وبسيط';
  const res = await sendTelegramAlert(`🌟 تجربة ناجحة! تنبيهات منصة «${siteName}» مربوطة وشغالة زي الفل على تليجرام ✅`, { force: true });

  if (btn) btn.disabled = false;
  if (res.ok) {
    if (statusEl) { statusEl.textContent = '✅ وصلت على تليجرام!'; statusEl.className = 'text-[11px] font-extrabold text-emerald-600'; }
    showToast('تم إرسال رسالة التجربة لتليجرام ✅');
  } else {
    if (statusEl) { statusEl.textContent = '⚠️ تأكدي من إضافة رابط sahl-w-baseet.web.app في Cloudflare Worker'; statusEl.className = 'text-[11px] font-extrabold text-rose-600'; }
  }
}

async function handleAddSubject(e) {
  e.preventDefault();
  const name = document.getElementById('newSubName').value.trim();
  const icon = document.getElementById('newSubIcon').value.trim() || '📘';
  const color = document.getElementById('newSubColor').value || 'sky';
  if (!name) return;

  const subs = [...(window.appState.settings.subjects || [])];
  if (subs.some(s => s.name === name)) {
    showToast('المادة دي موجودة بالفعل!');
    return;
  }
  subs.push({ name, icon, color });
  await window.DB.saveSettings({ subjects: subs });
  document.getElementById('newSubName').value = '';
  showToast(`تم إضافة مادة «${name}» بنجاح ✅`);
}

async function removeSubject(index) {
  const subs = [...(window.appState.settings.subjects || [])];
  if (subs.length <= 1) {
    showToast('لازم يفضل مادة واحدة على الأقل في المنصة.');
    return;
  }
  const removed = subs.splice(index, 1)[0];
  await window.DB.saveSettings({ subjects: subs });
  showToast(`تم حذف مادة «${removed.name}»`);
}

async function handleChangePin(e) {
  e.preventDefault();
  const newPin = document.getElementById('newAdminPin').value.trim();
  if (newPin.length < 4) {
    showToast('الرقم السري لازم يكون 4 أرقام على الأقل.');
    return;
  }
  await window.DB.saveSettings({ adminPin: newPin });
  document.getElementById('newAdminPin').value = '';
  showToast('تم تغيير الرقم السري للوحة التحكم بنجاح 🔐');
}

function downloadBackup() {
  const json = window.DB.exportBackupJSON();
  const blob = new Blob([json], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `sahl_w_baseet_backup_${todayISO()}.json`;
  a.click();
  showToast('تم تحميل النسخة الاحتياطية بنجاح 💾');
}

async function handleImportBackup(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    await window.DB.importBackupJSON(parsed);
    brandingFormHydrated = false;
    showToast('تم استعادة النسخة الاحتياطية بنجاح ✅');
  } catch {
    showToast('الملف غير صالح، اختاري ملف نسخة احتياطية صحيح.');
  }
  e.target.value = '';
}

async function handleResetDemo() {
  if (!confirm('متأكدة؟ ده هيرجّع المنصة للبيانات التجريبية الافتراضية!')) return;
  await window.DB.resetDemoData();
  brandingFormHydrated = false;
  showToast('تم إعادة ضبط البيانات التجريبية');
}

function toggleAllCheckboxes(containerId) {
  const boxes = document.querySelectorAll(`#${containerId} input[type="checkbox"]`);
  const allChecked = Array.from(boxes).every(b => b.checked);
  boxes.forEach(b => b.checked = !allChecked);
}

// ============================================================================
// INIT
// ============================================================================
window.addEventListener('DOMContentLoaded', () => {
  window.DB.init(() => {
    checkAdminAuth();
  });
});
