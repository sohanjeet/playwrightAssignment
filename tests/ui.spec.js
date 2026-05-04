require('dotenv').config();
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

test('DemoQA Books: login, search book, save details, logout', async ({ page }) => {
  const USER = process.env.TEST_USER;
  const PASS = process.env.TEST_PASS;
  if (!USER || !PASS) {
    test.skip(true, 'Environment variables TEST_USER and TEST_PASS must be set for UI test');
  }

  await page.goto('https://demoqa.com/login');
  await page.fill('#userName', USER);
  await page.fill('#password', PASS);
  await page.click('#login');

  // Wait for either successful login indicator or an error message
  const outDir = path.join(process.cwd(), 'output');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

  const maxWait = 10000;
  const pollInterval = 500;
  const start = Date.now();
  let loginOk = false;
  let loginErr = false;
  while (Date.now() - start < maxWait) {
    if (await page.locator('#userName-value').count() > 0) { loginOk = true; break; }
    if (await page.locator('#name').count() > 0) { loginErr = true; break; }
    await page.waitForTimeout(pollInterval);
  }

  if (!loginOk) {
    const errText = await page.locator('#name').textContent().catch(() => 'No error text');
    const errFile = path.join(outDir, 'login-error.txt');
    fs.writeFileSync(errFile, `Login failed. Message: ${errText}\n`);
    await page.screenshot({ path: path.join(outDir, 'login-failed.png'), fullPage: true });
    throw new Error(`Login failed: ${errText}`);
  }

  const usernameText = await page.textContent('#userName-value');
  expect(usernameText).toBeTruthy();

  // Ensure logout button is present and visible (allow extra time)
  const logoutBtn = page.getByRole('button', { name: /log\s*out/i });
  try {
    await logoutBtn.waitFor({ state: 'visible', timeout: 10000 });
  } catch (err) {
    const errFile = path.join(outDir, 'logout-missing.txt');
    fs.writeFileSync(errFile, `Logout button missing after login. Username shown: ${usernameText}\nError: ${err.message}\n`);
    await page.screenshot({ path: path.join(outDir, 'logout-missing.png'), fullPage: true });
    throw err;
  }

  // Navigate to Book Store
  await page.goto('https://demoqa.com/books');

  // Search the book
  await page.fill('#searchBox', 'Learning JavaScript Design Patterns');
  await page.waitForTimeout(1000);
  const bookLink = page.locator('a:has-text("Learning JavaScript Design Patterns")');
  await expect(bookLink).toHaveCount(1);

  // Click book and extract details
  await bookLink.click();
  await page.waitForSelector('.profile-wrapper');
  const detailsRaw = await page.locator('.profile-wrapper').innerText();

  // Naive parsing for Title / Author / Publisher lines
  const titleMatch = detailsRaw.match(/Title\s*\n\s*(.+)/i);
  const authorMatch = detailsRaw.match(/Author\s*\n\s*(.+)/i);
  const publisherMatch = detailsRaw.match(/Publisher\s*\n\s*(.+)/i);

  const title = titleMatch ? titleMatch[1].trim() : 'N/A';
  const author = authorMatch ? authorMatch[1].trim() : 'N/A';
  const publisher = publisherMatch ? publisherMatch[1].trim() : 'N/A';

  const outFile = path.join(outDir, 'book-info.txt');
  fs.writeFileSync(outFile, `Title: ${title}\nAuthor: ${author}\nPublisher: ${publisher}\n`);

  // Take screenshot for assignment report
  await page.screenshot({ path: path.join(outDir, 'ui-test-screenshot.png'), fullPage: true });

  // Logout (attempt normal click, fallback to forced click)
  try {
    await logoutBtn.click({ timeout: 10000 });
  } catch (err) {
    await logoutBtn.click({ force: true });
  }
  await page.waitForSelector('#userName', { state: 'visible' });
});
