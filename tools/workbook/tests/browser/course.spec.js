const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const repo = path.resolve(__dirname, '../../../..');
const workbook = path.join(repo, 'workbook');
const origin = 'http://127.0.0.1:18374/training/';
const curriculum = JSON.parse(fs.readFileSync(path.join(repo, 'course/coverage.json'), 'utf8'));
const chapterIds = [...new Set(curriculum.topics.map(topic => topic.chapter))];
const slidesOf = id => curriculum.topics.filter(topic => topic.chapter === id).flatMap(topic => topic.slides);
const visibleSlide = page => page.locator('article.slide:visible');
const firstResult = page => page.locator('[data-search-results] > .chapter-tile').first();

async function openChapter(page, id, hash = '') {
  await page.goto(origin + `chapters/${id}.html${hash}`);
  if (id !== 'ch01') await page.getByRole('button', { name: 'I understand' }).click();
}

test('home: sticky header with tier menu, one tile per row, prerequisites and resources', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(origin + 'index.html');
  await expect(page.locator('.tiers .tier-block')).toHaveCount(3);
  const tiles = page.locator('.tiers .chapter-tile');
  await expect(tiles).toHaveCount(50);
  await expect(page.locator('.tiers .chapter-tile .context-pill')).toHaveCount(50);
  const [first, second] = [await tiles.nth(0).boundingBox(), await tiles.nth(1).boundingBox()];
  expect(second.y).toBeGreaterThanOrEqual(first.y + first.height);
  expect(Math.abs(second.x - first.x)).toBeLessThan(1);

  const prerequisite = page.locator('[data-chapter="ch08"] .tile-prereq a').first();
  await expect(prerequisite).toHaveAttribute('target', '_blank');
  await expect(prerequisite).toHaveAttribute('rel', /noopener/);
  await expect(prerequisite.locator('.chapter-number')).toHaveText(/^\d\d$/);
  await expect(page.locator('[data-chapter="ch01"] .prereq-none')).toHaveText('none');
  await expect(page.getByText('Understand it.')).toHaveCount(0);

  const resources = page.locator('#resources .resource-card');
  expect(await resources.count()).toBeGreaterThanOrEqual(6);
  for (const link of await page.locator('#resources a[href^="https://"]').all()) await expect(link).toHaveAttribute('target', '_blank');

  await page.evaluate(() => scrollTo(0, 3000));
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(500);
  expect((await page.locator('.site-header').boundingBox()).y).toBe(0);
  await expect(page.locator('.tier-nav a')).toHaveText(['T1 Essentials', 'T2 Developer', 'T3 Expert']);
});

test('home: tile hover lifts the tile and lights its title bar', async ({ page }) => {
  await page.goto(origin + 'index.html');
  const tile = page.locator('.tiers .chapter-tile').nth(4);
  const bar = () => tile.locator('.tile-title').evaluate(element => getComputedStyle(element, '::before').boxShadow);
  expect(await bar()).toBe('none');
  await tile.hover();
  await expect(tile).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, -2)');
  await expect.poll(bar).not.toBe('none');
});

