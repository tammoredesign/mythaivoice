/* Screenshot harness: node shot.mjs <path> <label> [--mobile] [--seed]
   Desktop 1440×900 or mobile 390×844, saved to ./shots/. */
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const [, , route = '/', label = 'shot', ...flags] = process.argv;
const mobile = flags.includes('--mobile');
const seed = flags.includes('--seed');

fs.mkdirSync('./shots', { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: [
    '--hide-scrollbars',
    '--force-color-profile=srgb',
    '--use-fake-ui-for-media-streams',
    '--use-fake-device-for-media-streams',
  ],
});
await browser
  .defaultBrowserContext()
  .overridePermissions('http://localhost:5199', ['microphone']);
const page = await browser.newPage();
await page.emulateMediaFeatures([
  { name: 'prefers-color-scheme', value: 'dark' },
]);
await page.setViewport(
  mobile
    ? { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
    : { width: 1440, height: 900, deviceScaleFactor: 1 },
);

if (seed) {
  // seed demo notes so list/detail screens have content
  await page.goto('http://localhost:5199/#/', { waitUntil: 'networkidle0' });
  await page.evaluate(async () => {
    const req = indexedDB.open('mythaivoice', 1);
    await new Promise((res, rej) => {
      req.onupgradeneeded = () => {
        const s = req.result.createObjectStore('notes', { keyPath: 'id' });
        s.createIndex('by-created', 'createdAt');
      };
      req.onsuccess = res;
      req.onerror = rej;
    });
    const db = req.result;
    const notes = [
      {
        id: 'demo-1',
        createdAt: Date.now() - 3600e3,
        durationMs: 47_000,
        rawThai:
          'โอเค ไอเดียคลิปใหม่ เรื่องขนมไทยที่หาซื้อในนิวซีแลนด์ไม่ได้ แบบว่าคิดถึงขนมครกมาก แล้วก็อยากลองทำเองที่บ้าน อุปกรณ์อะไรบ้างที่ต้องใช้ แล้วก็เปรียบเทียบราคากับที่ไทย',
        thaiScript:
          'คิดถึงขนมครกจนต้องทำเอง! 🥥\n\nอยู่นิวซีแลนด์แล้วหาขนมไทยแท้ ๆ ยากมาก วันนี้เลยจะพาทุกคนมาทำขนมครกเองที่บ้าน\n\n- อุปกรณ์ที่ต้องมี หาซื้อที่ไหน\n- วัตถุดิบทดแทนที่ใช้ได้จริง\n- ราคาเทียบกับที่ไทย คุ้มไหม?',
        englishScript:
          "Missing kanom krok so much I had to make it myself! 🥥\n\nLiving in NZ, real Thai desserts are hard to find. Today I'm making coconut pancakes from scratch at home.\n\n- The gear you need and where to get it\n- Substitute ingredients that actually work\n- Cost vs Thailand — is it worth it?",
        sttEngine: 'webspeech',
        wordCount: 42,
      },
      {
        id: 'demo-2',
        createdAt: Date.now() - 86400e3,
        durationMs: 21_000,
        rawThai:
          'จดไว้ก่อน พรุ่งนี้ต้องไปถ่ายที่ตลาดเช้าเวลลิงตัน แสงสวยช่วงเจ็ดโมง เอากล้องตัวเล็กไปพอ',
        sttEngine: 'webspeech',
        wordCount: 18,
      },
      {
        id: 'demo-3',
        createdAt: Date.now() - 2 * 86400e3,
        durationMs: 33_000,
        rawThai:
          'ไอเดียซีรีส์ใหม่ สอนคำเมารีที่คนไทยออกเสียงผิดบ่อย ๆ เริ่มจากชื่อเมืองก่อนเลย',
        sttEngine: 'whisper',
        wordCount: 15,
      },
    ];
    const tx = db.transaction('notes', 'readwrite');
    for (const n of notes) tx.objectStore('notes').put(n);
    await new Promise((res) => (tx.oncomplete = res));
  });
}

await page.goto(`http://localhost:5199/#${route}`, {
  waitUntil: 'networkidle0',
});
// hash-only navigation doesn't remount the app — reload so fresh data shows
if (seed) await page.reload({ waitUntil: 'networkidle0' });
await page.evaluate(() => document.fonts.ready);
await new Promise((r) => setTimeout(r, 400));

if (flags.includes('--rec')) {
  // press the arcade button for real and let the live state settle
  await page.click('.rec-btn');
  await new Promise((r) => setTimeout(r, 2600));
}

if (flags.includes('--flow')) {
  // full journey: record 3s → stop → land on the saved note
  await page.click('.rec-btn');
  await new Promise((r) => setTimeout(r, 3000));
  await page.click('.rec-stop');
  await page.waitForSelector('.note', { timeout: 15000 });
  await new Promise((r) => setTimeout(r, 500));
}

const file = `./shots/${label}${mobile ? '-mobile' : ''}.png`;
await page.screenshot({ path: file, fullPage: !flags.includes('--rec') });
console.log(file);
await browser.close();
