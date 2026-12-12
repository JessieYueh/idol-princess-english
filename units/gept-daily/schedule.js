const dayMs=86400000;
const format=new Intl.DateTimeFormat('en',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'});
export const PER_DAY=5;
export function taipeiDate(date=new Date()) {
 const fields=Object.fromEntries(format.formatToParts(date).map(x=>[x.type,x.value]));
 return [fields.year,fields.month,fields.day].join('-');
}
export function indexOfDate(date) {
 if(typeof date !== 'string' || !/^20\d{2}-\d{2}-\d{2}$/.test(date)) return NaN;
 const ms=Date.parse(date+'T00:00:00Z');
 return Number.isFinite(ms)&&new Date(ms).toISOString().startsWith(date+'T') ? ms/dayMs : NaN;
}
export function offsetDate(date,days) {return new Date((indexOfDate(date)+days)*dayMs).toISOString().slice(0,10);}
export function dailyIndex(start,today) {return indexOfDate(today)-indexOfDate(start);}
export function groupFor(bank,index) {
 if(!Number.isInteger(index)||index<0)return [];
 return bank.slice(index*PER_DAY,(index+1)*PER_DAY);
}
export function optionsFor(group,word) {
 const choices=group.filter(x=>x.word!==word.word).slice(0,3);
 const position=[...word.word].reduce((a,b)=>a+b.charCodeAt(0),0)%(choices.length+1);
 choices.splice(position,0,word);
 return choices;
}
