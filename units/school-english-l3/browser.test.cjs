// NODE_PATH must include playwright-core. Serve the repository over loopback.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { test, before, after } = require('node:test');
const path = require('node:path');
const fs = require('node:fs');

const base = process.env.LESSON_TEST_ORIGIN || 'http://127.0.0.1:8763';
const output = process.env.LESSON_TEST_OUTPUT;
const root = path.resolve(__dirname, '../..');
let browser;
before(async () => {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium' });
});
after(async () => { await browser?.close(); });

async function pageFor(n, width, height, options = {}) {
  const context = await browser.newContext({viewport: {width, height}, hasTouch: true});
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== new URL(base).origin) return route.abort();
    if (!options.realGate && url.pathname.endsWith('/scripts/homework-access.js')) {
      return route.fulfill({contentType: 'application/javascript', body: 'document.addEventListener("DOMContentLoaded", () => { delete document.documentElement.dataset.homeworkCheck; const loading = document.getElementById("homework-loading"); if (loading) loading.hidden = true; });'});
    }

    if (options.brokenImage && url.pathname.endsWith('/images/sunny.webp')) return route.abort();
    return route.continue();
  });
  if (options.fallbackAudio) await context.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', {value: null});
  });
  if (options.speech) {
    await context.addInitScript(() => {
      window.calls = [];
      Object.defineProperty(window, 'speechSynthesis', {value: {
        getVoices: () => [{lang: 'en-US', name: 'Test Enhanced'}],
        cancel() {},
        speak(utterance) {
          window.calls.push({text: utterance.text, rate: utterance.rate, lang: utterance.lang, start: performance.now()});
          setTimeout(() => utterance.onend(), 10);
        },
      }});
      window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    });
  }
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const url = new URL('/units/school-english-l'+n+'/', base).href;
  assert.equal((await page.goto(url)).status(), 200);
  await page.locator('#cards .word-card').last().waitFor({state: options.realGate ? 'attached' : 'visible'});
  return {page, context, errors};
}

async function drawPen(page) {
  const cdp = await page.context().newCDPSession(page);
  const box = await page.locator('#ink').boundingBox();
  const x = box.x + 18;
  const y = box.y + 20;
  await cdp.send('Input.dispatchMouseEvent', {type:'mousePressed', x, y, button:'left', buttons:1, clickCount:1, pointerType:'pen'});
  await cdp.send('Input.dispatchMouseEvent', {type:'mouseMoved', x:x+60, y:y+27, button:'left', buttons:1, pointerType:'pen'});
  await cdp.send('Input.dispatchMouseEvent', {type:'mouseReleased', x:x+60, y:y+27, button:'left', buttons:0, clickCount:1, pointerType:'pen'});
}
async function pixelCount(page) {
  return page.locator('#ink').evaluate(c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data.filter((v,i) => i % 4 === 3 && v > 0).length);
}
async function screenshot(page, name) {
  if (output) await page.screenshot({path: path.join(output, name+'.png')});
}