test('home: tiers collapse, persist across reload and reopen from the header menu', async ({ page }) => {
  await page.goto(origin + 'index.html');
  const toggle = n => page.locator(`#tier-${n} .block-toggle`);
  await toggle(2).click();
  await toggle(3).click();
  await expect(page.locator('#tier-2-list')).toBeHidden();
  await page.reload();
  await expect(toggle(2)).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#tier-3-list')).toBeHidden();
  await expect(page.locator('#tier-1-list')).toBeVisible();
  await page.locator('.tier-nav a', { hasText: 'T3' }).click();
  await expect(page.locator('#tier-3-list')).toBeVisible();
  await expect(page.locator('#tier-3 .block-heading')).toBeInViewport();
  await page.getByRole('button', { name: 'Collapse all' }).click();
  await expect(page.locator('.tiers .chapter-list:visible')).toHaveCount(0);
  await page.getByRole('button', { name: 'Expand all' }).click();
  await expect(page.locator('.tiers .chapter-list:visible')).toHaveCount(3);
  await page.goto(origin + 'chapters/ch01.html');
  await expect(page.locator('.tier-nav a[aria-current]')).toHaveText('T1 Essentials');
  await page.locator('.tier-nav a', { hasText: 'T2' }).click();
  await expect(page).toHaveURL(/index\.html#tier-2$/);
  await expect(page.locator('#tier-2 .block-heading')).toBeInViewport();
});

test('search ranks chapter metadata, highlights matches and restores from the URL', async ({ page }) => {
  await page.goto(origin + 'index.html');
  const input = page.getByRole('searchbox');
  const status = page.locator('[data-search-status]');
  await input.fill('entitlements');
  await expect(firstResult(page)).toHaveAttribute('data-chapter', 'ch05');
  await expect(firstResult(page).locator('mark').first()).toBeVisible();
  await expect(status).toContainText('entitlements');
  await expect(page.locator('.tiers')).toBeHidden();
  await expect(page).toHaveURL(/\?q=entitlements/);
  await input.fill('mqtt');
  await expect(firstResult(page)).toHaveAttribute('data-chapter', 'ch44');
  const order = () => page.locator('[data-search-results] > .chapter-tile').evaluateAll(items => items.map(item => item.dataset.chapter));
  await input.fill('OPC UA');
  const spaced = await order();
  await input.fill('opc-ua');
  await expect.poll(order).toEqual(spaced);
  expect(spaced.length).toBeGreaterThan(0);
  await input.fill('<img src=x onerror=alert(1)>');
  await expect(status).toContainText('No chapter, topic or tag matches');
  await expect(page.locator('main img')).toHaveCount(0);
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(page.locator('.tiers')).toBeVisible();
  await expect(page.locator('mark')).toHaveCount(0);
  await expect(page).not.toHaveURL(/\?q=/);

  await page.locator('[data-chapter="ch44"] [data-tag="MQTT"]').click();
  await expect(input).toHaveValue('MQTT');
  await expect(firstResult(page)).toHaveAttribute('data-chapter', 'ch44');
  await expect(firstResult(page).locator('.tile-matches a').first()).toHaveAttribute('href', /^chapters\/ch44\.html#ch44-t\d\d-s01$/);

  await page.goto(origin + 'index.html?q=alias');
  await expect(input).toHaveValue('alias');
  await expect(firstResult(page)).toBeVisible();
  await openChapter(page, 'ch08');
  await input.fill('converter');
  await input.press('Enter');
  await expect(page).toHaveURL(/index\.html\?q=converter$/);
  await expect(firstResult(page)).toBeVisible();
});

test('prerequisite dialog only lists chapters and closes on a single acknowledgement', async ({ page }) => {
  await page.goto(origin + 'chapters/ch42.html#ch42-t20-s02');
  const dialog = page.locator('dialog.prerequisites');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button')).toHaveCount(1);
  await expect(dialog.getByRole('button')).toHaveText('I understand');
  await expect(dialog.locator('p')).toHaveCount(1);
  for (const link of await dialog.locator('.prereq-list a').all()) {
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link.locator('.chapter-number')).toHaveText(/^\d\d$/);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/ch42\.html#ch42-t20-s02$/);
  await expect(visibleSlide(page)).toHaveAttribute('id', 'ch42-t20-s02');
  await page.goto(origin + 'chapters/ch01.html');
  await expect(page.locator('dialog.prerequisites')).toHaveCount(0);
  await expect(visibleSlide(page)).toHaveAttribute('id', 'ch01-t01-s01');
});

test('slides follow arrows, history and topic links; invalid routes recover', async ({ page }) => {
  await openChapter(page, 'ch42', '#ch42-t20-s02');
  await page.keyboard.press('ArrowRight');
  await expect(visibleSlide(page)).toHaveAttribute('id', 'ch42-t21-s01');
  await expect(page.locator('[data-topic-link="ch42-t21"]')).toHaveAttribute('aria-current', 'step');
  await page.goBack();
  await expect(visibleSlide(page)).toHaveAttribute('id', 'ch42-t20-s02');
  await page.getByRole('searchbox').focus();
  await page.keyboard.press('ArrowRight');
  await expect(visibleSlide(page)).toHaveAttribute('id', 'ch42-t20-s02');
  await page.goto(origin + 'chapters/ch08.html#nonexistent');
  await page.getByRole('button', { name: 'I understand' }).click();
  await expect(page.locator('.route-error')).toBeVisible();
  await expect(visibleSlide(page)).toHaveCount(0);
  await page.locator('[data-topic-link]').first().click();
  await expect(visibleSlide(page)).toHaveCount(1);
  await page.locator('[data-sources-open]').click();
  await expect(page.locator('.sources-dialog [data-sources-list] a').first()).toBeVisible();
  await page.getByRole('button', { name: 'Close' }).click();
});

test('scene playback: play, step, back, restart, slide change and reduced motion', async ({ page }) => {
  await openChapter(page, 'ch08');
  const figure = page.locator('figure[data-scene]:not([data-demo])').first();
  await page.evaluate(hash => { location.hash = hash; }, await figure.evaluate(element => element.closest('article').id));
  const counter = figure.locator('.scene-counter');
  const total = await figure.locator('[data-steps] > li').count();
  await expect(counter).toHaveText(`0/${total}`);
  await expect(figure.getByRole('button', { name: 'Previous step' })).toBeDisabled();
  await figure.getByRole('button', { name: 'Next step' }).click();
  await expect(counter).toHaveText(`1/${total}`);
  const firstStep = (await figure.locator('[data-steps] > li').first().textContent()).trim().replace(/\s+/g, ' ');
  await expect(figure.locator('.scene-narration')).toHaveText(firstStep);
  await expect(figure.locator('[data-steps] > li[aria-current="step"]')).toHaveCount(1);
  await figure.getByRole('button', { name: 'Previous step' }).click();
  await expect(counter).toHaveText(`0/${total}`);
  await figure.getByRole('button', { name: 'Play' }).click();
  await expect(figure.getByRole('button', { name: 'Pause' })).toBeVisible();
  await expect(counter).toHaveText(`${total}/${total}`, { timeout: 30000 });
  await expect(figure.getByRole('button', { name: 'Replay' })).toBeVisible();
  await figure.getByRole('button', { name: 'Restart animation' }).click();
  await expect(counter).toHaveText(`0/${total}`);
  await figure.getByRole('button', { name: 'Text', exact: true }).click();
  await expect(figure.locator('[data-steps]')).toBeVisible();

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await figure.getByRole('button', { name: 'Next step' }).click();
  await expect(counter).toHaveText(`1/${total}`);
  await expect(figure.locator('.token')).toHaveCount(0);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowLeft');
  await expect(counter).toHaveText(`0/${total}`);
});

test('interactive simulations teach licensing, links, aliasing, trust, buffering, pub/sub and failover', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  async function demo(chapter, kind) {
    await openChapter(page, chapter);
    const figure = page.locator(`[data-demo="${kind}"]`).first();
    const id = await figure.evaluate(element => element.closest('article').id);
    await page.evaluate(hash => { location.hash = hash; }, id);
    await expect(figure).toBeVisible();
    return [figure, figure.locator('.demo-output')];
  }
  let [figure, output] = await demo('ch05', 'entitlement');
  await figure.getByRole('button', { name: 'Assign to Engineer A' }).click();
  await expect(output).toContainText('Engineer A holds the Studio entitlement');
  await figure.getByRole('button', { name: 'Assign to Engineer B' }).click();
  await expect(output).toContainText('No entitlement available');
  await figure.getByRole('button', { name: 'Release' }).click();
  await figure.getByRole('button', { name: 'Assign to Engineer B' }).click();
  await expect(output).toContainText('Engineer B holds the Studio entitlement');

  [figure, output] = await demo('ch05', 'runtime-timer');
  await figure.getByRole('button', { name: 'Start without entitlement' }).click();
  await expect(output).toContainText('stopped after 120 minutes', { timeout: 10000 });
  await figure.getByRole('button', { name: 'Activate entitlement' }).click();
  await expect(output).toContainText('without the 120-minute limit');

  [figure, output] = await demo('ch08', 'binding');
  const slider = figure.getByLabel('Raw tank level (0-10000 counts)');
  await slider.fill('6000');
  await expect(output).toContainText('display 60%');
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await expect(output).toContainText('display 61%');

  [figure, output] = await demo('ch08', 'link-mode');
  await figure.getByRole('button', { name: 'Operator enters 60' }).click();
  await expect(output).toContainText('Read link: 60 stays in the SpinBox only');
  await figure.getByLabel('Link mode').selectOption('readwrite');
  await figure.getByRole('button', { name: 'Operator enters 60' }).click();
  await expect(output).toContainText('written to the variable');
  await figure.getByLabel('Link mode').selectOption('write');
  await figure.getByRole('button', { name: 'Controller value changes' }).click();
  await expect(output).toContainText('does not update the SpinBox');

  [figure, output] = await demo('ch09', 'alias');
  await figure.getByRole('button', { name: 'Point to Tank2' }).click();
  await expect(output).toContainText('Alias -> Tank2 -> 75%');

  [figure, output] = await demo('ch36', 'certificate');
  await expect(output).toContainText('not trusted');
  await figure.getByLabel('Trusted issuer or certificate').check();
  await expect(output).toContainText('checks pass');
  await figure.getByLabel('Endpoint identity matches').uncheck();
  await expect(output).toContainText('identity mismatch');

  [figure, output] = await demo('ch44', 'mqtt');
  await figure.getByRole('button', { name: 'Publish level' }).click();
  await expect(output).toContainText('-> Dashboard, Historian.');
  await figure.getByRole('button', { name: 'Add Analytics subscriber' }).click();
  await figure.getByRole('button', { name: 'Publish level' }).click();
  await expect(output).toContainText('Dashboard, Historian, Analytics');

  [figure, output] = await demo('ch44', 'buffer');
  await figure.getByRole('button', { name: 'Disconnect broker' }).click();
  for (let index = 0; index < 4; index++) await figure.getByRole('button', { name: 'Produce one record' }).click();
  await expect(output).toContainText('Buffered 3/3 | Delivered 0 | Dropped oldest 1');
  await figure.getByRole('button', { name: 'Reconnect broker' }).click();
  await expect(output).toContainText('Buffered 0/3 | Delivered 3');

  [figure, output] = await demo('ch50', 'failover');
  await figure.getByRole('button', { name: 'Fail active node' }).click();
  await figure.getByRole('button', { name: 'Advance one sample interval' }).click();
  await figure.getByRole('button', { name: 'Complete transition' }).click();
  await expect(output).toContainText('Missed samples 1');
  await figure.getByRole('button', { name: 'Reset simulation' }).click();
  await expect(output).toContainText('Node A active');
});

for (const [width, height] of [[1280, 720], [1920, 1080]]) {
  test(`every slide of every chapter fits ${width}x${height} without scrollbars or page errors`, async ({ page }) => {
    test.setTimeout(300000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({ width, height });
    for (const id of chapterIds) {
      await openChapter(page, id);
      await expect(page.locator('[data-topic-link]')).toHaveCount(curriculum.topics.filter(topic => topic.chapter === id).length);
      for (const slide of slidesOf(id)) {
        await page.evaluate(hash => { location.hash = hash; }, slide);
        await expect(visibleSlide(page)).toHaveAttribute('id', slide);
        const problems = await page.evaluate(() => {
          const found = [];
          const active = document.querySelector('article.slide:not([hidden])');
          const sidebar = document.querySelector('.topic-sidebar');
          const root = document.documentElement;
          if (root.scrollHeight > innerHeight + 1 || root.scrollWidth > innerWidth + 1) found.push('document');
          if (sidebar.scrollHeight > sidebar.clientHeight + 1) found.push('sidebar');
          for (const scene of window.CourseScenes.filter(item => active.contains(item.figure) && !item.demo)) scene.go(scene.total, false);
          if (active.scrollHeight > active.clientHeight + 2 || active.scrollWidth > active.clientWidth + 2) found.push('slide');
          return found;
        });
        expect(problems, `${slide} overflow`).toEqual([]);
      }
      await expect(page.locator('[data-next]')).toBeDisabled();
      await expect(page.locator('.next-chapter')).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
}

test('local files, mobile topic drawer and printable content', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(pathToFileURL(path.join(workbook, 'chapters/ch42.html')).href);
  await page.getByRole('button', { name: 'I understand' }).click();
  await expect(page.locator('.topic-sidebar')).toBeHidden();
  await page.getByRole('button', { name: 'Topics', exact: true }).click();
  await expect(page.locator('.topic-sidebar')).toBeVisible();
  await page.locator('[data-topic-link="ch42-t20"]').click();
  await expect(page.locator('.topic-sidebar')).toBeHidden();
  await expect(visibleSlide(page)).toHaveAttribute('id', 'ch42-t20-s01');
  await page.goto(pathToFileURL(path.join(workbook, 'index.html')).href + '?q=mqtt');
  await expect(firstResult(page)).toHaveAttribute('data-chapter', 'ch44');
  await page.goto(pathToFileURL(path.join(workbook, 'chapters/ch42.html')).href);
  await page.getByRole('button', { name: 'I understand' }).click();
  await page.emulateMedia({ media: 'print' });
  await expect(visibleSlide(page)).toHaveCount(slidesOf('ch42').length);
  await expect(page.locator('figure[data-scene] [data-steps]:visible').first()).toBeVisible();
});

test('without JavaScript all slides, scene steps and prerequisites remain readable', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(origin + 'chapters/ch44.html');
  await expect(page.locator('.prerequisite-static')).toBeVisible();
  await expect(visibleSlide(page)).toHaveCount(slidesOf('ch44').length);
  await expect(page.locator('figure[data-scene] [data-steps]').first()).toBeVisible();
  await expect(page.locator('figure[data-scene] [data-actors]').first()).toBeVisible();
  await page.goto(origin + 'index.html');
  await expect(page.locator('.tiers .chapter-tile')).toHaveCount(50);
  await context.close();
});

test('legacy module pages point to the new chapters', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(origin + 'modules/m01-ide.html');
  const link = page.locator('main a[href^="../chapters/"]').first();
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/chapters\/ch\d\d\.html/);
  expect(errors).toEqual([]);
});

test('private companion is not served from the workbook boundary', async ({ request }) => {
  for (const target of ['trainer/index.html', 'course/en/notes/ch42.html', 'tools/wayground/ANSWER_KEY.md', 'quiz/server/server.js', 'assets/search-index.js']) {
    const response = await request.get(origin + target);
    expect(response.status()).toBe(404);
  }
});
