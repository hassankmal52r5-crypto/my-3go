import puppeteer from 'puppeteer-core';
const base = process.argv[2] || 'http://127.0.0.1:8765';
const out = process.argv[3] || '/tmp/shots';
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars']
});
const results = [];
for (const lec of ['ct-04', 'ct-05']) {
  for (const theme of ['day', 'night']) {
    const page = await browser.newPage();
    await page.setViewport({ width: 760, height: 1200, deviceScaleFactor: 2 });
    await page.goto(`${base}/tests/felt-labels.html?lec=${lec}&theme=${theme}`, { waitUntil: 'networkidle0', timeout: 60000 });
    await page.waitForFunction('document.title === "done" || document.title === "error"', { timeout: 60000 });
    results.push(await page.evaluate(() => window.RESULT));
    await page.screenshot({ path: `${out}/${lec}-${theme}.png`, fullPage: true });
    await page.close();
  }
}
await browser.close();
console.log(JSON.stringify(results, null, 1));
