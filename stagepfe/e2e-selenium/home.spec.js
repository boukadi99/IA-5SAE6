const { buildDriver } = require('./helpers/webdriver');
const { By, until } = require('selenium-webdriver');
const assert = require('assert');

let driver;

describe('Home page', function () {
  this.timeout(20000);

  before(async () => {
  driver = await buildDriver({ headless: true });
  const base = process.env.E2E_BASE_URL || 'http://localhost:4200';
  await driver.get(base + '/');
  });

  after(async () => {
    if (driver) await driver.quit();
  });

  it('should load home and display welcome text', async () => {
    const h2 = await driver.wait(until.elementLocated(By.css('.caption h2')), 5000);
    const text = await h2.getText();
    assert.ok(text.toLowerCase().includes('welcome'));
  });
});
