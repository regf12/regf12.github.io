/* =========================================================
   MEMES MATCH — landing: hero, demo jugable, galería
   ========================================================= */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const sound = window.MMSound;
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // Catálogo sincronizado con memes.json. Los 5 primeros son los activos.
  const MEMES = [
    { id: 1, name: 'Algo Anda Mal', slug: 'algo-anda-mal_160k' },
    { id: 2, name: 'Amarillo', slug: 'amarillo' },
    { id: 3, name: 'Anime Wow', slug: 'anime-wow-sound-effect' },
    { id: 4, name: 'Ay Miguel', slug: 'ay-miguel' },
    { id: 5, name: 'Bob Fail', slug: 'bob-esponja-fail-sound' },
    { id: 6, name: 'Gato Risueño', slug: 'cat-laugh-meme-1' },
    { id: 7, name: 'Comooo', slug: 'comooo' },
    { id: 8, name: 'CR7 Gracias', slug: 'cr7-muchas-gracias-aficion' },
    { id: 9, name: 'Goofy Laugh', slug: 'goofy-laugh-extreme' },
    { id: 10, name: 'Hay Caramba', slug: 'hay-caramba-elgabo' },
    { id: 11, name: 'La Venganza', slug: 'la-venganza' },
    { id: 12, name: 'Miau Triste', slug: 'miau-triste' },
    { id: 13, name: 'No Creo', slug: 'no-creo' },
    { id: 14, name: 'Mary Jane', slug: 'no-digas-mamadas-mary-jane' },
    { id: 15, name: 'Dormido', slug: 'snore-mimimimimimi' },
  ];

  const activeMemes = MEMES.slice(0, 5);
  const imgPath = (slug) => 'img/memes/' + slug + '.png';
  const sndPath = (slug) => 'sfx/' + slug + '.mp3';
  const randomType = () => Math.floor(Math.random() * activeMemes.length);

  /* ---------- Preferencias de movimiento ---------- */
  function pulse(el, className, duration) {
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
    setTimeout(() => el.classList.remove(className), duration || 600);
  }

  /* =========================================================
     HERO — tablero decorativo
     ========================================================= */
  const heroBoard = $('#hero-board');

  if (heroBoard) {
    const cells = [];
    for (let i = 0; i < 36; i++) {
      const type = randomType();
      const tile = document.createElement('span');
      tile.className = 'tile';
      tile.style.setProperty('--i', i);
      tile.setAttribute('aria-hidden', 'true');
      const img = document.createElement('img');
      img.src = imgPath(activeMemes[type].slug);
      img.alt = '';
      img.width = 128;
      img.height = 128;
      tile.appendChild(img);
      heroBoard.appendChild(tile);
      cells.push(tile);
    }

    if (!reduceMotion) {
      setInterval(() => {
        const count = 1 + Math.floor(Math.random() * 2);
        for (let n = 0; n < count; n++) {
          const tile = cells[Math.floor(Math.random() * cells.length)];
          if (!tile) continue;
          tile.classList.add('is-lit');
          setTimeout(() => tile.classList.remove('is-lit'), 950);
        }
      }, 2600);
    }

    if (finePointer && !reduceMotion) {
      const hero = $('.hero');
      hero.addEventListener('pointermove', (event) => {
        const rect = hero.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        hero.style.setProperty('--mx', x.toFixed(2) + '%');
        hero.style.setProperty('--my', y.toFixed(2) + '%');
      });
    }
  }

  /* ---------- Barra de progreso de la landing ---------- */
  const scrollBar = $('#landing-progress');
  if (scrollBar) {
    let ticking = false;
    const update = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      scrollBar.style.width = (max > 0 ? (doc.scrollTop / max) * 100 : 0).toFixed(2) + '%';
      ticking = false;
    };
    window.addEventListener(
      'scroll',
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
      },
      { passive: true }
    );
    update();
  }

  /* =========================================================
     DEMO JUGABLE
     ========================================================= */
  const demoBoardEl = $('#demo-board');
  const demoBoardWrap = $('#demo-board-wrap');

  if (demoBoardEl && demoBoardWrap) {
    const SIZE = 6;
    const TOTAL = SIZE * SIZE;
    const START_MOVES = 30;
    const HYPE_EVERY = 4;
    const HYPE_LENGTH = 2;

    const scoreEls = $$('[data-demo-score]');
    const movesEls = $$('[data-demo-moves]');
    const hypeEls = $$('[data-demo-hype]');
    const hypeBars = $$('#hype-meter i');
    const overlay = $('#demo-overlay');
    const finalScore = $('[data-final-score]');
    const toast = $('#demo-toast');
    const restartBtns = $$('[data-demo-restart]');
    const shuffleBtn = $('[data-demo-shuffle]');

    const cells = [];
    let board = [];
    let selected = null;
    let busy = false;
    let score = 0;
    let moves = START_MOVES;
    let combo = 0;
    let hype = null;
    let hypeTurns = 0;
    let movesSinceHype = 0;
    let gameOver = false;

    /* --- utilidades de tablero --- */
    function cellIndex(row, col) {
      return row * SIZE + col;
    }

    function createRandomBoard() {
      for (let attempt = 0; attempt < 60; attempt++) {
        const next = new Array(TOTAL);
        for (let i = 0; i < TOTAL; i++) {
          const row = Math.floor(i / SIZE);
          const col = i % SIZE;
          const options = [];
          for (let type = 0; type < activeMemes.length; type++) {
            const horizontal =
              col >= 2 && next[i - 1] === type && next[i - 2] === type;
            const vertical = row >= 2 && next[i - SIZE] === type && next[i - 2 * SIZE] === type;
            if (!horizontal && !vertical) options.push(type);
          }
          next[i] = options[Math.floor(Math.random() * options.length)];
        }
        board = next;
        if (findMatches().cells.size === 0 && hasPossibleMove()) return;
      }
    }

    function findMatches() {
      const cellsFound = new Set();
      const runs = [];

      // Horizontales
      for (let row = 0; row < SIZE; row++) {
        let start = 0;
        for (let col = 1; col <= SIZE; col++) {
          const current = col < SIZE ? board[cellIndex(row, col)] : null;
          const previous = board[cellIndex(row, col - 1)];
          if (col < SIZE && current === previous) continue;
          const length = col - start;
          if (length >= 3) {
            const run = { type: previous, length, direction: 'h', cells: [] };
            for (let k = start; k < col; k++) {
              const index = cellIndex(row, k);
              run.cells.push(index);
              cellsFound.add(index);
            }
            runs.push(run);
          }
          start = col;
        }
      }

      // Verticales
      for (let col = 0; col < SIZE; col++) {
        let start = 0;
        for (let row = 1; row <= SIZE; row++) {
          const current = row < SIZE ? board[cellIndex(row, col)] : null;
          const previous = board[cellIndex(row - 1, col)];
          if (row < SIZE && current === previous) continue;
          const length = row - start;
          if (length >= 3) {
            const run = { type: previous, length, direction: 'v', cells: [] };
            for (let k = start; k < row; k++) {
              const index = cellIndex(k, col);
              run.cells.push(index);
              cellsFound.add(index);
            }
            runs.push(run);
          }
          start = row;
        }
      }

      return { cells: cellsFound, runs };
    }

    function swapped(indexA, indexB, callback) {
      const temp = board[indexA];
      board[indexA] = board[indexB];
      board[indexB] = temp;
      if (callback) callback();
      const tempBack = board[indexA];
      board[indexA] = board[indexB];
      board[indexB] = tempBack;
    }

    function hasPossibleMove() {
      for (let row = 0; row < SIZE; row++) {
        for (let col = 0; col < SIZE; col++) {
          const index = cellIndex(row, col);
          if (col < SIZE - 1) {
            let found = false;
            swapped(index, index + 1, () => {
              found = findMatches().cells.size > 0;
            });
            if (found) return true;
          }
          if (row < SIZE - 1) {
            let found = false;
            swapped(index, index + SIZE, () => {
              found = findMatches().cells.size > 0;
            });
            if (found) return true;
          }
        }
      }
      return false;
    }

    /* --- render --- */
    function buildCells() {
      demoBoardEl.innerHTML = '';
      for (let i = 0; i < TOTAL; i++) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'tile';
        button.dataset.index = String(i);
        const img = document.createElement('img');
        img.width = 128;
        img.height = 128;
        img.alt = '';
        img.loading = i < 12 ? 'eager' : 'lazy';
        img.decoding = 'async';
        button.appendChild(img);
        button.addEventListener('click', () => onCellClick(i));
        demoBoardEl.appendChild(button);
        cells[i] = button;
      }
    }

    function refreshCell(index, animate) {
      const cell = cells[index];
      if (!cell) return;
      const meme = activeMemes[board[index]];
      const img = cell.querySelector('img');
      const src = imgPath(meme.slug);
      if (img.getAttribute('src') !== src) img.src = src;
      const row = Math.floor(index / SIZE) + 1;
      const col = (index % SIZE) + 1;
      const inHype = hype !== null && board[index] === hype;
      cell.setAttribute(
        'aria-label',
        meme.name + ', fila ' + row + ', columna ' + col + (inHype ? ', en hype x2' : '')
      );
      cell.classList.toggle('is-hype', inHype);
      if (animate && !reduceMotion) pulse(cell, 'is-drop', 320);
    }

    function refreshAll() {
      for (let i = 0; i < TOTAL; i++) refreshCell(i, false);
      refreshSelection();
    }

    function refreshSelection() {
      cells.forEach((cell, index) => {
        cell.classList.toggle('is-selected', selected === index);
        cell.setAttribute('aria-pressed', String(selected === index));
      });
    }

    function refreshHud() {
      scoreEls.forEach((el) => (el.textContent = String(score)));
      movesEls.forEach((el) => (el.textContent = String(moves)));
      const label = hype === null ? 'Sin hype' : activeMemes[hype].name + ' x2';
      hypeEls.forEach((el) => (el.textContent = label));
      hypeBars.forEach((bar, index) => {
        bar.classList.toggle('on', hype !== null && index < hypeTurns);
      });
    }

    function showToast(message) {
      if (!toast) return;
      toast.textContent = message;
      toast.classList.remove('is-visible');
      void toast.offsetWidth;
      toast.classList.add('is-visible');
    }

    function showScoreFloat(points, indexes) {
      if (!indexes.length || reduceMotion) return;
      let target = indexes[Math.floor(indexes.length / 2)];
      const cell = cells[target];
      if (!cell) return;
      const float = document.createElement('span');
      float.className = 'score-float';
      float.textContent = '+' + points;
      float.style.left = cell.offsetLeft + cell.offsetWidth / 2 + 'px';
      float.style.top = cell.offsetTop + 'px';
      demoBoardWrap.appendChild(float);
      setTimeout(() => float.remove(), 950);
    }

    function confettiBurst(strength) {
      if (reduceMotion) return;
      const colors = ['#8cc63f', '#ffd23f', '#ff5c8a', '#63d6f5', '#ff8a3d'];
      const amount = Math.min(26, 10 + strength * 4);
      for (let i = 0; i < amount; i++) {
        const piece = document.createElement('i');
        piece.className = 'confetti';
        piece.style.left = 30 + Math.random() * 40 + '%';
        piece.style.top = 30 + Math.random() * 30 + '%';
        piece.style.background = colors[Math.floor(Math.random() * colors.length)];
        piece.style.setProperty('--cx', (Math.random() - 0.5) * 220 + 'px');
        piece.style.setProperty('--cy', 60 + Math.random() * 170 + 'px');
        piece.style.setProperty('--cr', Math.random() * 540 - 270 + 'deg');
        piece.style.animationDelay = Math.random() * 0.12 + 's';
        demoBoardWrap.appendChild(piece);
        setTimeout(() => piece.remove(), 1400);
      }
    }

    function playMemeSound(type, cascade) {
      if (!sound || type === null || type === undefined) return;
      const meme = activeMemes[type];
      sound.play(sndPath(meme.slug), {
        volume: 0.52,
        rate: 1 + Math.min(3, Math.max(0, (cascade || 1) - 1)) * 0.08,
      });
    }

    /* --- flujo del juego --- */
    function onCellClick(index) {
      if (busy || gameOver) return;

      if (selected === null) {
        selected = index;
        refreshSelection();
        if (sound) sound.play('sfx/anime-wow-sound-effect.mp3', { volume: 0.18 });
        return;
      }

      if (selected === index) {
        selected = null;
        refreshSelection();
        return;
      }

      const rowA = Math.floor(selected / SIZE);
      const colA = selected % SIZE;
      const rowB = Math.floor(index / SIZE);
      const colB = index % SIZE;
      const adjacent = Math.abs(rowA - rowB) + Math.abs(colA - colB) === 1;

      if (!adjacent) {
        selected = index;
        refreshSelection();
        return;
      }

      const first = selected;
      selected = null;
      refreshSelection();
      attemptSwap(first, index);
    }

    async function attemptSwap(indexA, indexB) {
      busy = true;
      const typeA = board[indexA];
      const typeB = board[indexB];
      board[indexA] = typeB;
      board[indexB] = typeA;
      refreshCell(indexA, true);
      refreshCell(indexB, true);
      await sleep(170);

      const matches = findMatches();
      if (matches.cells.size === 0) {
        board[indexA] = typeA;
        board[indexB] = typeB;
        refreshCell(indexA, true);
        refreshCell(indexB, true);
        pulse(cells[indexA], 'is-denied', 320);
        pulse(cells[indexB], 'is-denied', 320);
        if (sound) sound.play('sfx/bob-esponja-fail-sound.mp3', { volume: 0.22 });
        busy = false;
        return;
      }

      await resolveBoard();
      finishMove();
      busy = false;
      checkGameOver();
    }

    function refreshHypeClasses() {
      cells.forEach((cell, index) => refreshCell(index, false));
    }

    function finishMove() {
      moves = Math.max(0, moves - 1);
      movesSinceHype++;

      // El hype activo se consume al terminar el movimiento, no al empezar:
      // así dura exactamente dos jugadas completas.
      if (hype !== null) {
        hypeTurns -= 1;
        if (hypeTurns <= 0) {
          hype = null;
          hypeTurns = 0;
          refreshHypeClasses();
        }
      }

      if (hype === null && movesSinceHype >= HYPE_EVERY && moves > 0) {
        hype = randomType();
        hypeTurns = HYPE_LENGTH;
        movesSinceHype = 0;
        showToast('¡HYPE! ' + activeMemes[hype].name + ' x2');
        if (sound) sound.play('sfx/anime-wow-sound-effect.mp3', { volume: 0.45 });
        confettiBurst(2);
        refreshHypeClasses();
      }
      refreshHud();
    }

    async function resolveBoard() {
      combo = 0;
      let guard = 0;

      while (guard < 40) {
        guard++;
        const matches = findMatches();
        if (matches.cells.size === 0) break;

        combo++;
        let gained = 0;
        let firstType = null;

        matches.runs.forEach((run) => {
          let points = 3 * (run.length - 2);
          if (hype !== null && run.type === hype) points *= 2;
          gained += points;
          if (firstType === null) firstType = run.type;
        });

        score += gained;
        refreshHud();
        playMemeSound(firstType, combo);
        showScoreFloat(gained, Array.from(matches.cells));
        showToast(combo > 1 ? 'COMBO x' + combo + '  +' + gained + ' MC' : '+' + gained + ' MC');
        if (combo >= 2) confettiBurst(combo);
        else if (hype !== null) confettiBurst(1);

        matches.cells.forEach((index) => cells[index] && cells[index].classList.add('is-matched'));
        await sleep(reduceMotion ? 40 : 330);

        matches.cells.forEach((index) => {
          board[index] = randomType();
          if (cells[index]) cells[index].classList.remove('is-matched');
          refreshCell(index, true);
        });
        await sleep(reduceMotion ? 20 : 210);
      }

      combo = 0;
      if (!hasPossibleMove()) {
        showToast('Sin jugadas: mezclando memes…');
        await sleep(280);
        shuffleBoard();
      }
      refreshHud();
    }

    function shuffleBoard() {
      createRandomBoard();
      refreshAll();
      refreshHud();
    }

    function checkGameOver() {
      if (moves > 0 || gameOver) return;
      gameOver = true;
      selected = null;
      refreshSelection();
      if (finalScore) finalScore.textContent = String(score);
      if (overlay) overlay.classList.add('is-visible');
      if (sound) sound.play('sfx/miau-triste.mp3', { volume: 0.45 });
    }

    function resetDemo() {
      score = 0;
      moves = START_MOVES;
      hype = null;
      hypeTurns = 0;
      movesSinceHype = 0;
      combo = 0;
      selected = null;
      gameOver = false;
      busy = false;
      createRandomBoard();
      refreshAll();
      refreshHud();
      if (overlay) overlay.classList.remove('is-visible');
      showToast('¡A emparejar!');
    }

    /* --- init demo --- */
    if (demoBoardEl && demoBoardWrap) {
      buildCells();
      resetDemo();

      restartBtns.forEach((btn) => btn.addEventListener('click', resetDemo));
      if (shuffleBtn) {
        shuffleBtn.addEventListener('click', () => {
          if (busy) return;
          shuffleBoard();
          showToast('Tablero mezclado');
        });
      }
    }
  }

  /* =========================================================
     GALERÍA DE MEMES
     ========================================================= */
  const memeCards = $$('.meme-card');
  const dialog = $('#meme-dialog');
  const dialogImg = $('#meme-dialog-img');
  const dialogTitle = $('#meme-dialog-title');
  const dialogText = $('#meme-dialog-text');
  const dialogState = $('#meme-dialog-state');
  const dialogPlay = $('#meme-dialog-play');
  const dialogDemo = $('[data-dialog-demo]');
  const galleryCount = $('#gallery-count');
  let dialogMeme = null;

  function openMemeDialog(card) {
    if (!dialog) return;
    const slug = card.dataset.meme;
    const name = card.dataset.name;
    const id = Number(card.dataset.id || 0);
    const locked = card.dataset.locked === 'true';
    dialogMeme = { slug, name };

    if (dialogImg) {
      dialogImg.src = imgPath(slug);
      dialogImg.alt = 'Meme ' + name;
    }
    if (dialogTitle) dialogTitle.textContent = name;
    if (dialogText) {
      dialogText.textContent = locked
        ? 'Aún está bloqueado. Consíguelo en la tienda por 1000 MC o desbloquéalo gratis viendo un anuncio recompensado.'
        : 'Ya está desbloqueado y puede aparecer en tu tablero. Conéctalo para escuchar su grito en plena partida.';
    }
    if (dialogState) {
      dialogState.textContent = locked ? 'Bloqueado · 1000 MC' : 'Desbloqueado';
      dialogState.className = 'chip ' + (locked ? 'chip--pink' : 'chip--lime');
    }
    if (dialogPlay) {
      dialogPlay.textContent = locked ? 'Escuchar preview' : 'Escuchar sonido';
    }
    if (dialogState && id) {
      dialogState.textContent += ' · #' + String(id).padStart(2, '0');
    }

    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  if (dialog) {
    memeCards.forEach((card) => {
      card.addEventListener('click', () => openMemeDialog(card));
    });

    const closeDialog = () => {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    };

    $$('[data-dialog-close]', dialog).forEach((btn) => btn.addEventListener('click', closeDialog));
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeDialog();
    });

    if (dialogPlay) {
      dialogPlay.addEventListener('click', () => {
        if (!dialogMeme) return;
        if (sound) sound.play(sndPath(dialogMeme.slug), { volume: 0.75 });
        pulse(dialogPlay, 'is-bouncing', 500);
      });
    }

    if (dialogDemo) {
      dialogDemo.addEventListener('click', () => closeDialog());
    }
  }

  /* Filtros */
  const filters = $$('.filter');
  filters.forEach((button) => {
    button.addEventListener('click', () => {
      filters.forEach((other) => {
        other.classList.toggle('is-active', other === button);
        other.setAttribute('aria-pressed', String(other === button));
      });
      const filter = button.dataset.filter;
      let visible = 0;
      let unlocked = 0;

      memeCards.forEach((card) => {
        const locked = card.dataset.locked === 'true';
        if (!locked) unlocked++;
        const show = filter === 'all' || (filter === 'unlocked' && !locked) || (filter === 'locked' && locked);
        card.classList.toggle('is-hidden', !show);
        if (show) visible++;
      });

      if (galleryCount) galleryCount.textContent = String(visible);
    });
  });

  /* =========================================================
     DETALLES DINÁMICOS
     ========================================================= */
  /* Tilt suave en tarjetas de modo */
  if (finePointer && !reduceMotion) {
    $$('.mode-card').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform =
          'perspective(900px) translateY(-6px) rotateX(' +
          (-y * 5).toFixed(2) +
          'deg) rotateY(' +
          (x * 5).toFixed(2) +
          'deg)';
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* Parallax muy leve del escenario del hero */
  const heroStage = $('.hero__stage');
  if (heroStage && !reduceMotion && window.innerWidth > 1000) {
    let ticking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const offset = Math.min(window.scrollY * 0.07, 70);
          heroStage.style.transform = 'translateY(' + offset.toFixed(1) + 'px)';
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  /* Contador animado de la franja de estadísticas */
  const counters = $$('[data-count]');
  if (counters.length) {
    const animateCounter = (el) => {
      const target = Number(el.dataset.count);
      if (reduceMotion) {
        el.textContent = String(target);
        return;
      }
      const duration = 1100;
      const start = performance.now();
      function frame(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = String(Math.round(target * eased));
        if (progress < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    };

    if ('IntersectionObserver' in window) {
      const counterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.6 }
      );
      counters.forEach((el) => counterObserver.observe(el));
    } else {
      counters.forEach(animateCounter);
    }
  }
})();
