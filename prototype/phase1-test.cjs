// Run from the project root: node prototype/phase1-test.cjs
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require('playwright');
const url = pathToFileURL(path.join(__dirname, '..','index.html')).href;

// One blank page, entirely in memory. No real applicant data or external files.
function localPdf(name) {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Count 1 /Kids [3 0 R] >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << >> >>'
  ];
  let pdf = '%PDF-1.4\n';
  let offsets = '0000000000 65535 f \n';
  objects.forEach((obj, i) => {
    offsets += String(pdf.length).padStart(10, '0') + ' 00000 n \n';
    pdf += (i + 1) + ' 0 obj\n' + obj + '\nendobj\n';
  });
  const start = pdf.length;
  pdf += 'xref\n0 4\n' + offsets + 'trailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n' + start + '\n%%EOF\n';
  return { name, mimeType: 'application/pdf', buffer: Buffer.from(pdf) };
}

async function fit(page, label) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(overflow <= 1, label + ' overflow ' + overflow);
}

async function applyAndWithdraw(p, width) {
  const intro = 'Tôi muốn tham gia nhóm phân tích dữ liệu.';
  const file = localPdf('Hồ sơ nghiên cứu 2027.pdf');
  const input = p.locator('[name=intro]');
  const review = p.locator('#review');
  const dialog = p.locator('dialog[open]');
  const confirm = () => dialog.locator('[value=confirm]').click();
  const edit = '[data-go="edit/urban"]';
  const record = '[data-go="applications/urban"]';

  await p.goto(url+'?account=student');
  const row = p.locator('.feed [data-go="opportunities/urban"]');
  await row.focus();
  await p.keyboard.press('Enter');
  await p.waitForSelector('#apply');
  assert.equal(await p.locator('.list').isVisible(), width > 820);
  await fit(p, 'CH02 ' + width);
  await p.goBack();
  await p.waitForSelector('.feed [data-go="opportunities/urban"]:focus');
  await p.keyboard.press('Enter');
  await p.click('#apply');
  await input.fill(intro);
  await p.click('#cancel-app');
  await dialog.locator('[value=cancel]:focus').waitFor();
  await p.keyboard.press('Escape');
  await p.waitForSelector('#cancel-app:focus');
  assert.equal(await input.inputValue(),intro);
  await review.click();
  await p.waitForSelector('#cv-error:not(:empty)');
  assert.ok(await p.isHidden('#clear-cv'));
  assert.equal(await dialog.count(), 0);
  await p.setInputFiles('[name=cvFile]', file);
  await p.click('[data-language]');
  assert.equal(await p.locator('html').getAttribute('lang'), 'en');
  assert.equal(await input.inputValue(), intro);
  await fit(p, 'UT01 ' + width);
  await review.click();
  await dialog.locator('[value=cancel]:focus').waitFor();
  assert.equal(await dialog.locator('dt').count(),6);
  const summary = await dialog.innerText();
  assert.ok(summary.includes(file.name) && summary.includes(intro));
  await p.keyboard.press('Escape');
  await p.waitForSelector('#review:focus');
  assert.equal(await input.inputValue(), intro);
  await review.click();
  await confirm();
  await p.waitForSelector('#withdraw');
  const submitted = await p.innerText('main');
  const code = submitted.match(/UT-\d+/)?.[0];
  assert.ok(code && submitted.includes(file.name) && submitted.includes(intro));
  await p.reload();
  await p.waitForSelector(edit);
  const saved = await p.innerText('main');
  assert.ok(saved.includes(code) && saved.includes(file.name) && saved.includes(intro));
  await p.click(edit);
  assert.equal(await input.inputValue(), intro);
  const update = 'Nội dung đã cập nhật.';
  const replacement = localPdf('CV-2027-v2.pdf');
  await input.fill(update);
  await p.setInputFiles('[name=cvFile]', replacement);
  await review.click();
  await confirm();
  await p.waitForSelector('#withdraw');
  const changed = await p.innerText('main');
  assert.ok(changed.includes(update) && changed.includes(replacement.name) && changed.includes(code));
  await p.click('#withdraw');
  await dialog.locator('[value=cancel]:focus').waitFor();
  await p.keyboard.press('Escape');
  await p.waitForSelector('#withdraw:focus');
  await p.click('#withdraw');
  await confirm();
  await p.waitForSelector('#withdraw', { state: 'detached' });
  await p.reload();
  const withdrawn = await p.innerText('main');
  assert.match(withdrawn, /Đã rút|Withdrawn/i);
  assert.match(withdrawn, /Đã nộp|Submitted/i);
  assert.ok(withdrawn.includes(code));
  assert.equal(await p.locator(edit + ',#withdraw').count(), 0);
  await fit(p, 'UT03 ' + width);
  await p.click('main [data-go=applications]');
  await p.waitForSelector(record);
  assert.equal(await p.locator(record).count(), 1);
  await p.click(record);
  assert.ok((await p.innerText('main')).includes(code));
  for (const route of ['apply/urban','edit/urban']) {
    await p.goto(url + '#' + route);
    await p.reload();
    assert.equal(await p.locator('#review,[name=intro],#withdraw').count(), 0, route);
  }
}

