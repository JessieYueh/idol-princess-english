import weather from './lesson-data.js';
import subjects from '../school-english-l4/lesson-data.js';
import details from './word-details.js';
import weatherAudio from './audio-fallback.js';
import subjectsAudio from '../school-english-l4/audio-fallback.js';

const $ = id => document.getElementById(id);
const lesson = document.body.dataset.lesson === '3' ? weather : subjects;
const wordId = word => word.toLowerCase().replaceAll(' ', '-');
const published = 'https://jessieyueh.github.io/idol-princess-english/units/school-english-l' + lesson.n + '/';
const key = 'school-garden-progress-L' + lesson.n;
const legacyKey = 'school-spelling-v2-L' + lesson.n;
const reviewKey = 'school-garden-attempts-L' + lesson.n;

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { return false; }
}
function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function button(text, callback) {
  const node = el('button', text);
  node.type = 'button';
  node.onclick = callback;
  return node;
}
function picture(word, hint = false) {
  const [text, meaning, icon] = word;
  const img = el('img', '', 'meaning-picture');
  img.alt = hint ? '意象圖片' : meaning;
  img.src = './images/' + wordId(text) + '.webp';
  img.onerror = () => {
    const fallback = el('span', icon, 'meaning-picture');
    if (hint) fallback.setAttribute('aria-label', '替代意象圖');
    img.replaceWith(fallback);
  };
  return img;
}

const audio = $('audio');
const extraAudio = lesson.n === 3 ? weatherAudio : subjectsAudio;
const synth = window.speechSynthesis;
synth?.getVoices();
let playback = 0;
let pauseTimer = 0;
let currentSpeech;
const mediaNames = new Set([
  ...lesson.words.flatMap(([word]) => [word, lesson.n === 3 ? 'It is ' + word : 'I like ' + word]),
  'Hello! Can you hear me?',
].map(mediaName));

