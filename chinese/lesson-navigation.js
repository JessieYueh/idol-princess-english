'use strict';
for (const select of document.querySelectorAll('select[data-lesson-jump]')) {
  const initial = select.value;
  window.addEventListener('pageshow', () => { select.value = initial; });
  select.addEventListener('change', () => {
    if (select.value && select.value !== initial) window.location.assign(select.value);
  });
}
