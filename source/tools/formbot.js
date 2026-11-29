// проверка защиты формы: человек, ловушка, слишком быстро, отправка на адрес, ошибка отправки, Tab мимо ловушки
const { chromium } = require('playwright');
const BASE = 'http://localhost:8790/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const out = {};
  const open = async (q = '', cookie) => {
    const ctx = await b.newContext({ viewport: { width: 1262, height: 669 } });
    if (cookie) await ctx.addCookies([{ name: '_ym_uid', value: cookie, url: BASE }]);
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(BASE + q, { waitUntil: 'load' });
    await p.evaluate(() => { window.__leads = []; document.addEventListener('sps:lead', e => window.__leads.push(e.detail)); });
    return { p, ctx, errs };
  };
  const fill = async p => {
    await p.locator('.form').scrollIntoViewIfNeeded();
    await p.locator('input[type=tel]').click(); await p.keyboard.type('9001234567', { delay: 40 });
    await p.locator('input[name=name]').fill('Иван');
    await p.locator('.chip', { hasText: 'Персонал' }).click();
    await p.locator('.consent').click();
  };
  const state = p => p.evaluate(() => ({ spam: document.querySelector('.form').dataset.spam || '', note: document.querySelector('.note').textContent, leads: window.__leads }));
  // 1. человек, пришёл с рекламы
  { const { p, ctx, errs } = await open('?utm_source=yandex&utm_medium=cpc&utm_campaign=sklad&yclid=777', '1700000000123456789');
    await p.waitForTimeout(3200); await fill(p); await p.locator('[type=submit]').click(); await p.waitForTimeout(300);
    out.human = { ...(await state(p)), errs }; await ctx.close(); }
  // 2. бот заполнил ловушку
  { const { p, ctx, errs } = await open();
    await p.waitForTimeout(3200); await p.evaluate(() => { document.querySelector('[name=company_site]').value = 'http://spam.example'; }); await fill(p);
    await p.locator('[type=submit]').click(); await p.waitForTimeout(300); out.trap = { ...(await state(p)), errs }; await ctx.close(); }
  // 3. бот отправил сразу после открытия
  { const { p, ctx, errs } = await open();
    await p.evaluate(() => { const f = document.querySelector('.form'); const t = f.querySelector('input[type=tel]'); t.value = '+7 (900) 123-45-67'; f.querySelector('[name=consent]').checked = true; f.requestSubmit(); });
    await p.waitForTimeout(200); out.fast = { ...(await state(p)), errs }; await ctx.close(); }
  // 4. отправка на адрес приёма
  { const { p, ctx, errs } = await open('?utm_source=yandex');
    await p.evaluate(() => { document.querySelector('.form').dataset.endpoint = 'http://localhost:8793/lead'; });
    await p.waitForTimeout(3200); await fill(p); await p.locator('[type=submit]').click(); await p.waitForTimeout(800);
    out.post = { ...(await state(p)), errs }; await ctx.close(); }
  // 5. адрес не отвечает
  { const { p, ctx, errs } = await open();
    await p.evaluate(() => { document.querySelector('.form').dataset.endpoint = 'http://localhost:8799/none'; });
    await p.waitForTimeout(3200); await fill(p); await p.locator('[type=submit]').click(); await p.waitForTimeout(800);
    out.fail = { ...(await state(p)), btnDisabled: await p.locator('[type=submit]').isDisabled(), errs: errs.filter(e => !/8799|Failed to fetch|ERR_CONNECTION/.test(e)) }; await ctx.close(); }
  // 6. Tab по форме: ловушка не получает фокус
  { const { p, ctx } = await open();
    await p.locator('input[type=tel]').focus(); const seq = [];
    for (let i = 0; i < 9; i++) { await p.keyboard.press('Tab'); seq.push(await p.evaluate(() => { const a = document.activeElement; return a.name || a.textContent.trim().slice(0, 20) || a.tagName; })); }
    out.tab = seq; out.hpBox = await p.evaluate(() => { const r = document.querySelector('.hp').getBoundingClientRect(); return [r.left, r.width, r.height]; }); await ctx.close(); }
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
