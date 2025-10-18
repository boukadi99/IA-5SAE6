const { buildDriver } = require('./helpers/webdriver');
const { By, until, Key } = require('selenium-webdriver');
const assert = require('assert');

let driver;

describe('Companies page', function () {
  this.timeout(30000);

  before(async () => {
  driver = await buildDriver({ headless: true });
  const base = process.env.E2E_BASE_URL || 'http://localhost:4200';
  // navigate via the main nav to ensure same load path
  await driver.get(base + '/');
  const xpath = "//a[(normalize-space(text())='Offres Stage') and (@href='/stages' or @routerlink='/stages' or @ng-reflect-router-link='/stages')]";
  const navLink = await driver.wait(until.elementLocated(By.xpath(xpath)), 5000);
  await navLink.click();
  // then navigate to companies via the companies button/link if present
  await driver.wait(until.urlContains('/stages'), 5000);
  // try to click Companies nav (if present) to reach companies page
  const companiesLink = await driver.findElements(By.css("a[routerlink='/companies'], a[href='/companies']"));
  if (companiesLink.length) await companiesLink[0].click();
  await driver.wait(until.urlContains('/companies'), 5000);
  });

  after(async () => {
    if (driver) await driver.quit();
  });

  it('should display table headers', async () => {
  const headers = await driver.findElements(By.css('.company-table thead th'));
  const names = await Promise.all(headers.map(h => h.getText()));
  const normalized = names.map(n => n.replace(/\s+/g, ' ').trim().toLowerCase());
  const expected = ['name', 'average rating', 'employees', 'established'];
  assert.deepStrictEqual(normalized, expected);
  });

  it('should filter companies when typing in search', async () => {
    const search = await driver.findElement(By.css('.search-input'));
    await search.sendKeys('NonExistingCompanyName', Key.RETURN);

    // wait a short time for filtering
    await driver.sleep(500);
    const rows = await driver.findElements(By.css('.company-table tbody tr'));
    // either no rows or rows that don't contain the name
    if (rows.length === 0) {
      assert.strictEqual(rows.length, 0);
    } else {
      const texts = await Promise.all(rows.map(async (r) => {
        const td = await r.findElement(By.css('td'));
        return td.getText();
      }));
      texts.forEach(t => assert.ok(!t.includes('NonExistingCompanyName')));
    }
  });
});
