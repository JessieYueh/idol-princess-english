import {context, signInParent} from '../../scripts/homework-cloud.js?v=runtime-config1';

export async function connect(lesson, receive, failed) {
  const {auth, db, d} = await context();
  const user = auth.currentUser;
  const allowed = () => window.homeworkAccessState === 'allowed' &&
    user?.isAnonymous && auth.currentUser?.uid === user.uid;
  if (!allowed()) throw Error('裝置尚未核准');
  const path = 'schoolEnglish/l' + lesson + '/results';
  const results = d.collection(db, path);
  const stop = d.onSnapshot(d.query(results, d.orderBy('createdAt', 'desc'), d.limit(300)),
    {includeMetadataChanges:true}, snapshot => {
      if (!allowed() || snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites) return;
      receive(snapshot.docs.map(doc => ({...doc.data(), id:doc.id})));
    }, failed);
  return {
    stop,
    async submit(record) {
      if (!allowed()) throw Error('裝置尚未核准');
      const ref = d.doc(results);
      record.remoteId = ref.id;
      const batch = d.writeBatch(db);
      batch.set(ref, {
        question:record.q.id, result:record.correct, grade:null, createdAt:d.serverTimestamp()
      });
      if (!record.q.options) {
        const ink = JSON.stringify(record.ink, (_, value) =>
          typeof value === 'number' ? Math.round(value * 10000) / 10000 : value);
        batch.set(d.doc(ref, 'private', 'answer'), {
          owner:user.uid, response:record.response, ink
        });
      }
      await batch.commit();
    },
    async parent() {
      const parent = await context('parent');
      if (!parent.auth.currentUser) await signInParent();
      if (!allowed()) throw Error('裝置尚未核准');
      return {
        async answer(id) {
          const doc = await d.getDocFromServer(d.doc(parent.db, path, id, 'private', 'answer'));
          if (!allowed() || !doc.exists()) throw Error('無法讀取答案');
          const {response, ink} = doc.data();
          const paths = JSON.parse(ink);
          if (!Array.isArray(paths) || !paths.every(line => Array.isArray(line) &&
            line.every(p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)))) {
            throw Error('筆跡格式錯誤');
          }
          return {response, paths};
        },
        async grade(id, grade) {
          if (!allowed()) throw Error('裝置尚未核准');
          await d.updateDoc(d.doc(parent.db, path, id), {grade, reviewedAt:d.serverTimestamp()});
        }
      };
    }
  };
}
