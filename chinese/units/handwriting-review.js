'use strict';
// Pilot: on-device comparison against a small set of stroke templates.
// Stroke medians: Hanzi Writer Data 2.0.1 / Make Me a Hanzi (Arphic Public License).
// See nani-g5a-l07/handwriting-pilot-LICENSE.txt.
(()=>{
 const templates={"設":[[[299,807],[379,762],[410,723]],[[62,553],[90,545],[128,546],[378,599],[409,602],[438,596]],[[243,462],[281,459],[357,479],[413,483]],[[235,353],[297,351],[373,372],[412,370]],[[164,237],[192,217],[197,207],[244,35]],[[220,235],[241,230],[338,259],[374,256],[395,234],[393,224],[371,158],[344,139]],[[253,80],[271,98],[334,113],[399,113]],[[521,724],[548,706],[557,677],[557,621],[547,558],[530,512],[510,482],[490,461],[465,447]],[[572,721],[597,713],[677,745],[709,743],[723,729],[709,671],[706,612],[708,571],[720,538],[742,523],[766,518],[855,533],[889,528]],[[543,364],[597,373],[686,410],[706,403],[723,384],[697,265],[667,202],[632,151],[564,101],[497,75],[444,63]],[[473,330],[531,300],[683,149],[798,66],[854,52],[1008,38]]],"投":[[[123,524],[146,520],[195,525],[352,578],[412,585]],[[274,798],[290,790],[321,758],[310,619],[305,109],[298,78],[282,47],[182,91],[180,98],[169,98]],[[55,252],[105,248],[221,340],[394,464]],[[507,719],[535,703],[544,677],[544,601],[535,543],[496,468],[463,432],[432,409]],[[573,685],[588,703],[669,734],[714,736],[729,720],[713,663],[706,605],[705,564],[714,532],[731,516],[759,507],[819,507],[857,518],[899,511]],[[492,376],[560,376],[669,408],[710,403],[722,394],[701,322],[674,261],[639,202],[602,161],[507,100],[431,76],[395,73]],[[463,318],[515,292],[648,154],[714,99],[772,61],[794,51],[971,32]]],"計":[[[345,824],[440,775],[469,734]],[[97,583],[161,574],[400,629],[444,636],[486,630]],[[271,493],[332,492],[401,513],[457,520]],[[287,397],[323,393],[407,414],[449,415]],[[198,290],[230,264],[275,95]],[[258,288],[270,279],[383,314],[422,312],[443,289],[441,280],[420,226],[393,210]],[[290,147],[302,162],[385,183],[443,179]],[[521,461],[579,457],[686,481],[881,513],[964,498]],[[666,828],[692,821],[729,786],[718,569],[711,-30]]],"圓":[[[175,765],[198,740],[210,716],[218,654],[209,263],[186,57],[192,-2]],[[242,743],[264,729],[447,763],[731,796],[765,784],[786,763],[796,748],[791,657],[796,413],[812,130],[810,78],[797,31],[804,-37]],[[334,687],[364,660],[396,548]],[[387,682],[408,678],[557,713],[577,710],[599,686],[578,635],[557,625]],[[410,581],[419,574],[544,597],[603,592]],[[331,518],[354,493],[358,478],[357,316],[352,291],[357,232]],[[379,502],[389,494],[569,534],[590,528],[613,507],[618,499],[613,415],[617,333],[610,242]],[[384,409],[389,419],[480,438],[533,437]],[[383,333],[391,344],[476,360],[518,366],[537,361]],[[378,246],[391,258],[403,255],[443,266],[547,278],[567,282],[579,292]],[[452,185],[425,183],[357,123],[292,90]],[[534,207],[616,156],[636,120]],[[222,15],[245,31],[655,63],[743,61]]],"弧":[[[168,687],[208,686],[304,717],[332,717],[356,695],[355,686],[328,599],[305,585]],[[200,540],[219,532],[299,556],[356,554]],[[145,556],[172,529],[177,508],[158,383],[184,379],[283,392],[304,386],[322,368],[325,353],[292,176],[261,95],[245,76],[217,59],[135,115]],[[780,767],[706,767],[635,707],[528,646],[526,636]],[[449,658],[479,631],[487,607],[480,438],[464,326],[449,257],[403,134],[353,47],[323,10]],[[554,639],[582,625],[599,602],[603,385],[583,140],[587,104],[634,115],[695,152],[709,171]],[[687,240],[754,159],[769,111]],[[637,567],[671,528],[688,482],[745,370],[794,286],[845,218],[883,194],[995,150]]],"狐":[[[311,761],[337,716],[268,590],[167,477],[75,414]],[[129,683],[148,659],[187,638],[229,600],[268,540],[295,448],[308,330],[298,174],[284,108],[269,79],[250,60],[151,112]],[[262,456],[255,394],[204,313],[113,211],[38,155]],[[772,738],[699,746],[606,685],[509,645],[505,635]],[[432,658],[453,643],[469,618],[468,479],[452,347],[433,275],[408,211],[370,136],[342,100]],[[546,637],[576,620],[586,601],[590,432],[568,146],[574,110],[612,121],[671,165],[701,178]],[[667,254],[755,161],[767,120]],[[614,559],[623,558],[652,525],[671,484],[750,358],[840,247],[910,216],[983,197]]]};
 const pilot=new Set(['設計','圓弧']);
 function resample(line){
  const lengths=[0];
  for(let i=1;i<line.length;i++)lengths.push(lengths[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));
  const total=lengths.at(-1);
  if(!total)return Array.from({length:12},()=>line[0]);
  let i=1;
  return Array.from({length:12},(_,k)=>{const d=k*total/11;while(i<line.length-1&&lengths[i]<d)i++;const t=(d-lengths[i-1])/(lengths[i]-lengths[i-1]||1);return line[i-1].map((v,j)=>v+t*(line[i][j]-v))});
 }
 function normalize(strokes){
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
  for(const line of strokes)for(const [x,y] of line){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
  const scale=Math.max(r-l,b-t);
  if(!Number.isFinite(scale)||scale<=0)return [];
  return strokes.map(line=>resample(line.map(([x,y])=>[(x-(l+r)/2)/scale,(y-(t+b)/2)/scale])));
 }
 const sample=Object.entries(templates).map(([char,strokes])=>[char,normalize(strokes.map(line=>line.map(([x,y])=>[x,-y])))]);
 // Compare ink geometry in both directions, so extra ink and missing parts
 // matter even when the writer joins, splits, or reorders strokes.
 function segments(lines){
  return lines.flatMap(line=>line.slice(1).map(([x,y],i)=>{
   const [a,b]=line[i], dx=x-a, dy=y-b;
   return [a,b,dx,dy,dx*dx+dy*dy];
  }));
 }
 const shapes=sample.map(([char,lines])=>({char,points:lines.flat(),edges:segments(lines)}));
 function distance(points,edges){
  let sum=0;
  for(const [x,y] of points){
   let best=Infinity;
   for(const [a,b,dx,dy,len] of edges){
    const u=len?Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/len)):0;
    best=Math.min(best,(x-a-u*dx)**2+(y-b-u*dy)**2);
   }
   sum+=best;
  }
  return Math.sqrt(sum/points.length);
 }
 function classify(strokes){
  const ink=normalize(strokes);
  if(!ink.length)return '';
  const points=ink.flat(),edges=segments(ink);
  const scores=shapes.map(ref=>{
   const extra=distance(points,ref.edges),missing=distance(ref.points,edges);
   return {char:ref.char,score:(extra+missing)/2,extra,missing};
  }).sort((a,b)=>a.score-b.score);
  const [best,other]=scores;
  return best.score<=.072&&best.extra<=.10&&best.missing<=.085&&other.score-best.score>=.010&&best.score<=other.score*.78?best.char:'';
 }
 function recognize(strokes,expected){
  if(!pilot.has(expected))return {status:'unavailable'};
  const cells=[[],[]];
  for(const line of strokes){
   if(line.length<2)continue;
   let left=Infinity,right=-Infinity;
   for(const [x] of line){left=Math.min(left,x);right=Math.max(right,x)}
   const col=(left+right)/2<260?0:1;
   if((col===0&&right>282)||(col===1&&left<238))return {status:'uncertain'};
   cells[col].push(line);
  }
  const chars=cells.map(classify);
  if(chars.some(char=>!char))return {status:'uncertain'};
  const text=chars.join('');
  return {status:text===expected?'match':'different',text};
 }
 // Reviewed samples stay on the device. A resemblance is a hint, not a grade.
 function inkSignature(imageData,width,height,n){
  const result=[],cols=n<=2?n:Math.ceil(n/2),rows=Math.ceil(n/cols);
  const step=Math.min(width/cols,height/rows);
  for(let i=0;i<n;i++){
   const left=Math.round((i%cols)*step),right=Math.round((i%cols+1)*step);
   const top=Math.round(Math.floor(i/cols)*step),bottom=Math.round((Math.floor(i/cols)+1)*step);
   const points=[];let l=width,r=0,t=height,b=0;
   for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
    const k=(y*width+x)*4;
    if(imageData[k+3]<80||imageData[k+2]-imageData[k+1]<17||imageData[k]-imageData[k+1]<8||imageData[k+1]>165)continue;
    points.push([x,y]);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
   }
   if(points.length<8||Math.max(r-l,b-t)<6)return null;
   const scale=Math.max(r-l,b-t),mask=new Set();
   for(const [x,y] of points){
    const gx=Math.round(16+30*(x-(l+r)/2)/scale),gy=Math.round(16+30*(y-(t+b)/2)/scale);
    mask.add(gy*32+gx);
   }
   result.push(Array.from(mask,k=>[k%32,k>>5]));
  }
  return result;
 }
 async function signature(blob,n){
  const url=URL.createObjectURL(blob);
  try{
   const img=await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=url});
   const canvas=document.createElement('canvas');canvas.width=160;canvas.height=160;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,160,160);
   return inkSignature(ctx.getImageData(0,0,160,160).data,160,160,n);
  } finally {URL.revokeObjectURL(url)}
 }
 function maskDistance(a,b){
  function oneWay(a,b){
   let sum=0;
   for(const [x,y] of a){let min=64;
    for(const [u,v] of b){const d=(x-u)**2+(y-v)**2;if(d<min)min=d;if(!min)break}
    sum+=min;
   }
   return Math.sqrt(sum/a.length)/30;
  }
  return (oneWay(a,b)+oneWay(b,a))/2;
 }
 function reviewedDistance(a,b){
  if(!a||!b)return Infinity;
  if(a.length!==b.length||!a.length)return Infinity;
  return Math.max(...a.map((cell,i)=>maskDistance(cell,b[i])));
 }
 const reviewedSignatures=new Map();
 async function reviewedSignature(attempt,n){
  const key=attempt.id;
  if(key==null)return signature(attempt.image,n);
  if(reviewedSignatures.has(key))return reviewedSignatures.get(key);
  const ink=await signature(attempt.image,n);
  if(reviewedSignatures.size>=256)reviewedSignatures.delete(reviewedSignatures.keys().next().value);
  reviewedSignatures.set(key,ink);
  return ink;
 }
 async function compareReviewed(image,expected,attempts,questionId){
  const n=Array.from(expected).length;
  if(!n||n>6)return null;
  const examples=attempts.filter(a=>a.questionId===questionId&&a.expected===expected&&
   (a.grade==='correct'||a.grade==='wrong')&&a.image);
  if(!examples.length)return null;
  const current=await signature(image,n);if(!current)return null;
  let correct=Infinity,wrong=Infinity;
  for(const a of examples){
   try{
    const d=reviewedDistance(current,await reviewedSignature(a,n));
    if(a.grade==='correct')correct=Math.min(correct,d);
    else wrong=Math.min(wrong,d);
   }catch{/* Skip an unreadable historical image. */}
  }
  if(wrong<=.080&&wrong-correct<.025)return {status:'reviewed-conflict'};
  return correct<=.080&&wrong-correct>=.025?{status:'reviewed-similar'}:null;
 }
 window.lessonHandwritingPilot={recognize,compareReviewed,supports:word=>pilot.has(word)};
})();
