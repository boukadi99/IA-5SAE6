const { buildDriver } = require('./helpers/webdriver');
const { By, Key, until } = require('selenium-webdriver');
const assert = require('assert');

let driver;

describe('Stages page', function () {
  this.timeout(60000); // longer timeout for Angular async rendering

  before(async () => {
    // headless false for debugging, can set to true later
    driver = await buildDriver({ headless: false });
    const base = process.env.E2E_BASE_URL || 'http://localhost:4200';

    // navigate directly to /stages
    await driver.get(base + '/stages');
    console.log('Navigated to /stages');

    // wait for Angular to stabilize (no pending async tasks)
    await driver.wait(async () => {
      return await driver.executeScript(`
        return window.getAllAngularTestabilities
          ? window.getAllAngularTestabilities().every(x => x.isStable())
          : true;
      `);
    }, 15000);
    console.log('Angular has stabilized');

    // wait for internships container to appear
    const container = await driver.wait(
      until.elementLocated(By.css('.meeting-item')), // adjust selector if needed
      15000
    );

    // clear search input to prevent accidental filtering
    try {
      const search = await driver.findElement(By.css('.search-input'));
      await search.clear();
      console.log('Cleared search input to prevent filtering');
    } catch (err) {
      console.log('No search input found or already empty');
    }

    // wait until container has non-empty text
    await driver.wait(async () => {
      const text = await container.getText();
      return text.trim().length > 0;
    }, 15000);

    console.log('Internships container loaded with content');
  });

  after(async () => {
    if (driver) await driver.quit();
  });

  it('should show section heading Internship Opportunities', async () => {
    const heading = await driver.wait(until.elementLocated(By.css('.section-heading h2')), 5000);
    let txt = await heading.getText();
    txt = txt.replace(/\s+/g, ' ').trim().toLowerCase();
    const expected = 'internship opportunities';
    assert.strictEqual(txt, expected);
  });

  it('should have a search input and apply button', async () => {
    const search = await driver.findElement(By.css('.search-input'));
    const applyButtons = await driver.findElements(By.css('.main-button-red a'));
    assert.ok(search);
    assert.ok(applyButtons.length > 0);
  });

  it('should keep internships visible', async () => {
    const container = await driver.findElement(By.css('.meeting-item'));
    const text = await container.getText();
    assert.ok(text.trim().length > 0, 'Internships should be visible and not disappear');
  });
});