function mediaName(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
function stopAudio() {
  playback++;
  clearTimeout(pauseTimer);
  const speakWasActive = Boolean(currentSpeech);
  currentSpeech = null;
  if (speakWasActive) synth?.cancel();
  audio.onended = null;
  audio.onerror = null;
  audio.pause();
  $('audio-status').textContent = '';
}
function play(lines, rate = 0.7) {
  stopAudio();
  const token = playback;
  $('audio-status').textContent = '播放英文發音…';
  let index = 0;
  function next() {
    if (token !== playback) return;
    if (++index < lines.length) pauseTimer = setTimeout(say, 1500);
    else $('audio-status').textContent = '播放完畢';
  }
  function unavailable() {
    if (token === playback) $('audio-status').textContent = '此裝置無法播放這段發音。請啟用美式英文語音後重試。';
  }
  function say() {
    if (token !== playback) return;
    const text = lines[index];
    if (synth && window.SpeechSynthesisUtterance) {
      try {
        speak(text);
        return;
      } catch {
        currentSpeech = null;
      }
    }
    fallback(text);
  }
  function fallback(text) {
    if (token !== playback) return;
    const name = mediaName(text);
    const file = extraAudio[text] || (mediaNames.has(name) ? name + '.mp3' : null);
    if (!file) { unavailable(); return; }
    audio.defaultPlaybackRate = rate;
    audio.src = './media/' + file;
    audio.playbackRate = rate;
    audio.preservesPitch = true;
    audio.onended = next;
    audio.onerror = unavailable;
    audio.play().catch(unavailable);
  }
  function speak(text) {
    const utterance = new SpeechSynthesisUtterance(text.replace(/\bPE\b/g, 'P. E.').replaceAll('’', "'"));
    const voices = synth.getVoices().filter(voice => voice.lang.toLowerCase().replace('_', '-') === 'en-us');
    utterance.lang = 'en-US';
    utterance.rate = rate === 1 ? 0.88 : rate;
    utterance.voice = voices.find(voice => /premium|enhanced|natural/i.test(voice.name)) ||
      voices.find(voice => /Samantha|Ava|Allison|Google US English/i.test(voice.name)) || voices[0] || null;
    utterance.onend = () => {
      if (currentSpeech !== utterance) return;
      currentSpeech = null;
      next();
    };
    utterance.onerror = () => {
      if (currentSpeech !== utterance) return;
      currentSpeech = null;
      fallback(text);
    };
    currentSpeech = utterance;
    synth.speak(utterance);
  }
  say();
}

$('grammar').textContent = lesson.note;
for (const word of lesson.words) {
  const [text, meaning] = word;
  const [blocks, stress, hint, example, translation] = details[text];
  const card = el('article', '', 'word-card');
  card.id = 'word-' + wordId(text);
  const top = el('div', '', 'word-top');
  const label = el('div');
  label.append(el('h3', text), el('p', meaning));
  top.append(picture(word), label);
  const chunks = el('div', '', 'chunks');
  chunks.setAttribute('aria-label', '拼字分塊');
  for (const block of blocks) chunks.append(el('span', block, block.trim() ? 'chunk' : 'word-space'));
  const actions = el('div', '', 'actions');
  const link = el('a', '開啟單字卡發音');
  link.className = 'print-audio';
  link.href = published + '#' + card.id;
  const dictionary = el('a', '劍橋字典');
  dictionary.href = 'https://dictionary.cambridge.org/zht/詞典/英語-漢語-繁體/' + encodeURIComponent(text);
  dictionary.target = '_blank';
  dictionary.rel = 'noopener';
  actions.append(button('正常單字', () => play([text], 1)), button('慢速單字', () => play([text], 0.5)),
    button('播放例句', () => play([example])), button('單字音檔', () => play([text], 1)), link, dictionary);
  label.append(chunks);
  card.append(top, el('p', stress, 'stress'), el('strong', '💡 拼字記憶祕訣', 'hint-title'),
    el('p', hint, 'hint'), el('p', example, 'example'), el('p', translation, 'translation'), actions);
  $('cards').append(card);
}
lesson.sent.forEach((dialogue, group) => {
  const lines = dialogue.match(/[^.!?]+[.!?]*/g).map(line => line.trim());
  const card = el('article', '', 'dialog-card');
  lines.forEach((line, index) => {
    const row = el('div', '', 'dialog-line');
    row.append(el('p', line), el('p', lesson.translations[group][index], 'translation'),
      button('播放這句', () => play([line])));
    card.append(row);
  });
  card.append(button('播放完整對話', () => play(lines)), button('停止播放', stopAudio));
  $('dialogues').append(card);
});

const headings = [
  'A｜Listen and Choose 自然發音', 'B｜Listen and Circle 聽句選圖',
  'C｜Listen and Mark 聽對話判斷', 'D｜Read and Check 看圖選句',
  'E｜Spell and Write 單字默寫', 'F｜Answer the Questions 完整句子',
];
const question = (id, group, prompt, answer, points, extras = {}) => ({id, group, prompt, answer, points, ...extras});
function shuffle(items) {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
const weatherLesson = lesson.n === 3;
const sentence = index => (weatherLesson ? 'It is ' : 'I like ') + lesson.words[index][0] + '.';
const opener = weatherLesson ? 'How is the weather?' : 'What subject do you like?';
const alternatives = i => shuffle([i, (i + 1) % 8, (i + 3) % 8]);
const phonics = [
  ...(weatherLesson ? [
    ['選出 c 發音不同的單字', 'city', ['cat', 'city', 'cup']],
    ['選出 th 發音不同的單字', 'brother', ['think', 'brother', 'three']],
  ] : [
    ['選出 g 發音不同的單字', 'giant', ['goat', 'giant', 'game']],
    ['選出 c 發音不同的單字', 'cake', ['cent', 'cake', 'circle']],
  ]),
  ['選出母音發音不同的單字', 'cake', ['cat', 'cake', 'map']],
  ['選出母音發音不同的單字', 'sit', ['bike', 'sit', 'kite']],
].map(([prompt, answer, options], i) => question('a' + i, 0, prompt, answer, i < 2 ? 5 : 2,
  {options: options.map(value => ({value, text: value})), audio: options}));
function wordQuestion(i, hint = 'meaning') {
  const [word, meaning] = lesson.words[i];
  return question('e' + i, 4, hint === 'audio' ? '聽清楚後拼出單字' : hint === 'picture' ? '看圖拼出單字' : '看中文默寫：' + meaning,
    word, 1, {word, picture: hint === 'picture' ? i : null, audio: hint === 'audio' ? [word] : null});
}
function examQuestions() {
  return [
    ...phonics,
    ...[0, 1, 2, 3, 4, 7].map(i => question('b' + i, 1, '聽句子，選出對應的圖片', i, 4,
      {audio: [sentence(i)], options: alternatives(i).map(value => ({value, picture: value}))})),
    ...[0, 1, 6].map((i, j) => question('c' + i, 2, '聽對話，判斷圖片和對話是否相符', j === 1 ? 'X' : 'O', 4,
      {picture: i, audio: [opener, sentence(i + (j === 1 ? 1 : 0))],
        options: [{value: 'O', text: 'O｜相符'}, {value: 'X', text: 'X｜不相符'}]})),
    ...[0, 2, 5, 6].map(i => question('d' + i, 3, '看圖，選出最符合的句子', sentence(i), 5,
      {picture: i, options: alternatives(i).map(j => ({value: sentence(j), text: sentence(j)}))})),
    ...lesson.words.map((_, i) => wordQuestion(i)),
    ...lesson.write.map(([prompt, answer], i) => question('f' + i, 5, prompt, answer, [8, 7, 7][i])),
  ];
}

const progress = read(key, read(legacyKey, {}));
let attempts = read(reviewKey, []);
let run;
const day = 86400000;
function renderProgress() {
  const entries = lesson.words.map(([word]) => progress[word]).filter(Boolean);
  $('word-progress').textContent = '本機進度｜已練習 ' + entries.length + ' / 8 字｜已熟練 ' +
    entries.filter(entry => entry.level >= 4).length + ' 字｜待複習 ' +
    entries.filter(entry => entry.due <= Date.now()).length + ' 字';
}
function recordWord(word, correct) {
  if (!word || correct === null) return;
  const now = Date.now();
  const old = progress[word] || {level: 0, due: 0};
  const level = correct ? Math.min(4, old.level + Number(old.due <= now)) : 0;
  const due = correct ? Math.max(old.due, now + [0, 1, 3, 7, 14][level] * day) : now;
  progress[word] = {level, due};
  if (!save(key, progress)) $('result-status').textContent = '目前無法儲存單字進度。';
  renderProgress();
}

const canvas = $('ink');
let strokes = [];
let undone = [];
let activePointer = null;
function paint(target, paths, width, height) {
  const ctx = target.getContext('2d');
  ctx.clearRect(0, 0, width, height);
  ctx.lineWidth = Math.max(2, height * 0.019);
  ctx.strokeStyle = '#243a56';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const points of paths) {
    if (!points.length) continue;
    const [x, y] = points[0];
    ctx.beginPath();
    ctx.moveTo(x * width, y * height);
    if (points.length === 1) ctx.lineTo(x * width + 0.1, y * height);
    for (const [x, y] of points.slice(1)) ctx.lineTo(x * width, y * height);
    ctx.stroke();
  }
}
function redraw() {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  canvas.width = Math.round(rect.width * (window.devicePixelRatio || 1));
  canvas.height = Math.round(rect.height * (window.devicePixelRatio || 1));
  paint(canvas, strokes, canvas.width, canvas.height);
}
let writingRect;
function beginStroke(id, event) {
  if (activePointer !== null || $('submit').disabled) return;
  activePointer = id;
  writingRect = canvas.getBoundingClientRect();
  strokes.push([]);
  undone = [];
  extendStroke(id, event);
}
function extendStroke(id, event) {
  if (activePointer !== id) return;
  const x = (event.clientX - writingRect.left) / writingRect.width;
  const y = (event.clientY - writingRect.top) / writingRect.height;
  if (x < 0 || x > 1 || y < 0 || y > 1) {
    activePointer = null;
    return;
  }
  strokes.at(-1).push([x, y]);
  redraw();
}
canvas.onpointerdown = event => {
  if (event.pointerType === 'touch' || event.button !== 0) return;
  beginStroke(event.pointerId, event);
  if (activePointer === event.pointerId) canvas.setPointerCapture(event.pointerId);
};
canvas.onpointermove = event => extendStroke(event.pointerId, event);
canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = event => {
  if (activePointer === event.pointerId) activePointer = null;
};
for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) {
  canvas.addEventListener(type, event => {
    event.preventDefault();
    for (const touch of event.changedTouches) {
      const id = 'touch-' + touch.identifier;
      if (type === 'touchstart' && touch.touchType !== 'stylus') beginStroke(id, touch);
      else if (type === 'touchmove') extendStroke(id, touch);
      else if (id === activePointer) activePointer = null;
    }
  }, {passive:false});
}
window.addEventListener('blur', () => { activePointer = null; });
window.addEventListener('resize', redraw);
$('undo').onclick = () => {
  if (activePointer !== null || !strokes.length) return;
  undone.push(strokes.pop());
  redraw();
};
$('redo').onclick = () => {
  if (activePointer !== null || !undone.length) return;
  strokes.push(undone.pop());
  redraw();
};
$('clear').onclick = () => {
  if (activePointer !== null) return;
  undone.push(...strokes.slice().reverse());
  strokes = [];
  redraw();
};

