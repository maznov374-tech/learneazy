/* LearnEazy — движок приложения (данные уроков подключаются из data/*.js) */

/* ---------- Progress storage ---------- */
const STORAGE_KEY = 'learneazy_progress_v1';

function clampGrade(n) {
  n = Number(n);
  return n >= 1 && n <= 5 ? n : 1;
}

function defaultProgress() {
  return { xp: 0, stars: {}, days: [], grade: 1 };
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress();
    const p = JSON.parse(raw);
    return {
      xp: Number(p.xp) || 0,
      stars: p.stars && typeof p.stars === 'object' ? p.stars : {},
      days: Array.isArray(p.days) ? p.days : [],
      grade: clampGrade(p.grade || 1),
    };
  } catch (e) {
    return defaultProgress();
  }
}

let progress = loadProgress();
const auth = { user: null, ready: false };

function saveProgress(opts) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (e) {}
  if (auth.user && !(opts && opts.noSync)) queueSync();
}

function currentGrade() {
  return clampGrade(progress.grade);
}

function setGrade(n) {
  progress.grade = clampGrade(n);
  saveProgress();
}

function topicsFor(subj, grade) {
  return subj.topics.filter(t => (t.grade || 1) === grade);
}

function entriesForGrade(grade) {
  const list = [];
  for (const s of SUBJECTS) {
    for (const t of topicsFor(s, grade)) list.push({ s, t });
  }
  return list;
}

function dateStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function calcStreak(days) {
  const set = new Set(days);
  const d = new Date();
  if (!set.has(dateStr(d))) {
    d.setDate(d.getDate() - 1);
    if (!set.has(dateStr(d))) return 0;
  }
  let streak = 0;
  while (set.has(dateStr(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

function touchToday() {
  const t = dateStr(new Date());
  if (!progress.days.includes(t)) {
    progress.days.push(t);
    if (progress.days.length > 120) progress.days = progress.days.slice(-120);
    saveProgress();
  }
}

function plural(n, forms) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return forms[2];
  if (b > 1 && b < 5) return forms[1];
  if (b === 1) return forms[0];
  return forms[2];
}

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function starsHtml(n) {
  return '<span class="stars">' + [1, 2, 3].map(i => `<span class="${i <= n ? 'on' : ''}">★</span>`).join('') + '</span>';
}

function totalStars() {
  return Object.values(progress.stars).reduce((a, b) => a + (Number(b) || 0), 0);
}

function totalTasksAll() {
  return SUBJECTS.reduce((a, s) => a + s.topics.reduce((b, t) => b + t.tasks.length, 0), 0);
}

function totalTopicsAll() {
  return SUBJECTS.reduce((a, s) => a + s.topics.length, 0);
}

/* ---------- Achievements ---------- */
const ACHIEVEMENTS = [
  { id: 'first', icon: '🌱', title: 'Первый шаг', desc: 'Пройди первый урок', test: () => Object.keys(progress.stars).length >= 1 },
  { id: 'xp100', icon: '⚡', title: 'Сотка', desc: 'Набери 100 XP', test: () => progress.xp >= 100 },
  { id: 'xp500', icon: '🚀', title: 'Знаток', desc: 'Набери 500 XP', test: () => progress.xp >= 500 },
  { id: 'streak3', icon: '🔥', title: 'В ударе', desc: 'Занимайся 3 дня подряд', test: () => calcStreak(progress.days) >= 3 },
  { id: 'perfect', icon: '💎', title: 'Идеально', desc: 'Пройди урок без ошибок', test: () => Object.values(progress.stars).some(v => v === 3) },
  { id: 'grades3', icon: '🎒', title: 'Попробовал классы', desc: 'Пройди уроки в 3 разных классах', test: () => {
    const grades = new Set();
    for (const s of SUBJECTS) for (const t of s.topics) if (progress.stars[`${s.id}/${t.id}`]) grades.add(t.grade || 1);
    return grades.size >= 3;
  } },
  { id: 'allsubjects', icon: '🏆', title: 'Эрудит', desc: 'Пройди по уроку в каждом предмете', test: () => SUBJECTS.every(s => s.topics.some(t => progress.stars[`${s.id}/${t.id}`])) },
];

/* ---------- Sound & effects ---------- */
let actx = null;

function tone(freq, dur, type) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    actx = actx || new AC();
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.06, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
    o.connect(g);
    g.connect(actx.destination);
    o.start();
    o.stop(actx.currentTime + dur);
  } catch (e) {}
}

function confetti(count) {
  const fx = document.getElementById('fx');
  if (!fx) return;
  const colors = ['#6c5ce7', '#ffc93c', '#22c55e', '#ff6b9d', '#3b9dff', '#ff8a3d'];
  for (let i = 0; i < count; i++) {
    const p = document.createElement('i');
    p.className = 'confetti';
    p.style.left = Math.random() * 100 + 'vw';
    p.style.background = colors[i % colors.length];
    p.style.animationDuration = (2.2 + Math.random() * 1.6) + 's';
    p.style.animationDelay = (Math.random() * 0.4) + 's';
    p.style.width = (6 + Math.random() * 8) + 'px';
    p.style.height = (10 + Math.random() * 10) + 'px';
    fx.appendChild(p);
    setTimeout(() => p.remove(), 4600);
  }
}

/* ---------- HUD ---------- */
function renderHud() {
  const xp = document.getElementById('hud-xp');
  const streak = document.getElementById('hud-streak');
  const level = document.getElementById('hud-level');
  const grade = document.getElementById('hud-grade');
  if (xp) xp.textContent = progress.xp + ' XP';
  if (streak) streak.textContent = calcStreak(progress.days);
  if (level) level.textContent = 1 + Math.floor(progress.xp / 100);
  if (grade) grade.textContent = currentGrade() + ' класс';
}

/* ---------- Home ---------- */
function subjectCard(s, grade) {
  const topics = topicsFor(s, grade);
  const done = topics.filter(t => progress.stars[`${s.id}/${t.id}`]).length;
  const pct = topics.length ? Math.round((done / topics.length) * 100) : 0;
  const allDone = topics.length > 0 && done === topics.length;
  return `<a class="subject-card" href="#/subject/${s.id}" style="--g:${s.grad};--c:${s.color}">
    <div class="subj-top">
      <span class="subj-emoji">${s.emoji}</span>
      ${allDone ? '<span class="badge-done">Пройдено ✓</span>' : ''}
    </div>
    <h3>${s.title}</h3>
    <p>${s.desc}</p>
    <div class="subj-lessons">${topics.map(t => `<span>${t.title}</span>`).join('')}</div>
    <div class="subj-meta">
      <div class="bar"><i style="width:${pct}%"></i></div>
      <span>${done}/${topics.length}</span>
    </div>
    <div class="subj-foot">${grade} класс · ${topics.length} ${plural(topics.length, ['урок', 'урока', 'уроков'])}</div>
  </a>`;
}

function renderHome() {
  currentLesson = null;
  const grade = currentGrade();
  const gradeInfo = GRADES.find(g => g.n === grade) || GRADES[0];
  const entries = entriesForGrade(grade);
  const tasksCount = entries.reduce((a, e) => a + e.t.tasks.length, 0);
  const doneTopics = entries.filter(e => progress.stars[`${e.s.id}/${e.t.id}`]).length;
  const doneAll = Object.keys(progress.stars).length;
  const lvl = 1 + Math.floor(progress.xp / 100);
  const xpInLvl = progress.xp % 100;
  const streak = calcStreak(progress.days);
  const ach = ACHIEVEMENTS.map(a => ({ ...a, done: a.test() }));
  const doneAch = ach.filter(a => a.done).length;

  app.innerHTML = `
    <section class="hero">
      <span class="deco d1">➕</span>
      <span class="deco d2">✏️</span>
      <span class="deco d3">📖</span>
      <span class="deco d4">🧠</span>
      <div class="hero-inner">
        <span class="hero-tag">Бесплатно • Без рекламы • Без регистрации</span>
        <h1>Учиться — легко и весело!</h1>
        <p>LearnEazy — бесплатная платформа с уроками для 1–5 классов: математика, русский, английский, окружающий мир и логика. Выбери свой класс — уроки подстроятся под тебя!</p>
        <div class="hero-actions">
          <button class="btn light big" id="hero-cta" type="button">Выбрать класс</button>
          ${doneTopics > 0 ? '<button class="btn glass big" id="hero-continue" type="button">Продолжить обучение</button>' : ''}
        </div>
        <div class="hero-stats">
          <div class="stat"><b>${SUBJECTS.length}</b><span>предметов</span></div>
          <div class="stat"><b>${GRADES.length}</b><span>классов</span></div>
          <div class="stat"><b>${entries.length}</b><span>${plural(entries.length, ['урок', 'урока', 'уроков'])} в ${grade} классе</span></div>
          <div class="stat"><b>${tasksCount}</b><span>заданий для тебя</span></div>
        </div>
      </div>
    </section>

    <section id="grades" class="section">
      <div class="section-head">
        <h2>Выбери класс</h2>
        <span class="muted">Сейчас выбран ${grade} класс — ${gradeInfo.tagline.toLowerCase()}</span>
      </div>
      <div class="grade-grid" role="tablist" aria-label="Выбор класса">
        ${GRADES.map(g => `<button class="grade-card ${g.n === grade ? 'active' : ''}" data-grade="${g.n}" type="button" role="tab" aria-selected="${g.n === grade}">
          <span class="grade-num">${g.n}</span>
          <span class="grade-info"><b>${g.n} класс</b><small>${g.tagline}</small></span>
          <span class="grade-check">✓</span>
        </button>`).join('')}
      </div>
    </section>

    <section id="subjects" class="section">
      <div class="section-head">
        <h2>Предметы · ${grade} класс</h2>
        <span class="muted">Пройдено уроков в ${grade} классе: ${doneTopics} из ${entries.length}</span>
      </div>
      <div class="subjects-grid">${SUBJECTS.map(s => subjectCard(s, grade)).join('')}</div>
      <p class="section-note">Всего в LearnEazy: ${totalTopicsAll()} ${plural(totalTopicsAll(), ['урок', 'урока', 'уроков'])} и ${totalTasksAll()} ${plural(totalTasksAll(), ['задание', 'задания', 'заданий'])} для 1–5 классов.</p>
    </section>

    <section class="section">
      <div class="profile-card">
        <div class="lvl-badge"><small>Уровень</small><b>${lvl}</b></div>
        <div class="profile-info">
          <div class="profile-row">
            <b>${progress.xp} XP</b>
            <span class="muted">До уровня ${lvl + 1}: ещё ${100 - xpInLvl} XP</span>
          </div>
          <div class="bar big"><i style="width:${xpInLvl}%"></i></div>
          <div class="profile-sub">🔥 Серия занятий: <b>${streak} ${plural(streak, ['день', 'дня', 'дней'])}</b> · ⭐ Звёзд собрано: <b>${totalStars()}</b> из ${totalTopicsAll() * 3} · 🎒 Пройдено уроков всего: <b>${doneAll}</b></div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h2>Достижения</h2>
        <span class="muted">Открыто: ${doneAch} из ${ach.length}</span>
      </div>
      <div class="ach-grid">
        ${ach.map(a => `<div class="ach ${a.done ? 'done' : ''}"><span class="ach-icon">${a.icon}</span><div><b>${a.title}</b><small>${a.desc}</small></div></div>`).join('')}
      </div>
    </section>
  `;

  const cta = document.getElementById('hero-cta');
  if (cta) cta.addEventListener('click', () => {
    const el = document.getElementById('grades');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  });

  document.querySelectorAll('.grade-card').forEach(btn => {
    btn.addEventListener('click', () => {
      setGrade(Number(btn.dataset.grade));
      renderHome();
      renderHud();
    });
  });

  const cont = document.getElementById('hero-continue');
  if (cont) cont.addEventListener('click', () => {
    for (const s of SUBJECTS) {
      for (const t of topicsFor(s, grade)) {
        if (!progress.stars[`${s.id}/${t.id}`]) {
          location.hash = `#/lesson/${s.id}/${t.id}`;
          return;
        }
      }
    }
    const el = document.getElementById('subjects');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  });

  document.title = `LearnEazy — бесплатное обучение · ${grade} класс`;
}

/* ---------- Subject page ---------- */
function renderSubject(id) {
  currentLesson = null;
  const s = SUBJECTS.find(x => x.id === id);
  if (!s) {
    location.hash = '#/';
    return;
  }
  const grade = currentGrade();
  const topics = topicsFor(s, grade);
  const done = topics.filter(t => progress.stars[`${s.id}/${t.id}`]).length;
  const pct = topics.length ? Math.round((done / topics.length) * 100) : 0;

  app.innerHTML = `
    <a class="crumb" href="#/">← Все предметы</a>
    <section class="subject-hero" style="--g:${s.grad}">
      <div class="subject-hero-icon">${s.emoji}</div>
      <div class="subject-hero-info">
        <h1>${s.title}</h1>
        <p>${s.desc}</p>
        <div class="bar light"><i style="width:${pct}%"></i></div>
        <span class="subject-hero-meta">${grade} класс · Пройдено ${done} из ${topics.length} ${plural(topics.length, ['урока', 'уроков', 'уроков'])}</span>
      </div>
    </section>

    <div class="grade-tabs" role="tablist" aria-label="Класс">
      ${GRADES.map(g => {
        const count = topicsFor(s, g.n).length;
        return `<button class="grade-tab ${g.n === grade ? 'active' : ''}" data-grade="${g.n}" type="button" role="tab" aria-selected="${g.n === grade}">${g.n} класс${count ? ` <span>${count}</span>` : ''}</button>`;
      }).join('')}
    </div>

    <section class="section">
      ${topics.length ? `<div class="topic-list">
        ${topics.map((t, i) => {
          const stars = progress.stars[`${s.id}/${t.id}`] || 0;
          const prev = i === 0 ? 1 : (progress.stars[`${s.id}/${topics[i - 1].id}`] || 0);
          const unlocked = i === 0 || prev > 0;
          const inner = `
            <div class="topic-num">${stars ? '✓' : i + 1}</div>
            <div class="topic-info">
              <h3>${t.title}</h3>
              <span class="muted">${t.tasks.length} ${plural(t.tasks.length, ['задание', 'задания', 'заданий'])} · ${stars ? 'Лучший результат: ' + starsHtml(stars) : (unlocked ? 'Ещё не пройден' : 'Сначала пройди предыдущий урок')}</span>
            </div>
            <div class="topic-right">${unlocked ? `<span class="topic-go">${stars ? 'Повторить' : 'Начать'} →</span>` : '<span class="topic-lock">🔒</span>'}</div>
          `;
          return unlocked
            ? `<a class="topic-card ${stars ? 'done' : ''}" href="#/lesson/${s.id}/${t.id}">${inner}</a>`
            : `<div class="topic-card locked">${inner}</div>`;
        }).join('')}
      </div>` : `<div class="empty-card">В ${grade} классе по этому предмету пока нет уроков — выбери другой класс.</div>`}
    </section>
  `;

  document.querySelectorAll('.grade-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      setGrade(Number(btn.dataset.grade));
      renderSubject(id);
      renderHud();
    });
  });

  document.title = `${s.title} · ${grade} класс — LearnEazy`;
}

