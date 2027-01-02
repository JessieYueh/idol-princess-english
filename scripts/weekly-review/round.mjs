// Only a successful server commit marks an attempt as submitted.
export function tally(round){
 return {correct:round.filter(x=>x.result===true).length,
  pending:round.filter(x=>x.result===null&&x.synced).length,
  ungraded:round.filter(x=>x.result===null&&!x.synced).length,
  local:round.filter(x=>!x.synced).length};
}
export function resultLabel({result,synced}){
 if(result===null)return synced?'待家長批改':'本機作答（未送家長、未同步）';
 return (result?'答對':'需重練')+(synced?'':'（本機練習，未同步）');
}
export function roundSummary(round){
 const a=tally(round);
 return a.correct+' / '+round.length+'（待批 '+a.pending+'；本機未批 '+a.ungraded+'；未同步 '+a.local+'）';
}