function start(questions, title, exam = false) {
  if (run?.records.length && !run.finished) attempts = read(reviewKey, attempts);
  run = {questions, title, exam, index: 0, records: [], selected: null};
  showQuestion();
}
function showQuestion() {
  $('sync-current').hidden = true;
  stopAudio();
  const q = run.questions[run.index];
  run.selected = null;
  activePointer = null;
  strokes = [];
  undone = [];
  $('question').hidden = false;
  $('question-heading').textContent = run.exam ? headings[q.group] : run.title;
  $('question-number').textContent = '第 ' + (run.index + 1) + ' / ' + run.questions.length + ' 題｜' + q.points + ' 分';
  $('prompt').textContent = q.prompt;
  if (q.picture != null) $('prompt').append(picture(lesson.words[q.picture], true));
  $('hear').hidden = !q.audio;
  $('hear').onclick = () => play(q.audio);
  $('choices').replaceChildren();
  for (const option of q.options || []) {
    const choice = button(option.text, () => {
      run.selected = option.value;
      for (const item of $('choices').children) item.setAttribute('aria-pressed', String(item === choice));
      $('submit').disabled = false;
    });
    choice.setAttribute('aria-pressed', 'false');
    if (option.picture != null) {
      choice.classList.add('picture-choice');
      choice.setAttribute('aria-label', '圖片選項 ' + ($('choices').childElementCount + 1));
      choice.append(picture(lesson.words[option.picture], true));
    }
    $('choices').append(choice);
  }
  $('written').hidden = Boolean(q.options);
  $('response').value = '';
  $('response').disabled = false;
  $('feedback').textContent = '';
  $('submit').disabled = Boolean(q.options);
  $('submit').hidden = false;
  $('next').hidden = true;
  $('question-heading').focus();
  redraw();
}

