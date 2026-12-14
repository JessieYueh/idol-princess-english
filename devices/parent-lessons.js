'use strict';
(() => {
 const select=document.getElementById('parent-lesson');
 const frame=document.getElementById('parent-lesson-frame');
 const open=document.getElementById('parent-open-lesson');
 const panel=document.getElementById('parent-lesson-panel');
 const lesson=new URLSearchParams(location.search).get('lesson');
 if(Array.from(select.options).some(option=>option.value===lesson))select.value=lesson;
 open.onclick=()=>{
  const id=select.value;
  if(!/^nani-g5a-l(?:0[1-9]|1[01])$/.test(id)||panel.hidden)return;
  frame.src='../chinese/units/'+id+'/?view=parent-editor';
  frame.hidden=false;
 };
 new MutationObserver(()=>{
  if(panel.hidden){frame.removeAttribute('src');frame.hidden=true;}
 }).observe(panel,{attributes:true,attributeFilter:['hidden']});
})();