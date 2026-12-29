// From the project root: node prototype/search-test.cjs
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const {chromium} = require('playwright');
const url = pathToFileURL(path.join(__dirname, '..','index.html')).href;
const unit = 'Viện Khoa học Sức khỏe';
const list = page => page.locator('.list [data-go]').evaluateAll(
  rows => rows.map(row => row.dataset.go.split('/')[1])
);
const field = name => '#filters [name="' + name + '"]';
const select = (page, name, index) => page.selectOption(field(name), {index});
const fit = async (page, stage) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(overflow <= 1, stage + ' overflow ' + overflow);
};

async function verifySelectSpacing(page, stage) {
  const clipped=await page.locator('.job-query-bar select').evaluateAll(async selects=>{
    await document.fonts.ready;
    const ctx=document.createElement('canvas').getContext('2d');
    return selects.flatMap(el=>{
      const style=getComputedStyle(el);
      ctx.font=style.font;
      const available=el.clientWidth-parseFloat(style.paddingInlineStart)-parseFloat(style.paddingInlineEnd);
      return [...el.options].map(opt=>opt.text).filter(text=>ctx.measureText(text).width>available+1);
    });
  });
  assert.deepEqual(clipped,[],stage+' selected value must fit before the arrow');
}

async function verifyItems(page, lang, width) {
  await page.goto(url+'?lang='+lang+'#items');
  await page.waitForSelector('#item-filters');
  await verifySelectSpacing(page,'Items '+lang+width);
  assert.deepEqual(await list(page),['lamp','book','economics','calculator']);
  await page.selectOption('[name=kind]',{index:3});
  await page.selectOption('[name=group]',{index:3});
  await page.fill('[name=item]','thong ke');
  assert.deepEqual(await list(page),['calculator']);
  await page.press('[name=item]','Enter');
  await page.waitForSelector('.list button:focus');
  await page.keyboard.press('Enter');
  await page.waitForSelector('.detail h2:focus');
  await fit(page,'DO02 '+lang+width);
  assert.match(await page.title(),/Máy tính cầm tay/);
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true}));
  await page.click('#share');
  assert.equal(await page.inputValue('.share input'),url+'#items/calculator');
  await fit(page,'DO02 copy '+lang+width);
  await page.click('#back');
  await page.waitForSelector('.list button:focus');
  assert.equal(await page.inputValue('[name=item]'),'thong ke');
  assert.deepEqual(await list(page),['calculator']);
  await page.selectOption('[name=group]',{index:2});
  await page.waitForSelector('#no-results .oh-meta');
  await page.click('#no-results button');
  await page.waitForSelector('.list button:focus');
  assert.equal(await page.inputValue('[name=item]'),'thong ke');
  assert.deepEqual(await list(page),['book','calculator']);
  assert.equal(await page.locator('.list .oh-match').count(),2);
  assert.match(await page.locator('.list .oh-match').first().innerText(),/Thống kê/);
  await page.goBack();
  await page.waitForSelector('#no-results button:focus');
  assert.ok(await page.isVisible('#clear-items'));
  await page.click('#clear-items');
  assert.ok(await page.isHidden('#clear-items'));
  assert.deepEqual(await list(page),['lamp','book','economics','calculator']);
  await fit(page,'DO01 '+lang+width);
}
async function verifyFilters(page, lang, width) {
  const stage = lang + ' ' + width;
  await page.goto(url + '?lang=' + lang + '#opportunities');
  await page.waitForSelector('#filters');
  assert.equal((await list(page)).length, 9);
  await fit(page, stage);
  assert.ok(await page.isHidden('#clear'));
  await select(page, 'category', 1);
  assert.ok(await page.isVisible('#clear'));
  assert.ok(await page.isVisible('select.chosen[name=category]'));
  await select(page, 'sort', 1);
  await verifySelectSpacing(page,stage);
  assert.deepEqual(await list(page), ['climate', 'urban', 'ai']);
  await page.click('#filter-more');
  await page.check('[name=categories][value=internship]');
  assert.deepEqual(await list(page), ['design', 'climate', 'urban', 'ai', 'media']);
  await page.selectOption(field('org'), unit);
  await select(page, 'audience', 1);
  await page.fill(field('from'), '2027-03-12');
  await page.fill(field('to'), '2027-03-17');
  await page.fill(field('q'), 'suc khoe');
  // Both boundary days count. The keyword matches the unit even for the AI post.
  assert.deepEqual(await list(page), ['climate', 'ai']);
  assert.match(await page.innerText('#filter-apply'), /2/);
  assert.match(await page.innerText('#job-count'), /^2 /);
  await fit(page, stage + ' expanded');
  const other = lang === 'vi' ? 'en' : 'vi';
  await page.click('[data-language]');
  assert.equal(await page.getAttribute('html', 'lang'), other);
  assert.ok(await page.isVisible('#job-advanced'));
  assert.deepEqual(await list(page), ['climate', 'ai']);
  await page.click('#filter-apply');
  assert.ok(await page.isHidden('#job-advanced'));
  assert.ok((await page.innerText('#job-filter-summary')).includes(unit));
  await fit(page, stage + ' summary');

  // Use the keyboard so scroll restoration can be measured independently of a click.
  const row = '.list [data-go="opportunities/ai"]';
  await page.focus(row);
  await page.locator(row).evaluate(el => el.scrollIntoView({block:'center'}));
  const y = await page.evaluate(() => scrollY);
  if (width === 360) assert.ok(y > 0, 'Expected a scrolled list on mobile');
  await page.keyboard.press('Enter');
  await page.waitForSelector('.detail[data-id=ai]');
  await page.waitForSelector('.detail h2:focus');
  assert.equal(await page.isVisible('.list'), width > 820);
  if (lang === 'vi') await page.goBack();
  else await page.click('#back');
  await page.waitForSelector(row + ':focus');
  const after = await page.evaluate(() => scrollY);
  assert.ok(Math.abs(after - y) <= 1, stage + ' restored ' + after + ', expected ' + y);
  assert.deepEqual(await list(page), ['climate', 'ai']);
  assert.equal(await page.inputValue(field('q')), 'suc khoe');
  assert.equal(await page.inputValue(field('sort')), other === 'vi' ? 'Hạn gần nhất' : 'Deadline first');
  assert.ok(await page.isHidden('#job-advanced'));
  await page.click('#filter-more');
  assert.equal(await page.inputValue(field('org')), unit);
  assert.equal(await page.locator(field('audience')).evaluate(el => el.selectedIndex), 1);
  assert.equal(await page.inputValue(field('from')), '2027-03-12');
  assert.equal(await page.inputValue(field('to')), '2027-03-17');
  assert.deepEqual(await page.locator('[name=categories]:checked').evaluateAll(
    nodes => nodes.map(node => node.value)), ['research', 'internship']);

  await page.click('#filter-more');
  await page.click('#remove-org');
  await page.waitForSelector('#remove-audience:focus');
  assert.equal(await page.locator(field('org')).evaluate(el=>el.selectedIndex),0);
  await page.click('#remove-category-internship');
  assert.equal(await page.locator(field('category')).evaluate(el=>el.selectedIndex),1);
  assert.equal(await page.inputValue(field('q')), 'suc khoe');
  assert.deepEqual(await list(page), ['climate', 'ai']);
  await page.click('#filter-more');
  await page.fill(field('to'), '2027-03-11');
  const error = page.locator('#job-range-error');
  assert.ok((await error.innerText()).length);
  assert.equal(await page.getAttribute(field('to'), 'aria-invalid'), 'true');
  assert.equal(await page.getAttribute(field('to'), 'aria-describedby'), 'job-range-error');
  assert.equal(await page.locator('#no-results,.list').count(), 0);
  await page.click('#filter-apply');
  await page.waitForSelector(field('to') + ':focus');
  await page.fill(field('to'), '2027-03-12');
  assert.equal(await error.textContent(), '');
  assert.deepEqual(await list(page), ['climate']);
  await select(page, 'audience', 2);
  await page.waitForSelector('#no-results button');
  await page.click('#no-results button');
  await page.waitForSelector('.list button:focus');
  assert.equal(await page.inputValue(field('q')), 'suc khoe');
  assert.equal(await page.locator(field('sort')).evaluate(el=>el.selectedIndex),1);
  assert.ok((await list(page)).length>=2);
  await page.goBack();
  await page.waitForSelector('#no-results button:focus');
  assert.equal(await page.locator(field('audience')).evaluate(el=>el.selectedIndex),2);
  await page.click('#clear');
  await page.waitForSelector(field('q') + ':focus');
  assert.equal(await page.inputValue(field('q')), '');
  assert.equal((await list(page)).length, 9);
  assert.equal(await page.inputValue(field('sort')), other === 'vi' ? 'Mới nhất' : 'Newest');
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage({timezoneId: 'America/Los_Angeles'});
    if(process.env.OH_PALETTE==='fresh'){
      await page.goto(url+'?account=student');
      await page.click('[data-palette-toggle]');
    }
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const width of [360, 620, 621, 820, 821, 1110, 1111, 1280]) {
      await page.setViewportSize({width, height: 720});
      for (const lang of ['vi', 'en']) {
        await verifyFilters(page, lang, width);
        await verifyItems(page, lang, width);
      }
      console.log('CH01 / CH02 / DO01 / DO02 VI + EN', width, 'OK');
    }
    await page.goto(url + '?state=ineligible#opportunities');
    await page.click('#filter-more');
    for (const audience of [2, 3]) {
      await select(page, 'audience', audience);
      assert.deepEqual(await list(page), ['urban', 'tour', 'media', 'green']);
    }
    await page.click('#clear');
    await page.fill(field('q'), 'xe buyt');
    assert.deepEqual(await list(page), ['urban']);
    await page.fill(field('q'), 'Đô THỊ');
    assert.deepEqual(await list(page), ['urban', 'summer']);
    for (const state of ['hidden', 'closed', 'paused']) {
      await page.goto(url + '?state=' + state + '#opportunities');
      await page.fill(field('q'), 'xe buyt');
      await page.waitForSelector('#no-results');
      assert.equal(await page.locator('.detail').count(), 0);
    }
    assert.deepEqual(errors, []);
    console.log('Audience, accents, description, visibility, deadlines and history OK');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