function displayAnswer(q, value = q.answer) {
  return typeof value === 'number' ? lesson.words[value][1] : value;
}
function normalizeSentence(value) {
  return value.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/[.!?]+/g, '').replace(/\s+/g, ' ').trim();
}
$('submit').onclick = () => {
  if (!run || $('submit').disabled) return;
  const q = run.questions[run.index];
  const response = q.options ? run.selected : $('response').value.trim();
  if (!q.options && !response && !strokes.length) {
    $('feedback').textContent = '請先用鍵盤輸入或在手寫區作答。';
    return;
  }
  let correct = null;
  if (q.options) correct = response === q.answer;
  else if (response && q.group === 4) correct = response.replace(/\s+/g, ' ') === q.answer;
  const record = {q, response, correct, ink: q.options ? [] : strokes};
  run.records.push(record);
  saveAttempts();
  $('sync-current').hidden = !record.ink.length;
  $('sync-current').disabled = false;
  if (family) sendRecord(record).then(() => {
    if (record.ink.length && run.records[run.index] === record) $('feedback').textContent = '筆跡已同步，待家長確認。';
  }).catch(() => {
    syncFailure();
    if (record.ink.length && run.records[run.index] === record) $('feedback').textContent = '尚未同步，請按「同步筆跡」重試。';
    showReview(true);
  });
  recordWord(q.word, correct);
  stopAudio();
  $('feedback').textContent = run.exam ? '已交卷此題。' :
    correct === null ? '已保留答案，待批改。' : correct ? '答對了！' : '請在本輪完成後查看正解。';
  $('submit').disabled = true;
  $('response').disabled = true;
  for (const item of $('choices').children) item.disabled = true;
  $('next').hidden = false;
  $('next').textContent = run.index + 1 === run.questions.length ? '查看結果' : '下一題';
  $('next').focus();
};
$('response').onkeydown = event => {
  if (event.key === 'Enter' && !event.isComposing) $('submit').click();
};