/* ---------- Lesson ---------- */
let currentLesson = null;

function openLesson(subjId, topicId) {
  const subj = SUBJECTS.find(s => s.id === subjId);
  const topic = subj && subj.topics.find(t => t.id === topicId);
  if (!subj || !topic) {
    location.hash = '#/';
    return;
  }
  if (!currentLesson || currentLesson.subjId !== subjId || currentLesson.topicId !== topicId) {
    currentLesson = {
      subjId,
      topicId,
      index: 0,
      correct: 0,
      mistakes: 0,
      phase: 'question',
      selected: null,
      userAnswer: null,
      lastOk: null,
      xpGained: 0,
      stars: 0,
    };
  }
  touchToday();
  renderLesson();
}

function lessonContext() {
  const L = currentLesson;
  const subj = SUBJECTS.find(s => s.id === L.subjId);
  const topic = subj.topics.find(t => t.id === L.topicId);
  return { L, subj, topic };
}

function curTask() {
  const { L, topic } = lessonContext();
  return topic.tasks[L.index];
}

function norm(s) {
  return String(s)
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/,/g, '.')
    .replace(/[«»"']/g, '')
    .replace(/\s+/g, ' ')
    .replace(/[.!?]+$/g, '')
    .trim();
}

function sameAnswer(a, b) {
  return norm(a) === norm(b);
}

function renderLesson() {
  const { L, subj, topic } = lessonContext();
  const total = topic.tasks.length;
  const answeredCount = L.index + (L.phase === 'feedback' ? 1 : 0);
  const topicGrade = topic.grade || 1;

  if (L.phase === 'done') {
    renderResult(subj, topic);
    renderHud();
    return;
  }

  const task = topic.tasks[L.index];
  const isLast = L.index === total - 1;
  const pct = Math.round((answeredCount / total) * 100);

  let body = '';
  if (task.type === 'choice') {
    body = `<div class="choices" id="choices">${task.options.map((opt, i) => {
      let cls = 'choice';
      if (L.phase === 'feedback') {
        if (i === task.answer) cls += ' correct';
        else if (i === L.selected) cls += ' wrong';
        else cls += ' dim';
      }
      let mark = '';
      if (L.phase === 'feedback') {
        if (i === task.answer) mark = '<span class="choice-mark">✓</span>';
        else if (i === L.selected) mark = '<span class="choice-mark">✗</span>';
      }
      return `<button class="${cls}" type="button" data-i="${i}" ${L.phase === 'feedback' ? 'disabled' : ''}><span class="choice-key">${'АБВГД'[i] || i + 1}</span><span class="choice-text">${opt}</span>${mark}</button>`;
    }).join('')}</div>`;
  } else if (L.phase === 'question') {
    body = `<form class="answer-row" id="answer-form" autocomplete="off">
      <input class="answer-input" id="answer-input" type="text" placeholder="Твой ответ…" value="">
      <button class="btn primary" type="submit">Проверить</button>
    </form>`;
  } else {
    body = `<div class="answer-row">
      <input class="answer-input" id="answer-input" type="text" value="${esc(L.userAnswer || '')}" disabled>
    </div>`;
  }

  let feedback = '';
  if (L.phase === 'feedback') {
    const ok = L.lastOk;
    const correctText = task.type === 'choice' ? task.options[task.answer] : task.answers[0];
    feedback = `<div class="feedback ${ok ? 'ok' : 'bad'}" id="feedback">
      <span class="fb-icon">${ok ? '🎉' : '🤔'}</span>
      <div class="fb-body">
        <b>${ok ? 'Верно!' : 'Не совсем'}</b>
        ${ok ? '' : `<div class="fb-answer">Правильный ответ: <b>${esc(correctText)}</b></div>`}
        <p>${task.explain}</p>
      </div>
      <button class="btn primary" id="btn-next" type="button">${isLast ? 'Завершить' : 'Далее'} →</button>
    </div>`;
  }

  app.innerHTML = `
    <div class="lesson">
      <div class="lesson-top">
        <a class="crumb" href="#/subject/${subj.id}">← ${subj.title}</a>
        <div class="lesson-progress">
          <div class="bar"><i style="width:${pct}%"></i></div>
          <span>${Math.min(L.index + 1, total)} / ${total}</span>
        </div>
      </div>
      <div class="task-card">
        <div class="task-head">
          <span class="task-emoji">${subj.emoji}</span>
          <span class="task-topic">${topic.title}</span>
          <span class="task-grade">${topicGrade} класс</span>
          <span class="task-count">Задание ${L.index + 1} из ${total}</span>
        </div>
        <h2 class="task-q">${task.q}</h2>
        ${task.hint ? `<div class="task-hint">💡 ${task.hint}</div>` : ''}
        ${body}
        ${feedback}
      </div>
    </div>
  `;

  if (task.type === 'choice' && L.phase === 'question') {
    document.querySelectorAll('#choices .choice').forEach(btn => {
      btn.addEventListener('click', () => pickChoice(Number(btn.dataset.i)));
    });
  }

  if (task.type === 'input' && L.phase === 'question') {
    const form = document.getElementById('answer-form');
    const input = document.getElementById('answer-input');
    if (form) form.addEventListener('submit', e => {
      e.preventDefault();
      submitInput();
    });
    if (input) input.focus();
  }

  if (L.phase === 'feedback') {
    const next = document.getElementById('btn-next');
    if (next) {
      next.addEventListener('click', nextTask);
      next.focus();
    }
  }

  document.title = `${topic.title} — ${subj.title} — LearnEazy`;
}

function pickChoice(i) {
  const L = currentLesson;
  if (!L || L.phase !== 'question') return;
  const task = curTask();
  const ok = i === task.answer;
  L.selected = i;
  L.lastOk = ok;
  L.phase = 'feedback';
  if (ok) {
    L.correct++;
    L.xpGained += 10;
    progress.xp += 10;
    tone(660, 0.09);
    setTimeout(() => tone(990, 0.14), 90);
  } else {
    L.mistakes++;
    tone(180, 0.2, 'sawtooth');
  }
  saveProgress();
  renderLesson();
  renderHud();
}

function submitInput() {
  const L = currentLesson;
  if (!L || L.phase !== 'question') return;
  const task = curTask();
  const input = document.getElementById('answer-input');
  if (!input) return;
  const val = input.value.trim();
  if (!val) {
    input.classList.remove('shake');
    void input.offsetWidth;
    input.classList.add('shake');
    input.focus();
    return;
  }
  const ok = task.answers.some(a => sameAnswer(a, val));
  L.userAnswer = val;
  L.lastOk = ok;
  L.phase = 'feedback';
  if (ok) {
    L.correct++;
    L.xpGained += 10;
    progress.xp += 10;
    tone(660, 0.09);
    setTimeout(() => tone(990, 0.14), 90);
  } else {
    L.mistakes++;
    tone(180, 0.2, 'sawtooth');
  }
  saveProgress();
  renderLesson();
  renderHud();
}

function nextTask() {
  const L = currentLesson;
  if (!L) return;
  const { topic } = lessonContext();
  if (L.index + 1 < topic.tasks.length) {
    L.index++;
    L.phase = 'question';
    L.selected = null;
    L.userAnswer = null;
    L.lastOk = null;
    renderLesson();
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
  } else {
    finishLesson();
  }
}

function finishLesson() {
  const { L } = lessonContext();
  const stars = L.mistakes === 0 ? 3 : L.mistakes === 1 ? 2 : 1;
  const bonus = L.mistakes === 0 ? 20 : 0;
  progress.xp += bonus;
  L.xpGained += bonus;
  const key = `${L.subjId}/${L.topicId}`;
  progress.stars[key] = Math.max(progress.stars[key] || 0, stars);
  L.stars = stars;
  L.phase = 'done';
  saveProgress();
  renderLesson();
  renderHud();
  if (stars >= 2) confetti(stars === 3 ? 60 : 35);
  try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
}

function renderResult(subj, topic) {
  const L = currentLesson;
  const total = topic.tasks.length;
  const stars = L.stars || 1;
  const topicGrade = topic.grade || 1;
  const sameGradeTopics = topicsFor(subj, topicGrade);
  const idx = sameGradeTopics.findIndex(t => t.id === topic.id);
  const nextTopic = sameGradeTopics[idx + 1];
  const title = stars === 3 ? 'Идеальный результат!' : stars === 2 ? 'Отличная работа!' : 'Урок пройден!';
  const emoji = stars === 3 ? '🏆' : stars === 2 ? '🎉' : '💪';

  app.innerHTML = `
    <div class="result">
      <div class="result-card">
        <div class="result-emoji">${emoji}</div>
        <h1>${title}</h1>
        <div class="stars-big">${[1, 2, 3].map(i => `<span class="${i <= stars ? 'on' : ''}" style="animation-delay:${i * 0.18}s">★</span>`).join('')}</div>
        <p class="result-stat">Верно <b>${L.correct}</b> из <b>${total}</b> · Получено <b>+${L.xpGained} XP</b></p>
        <p class="muted">${subj.title} · ${topicGrade} класс · ${topic.title}</p>
        <div class="result-actions">
          ${nextTopic
            ? `<a class="btn primary big" href="#/lesson/${subj.id}/${nextTopic.id}">Следующий урок →</a>`
            : `<a class="btn primary big" href="#/subject/${subj.id}">К предмету</a>`}
          <button class="btn soft" id="btn-again" type="button">Пройти ещё раз</button>
          <a class="btn ghost" href="#/subject/${subj.id}">Все уроки</a>
        </div>
      </div>
    </div>
  `;

  const again = document.getElementById('btn-again');
  if (again) again.addEventListener('click', () => {
    currentLesson = null;
    openLesson(subj.id, topic.id);
  });

  document.title = `${topic.title} — ${subj.title} — LearnEazy`;
}

/* ---------- Router ---------- */
const app = document.getElementById('app');

function router() {
  const raw = (location.hash || '').replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean).map(p => {
    try { return decodeURIComponent(p); } catch (e) { return p; }
  });

  try { window.scrollTo(0, 0); } catch (e) {}

  if (parts[0] === 'subject' && parts[1]) {
    renderSubject(parts[1]);
  } else if (parts[0] === 'lesson' && parts[1] && parts[2]) {
    openLesson(parts[1], parts[2]);
  } else {
    renderHome();
  }
  renderHud();
}

