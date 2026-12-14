document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const byId = (id) => document.getElementById(id);

  const inpName = byId('inpName');
  const inpRole = byId('inpRole');
  const inpCompany = byId('inpCompany');
  const inpPhone = byId('inpPhone');
  const inpEmail = byId('inpEmail');
  const inpSocial = byId('inpSocial');
  const inpSlogan = byId('inpSlogan');

  const outName = byId('outName');
  const outRole = byId('outRole');
  const outCompany = byId('outCompany');
  const outBackCompany = byId('outBackCompany');
  const outPhone = byId('outPhone');
  const outEmail = byId('outEmail');
  const outSocial = byId('outSocial');
  const outSlogan = byId('outSlogan');

  const frontCard = byId('frontCard');
  const backCard = byId('backCard');
  const frontLogo = byId('frontLogo');
  const backLogo = byId('backLogo');

  const pickBg = byId('pickBg');
  const pickFg = byId('pickFg');
  const pickAcc = byId('pickAcc');
  const contrastBox = byId('contrastBox');
  const themeBtns = document.querySelectorAll('.theme-btn');

  let userLogoUrl = null;
  let drawingActive = false;

  const signs = {
    mono: `
      <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="32" height="32" rx="4" stroke="currentColor" stroke-width="2.5"/>
        <path d="M13 27V13H26M13 20H22" stroke="currentColor" stroke-width="2.5" stroke-linecap="square"/>
      </svg>`,
    hex: `
      <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <polygon points="20,3 35,11.5 35,28.5 20,37 5,28.5 5,11.5" stroke="currentColor" stroke-width="2.5"/>
        <circle cx="20" cy="20" r="5" fill="currentColor"/>
      </svg>`,
    ring: `
      <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="20" cy="20" r="15" stroke="currentColor" stroke-width="2.5"/>
        <line x1="12" y1="28" x2="28" y2="12" stroke="currentColor" stroke-width="2.5"/>
      </svg>`,
    off: ''
  };

  function syncTexts() {
    outName.textContent = inpName.value.trim() || 'Имя Фамилия';
    outRole.textContent = inpRole.value.trim();

    const comp = inpCompany.value.trim();
    outCompany.textContent = comp;
    outBackCompany.textContent = comp;
    outCompany.style.display = comp ? 'block' : 'none';

    outPhone.textContent = inpPhone.value.trim();
    outEmail.textContent = inpEmail.value.trim();
    outSocial.textContent = inpSocial.value.trim();
    outSlogan.textContent = inpSlogan.value.trim();
  }

  [inpName, inpRole, inpCompany, inpPhone, inpEmail, inpSocial, inpSlogan].forEach((el) => {
    el.addEventListener('input', syncTexts);
  });

  const selLogo = byId('selLogo');
  const fileLogo = byId('fileLogo');

  function drawLogo() {
    const acc = pickAcc.value;
    frontLogo.style.color = acc;
    backLogo.style.color = acc;

    if (userLogoUrl) {
      const pic = `<img src="${userLogoUrl}" alt="Логотип" />`;
      frontLogo.innerHTML = pic;
      backLogo.innerHTML = pic;
      frontLogo.style.display = 'flex';
      backLogo.style.display = 'flex';
      return;
    }

    const choice = selLogo.value;
    if (choice === 'off' || !signs[choice]) {
      frontLogo.innerHTML = '';
      backLogo.innerHTML = '';
      frontLogo.style.display = 'none';
      backLogo.style.display = 'none';
    } else {
      frontLogo.innerHTML = signs[choice];
      backLogo.innerHTML = signs[choice];
      frontLogo.style.display = 'flex';
      backLogo.style.display = 'flex';
    }
  }

  selLogo.addEventListener('change', () => {
    userLogoUrl = null;
    fileLogo.value = '';
    drawLogo();
  });

  fileLogo.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      userLogoUrl = ev.target.result;
      drawLogo();
    };
    reader.readAsDataURL(file);
  });

  const selFonts = byId('selFonts');
  const fontPairs = {
    pair1: { h: "'Montserrat', sans-serif", b: "'Inter', sans-serif" },
    pair2: { h: "'Lora', serif", b: "'PT Sans', sans-serif" },
    pair3: { h: "'Inter', sans-serif", b: "'Roboto', sans-serif" }
  };

  selFonts.addEventListener('change', () => {
    const chosen = fontPairs[selFonts.value];
    root.style.setProperty('--title-font', chosen.h);
    root.style.setProperty('--text-font', chosen.b);
  });

  function getLuminance(hex) {
    const clean = hex.replace('#', '');
    const parts = clean.match(/.{2}/g).map((ch) => {
      const n = parseInt(ch, 16) / 255;
      return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * parts[0] + 0.7152 * parts[1] + 0.0722 * parts[2];
  }

  function applyColors(bg, fg, acc) {
    root.style.setProperty('--paper-bg', bg);
    root.style.setProperty('--paper-fg', fg);
    root.style.setProperty('--paper-acc', acc);

    frontCard.style.background = bg;
    frontCard.style.color = fg;
    backCard.style.background = bg;
    backCard.style.color = fg;

    drawLogo();

    const l1 = getLuminance(bg);
    const l2 = getLuminance(fg);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const textRatio = ratio.toFixed(1);

    if (ratio >= 4.5) {
      contrastBox.textContent = `Контраст текста и фона: ${textRatio}:1 (Отлично)`;
      contrastBox.classList.remove('bad');
    } else {
      contrastBox.textContent = `Контраст: ${textRatio}:1 (Лучше от 4.5:1)`;
      contrastBox.classList.add('bad');
    }
  }

  function refreshColors() {
    applyColors(pickBg.value, pickFg.value, pickAcc.value);
  }

  [pickBg, pickFg, pickAcc].forEach((inp) => {
    inp.addEventListener('input', () => {
      themeBtns.forEach((b) => b.classList.remove('active'));
      refreshColors();
    });
  });

  themeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      themeBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      pickBg.value = btn.dataset.bg;
      pickFg.value = btn.dataset.fg;
      pickAcc.value = btn.dataset.acc;
      refreshColors();
    });
  });

  // Стили рамок
  const selFrameStyle = byId('selFrameStyle');
  const frameClasses = ['frame-simple', 'frame-double', 'frame-corners', 'frame-dashed', 'frame-none'];

  function syncFrameStyle() {
    const val = selFrameStyle.value;
    [frontCard, backCard].forEach((card) => {
      card.classList.remove(...frameClasses);
      card.classList.add(`frame-${val}`);
    });
  }

  selFrameStyle.addEventListener('change', syncFrameStyle);

  // Рисование рамки от руки на холсте
  const drawModeBtn = byId('drawModeBtn');
  const clearDrawBtn = byId('clearDrawBtn');
  const penWidth = byId('penWidth');
  const penWidthVal = byId('penWidthVal');
  const modeHint = byId('modeHint');
  const canvases = [byId('frontCanvas'), byId('backCanvas')];

  penWidth.addEventListener('input', () => {
    penWidthVal.textContent = penWidth.value;
  });

  drawModeBtn.addEventListener('click', () => {
    drawingActive = !drawingActive;
    drawModeBtn.classList.toggle('btn-active', drawingActive);
    drawModeBtn.textContent = drawingActive ? 'Готово (выйти из кисти)' : 'Нарисовать рамку';
    modeHint.textContent = drawingActive
      ? 'Режим кисти: проведите мышкой по карточке, чтобы нарисовать рамку'
      : 'Элементы можно двигать мышкой';

    [frontCard, backCard].forEach((card) => {
      card.classList.toggle('drawing-mode', drawingActive);
    });
  });

  clearDrawBtn.addEventListener('click', () => {
    canvases.forEach((cvs) => {
      const ctx = cvs.getContext('2d');
      ctx.clearRect(0, 0, cvs.width, cvs.height);
    });
  });

  canvases.forEach((cvs) => {
    const ctx = cvs.getContext('2d');
    let painting = false;
    let lastX = 0;
    let lastY = 0;

    function getPos(e) {
      const rect = cvs.getBoundingClientRect();
      const scaleX = cvs.width / rect.width;
      const scaleY = cvs.height / rect.height;
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
      };
    }

    cvs.addEventListener('pointerdown', (e) => {
      if (!drawingActive) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      painting = true;
      cvs.setPointerCapture(e.pointerId);
      const pt = getPos(e);
      lastX = pt.x;
      lastY = pt.y;
    });

    cvs.addEventListener('pointermove', (e) => {
      if (!painting || !drawingActive) return;
      const pt = getPos(e);
      ctx.strokeStyle = pickAcc.value;
      ctx.lineWidth = Number(penWidth.value);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lastX, lastY);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      lastX = pt.x;
      lastY = pt.y;
    });

    const stopPaint = (e) => {
      if (!painting) return;
      painting = false;
      if (cvs.hasPointerCapture(e.pointerId)) {
        cvs.releasePointerCapture(e.pointerId);
      }
    };

    cvs.addEventListener('pointerup', stopPaint);
    cvs.addEventListener('pointercancel', stopPaint);
  });

  const selLayout = byId('selLayout');
  const chkLine = byId('chkLine');
  const chkShadow = byId('chkShadow');
  const chkSafe = byId('chkSafe');

  function resetPositions() {
    document.querySelectorAll('.movable').forEach((item) => {
      item.dataset.x = '0';
      item.dataset.y = '0';
      item.style.transform = '';
    });
  }

  byId('resetPosBtn').addEventListener('click', resetPositions);

  selLayout.addEventListener('change', () => {
    frontCard.classList.remove('mode-left', 'mode-center', 'mode-cols');
    frontCard.classList.add(`mode-${selLayout.value}`);
    resetPositions();
  });

  chkLine.addEventListener('change', () => {
    frontCard.classList.toggle('has-line', chkLine.checked);
  });

  chkShadow.addEventListener('change', () => {
    frontCard.classList.toggle('has-shadow', chkShadow.checked);
    backCard.classList.toggle('has-shadow', chkShadow.checked);
  });

  function syncSafeGuides() {
    frontCard.classList.toggle('show-safe', chkSafe.checked);
    backCard.classList.toggle('show-safe', chkSafe.checked);
  }

  chkSafe.addEventListener('change', syncSafeGuides);

  const tabs = document.querySelectorAll('.tab');
  const boxFront = byId('boxFront');
  const boxBack = byId('boxBack');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const side = tab.dataset.side;
      boxFront.classList.toggle('hide', side === 'back');
      boxBack.classList.toggle('hide', side === 'front');
    });
  });

  function enableDrag() {
    const items = [
      '#frontLogo',
      '#outCompany',
      '#outName',
      '#outRole',
      '#frontCard .line-sep',
      '#outPhone',
      '#outEmail',
      '#outSocial',
      '#backLogo',
      '#outBackCompany',
      '.back-sep',
      '#outSlogan'
    ];

    [frontCard, backCard].forEach((card) => {
      const gx = document.createElement('div');
      gx.className = 'center-x';
      const gy = document.createElement('div');
      gy.className = 'center-y';
      card.appendChild(gx);
      card.appendChild(gy);
    });

    items.forEach((sel) => {
      const el = document.querySelector(sel);
      if (!el) return;

      el.classList.add('movable');
      el.dataset.x = '0';
      el.dataset.y = '0';

      let moving = false;
      let startX = 0;
      let startY = 0;
      let baseX = 0;
      let baseY = 0;

      el.addEventListener('pointerdown', (e) => {
        if (drawingActive) return;
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        e.preventDefault();
        e.stopPropagation();

        moving = true;
        el.classList.add('dragging');
        el.setPointerCapture(e.pointerId);

        startX = e.clientX;
        startY = e.clientY;
        baseX = parseFloat(el.dataset.x) || 0;
        baseY = parseFloat(el.dataset.y) || 0;
      });

      el.addEventListener('pointermove', (e) => {
        if (!moving || drawingActive) return;

        const card = el.closest('.card');
        const rect = card.getBoundingClientRect();
        const zoom = rect.width / 450;

        let dx = baseX + (e.clientX - startX) / zoom;
        let dy = baseY + (e.clientY - startY) / zoom;

        if (Math.abs(dx) < 5) dx = 0;
        if (Math.abs(dy) < 5) dy = 0;

        el.style.transform = `translate(${dx}px, ${dy}px)`;

        const gx = card.querySelector('.center-x');
        const gy = card.querySelector('.center-y');
        const itemRect = el.getBoundingClientRect();

        const midCardX = rect.left + rect.width / 2;
        const midCardY = rect.top + rect.height / 2;
        const midItemX = itemRect.left + itemRect.width / 2;
        const midItemY = itemRect.top + itemRect.height / 2;

        const diffX = (midCardX - midItemX) / zoom;
        const diffY = (midCardY - midItemY) / zoom;

        if (Math.abs(diffX) < 5) {
          dx += diffX;
          gx.classList.add('on');
        } else {
          gx.classList.remove('on');
        }

        if (Math.abs(diffY) < 5) {
          dy += diffY;
          gy.classList.add('on');
        } else {
          gy.classList.remove('on');
        }

        el.style.transform = `translate(${dx}px, ${dy}px)`;
        el.dataset.x = String(dx);
        el.dataset.y = String(dy);
      });

      const endMove = (e) => {
        if (!moving) return;
        moving = false;
        el.classList.remove('dragging');
        if (el.hasPointerCapture(e.pointerId)) {
          el.releasePointerCapture(e.pointerId);
        }
        const card = el.closest('.card');
        card.querySelector('.center-x').classList.remove('on');
        card.querySelector('.center-y').classList.remove('on');
      };

      el.addEventListener('pointerup', endMove);
      el.addEventListener('pointercancel', endMove);
    });
  }

  async function renderCard(card) {
    const hadGuides = chkSafe.checked;
    const wasDrawing = drawingActive;

    if (wasDrawing) {
      drawModeBtn.click();
    }

    card.classList.add('saving');
    if (hadGuides) {
      frontCard.classList.remove('show-safe');
      backCard.classList.remove('show-safe');
    }

    const canvas = await html2canvas(card, {
      scale: 2.362,
      useCORS: true,
      backgroundColor: null
    });

    card.classList.remove('saving');
    if (hadGuides) {
      frontCard.classList.add('show-safe');
      backCard.classList.add('show-safe');
    }
    return canvas;
  }

  byId('savePngBtn').addEventListener('click', async () => {
    const fCanvas = await renderCard(frontCard);
    const bCanvas = await renderCard(backCard);

    const saveFile = (url, name) => {
      const a = document.createElement('a');
      a.download = name;
      a.href = url;
      a.click();
    };

    saveFile(fCanvas.toDataURL('image/png'), 'vizitka_front_90x50mm.png');
    setTimeout(() => {
      saveFile(bCanvas.toDataURL('image/png'), 'vizitka_back_90x50mm.png');
    }, 300);
  });

  byId('savePdfBtn').addEventListener('click', async () => {
    const { jsPDF } = window.jspdf;
    const fCanvas = await renderCard(frontCard);
    const bCanvas = await renderCard(backCard);

    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: [90, 50]
    });

    doc.addImage(fCanvas.toDataURL('image/png'), 'PNG', 0, 0, 90, 50);
    doc.addPage([90, 50], 'landscape');
    doc.addImage(bCanvas.toDataURL('image/png'), 'PNG', 0, 0, 90, 50);
    doc.save('vizitka_90x50mm.pdf');
  });

  syncTexts();
  refreshColors();
  syncFrameStyle();
  syncSafeGuides();
  enableDrag();
});