const uploading = new WeakMap();
function sendRecord(record) {
  if (record.synced) return Promise.resolve();
  if (uploading.has(record)) return uploading.get(record);
  const task = import('../../scripts/english-ink.js').then(({uploadSchool}) =>
    uploadSchool(lesson.n, record, saveAttempts)
  ).then(() => {
    record.synced = true;
    record.uploadFailed = false;
  }).catch(error => {
    record.uploadFailed = true;
    throw error;
  }).finally(() => {
    uploading.delete(record);
    saveAttempts();
  });
  uploading.set(record, task);
  return task;
}

async function syncInk(records, control, status) {
  const pending = [...new Set(records.filter(r => r.ink.length && !r.synced))];
  if (!pending.length) {
    status.textContent = records.some(r => r.ink.length) ? '筆跡已同步。' : '目前沒有已確認的手寫作答。';
    return;
  }
  const current = () => control !== $('sync-current') || run.records[run.index] === records[0];
  control.disabled = true;
  let failed = 0;
  for (const [index, record] of pending.entries()) {
    if (current()) status.textContent = '正在同步筆跡 ' + (index + 1) + ' / ' + pending.length;
    try { await sendRecord(record); }
    catch { failed++; }
  }
  if (!current()) return;
  control.disabled = false;
  status.textContent = failed ? failed + ' 題未同步，請確認網路、裝置授權及雲端權限後重試。'
    : '已同步 ' + pending.length + ' 題筆跡，可請家長審核。';
  showReview(true);
}
$('sync-all').onclick = () => syncInk([...attempts.flatMap(a => a.records), ...(run?.records || [])],
  $('sync-all'), $('ink-status'));
$('sync-current').onclick = () => syncInk([run.records[run.index]], $('sync-current'), $('feedback'));

function saveAttempts() {
  // Preserve confirmed answers when the iPad closes before the final results screen.
  const saved = run?.records.length && !run.finished
    ? [{title:run.title + '（未完成）', exam:false, records:run.records}, ...attempts].slice(0, 8)
    : attempts;
  if (!save(reviewKey, saved)) $('result-status').textContent = '目前無法儲存作答或批改紀錄，請保留此頁。';
}
$('next').onclick = () => {
  if (!run || run.records.length !== run.index + 1) return;
  if (++run.index < run.questions.length) { showQuestion(); return; }
  stopAudio();
  run.finished = true;
  attempts = [{title: run.title, exam: run.exam, records: run.records}, ...attempts].slice(0, 8);
  $('result-status').textContent = '已完成本輪。';
  saveAttempts();
  $('question').hidden = true;
  showReview(true);
  $('review').scrollIntoView({block: 'start'});
};