async function denied(p, width) {
  for (const state of ['hidden', 'closed', 'paused', 'conflict', 'ineligible']) {
    for (const route of ['opportunities/urban', 'apply/urban']) {
      const target = url + '?state=' + state + '#' + route;
      // Start from a fresh document even when only the hash changes.
      await p.goto('about:blank');
      await p.goto(target);
      const content = await p.innerText('main');
      assert.ok(content.trim(), target);
      assert.equal(await p.locator('#apply:enabled,#review,[name=intro],[name=cvFile]').count(), 0, target);
      if (state === 'hidden') assert.doesNotMatch(content, /nghiên cứu dữ liệu đô thị/i);
      await fit(p, state + ' ' + route + ' ' + width);
    }
  }
}

async function edgeCases(p){
  await p.goto(url+'#apply/urban');
  await p.fill('[name=intro]','<test>'.repeat(400));
  await p.check('[name=cv]');
  await p.click('#review');
  const body=p.locator('dialog[open] .oh-confirm-body');
  assert.ok(await body.evaluate(el=>el.scrollHeight>el.clientHeight&&el.scrollTop===0));
  await p.keyboard.press('Shift+Tab');
  await body.evaluate(el=>el.scrollTop=el.scrollHeight);
  assert.ok(await p.locator('dialog[open]').evaluate(el=>
    el.querySelector('h2').getBoundingClientRect().top>=0&&el.querySelector('[value=confirm]').getBoundingClientRect().bottom<=innerHeight));
  await p.keyboard.press('Escape');
  await p.click('#cancel-app');
  await p.click('dialog[open] [value=confirm]');
  await p.waitForSelector('#apply');
  await p.click('#apply');
  assert.equal(await p.inputValue('[name=intro]'),'');
  await p.goto(url+'#applications');
  const edit='[data-go="edit/media"]';
  const save='dialog[open] [value=confirm]';
  await p.click('[data-go="applications/media"]');
  await p.click(edit);
  for(const file of [localPdf('bad.txt'),{...localPdf('big.pdf'),buffer:Buffer.alloc(10000001)}]){
    await p.setInputFiles('[name=cvFile]',file);
    await p.click('#review');
    assert.equal(await p.locator('dialog[open]').count(),0);
    assert.match(await p.innerText('#cv-status'),/vẫn được giữ/);
    assert.equal(await p.innerText('#clear-cv'),'Giữ CV trước');
    await p.click('#clear-cv');
    assert.equal(await p.innerText('#cv-error'),'');
    assert.match(await p.innerText('#cv-status'),/CV đã chọn/);
  }
  await p.setInputFiles('[name=cvFile]',localPdf('Hồ sơ & CV.pdf'));
  assert.match(await p.innerText('#cv-status'),/Hồ sơ & CV.pdf/);
  await p.evaluate(()=>Object.assign(studentDemo.applications[0],{intro:'Bản mới',version:2}));
  await p.click('#review');
  await p.waitForSelector(edit);
  assert.match(await p.innerText('main'),/Bản mới/);
  assert.match(await p.innerText('main'),/chưa được lưu/);
  await p.click(edit);
  await p.fill('[name=intro]','Bản đã sửa');
  await p.click('#review');
  await p.click(save);
  await p.waitForSelector(edit);
  assert.match(await p.innerText('main'),/Bản đã sửa/);
  await p.goBack();
  await p.waitForSelector('[name=applicationStatus]');
  await p.goto('about:blank');
  await p.goto(url+'#apply/summer');
  await p.click('#review');
  await p.click(save);
  await p.waitForSelector('#withdraw');
  assert.match(await p.innerText('main'),/Không đính kèm/);
  await p.goto(url+'?state=empty#applications/media');
  assert.equal(await p.locator('#withdraw').count(),0);
  await p.goto(url+'?state=declined#applications/green');
  assert.match(await p.innerText('main'),/Không được chọn/);
  assert.equal(await p.locator('#withdraw').count(),0);
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  try {
    for (const width of [360, 820, 821, 1110, 1111, 1280]) {
      for (const run of [applyAndWithdraw, denied, ...([360,1280].includes(width)?[edgeCases]:[])]) {
        const page = await browser.newPage({ viewport: {width, height: 800} });
        if(process.env.OH_PALETTE==='fresh'){
          await page.goto(url+'?account=student');
          await page.click('[data-palette-toggle]');
        }
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        page.setDefaultTimeout(4000);
        await run(page, width);
        assert.deepEqual(errors, []);
        await page.close();
      }
      console.log('Local PDF, history, reload, withdrawal, blocked routes OK', width);
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
