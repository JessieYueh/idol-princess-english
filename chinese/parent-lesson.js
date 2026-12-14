'use strict';
(() => {
 if(new URLSearchParams(location.search).get('view')!=='parent-editor'||window.parent===window)return;
 document.documentElement.dataset.parentEditor='';
 const editor=document.getElementById('lesson-parent-settings');
 const review=document.getElementById('handwritingReview');
 editor.open=true;
 editor.querySelector('summary').textContent='字詞與例句設定';
 editor.append(review);
})();