function showReview(openLatest = false) {
  const mistakes = new Map();
  for (const attempt of attempts) {
    for (const record of attempt.records) {
      if (!mistakes.has(record.q.id) && record.correct !== null) mistakes.set(record.q.id, record);
    }
  }
  const wrong = [...mistakes.values()].filter(record => record.correct === false);
  $('retry').hidden = wrong.length === 0;
  $('retry').onclick = () => start(wrong.map(record => record.q), '錯題重練');
  $('attempts').replaceChildren();
  attempts.forEach((attempt, index) => {
    const item = el('details', '', 'attempt');
    item.open = openLatest && index === 0;
    const label = el('summary');
    const score = () => {
      const total = attempt.records.reduce((sum, r) => sum + r.q.points, 0);
      const earned = group => attempt.records.reduce((sum, r) =>
        sum + (group(r.q) && r.correct === true ? r.q.points : 0), 0);
      const pending = attempt.records.filter(r => r.correct === null).length;
      const parts = attempt.exam ? '｜聽力 ' + earned(q => q.group < 3) + '/50｜讀寫 ' + earned(q => q.group >= 3) + '/50' : '';
      label.textContent = attempt.title + '｜' + earned(() => true) + '/' + total + parts + (pending ? '｜待批改 ' + pending + ' 題' : '');
    };
    score();
    item.append(label);
    for (const record of attempt.records) {
      const {q, response, ink} = record;
      const row = el('div', '', 'review-row');
      const status = el('p');
      const updateStatus = () => { status.textContent = record.correct === null ? '待批改' : record.correct ? '答對' : '列入錯題'; };
      updateStatus();
      row.append(el('p', q.prompt), el('p', '參考答案：' + displayAnswer(q, q.answer)), status);
      if (q.picture != null) row.append(picture(lesson.words[q.picture], true));
      if (response !== '' && response != null) row.append(el('p', '作答：' + displayAnswer(q, response)));
      if (ink.length) {
        const preview = el('canvas', '', 'review-ink');
        preview.width = 540;
        preview.height = 180;
        preview.setAttribute('aria-label', '作答筆跡');
        paint(preview, ink, 540, 180);
        row.append(preview);
      }
      if (q.group === 5 && response && normalizeSentence(response) === normalizeSentence(q.answer)) {
        row.append(el('p', '鍵盤答案與參考句相符，可核對是否給分。'));
      }
      if (record.ink.length) row.append(el('p', record.synced ? '筆跡已同步' : '按「同步筆跡」確認或補傳'));
      if (!q.options && (!record.remoteId || record.uploadFailed)) {
        const grade = correct => {
          if (record.correct === correct) return;
          record.correct = correct;
          if (index === 0) recordWord(q.word, correct);
          saveAttempts();
          showReview(item.open);
        };
        row.append(button('批改為正確', () => grade(true)), button('列入錯題', () => grade(false)));
      }
      if (q.audio) row.append(button('重聽題目', () => play(q.audio)));
      item.append(row);
    }
    $('attempts').append(item);
  });
}
$('start-words').onclick = () => {
  const first = Number($('word-group').value) * 5;
  const hint = $('word-mode').value;
  const questions = lesson.words.slice(first, first + 5).map((_, index) => wordQuestion(first + index, hint));
  start(shuffle(questions), '分組單字練習');
};
$('start-exam').onclick = () => start(examQuestions(), '六大題模擬考', true);
renderProgress();
showReview();

const bank = new Map(examQuestions().map(q => [q.id, q]));
const sheet = el('section');
sheet.id = 'answer-sheet';
sheet.append(el('h2', '模擬考參考答案'));
for (const q of bank.values()) {
  sheet.append(el('p', headings[q.group][0] + '　' + q.prompt + '　' + displayAnswer(q)));
}
$('review').after(sheet);