window.addEventListener('hashchange', router);
router();

/* ---------- Keyboard: Enter on feedback ---------- */
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  if (!currentLesson || currentLesson.phase !== 'feedback') return;
  const tag = (document.activeElement && document.activeElement.tagName) || '';
  if (tag === 'BUTTON' || tag === 'A') return;
  const next = document.getElementById('btn-next');
  if (next) {
    e.preventDefault();
    next.click();
  }
});

/* ---------- Accounts & progress sync ---------- */
let syncTimer = null;
let authMode = 'login';

function queueSync() {
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    syncTimer = null;
    pushProgress();
  }, 600);
}

function progressPayload() {
  return { xp: progress.xp, stars: progress.stars, days: progress.days, grade: currentGrade() };
}

async function api(path, body) {
  const res = await fetch(path, {
    method: body === undefined ? 'GET' : 'POST',
    credentials: 'same-origin',
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let data = null;
  try { data = await res.json(); } catch (e) {}
  return { ok: res.ok, status: res.status, data: data || {} };
}

async function pushProgress() {
  if (!auth.user) return;
  try {
    const r = await api('/api/progress', progressPayload());
    if (r.status === 401) {
      auth.user = null;
      updateAccountUI();
    }
  } catch (e) {}
}

function sanitizeProgress(p) {
  if (!p || typeof p !== 'object') return null;
  const out = { xp: Math.max(0, Math.floor(Number(p.xp) || 0)), stars: {}, days: [], grade: clampGrade(p.grade || 1) };
  if (p.stars && typeof p.stars === 'object') {
    let n = 0;
    for (const k of Object.keys(p.stars)) {
      if (n >= 500) break;
      if (!/^[a-z]{2,12}\/[a-z0-9]{1,12}$/.test(k)) continue;
      const v = Math.floor(Number(p.stars[k]) || 0);
      if (v >= 1 && v <= 3) {
        out.stars[k] = Math.min(3, v);
        n++;
      }
    }
  }
  if (Array.isArray(p.days)) {
    out.days = Array.from(new Set(p.days.filter(d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)))).sort().slice(0, 200);
  }
  return out;
}

function mergeProgress(a, b) {
  const out = {
    xp: Math.max((a && a.xp) || 0, (b && b.xp) || 0),
    stars: {},
    days: [],
    grade: clampGrade((b && b.grade) || (a && a.grade) || 1),
  };
  for (const src of [a, b]) {
    if (!src) continue;
    for (const k of Object.keys(src.stars || {})) out.stars[k] = Math.max(out.stars[k] || 0, src.stars[k]);
    for (const d of src.days || []) if (!out.days.includes(d)) out.days.push(d);
  }
  out.days.sort();
  out.days = out.days.slice(-120);
  return out;
}

function toast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), 3000);
}

