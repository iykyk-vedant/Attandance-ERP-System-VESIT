// Run only against an isolated checkout with fictional data; no backend requests leave the browser.
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const root = path.resolve(process.argv[2]);
const server = http.createServer(async (req, res) => {
  try {
    const relative = new URL(req.url, 'http://localhost').pathname.replace(/^\//, '') || 'index.html';
    const file = path.resolve(root, relative);
    if (!file.startsWith(root + path.sep)) throw new Error('Outside fixture root');
    const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    res.end(await readFile(file));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = 'http://127.0.0.1:' + server.address().port;
const checks = [];
async function check(label, fn) {
  try { await fn(); checks.push({ label, pass: true }); }
  catch (error) { checks.push({ label, pass: false, error: error.message }); }
}
const browser = await chromium.launch({ headless: true });
try {
  for (const width of [375, 768, 1280]) {
    const context = await browser.newContext({ viewport: { width, height: 820 }, serviceWorkers: 'block' });
    await context.route('**/api/**', route => route.fulfill({
      json: route.request().url().includes('/faculty/roster') ? {success:true, roster:[
        {studentId:'fiction-1', rollNo:'R01',name:'Example Student One', division:'D12B',batch:'B1'},
        {studentId:'fiction-2', rollNo:'R02',name:'Example Student Two With Long Name',division:'D12B',batch:'B1'}
      ]} : {success:true, sessions:[]}
    }));
    const page = await context.newPage();
    await page.goto(url);
    page.setDefaultTimeout(3000);
    await check(width+' sign-in fits viewport', async()=>{
      assert.equal(await page.locator('.auth-card').evaluate(e=>e.getBoundingClientRect().left >= 0 && e.getBoundingClientRect().right <= innerWidth),true);
    });
    for (const role of ['STUDENT','FACULTY','CLASS_TEACHER','ADMIN']) {
      await page.evaluate(role=>{
        applyUserSession({ role, name:'Fictional User', email:'user@example.invalid', accessToken:'fixture-only', rollNo:'R01' });
        document.querySelector('#auth-modal').classList.add('hidden');
      },role);
      const label = width+' '+role;
      await check(label+' page fits', async()=>{
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1), 'page scrolls horizontally');
      });
      await check(label+' navigation reachable', async()=>{
        const nav = page.locator('.nav-item:visible');
        assert.ok(await nav.count()>=1);
        for (const item of await nav.all()) {
          await item.scrollIntoViewIfNeeded();
          assert.ok(await item.evaluate(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1}), 'nav item clipped');
        }
      });
      await check(label+' native keyboard navigation', async()=>{
        const first=page.locator('.nav-item:visible').first();
        await first.focus();
        assert.equal(await first.evaluate(e=>document.activeElement===e),true);
      });
      if(role==='FACULTY'){
        await page.waitForSelector('#faculty-student-grid .student-chip');
        await check(label+' roster CSS', async()=>assert.equal(await page.locator('#faculty-student-grid').evaluate(e=>getComputedStyle(e).display),'grid'));
        await check(label+' roster toggle keyboard', async()=>{
          const chip=page.locator('#faculty-student-grid .student-chip').first();
          await chip.focus();
          await chip.press('Space');
          assert.equal(await page.locator('#counter-absent').innerText(),'1');
          await chip.press('Space');
          assert.equal(await page.locator('#counter-absent').innerText(),'0');
        });
        await check(label+' initial dialog hidden', async()=>assert.equal(await page.locator('.modal-overlay').first().evaluate(e=>getComputedStyle(e).display),'none'));
      }
    }
    await check(width+' sign out reachable', async()=>{
      const signout = width<=768 ? page.locator('#mobile-signout') : page.locator('.logout-action-btn');
      assert.ok(await signout.isVisible());
      await signout.click({ timeout: 3000 });
      await page.locator('#auth-modal:not(.hidden)').waitFor({state:'visible'});
    });
    await context.close();
  }
} finally { await browser.close(); server.close(); }
console.log(JSON.stringify(checks,null,2));
console.log(checks.filter(c=>c.pass).length+'/'+checks.length+' checks passed');
if(checks.some(c=>!c.pass)) process.exitCode=1;
