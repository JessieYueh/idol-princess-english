import {createHash} from 'node:crypto';

const hash = text => createHash('sha256').update(text.trim().replaceAll('\r\n','\n')).digest('hex');

// The initial console version preserved the family's original block ordering.
const baseline = '744271e60bdab2c8bf0aebdb31b73bd5d5832d205b0f5a35fd58f50825829eec';
const consoleBaseline = 'd42c4e9e243a1951172ed441dc129149b782d56f5aa79e0bf710ca67727ba1db';

export async function release({api,project,previous,desired,publish,checkHead}) {
  const name = 'projects/' + project + '/releases/cloud.firestore';
  const current = await api(name);
  const source = await api(current.rulesetName);
  if (source.source.files.length !== 1) throw Error('Unexpected live rules format');
  const live = hash(source.source.files[0].content);
  if (live === hash(desired) || (hash(desired) === baseline && live === consoleBaseline)) return 'Live rules verified';
  if (live !== hash(previous) && !(hash(previous) === baseline && live === consoleBaseline)) {
    throw Error('Unexpected live rules revision. Reconcile before publishing.');
  }
  if (!publish) return 'Previous revision verified. Read-only check.';
  await checkHead();
  const created = await api('projects/' + project + '/rulesets','POST',{
    source:{files:[{name:'firestore.rules',content:desired}]}
  });
  if (!created.name || (await api(name)).rulesetName !== current.rulesetName) {
    throw Error('Release changed during validation');
  }
  await checkHead();
  await api(name,'PATCH',{release:{name,rulesetName:created.name}});
  const active = await api(name);
  if (active.rulesetName !== created.name ||
      hash((await api(active.rulesetName)).source.files[0].content) !== hash(desired)) {
    throw Error('Production verification failed');
  }
  return 'Published and verified';
}