function updateAccountUI() {
  const box = document.getElementById('account');
  if (!box) return;

  if (auth.user) {
    const initial = String(auth.user.username || '?').charAt(0).toUpperCase();
    box.innerHTML = `<span class="user-chip" title="Аккаунт LearnEazy"><span class="user-avatar">${esc(initial)}</span><span class="user-name">${esc(auth.user.username)}</span></span><button class="btn-logout" id="btn-logout" type="button">Выйти</button>`;
    const out = document.getElementById('btn-logout');
    if (out) out.addEventListener('click', logout);
  } else {
    box.innerHTML = '<button class="btn-auth" id="btn-open-auth" type="button">Войти</button>';
    const open = document.getElementById('btn-open-auth');
    if (open) open.addEventListener('click', () => openAuthModal('login'));
  }
}

function openAuthModal(mode) {
  const modal = document.getElementById('auth-modal');
  if (!modal) return;
  setAuthMode(mode || 'login');
  modal.hidden = false;
  document.body.classList.add('modal-open');
  const first = document.getElementById(authMode === 'register' ? 'in-username' : 'in-login');
  if (first) setTimeout(() => { try { first.focus(); } catch (e) {} }, 60);
}

function closeAuthModal() {
  const modal = document.getElementById('auth-modal');
  if (modal) modal.hidden = true;
  document.body.classList.remove('modal-open');
}