let family;
let stopListening;
let generation = 0;
const syncStatus = el('p');
syncStatus.setAttribute('role', 'status');
const familyRows = el('div');
$('review').append(syncStatus, familyRows);
function syncFailure() {
  syncStatus.textContent = '家庭同步未完成，未同步的作答僅存於本機。';
}
function renderFamily(rows) {
  const latest = new Map();
  const grades = new Map();
  const received = new Set(rows.map(row => row.id));
  for (const row of rows) {
    if (!bank.has(row.question)) continue;
    if (!latest.has(row.question)) latest.set(row.question, row);
    if (typeof row.grade === 'boolean') grades.set(row.id, row.grade);
  }
  let changed = false;
  for (const attempt of [...attempts, ...(run ? [run] : [])]) {
    for (const record of attempt.records) {
      if (received.has(record.remoteId) && !record.synced) {
        record.synced = true;
        record.uploadFailed = false;
        changed = true;
      }
      if (!grades.has(record.remoteId) || grades.get(record.remoteId) === record.correct) continue;
      record.correct = grades.get(record.remoteId);
      if (latest.get(record.q.id)?.id === record.remoteId) recordWord(record.q.word, record.correct);
      changed = true;
    }
  }
  if (changed) { saveAttempts(); showReview(true); }
  const wasOpen = familyRows.querySelector('details')?.open;
  const wrong = [...latest.values()].filter(row => (row.grade ?? row.result) === false);
  const words = [...latest.keys()].filter(id => id.startsWith('e')).length;
  familyRows.replaceChildren(el('h3', '家庭進度｜已練習 ' + words + ' / 8 字'));
  if (wrong.length) familyRows.append(button('家庭錯題重練（' + wrong.length + '）',
    () => start(wrong.map(row => bank.get(row.question)), '家庭錯題重練')));
  const list = el('details');
  list.open = Boolean(wasOpen);
  list.append(el('summary', '最近 300 題與家長審核'));
  for (const row of rows) {
    const q = bank.get(row.question);
    if (!q) continue;
    const result = row.grade ?? row.result;
    const item = el('div', '', 'review-row');
    item.append(el('p', row.createdAt.toDate().toLocaleString('zh-TW') + '　' + q.prompt +
      '　' + (result === null ? '待批改' : result ? '正確' : '錯題')));
    if (!q.options) {
      const view = el('div');
      const open = button('家長查看作答', async () => {
        try {
          const parent = await family.parent();
          const {response, paths} = await parent.answer(row.id);
          const preview = el('canvas', '', 'review-ink');
          preview.width = 540;
          preview.height = 180;
          paint(preview, paths, 540, 180);
          const mark = async grade => {
            try { await parent.grade(row.id, grade); }
            catch { view.append(el('p', '批改未儲存，請確認家長權限。')); }
          };
          view.replaceChildren(el('p', '作答：' + response), preview, el('p', '參考答案：' + q.answer),
            button('批改為正確', () => mark(true)), button('列入錯題', () => mark(false)),
            button('收起', () => view.replaceChildren()));
        } catch { view.replaceChildren(el('p', '請確認家長登入與審核權限。')); }
      });
      item.append(open, view);
    }
    list.append(item);
  }
  familyRows.append(list);
}
async function accessChanged() {
  const token = ++generation;
  stopListening?.();
  stopListening = null;
  family = null;
  familyRows.replaceChildren();
  syncStatus.textContent = '';
  if (window.homeworkAccessState !== 'allowed') return;
  showReview();
  syncStatus.textContent = '正在連線至家庭進度…';
  try {
    const {connect} = await import('./family.js?v=ink2');
    if (token !== generation) return;
    const connection = await connect(lesson.n, rows => {
      if (token !== generation) return;
      family = connection;
      if (!familyRows.childElementCount) syncStatus.textContent = '';
      renderFamily(rows);
    }, () => {
      if (token !== generation) return;
      family = null;
      familyRows.replaceChildren();
      syncFailure();
    });
    if (token !== generation) connection.stop();
    else stopListening = connection.stop;
  } catch { if (token === generation) syncFailure(); }
}
window.addEventListener('homework-access-change', accessChanged);
accessChanged();

function focusLinkedCard() {
  if (location.hash.startsWith('#word-') && window.homeworkAccessState === 'allowed') {
    document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start'});
  }
}
window.addEventListener('homework-access-change', focusLinkedCard);
focusLinkedCard();
