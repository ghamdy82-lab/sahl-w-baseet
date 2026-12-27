// ============================================================================
// سهل وبسيط — السبورة التفاعلية + سبورة الكتابة المنقّطة (متوافقة مع اللمس والموبايل)
// ============================================================================
(function () {
  let guideCanvas, guideCtx;
  let canvas, ctx;
  let drawing = false;
  let penColor = '#0EA5E9';
  let penWidth = 8;
  let undoStack = [];
  let initialized = false;
  let activeBgClass = 'arabic-bg';
  let activeTraceText = '';
  let activeTraceContext = null; // { challenge, student } when opened from a Trace Challenge

  function ensureBoardDOM() {
    if (document.getElementById('boardView')) return;
    const div = document.createElement('div');
    div.id = 'boardView';
    div.className = 'hidden fixed inset-0 z-50 bg-white flex flex-col';
    div.innerHTML = `
      <!-- Top Bar -->
      <div class="bg-slate-100 border-b border-slate-200 px-3 py-2.5 flex items-center justify-between flex-wrap gap-2">
        <div id="boardBgControls" class="flex items-center gap-1.5 flex-wrap">
          <button type="button" onclick="setBoardBg('arabic-bg')" class="px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-extrabold hover:bg-sky-50">📖 عربي</button>
          <button type="button" onclick="setBoardBg('english-bg')" class="px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-extrabold hover:bg-sky-50">🔠 English</button>
          <button type="button" onclick="setBoardBg('math-bg')" class="px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-extrabold hover:bg-sky-50">🔢 ماث/حساب</button>
          <button type="button" onclick="setBoardBg('white-bg')" class="px-2.5 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-extrabold hover:bg-sky-50">⬜ سادة</button>
          <button type="button" id="boardFreeTraceBtn" onclick="promptFreeTraceGuide()" class="px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-extrabold hover:bg-amber-100">✍️ حرف للتدريب</button>
        </div>

        <div id="boardTraceBanner" class="hidden flex items-center gap-2 min-w-0">
          <span class="px-2.5 py-1 rounded-xl bg-amber-100 text-amber-900 text-xs font-black shrink-0">✍️ تحدي الكتابة</span>
          <span id="boardTraceTitle" class="text-xs sm:text-sm font-black text-slate-900 truncate"></span>
        </div>

        <div class="flex items-center gap-2">
          <select id="boardSizeSelect" onchange="setBoardSize(this.value)" class="px-2 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-extrabold outline-none">
            <option value="4">رفيع</option>
            <option value="8" selected>وسط</option>
            <option value="14">عريض</option>
          </select>
          <button type="button" onclick="closeBoard()" class="px-3.5 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-extrabold">
            <i class="fa-solid fa-xmark ml-1"></i> إغلاق
          </button>
        </div>
      </div>

      <!-- Dual-Layer Canvas Area (Guide Layer under Drawing Layer so Eraser NEVER erases the Guide Letter!) -->
      <div id="boardStage" class="relative flex-1 w-full overflow-hidden arabic-bg">
        <canvas id="boardGuideCanvas" class="absolute inset-0 w-full h-full pointer-events-none"></canvas>
        <canvas id="boardCanvas" class="absolute inset-0 w-full h-full touch-none cursor-crosshair"></canvas>
      </div>

      <!-- Bottom Tools Bar -->
      <div class="bg-slate-900 px-3 py-2.5 flex items-center justify-between flex-wrap gap-2">
        <div class="flex items-center gap-2 flex-wrap">
          <button type="button" onclick="setBoardPen('#0F172A')" class="w-7 h-7 rounded-full bg-slate-950 border-2 border-white" title="أسود"></button>
          <button type="button" onclick="setBoardPen('#EF4444')" class="w-7 h-7 rounded-full bg-red-500 border-2 border-white" title="أحمر"></button>
          <button type="button" onclick="setBoardPen('#0EA5E9')" class="w-7 h-7 rounded-full bg-sky-500 border-2 border-white" title="أزرق"></button>
          <button type="button" onclick="setBoardPen('#10B981')" class="w-7 h-7 rounded-full bg-emerald-500 border-2 border-white" title="أخضر"></button>
          <button type="button" onclick="setBoardPen('#F59E0B')" class="w-7 h-7 rounded-full bg-amber-500 border-2 border-white" title="برتقالي"></button>
          <button type="button" onclick="setBoardPen('#A855F7')" class="w-7 h-7 rounded-full bg-purple-500 border-2 border-white" title="بنفسجي"></button>
          <button type="button" onclick="setBoardEraser()" class="px-2.5 py-1.5 rounded-xl bg-white text-slate-800 text-xs font-extrabold">🧽 أستيكة</button>
          <button type="button" onclick="undoBoard()" class="px-2.5 py-1.5 rounded-xl bg-white/15 text-white text-xs font-extrabold">↩️ تراجع</button>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" onclick="clearBoard()" class="px-2.5 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-extrabold">🗑️ مسح</button>
          <button type="button" id="boardSaveBtn" onclick="saveBoardImage()" class="px-2.5 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-extrabold">📸 حفظ</button>
          <button type="button" id="boardSubmitTraceBtn" onclick="submitTraceToTeacher()" class="hidden px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-black shadow-lg transition">
            📤 ابعت للميس ✅
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(div);
  }

  function initCanvas() {
    if (initialized) return;
    ensureBoardDOM();
    guideCanvas = document.getElementById('boardGuideCanvas');
    guideCtx = guideCanvas.getContext('2d');
    canvas = document.getElementById('boardCanvas');
    ctx = canvas.getContext('2d');

    const getCoords = (e) => {
      const rect = canvas.getBoundingClientRect();
      const touch = e.touches && e.touches[0];
      const cx = touch ? touch.clientX : e.clientX;
      const cy = touch ? touch.clientY : e.clientY;
      return { x: cx - rect.left, y: cy - rect.top };
    };

    const startDraw = (e) => {
      e.preventDefault();
      drawing = true;
      const { x, y } = getCoords(e);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineWidth = penWidth;
      ctx.strokeStyle = penColor;
      ctx.lineTo(x + 0.1, y + 0.1);
      ctx.stroke();
    };

    const moveDraw = (e) => {
      if (!drawing) return;
      e.preventDefault();
      const { x, y } = getCoords(e);
      ctx.lineWidth = penWidth;
      ctx.strokeStyle = penColor;
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y);
    };

    const endDraw = () => {
      if (!drawing) return;
      drawing = false;
      ctx.beginPath();
      undoStack.push(canvas.toDataURL());
      if (undoStack.length > 25) undoStack.shift();
    };

    canvas.addEventListener('mousedown', startDraw);
    canvas.addEventListener('mousemove', moveDraw);
    window.addEventListener('mouseup', endDraw);
    canvas.addEventListener('touchstart', startDraw, { passive: false });
    canvas.addEventListener('touchmove', moveDraw, { passive: false });
    window.addEventListener('touchend', endDraw);
    window.addEventListener('resize', () => {
      const view = document.getElementById('boardView');
      if (view && !view.classList.contains('hidden')) resizeBoard();
    });

    initialized = true;
  }

  function drawGuideOverlay(targetCtx, width, height, text) {
    if (!targetCtx || !text) return;
    targetCtx.save();
    targetCtx.textAlign = 'center';
    targetCtx.textBaseline = 'middle';

    const len = Math.max(1, String(text).trim().length);
    const maxH = height * 0.52;
    const maxW = width * 0.78;
    let fontSize = Math.min(maxH, maxW / (len * 0.62));
    fontSize = Math.max(72, Math.min(fontSize, 290));

    targetCtx.font = `900 ${Math.round(fontSize)}px Cairo, sans-serif`;

    const measured = targetCtx.measureText(text).width;
    if (measured > maxW && measured > 0) {
      fontSize = Math.max(54, Math.floor(fontSize * (maxW / measured)));
      targetCtx.font = `900 ${fontSize}px Cairo, sans-serif`;
    }

    // Soft faint fill so young children clearly see the shape
    targetCtx.fillStyle = 'rgba(148, 163, 184, 0.22)';
    targetCtx.fillText(text, width / 2, height / 2);

    // Dotted/dashed outline to trace over!
    targetCtx.setLineDash([10, 8]);
    targetCtx.lineWidth = Math.max(3, Math.round(fontSize * 0.022));
    targetCtx.strokeStyle = 'rgba(14, 165, 233, 0.52)';
    targetCtx.strokeText(text, width / 2, height / 2);

    // Helpful hint at top
    targetCtx.setLineDash([]);
    targetCtx.fillStyle = 'rgba(100, 116, 139, 0.68)';
    targetCtx.font = '800 16px Cairo, sans-serif';
    targetCtx.fillText('امشي بصباعك فوق الخط المنقّط ✨', width / 2, 34);
    targetCtx.restore();
  }

  function renderGuideCanvas() {
    if (!guideCtx || !guideCanvas) return;
    guideCtx.clearRect(0, 0, guideCanvas.width, guideCanvas.height);
    if (activeTraceText) {
      drawGuideOverlay(guideCtx, guideCanvas.width, guideCanvas.height, activeTraceText);
    }
  }

  function drawRuledBackgroundOnCanvas(outCtx, w, h, bgClass) {
    outCtx.fillStyle = '#FFFFFF';
    outCtx.fillRect(0, 0, w, h);

    if (bgClass === 'arabic-bg') {
      outCtx.strokeStyle = '#94a3b8';
      outCtx.lineWidth = 1;
      for (let y = 40; y < h; y += 40) {
        outCtx.beginPath();
        outCtx.moveTo(0, y);
        outCtx.lineTo(w, y);
        outCtx.stroke();
      }
    } else if (bgClass === 'english-bg') {
      for (let y = 20; y < h; y += 40) {
        outCtx.strokeStyle = '#f87171';
        outCtx.lineWidth = 1;
        outCtx.beginPath();
        outCtx.moveTo(0, y);
        outCtx.lineTo(w, y);
        outCtx.stroke();

        outCtx.strokeStyle = '#38bdf8';
        outCtx.beginPath();
        outCtx.moveTo(0, y + 20);
        outCtx.lineTo(w, y + 20);
        outCtx.stroke();
      }
    } else if (bgClass === 'math-bg') {
      outCtx.strokeStyle = '#cbd5e1';
      outCtx.lineWidth = 1;
      for (let x = 32; x < w; x += 32) {
        outCtx.beginPath();
        outCtx.moveTo(x, 0);
        outCtx.lineTo(x, h);
        outCtx.stroke();
      }
      for (let y = 32; y < h; y += 32) {
        outCtx.beginPath();
        outCtx.moveTo(0, y);
        outCtx.lineTo(w, y);
        outCtx.stroke();
      }
    }
  }

  function exportFlattenedBoardDataUrl(maxWidth = 900) {
    const srcW = canvas.width || 800;
    const srcH = canvas.height || 500;
    let outW = srcW;
    let outH = srcH;
    if (outW > maxWidth) {
      outH = Math.round((srcH * maxWidth) / srcW);
      outW = maxWidth;
    }
    const out = document.createElement('canvas');
    out.width = outW;
    out.height = outH;
    const octx = out.getContext('2d');
    const scaleX = outW / srcW;
    const scaleY = outH / srcH;

    drawRuledBackgroundOnCanvas(octx, outW, outH, activeBgClass);
    octx.save();
    octx.scale(scaleX, scaleY);
    if (guideCanvas) octx.drawImage(guideCanvas, 0, 0);
    if (canvas) octx.drawImage(canvas, 0, 0);
    octx.restore();

    return out.toDataURL('image/jpeg', 0.82);
  }

  function resizeBoard() {
    const stage = document.getElementById('boardStage');
    if (!stage || !canvas || !guideCanvas) return;
    const snap = undoStack.length ? undoStack[undoStack.length - 1] : null;
    const w = stage.clientWidth || window.innerWidth;
    const h = stage.clientHeight || (window.innerHeight - 120);

    guideCanvas.width = w;
    guideCanvas.height = h;
    canvas.width = w;
    canvas.height = h;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    renderGuideCanvas();

    if (snap) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0);
      img.src = snap;
    }
  }

  function configureBoardMode(traceCtx = null) {
    activeTraceContext = traceCtx;
    const bgControls = document.getElementById('boardBgControls');
    const traceBanner = document.getElementById('boardTraceBanner');
    const traceTitle = document.getElementById('boardTraceTitle');
    const submitBtn = document.getElementById('boardSubmitTraceBtn');

    if (traceCtx && traceCtx.challenge) {
      const ch = traceCtx.challenge;
      activeTraceText = ch.traceText || '';
      setBoardBg(ch.boardBg || 'arabic-bg');
      if (bgControls) bgControls.classList.add('hidden');
      if (traceBanner) traceBanner.classList.remove('hidden');
      if (traceTitle) traceTitle.textContent = ch.title || `كتابة: ${activeTraceText}`;
      if (submitBtn) {
        submitBtn.classList.remove('hidden');
        submitBtn.disabled = false;
        submitBtn.innerHTML = '📤 ابعت للميس ✅';
      }
      penColor = '#0EA5E9';
      penWidth = 10;
      const sel = document.getElementById('boardSizeSelect');
      if (sel) sel.value = '8';
    } else {
      activeTraceText = '';
      if (bgControls) bgControls.classList.remove('hidden');
      if (traceBanner) traceBanner.classList.add('hidden');
      if (submitBtn) submitBtn.classList.add('hidden');
      penColor = '#0F172A';
      penWidth = 6;
    }
  }

  window.openBoard = function () {
    initCanvas();
    undoStack = [];
    configureBoardMode(null);
    document.getElementById('boardView').classList.remove('hidden');
    setTimeout(() => {
      resizeBoard();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }, 40);
  };

  window.openTraceChallenge = function (challenge, student) {
    if (!challenge || !student) return;
    initCanvas();
    undoStack = [];
    configureBoardMode({ challenge, student });
    document.getElementById('boardView').classList.remove('hidden');
    setTimeout(() => {
      resizeBoard();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }, 45);
  };

  window.promptFreeTraceGuide = function () {
    const val = prompt('اكتبي الحرف أو الرقم أو الكلمة اللي عاوزة تظهر منقّطة على السبورة (سيبيها فاضية لإزالتها):', activeTraceText || '');
    if (val === null) return;
    activeTraceText = val.trim();
    renderGuideCanvas();
  };

  window.closeBoard = function () {
    const view = document.getElementById('boardView');
    if (view) view.classList.add('hidden');
    activeTraceContext = null;
  };

  window.setBoardBg = function (cls) {
    activeBgClass = cls || 'arabic-bg';
    const stage = document.getElementById('boardStage');
    if (stage) stage.className = `relative flex-1 w-full overflow-hidden ${activeBgClass}`;
  };

  window.setBoardPen = function (color) {
    if (!ctx) return;
    ctx.globalCompositeOperation = 'source-over';
    penColor = color;
    if (penWidth > 18) penWidth = 8;
  };

  window.setBoardSize = function (size) {
    penWidth = parseInt(size, 10) || 8;
  };

  window.setBoardEraser = function () {
    if (!ctx) return;
    ctx.globalCompositeOperation = 'destination-out';
    penWidth = 28;
  };

  window.clearBoard = function () {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    undoStack = [];
  };

  window.undoBoard = function () {
    if (!ctx) return;
    if (undoStack.length > 0) {
      undoStack.pop();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const prev = undoStack[undoStack.length - 1];
      if (prev) {
        const img = new Image();
        img.onload = () => ctx.drawImage(img, 0, 0);
        img.src = prev;
      }
    }
  };

  window.saveBoardImage = function () {
    if (!canvas) return;
    const link = document.createElement('a');
    const siteName = (window.appState?.settings?.siteName || 'سبورة').replace(/\s+/g, '_');
    link.download = `${siteName}_${Date.now()}.jpg`;
    link.href = exportFlattenedBoardDataUrl(1100);
    link.click();
  };

  window.submitTraceToTeacher = async function () {
    if (!activeTraceContext || !activeTraceContext.challenge || !activeTraceContext.student) return;
    if (!undoStack.length) {
      showToast('اكتب الحرف على السبورة الأول يا بطل قبل ما تبعته ✍️');
      return;
    }

    const btn = document.getElementById('boardSubmitTraceBtn');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin ml-1"></i> جاري الإرسال...';
    }

    try {
      const { challenge, student } = activeTraceContext;
      const imageData = exportFlattenedBoardDataUrl(850);

      await window.DB.set('homeworks', genId('hw'), {
        studentId: student.id,
        subject: challenge.subject || 'عربي',
        title: `✍️ سبورة منقّطة: ${challenge.title}`,
        dueDate: todayISO(),
        status: 'submitted',
        submissionPhoto: imageData,
        submissionNote: `تم الكتابة على السبورة التفاعلية داخل المنصة (${challenge.traceText || ''}) 🎨`,
        submittedAt: Date.now(),
        teacherFeedback: '',
        starsAwarded: 0,
        reviewedAt: null,
        createdAt: Date.now()
      });

      if (typeof window.recordChallengeCompletion === 'function') {
        await window.recordChallengeCompletion(challenge.id, student.id, 1, 1, true);
      }

      if (typeof window.playGameSound === 'function') window.playGameSound('win');
      if (typeof window.launchStarConfetti === 'function') window.launchStarConfetti();

      if (typeof sendTelegramAlert === 'function') {
        sendTelegramAlert(
          `✍️ بطل خلّص تحدي السبورة المنقّطة على «${window.appState.settings.siteName}»!\n` +
          `👧👦 البطل: ${student.name}\n` +
          `📝 التحدي: ${challenge.title}\n` +
          `🔗 افتحي تاب الواجبات في لوحة التحكم لمشاهدة خطه والتصحيح: https://sahl-w-baseet.web.app/admin.html`
        );
      }

      closeBoard();
      showToast(`برافو يا ${student.name}! خطك الجميل وصل لـ ${window.appState.settings.teacherName} 🌟✅`);
    } catch (err) {
      console.error('Submit trace error:', err);
      showToast('حصلت مشكلة أثناء الإرسال، جربي مرة تانية.');
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '📤 ابعت للميس ✅';
      }
    }
  };
})();
