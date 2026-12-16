import {context} from './homework-cloud.js?v=runtime-config1';

export async function childSession() {
  const session = await context();
  const user = session.auth.currentUser;
  if (window.homeworkAccessState !== 'allowed' || !user?.isAnonymous) throw Error('請先核准這台裝置');
  return {...session, uid:user.uid};
}

export async function uploadSchool(lesson, record, persist) {
  const {db, d, uid} = await childSession();
  const results = d.collection(db, 'schoolEnglish', 'l' + lesson, 'results');
  const ref = record.remoteId ? d.doc(results, record.remoteId) : d.doc(results);
  record.remoteId = ref.id;
  persist();
  await d.runTransaction(db, async transaction => {
    const existing = await transaction.get(ref);
    if (existing.exists()) {
      if (existing.data().question !== record.q.id) throw Error('題目不符');
      return;
    }
    transaction.set(ref, {
      question:record.q.id, result:record.correct, grade:null, createdAt:d.serverTimestamp()
    });
    if (!record.q.options) {
      const ink = JSON.stringify(record.ink, (_, value) =>
        typeof value === 'number' ? Math.round(value * 10000) / 10000 : value);
      transaction.set(d.doc(ref, 'private', 'answer'), {owner:uid, response:record.response, ink});
    }
  });
}

export async function uploadDaily(date, word, image) {
  const {db, d, uid} = await childSession();
  const bytes = new TextEncoder().encode([uid,date,word,image].join('|'));
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const id = Array.from(hash, value => value.toString(16).padStart(2, '0')).join('');
  const ref = d.doc(db, 'englishDailyInk', uid + '_' + id);
  await d.runTransaction(db, async transaction => {
    if ((await transaction.get(ref)).exists()) return;
    transaction.set(ref, {owner:uid, date, word, image, grade:null, createdAt:d.serverTimestamp()});
  });
  return ref.id;
}

export async function watchDaily(id, receive, failed) {
  const {db, d, uid} = await childSession();
  if (!id.startsWith(uid + '_')) throw Error('裝置不符');
  return d.onSnapshot(d.doc(db, 'englishDailyInk', id), {includeMetadataChanges:true}, doc => {
    if (!doc.metadata.fromCache && doc.exists() && window.homeworkAccessState === 'allowed') {
      receive(doc.data().grade);
    }
  }, failed);
}
