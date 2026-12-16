import {context} from '../scripts/homework-cloud.js?v=runtime-config1';
import {words} from '../units/gept-daily/words.js';
import weather from '../units/school-english-l3/lesson-data.js';
import subjects from '../units/school-english-l4/lesson-data.js';

const panel = document.getElementById('english-review');
const picker = document.getElementById('english-course');
const status = document.getElementById('english-status');
const list = document.getElementById('english-list');
let parentId, revision = 0;
let names = new Map();

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

export function showEnglishReview(state) {
  const uid = state.phase === 'parent' ? state.uid : null;
  if (state.devices) names = new Map(state.devices.map(device => [device.uid, device.name]));
  if (parentId === uid) return;
  parentId = uid;
  revision++;
  list.replaceChildren();
  panel.hidden = !uid;
  if (!uid) {
    names.clear();
    status.textContent = '';
  } else if (location.hash === '#english-review') {
    panel.scrollIntoView();
    refresh();
  } else status.textContent = '選擇課程後，按「重新整理英文作答」查看筆跡。';
}

function preview(ink) {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 280;
  const pen = canvas.getContext('2d');
  pen.lineWidth = 5;
  pen.lineCap = pen.lineJoin = 'round';
  pen.strokeStyle = '#243a56';
  for (const path of JSON.parse(ink)) {
    if (!path.length) continue;
    pen.beginPath();
    const [x,y] = path[0];
    pen.moveTo(x*800,y*280);
    if (path.length === 1) pen.lineTo(x*800+0.1,y*280);
    for (const [a,b] of path.slice(1)) pen.lineTo(a*800,b*280);
    pen.stroke();
  }
  return canvas;
}

async function render(doc, course, d, token) {
  const row = doc.data();
  const item = element('article','');
  item.className = 'panel';
  let image, prompt, answer, owner, response;
  if (course === 'gept') {
    const entry = words.find(w => w.word === row.word);
    if (!entry || !row.image.startsWith('data:image/png;base64,')) throw Error();
    prompt = row.date + '　' + entry.meaning;
    answer = entry.word;
    owner = row.owner;
    image = new Image();
    image.src = row.image;
    image.alt = '孩子的英文筆跡';
  } else {
    const lesson = course === 'l3' ? weather : subjects;
    const index = Number(row.question.slice(1));
    if (row.question.startsWith('e')) [answer,prompt] = lesson.words[index];
    else [prompt,answer] = lesson.write[index];
    const detail = await d.getDocFromServer(d.doc(doc.ref,'private','answer'));
    if (!detail.exists()) throw Error();
    const data = detail.data();
    owner = data.owner;
    response = data.response;
    if (data.ink !== '[]') image = preview(data.ink);
  }
  item.append(element('h3',prompt),element('p',(names.get(owner)||'未命名裝置')+'　'+row.createdAt.toDate().toLocaleString('zh-TW')));
  if (image) {
    image.style.cssText = 'display:block;width:100%;max-width:600px;height:auto;background:white;border:1px solid #aac3bf;border-radius:8px';
    item.append(image);
  }
  if (response) item.append(element('p','鍵盤作答：'+response));
  const note = element('p','');
  note.setAttribute('role','status');
  item.append(element('p','參考答案：'+answer),note);
  const controls = [true,false].map(value => {
    const button = element('button',value?'確認答對':'確認寫錯');
    button.type = 'button';
    button.onclick = async () => {
      if (token !== revision || !parentId) return;
      controls.forEach(b => b.disabled = true);
      note.textContent = '正在儲存…';
      try {
        await d.updateDoc(doc.ref,{grade:value,reviewedAt:d.serverTimestamp()});
        row.grade = value;
        update();
      } catch {
        update();
        note.textContent += '　儲存失敗，請重新確認連線與權限。';
      }
    };
    return button;
  });
  function update() {
    note.textContent = row.grade === null ? '待家長確認' : row.grade ? '已確認答對' : '已確認寫錯';
    controls[0].disabled = row.grade === true;
    controls[1].disabled = row.grade === false;
  }
  item.append(...controls);
  update();
  return item;
}

async function refresh() {
  if (!parentId) return;
  const token = ++revision;
  const course = picker.value;
  list.replaceChildren();
  status.textContent = '正在讀取英文作答…';
  try {
    const {auth,db,d} = await context('parent');
    if (token !== revision || auth.currentUser?.uid !== parentId) return;
    const daily = course === 'gept';
    const collection = daily ? d.collection(db,'englishDailyInk') : d.collection(db,'schoolEnglish',course,'results');
    const snapshot = await d.getDocsFromServer(d.query(collection,d.orderBy('createdAt','desc'),d.limit(daily?30:100)));
    if (token !== revision) return;
    const docs = snapshot.docs.filter(doc => daily || /^[ef]/.test(doc.data().question)).slice(0,30);
    const items = await Promise.allSettled(docs.map(doc => render(doc,course,d,token)));
    if (token !== revision) return;
    const ready = items.filter(item => item.status === 'fulfilled');
    list.replaceChildren(...ready.map(item => item.value));
    status.textContent = '最近的英文作答共 '+ready.length+' 筆。'+(ready.length < docs.length?'部分作答無法讀取，請重新整理。':'');
  } catch {
    if (token === revision) status.textContent = '無法讀取，請確認家長權限、網路及 Firebase 規則。';
  }
}
document.getElementById('english-refresh').onclick = refresh;
picker.onchange = refresh;
window.addEventListener('hashchange', () => { if (location.hash === '#english-review') refresh(); });