for (const n of [3, 4]) {
  test('L'+n+' vocabulary, responsive layout, image paths, audio sequence and PDF', async () => {
    const {page,context,errors} = await pageFor(n, 390, 844, {speech:true});
    try {
      assert.equal(await page.locator('#cards .word-card').count(), n === 4 ? 10 : 8);
      assert.equal(await page.locator('#cards .hint').count(), n === 4 ? 10 : 8);
      assert.equal(await page.locator('#cards .translation').count(), n === 4 ? 10 : 8);
      await page.waitForFunction(() => Array.from(document.querySelectorAll('#cards img')).every(img => img.complete && img.naturalWidth));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
      if (n === 4) {
        for (const [word, kk] of [['phone','fon'],['teeth','tiθ']]) {
          const extra = page.locator('#word-' + word);
          assert.equal(await extra.locator('.kk-line').textContent(), 'KK [' + kk + ']');
          assert.deepEqual(await extra.locator('.chunk').allTextContents(), [word]);
        }
      }
      const card = page.locator('#cards .word-card').first();
      await card.getByRole('button',{name:'正常單字'}).click();
      await page.waitForFunction(() => window.calls.length === 1);
      await card.getByRole('button',{name:'慢速單字'}).click();
      await page.waitForFunction(() => window.calls.length === 2);
      await card.getByRole('button',{name:'播放例句'}).click();
      await page.waitForFunction(() => window.calls.length === 3);
      const calls = await page.evaluate(() => window.calls.slice());
      assert.equal(calls.length, 3);
      assert.equal(calls[0].text, n===3?'sunny':'art');
      assert.equal(calls[1].text, calls[0].text);
      assert.equal(calls[1].rate, calls[0].rate * 0.6);
      assert.equal(calls[2].rate, calls[0].rate * 0.6);
      assert.equal(calls[0].rate, 0.88);
      assert.equal(calls[0].lang, 'en-US');
      assert.ok(calls[2].text.split(' ').length > 3);
      const dialog = page.locator('.dialog-card').first();
      assert.equal(await dialog.locator('.translation').count(), 2);
      await dialog.getByRole('button',{name:'播放完整對話'}).click();
      await page.waitForFunction(() => window.calls.length === 5);
      assert.equal(await page.evaluate(() => window.calls[4].rate), calls[0].rate * 0.6);
      const gap = await page.evaluate(() => window.calls[4].start - window.calls[3].start);
      const originalUrl = page.url();
      await card.getByRole('button',{name:'單字音檔'}).click();
      assert.equal(page.url(), originalUrl);
      assert.equal(await page.evaluate(() => window.calls.at(-1).text), calls[0].text);
      assert.ok(gap >= 1500, 'dialogue gap: '+gap);
      await page.evaluate(() => window.scrollTo(0, 0));
      await screenshot(page, 'local-l'+n+'-phone');
      await page.setViewportSize({width:820,height:1180});
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
      await screenshot(page, 'local-l'+n+'-tablet');
      assert.ok(await page.getByRole('link',{name:'返回學習中心首頁'}).first().getAttribute('href')==='../../');
      const link = page.getByRole('link',{name:'下載 Goodnotes 複習筆記'});
      assert.equal(await link.getAttribute('href'), './goodnotes.pdf');
      if (process.env.LESSON_GENERATE_PDF === '1') {
        await page.evaluate(() => document.fonts.ready);
        await page.pdf({path:path.join(root,'units/school-english-l'+n+'/goodnotes.pdf'),preferCSSPageSize:true,printBackground:true});
      }
      const pdf = await page.request.get(new URL('./goodnotes.pdf', page.url()).href);
      assert.equal(pdf.status(), 200);
      assert.equal((await pdf.body()).subarray(0,5).toString(), '%PDF-');
      if (output && process.env.LESSON_GENERATE_PDF === '1') {
        fs.copyFileSync(path.join(root,'units/school-english-l'+n+'/goodnotes.pdf'), path.join(output,'lesson-'+n+'-goodnotes.pdf'));
      }
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  });

  test('L'+n+' dictation, six exam sections, pen, grading, retries and local persistence', async () => {
    const {page,context,errors} = await pageFor(n, 820, 1180, {speech:true});
    try {
      await page.locator('#word-group').selectOption('1');
      await page.locator('#word-mode').selectOption('audio');
      await page.locator('#start-words').click();
      assert.match(await page.locator('#question-number').textContent(), /1 \/ 3/);
      assert.equal(await page.locator('#response').inputValue(), '');
      assert.equal(await page.locator('#prompt img').count(), 0);
      assert.equal(await page.locator('#prompt').textContent(), '聽清楚後拼出單字');
      await page.locator('#hear').click();
      await page.waitForFunction(() => window.calls.length);
      assert.equal((await page.evaluate(() => window.calls)).length, 1);
      await page.locator('#word-mode').selectOption('picture');
      await page.locator('#start-words').click();
      assert.equal(await page.locator('#prompt img').getAttribute('alt'),'意象圖片');
      assert.equal(await page.locator('#response').inputValue(), '');

      await page.locator('#start-exam').click();
      const groups = new Set();
      let imageChoices = 0;
      let drew = false;
      for (let i = 0; i < 28; i++) {
        const heading = await page.locator('#question-heading').textContent();
        groups.add(heading[0]);
        const choices = page.locator('#choices button');
        if (await choices.count()) {
          assert.ok(await choices.count() >= 2);
          if (await choices.first().locator('img').count()) imageChoices++;
          await choices.first().click();
        } else if (!drew) {
          await page.locator('#ink').scrollIntoViewIfNeeded();
          await drawPen(page);
          assert.ok(await pixelCount(page) > 0, 'pen rendered pixels');
          await page.locator('#undo').click();
          assert.equal(await pixelCount(page), 0);
          await page.locator('#redo').click();
          assert.ok(await pixelCount(page) > 0);
          await page.locator('#clear').click();
          assert.equal(await pixelCount(page), 0);
          await drawPen(page);
          assert.ok(await pixelCount(page) > 0);
          await screenshot(page, 'local-l'+n+'-pen');
          drew = true;
        } else {
          await page.locator('#response').fill('example test answer');
        }
        await page.locator('#submit').click();
        assert.match(await page.locator('#feedback').textContent(), /已交卷此題/);
        await page.locator('#next').click();
      }
      assert.deepEqual([...groups], ['A','B','C','D','E','F']);
      assert.equal(imageChoices, 6);
      const result = page.locator('#attempts summary').first();
      assert.match(await result.textContent(), /\/100.*聽力.*\/50.*讀寫.*\/50.*待批改/);
      assert.equal(await page.locator('#attempts .review-row').count(),28);
      assert.ok(await page.locator('#attempts canvas').count());
      await page.getByRole('button',{name:'批改為正確',exact:true}).first().click();
      await page.getByRole('button',{name:'列入錯題',exact:true}).nth(1).click();
      await screenshot(page, 'local-l'+n+'-grading');
      const saved = await result.textContent();
      await page.reload();
      assert.equal(await result.textContent(),saved);
      assert.match(await page.locator('#word-progress').textContent(),/8 \/ 8/);
      await page.locator('#retry').click();
      assert.equal(await page.locator('#question-heading').textContent(),'錯題重練');
      assert.deepEqual(errors, []);
      const other = await context.newPage();
      await other.goto(new URL('/units/school-english-l'+(n===3?4:3)+'/',base).href);
      await other.locator('#cards .word-card').last().waitFor();
      assert.match(await other.locator('#word-progress').textContent(),/0 \/ 8/);
    } finally { await context.close(); }
  });
}

test('Broken lesson image uses a visible fallback; original access gate still mounts', async () => {
  const {page,context} = await pageFor(3,390,844,{brokenImage:true});
  try { assert.equal(await page.locator('#word-sunny .meaning-picture').textContent(), '☀️'); }
  finally { await context.close(); }
  const protectedPage = await pageFor(3,390,844,{realGate:true});
  try { assert.ok(await protectedPage.page.locator('#homework-access').isVisible()); }
  finally { await protectedPage.context.close(); }
});

test('Homepage has direct links for both lessons', async () => {
  const {page,context} = await pageFor(3,390,844);
  try {
    await page.goto(base);
    for (const n of [3,4]) assert.equal(await page.locator('a[href="./units/school-english-l'+n+'/"]').count(),1);
    await page.locator('a[href="./units/school-english-l3/"]').click();
    assert.ok(page.url().endsWith('/units/school-english-l3/'));
  } finally { await context.close(); }
});


test('Chromium decodes word and example fallback audio without device speech', async () => {
  const {page,context} = await pageFor(3,390,844,{fallbackAudio:true});
  try {
    const sunny = page.locator('#word-sunny');
    const elapsed = await sunny.evaluate(async card => {
      const audio = document.getElementById("audio");
      const durations = [];
      for (const name of ["正常單字", "慢速單字 0.6×", "更慢 0.5×"]) {
        const ended = new Promise(resolve => audio.addEventListener("ended", resolve, {once:true}));
        const playing = new Promise(resolve => audio.addEventListener("playing", resolve, {once:true}));
        Array.from(card.querySelectorAll("button")).find(b => b.textContent === name).click();
        const start = await playing;
        durations.push((await ended).timeStamp - start.timeStamp);
      }
      return durations;
    });
    console.log("normal and slow ms", elapsed);
    assert.ok(elapsed[1] > elapsed[0] * 1.45 && elapsed[2] > elapsed[1]);

    assert.equal(await page.locator('#audio').evaluate(audio => audio.playbackRate), 0.5);
    await sunny.getByRole('button',{name:'播放例句'}).click();
    await page.waitForFunction(() => {
      const audio = document.getElementById('audio');
      return audio.playbackRate === 0.6 && audio.currentSrc.includes('phrase-') && audio.currentTime > 0.05;
    });
  } finally { await context.close(); }
});
