const { buildDriver } = require('./helpers/webdriver');
const { By, Key, until } = require('selenium-webdriver');
const assert = require('assert');
const path = require('path');

let driver;

describe('Stages page E2E test', function () {
  this.timeout(120000); // extended timeout

  before(async () => {
    driver = await buildDriver({ headless: false }); // headful for visibility
    const base = process.env.E2E_BASE_URL || 'http://localhost:4200';
    await driver.get(base + '/home');
    await driver.sleep(2000);

    // Click Offres Stage
    const offresStageLink = await driver.findElement(By.xpath("//a[contains(., 'Offres Stage')]"));
    await offresStageLink.click();
    await driver.wait(until.urlContains('/stages'), 5000);
    await driver.sleep(4000); // double wait
  });

  after(async () => {
    if (driver) await driver.quit();
    console.log('All tests finished, browser closed.');
  });

  it('should show distances, companies, sort, and navigate back', async () => {
    // Click Show Distances
    const showDistancesBtn = await driver.findElement(By.xpath("//button[contains(., 'Show Distances')]"));
    await showDistancesBtn.click();
    await driver.sleep(4000);

    // Click Show Companies
    const showCompaniesBtn = await driver.findElement(By.css('.show-companies-btn'));
    await showCompaniesBtn.click();
    await driver.sleep(4000);

    // Sort by Average Rating
    const sortByBtn = await driver.findElement(By.css('.sort-by-btn'));
    await sortByBtn.click();
    const avgRatingOption = await driver.findElement(By.xpath("//option[contains(text(),'Average Rating')]"));
    await avgRatingOption.click();
    await driver.sleep(4000);

    // Go back to Internships page
    const backToInternshipsBtn = await driver.findElement(By.css('.back-to-internships-btn'));
    await backToInternshipsBtn.click();
    await driver.sleep(4000);
  });

  it('should search for "full stack" and verify internships', async () => {
    const searchInput = await driver.findElement(By.css('.search-input'));
    await searchInput.clear();
    await searchInput.sendKeys('full stack', Key.RETURN);
    await driver.sleep(4000);

    const results = await driver.findElements(By.css('.stage-title'));
    let found = false;
    for (const res of results) {
      const text = await res.getText();
      if (text.toLowerCase().includes('full stack')) {
        found = true;
        break;
      }
    }
    assert.ok(found, 'No internship matched "full stack"');
  });

  it('should apply for internship and upload CV', async () => {
    // Click first Apply button
    const applyBtn = await driver.findElement(By.css('.main-button-red a'));
    await applyBtn.click();
    await driver.sleep(4000);

    // Fill form
    const emailInput = await driver.findElement(By.css('input[name="email"]'));
    await emailInput.sendKeys('test@student.com');

    const studentIdInput = await driver.findElement(By.css('input[name="studentId"]'));
    await studentIdInput.sendKeys('12345678');

    // Upload CV
    const cvInput = await driver.findElement(By.xpath("//input[@id='cv']"));
    const cvPath = path.resolve('C:\\Users\\DHIA\\Downloads', '5465_Pres-PIDEV-SAE_2425 (1).pdf');
    await cvInput.sendKeys(cvPath);
    await driver.sleep(2000);

    // Submit form
    const submitButton = await driver.findElement(By.css('button[type="submit"]'));
    await submitButton.click();
    await driver.sleep(4000);

    // Verify success message
    const successMsg = await driver.wait(
      until.elementLocated(By.css('.success-message')),
      5000
    );
    const text = await successMsg.getText();
    console.log('Form submission result:', text);
    assert.ok(text.length > 0, 'Submission failed or no success message');
  });
});
