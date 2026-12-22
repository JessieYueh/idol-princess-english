export const attemptTime=row=>row.createdAt?.toMillis?.()??(Date.parse(row.time)||0);
const reviewTime=row=>row.reviewedAt?.toMillis?.()??row.reviewedLocalAt??attemptTime(row);
export const gradeLabel={pending:'待家長確認',correct:'已確認答對',wrong:'已確認寫錯'};

export function summarizeHandwriting(rows){
 const stats=new Map();
 for(const row of rows){
  if(!row.questionId)continue;
  let stat=stats.get(row.questionId);
  if(!stat)stats.set(row.questionId,stat={wrong:0,latest:null});
  if(row.grade==='wrong')stat.wrong++;
  if(row.grade!=='wrong'&&row.grade!=='correct')continue;
  const candidate={grade:row.grade,time:reviewTime(row),created:attemptTime(row),id:String(row.id??'')};
  const old=stat.latest;
  if(!old||candidate.time>old.time||(candidate.time===old.time&&
   (candidate.created>old.created||(candidate.created===old.created&&candidate.id>old.id))))stat.latest=candidate;
 }
 return stats;
}
export function mergeHandwriting(local,cloud){
 const synced=new Set(cloud.map(row=>row.id));
 return [...cloud,...local.filter(row=>!row.cloudId||!synced.has(row.cloudId))];
}

export function mergeSharedHandwriting(local,own,shared){
 const mirrored=new Map(shared.map(row=>[row.id,row]));
 const available=own.filter(row=>{
  const paired=mirrored.get(row.reviewKey);
  if(!paired)return true;
  // On regrading, listeners may briefly carry different revisions of one attempt.
  if(reviewTime(row)>reviewTime(paired)&&row.grade!=='pending'){
   mirrored.set(row.reviewKey,{...row,id:row.reviewKey});
  }
  return false;
 });
 const ownIds=new Set(own.map(row=>row.id));
 return [...mirrored.values(),...available,...local.filter(row=>!ownIds.has(row.cloudId)&&!mirrored.has(row.reviewKey))];
}