function setAuthMode(mode) {
  authMode = mode === 'register' ? 'register' : 'login';
  const isReg = authMode === 'register';
  const title = document.getElementById('auth-title');
  const sub = document.getElementById('auth-sub');
  const submit = document.getElementById('auth-submit');
  const fLogin = document.getElementById('f-login');
  const fUsername = document.getElementById('f-username');
  const fEmail = document.getElementById('f-email');
  const inPassword = document.getElementById('in-password');
  const err = document.getElementById('auth-error');
  if (title) title.textContent = isReg ? 'Создать аккаунт' : 'Вход в аккаунт';
  if (sub) sub.textContent = isReg
    ? 'Аккаунт бесплатный: прогресс сохранится на сервере и будет доступен с любого устройства.'
    : 'Войди по логину или email, чтобы продолжить обучение со своим прогрессом.';
  if (submit) submit.textContent = isReg ? 'Зарегистрироваться' : 'Войти';
  if (fLogin) fLogin.hidden = isReg;
  if (fUsername) fUsername.hidden = !isReg;
  if (fEmail) fEmail.hidden = !isReg;
  if (inPassword) inPassword.setAttribute('autocomplete', isReg ? 'new-password' : 'current-password');
  if (err) err.textContent = '';
  document.querySelectorAll('.auth-tab').forEach(tab => {
    const on = tab.dataset.mode === authMode;
    tab.classList.toggle('active', on);
    tab.setAttribute('aria-selected', on ? 'true' : 'false');
  });
}

function resetAuthForm() {
  ['in-login', 'in-username', 'in-email', 'in-password'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const err = document.getElementById('auth-error');
  if (err) err.textContent = '';
}

async function handleAuthSubmit(e) {
  if (e && e.preventDefault) e.preventDefault();
  const errEl = document.getElementById('auth-error');
  const submit = document.getElementById('auth-submit');
  const isReg = authMode === 'register';
  const setErr = msg => { if (errEl) errEl.textContent = msg; };

  const password = (document.getElementById('in-password') || {}).value || '';
  let endpoint;
  let payload;

  if (isReg) {
    const username = ((document.getElementById('in-username') || {}).value || '').trim();
    const email = ((document.getElementById('in-email') || {}).value || '').trim();
    if (!/^[A-Za-zА-Яа-яЁё0-9_]{3,20}$/.test(username)) return setErr('Логин: от 3 до 20 символов — буквы, цифры или _');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return setErr('Укажи корректный email, например name@mail.ru');
    if (password.length < 6) return setErr('Пароль должен быть не короче 6 символов');
    endpoint = '/api/register';
    payload = { username, email, password };
  } else {
    const login = ((document.getElementById('in-login') || {}).value || '').trim();
    if (!login) return setErr('Введи логин или email');
    if (!password) return setErr('Введи пароль');
    endpoint = '/api/login';
    payload = { login, password };
  }

  setErr('');
  if (submit) { submit.disabled = true; submit.textContent = 'Подожди…'; }

  try {
    const r = await api(endpoint, payload);
    if (!r.ok) {
      setErr((r.data && r.data.error) || 'Не удалось выполнить запрос. Попробуй ещё раз.');
      return;
    }

    auth.user = r.data.user;
    const serverP = sanitizeProgress(r.data.progress) || defaultProgress();
    progress = mergeProgress(serverP, progress);
    saveProgress({ noSync: true });
    closeAuthModal();
    resetAuthForm();
    updateAccountUI();
    router();
    renderHud();
    await pushProgress();
    toast(isReg ? 'Аккаунт создан! Прогресс сохранён.' : 'С возвращением, ' + (auth.user.username || '') + '!');
  } catch (err) {
    setErr('Сервер аккаунтов недоступен. Запусти сайт через сервер LearnEazy.');
  } finally {
    if (submit) {
      submit.disabled = false;
      submit.textContent = authMode === 'register' ? 'Зарегистрироваться' : 'Войти';
    }
  }
}

async function logout() {
  try { await api('/api/logout', {}); } catch (e) {}
  auth.user = null;
  updateAccountUI();
  toast('Ты вышел из аккаунта. Прогресс остался на этом устройстве.');
}

function initAuthEvents() {
  const modal = document.getElementById('auth-modal');
  const closeBtn = document.getElementById('auth-close');
  const form = document.getElementById('auth-form');
  if (closeBtn) closeBtn.addEventListener('click', closeAuthModal);
  if (modal) modal.addEventListener('click', e => { if (e.target === modal) closeAuthModal(); });
  if (form) form.addEventListener('submit', handleAuthSubmit);
  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => setAuthMode(tab.dataset.mode));
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const m = document.getElementById('auth-modal');
      if (m && !m.hidden) closeAuthModal();
    }
  });
  window.addEventListener('online', () => { if (auth.user) pushProgress(); });
}

async function initAuth() {
  updateAccountUI();
  try {
    const r = await api('/api/me');
    if (r.ok && r.data.user) {
      auth.user = r.data.user;
      const serverP = sanitizeProgress(r.data.progress);
      if (serverP) {
        progress = mergeProgress(serverP, progress);
        saveProgress({ noSync: true });
        renderHud();
        router();
        await pushProgress();
      }
      updateAccountUI();
    }
  } catch (e) {}
  auth.ready = true;
}

initAuthEvents();
initAuth();
