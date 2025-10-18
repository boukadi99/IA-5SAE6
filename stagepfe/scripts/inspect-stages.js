const fs = require('fs');
const path = require('path');
const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const chromedriver = require('chromedriver');

async function run() {
  const options = new chrome.Options();
  options.addArguments('--headless=new', '--no-sandbox', '--disable-gpu', '--window-size=1280,1024');
  const service = new chrome.ServiceBuilder(chromedriver.path);
  const driver = await new Builder().forBrowser('chrome').setChromeOptions(options).setChromeService(service).build();
  try {
  const base = process.env.E2E_BASE_URL || 'http://localhost:4200';
    const url = base + '/stages';
    console.log('Loading', url);
    await driver.get(url);
    // wait a short while for client-side rendering / XHRs
    await driver.sleep(3000);

    // take screenshot
    const img = await driver.takeScreenshot();
    const outImg = path.resolve(__dirname, '..', 'e2e-selenium', 'stages-screenshot.png');
    fs.writeFileSync(outImg, img, 'base64');
    console.log('Saved screenshot to', outImg);

    // get page source
    const src = await driver.getPageSource();
    const outHtml = path.resolve(__dirname, '..', 'e2e-selenium', 'stages-page.html');
    fs.writeFileSync(outHtml, src, 'utf8');
    console.log('Saved page HTML to', outHtml);

    // try to capture inner text of the listings container
    let listingsText = '';
    try {
      const container = await driver.findElement(By.css('.upcoming-meetings, #internships, .meeting-item'));
      listingsText = await container.getText();
    } catch (err) {
      listingsText = 'No listing container found: ' + (err.message || err);
    }
    const outTxt = path.resolve(__dirname, '..', 'e2e-selenium', 'stages-listing.txt');
    fs.writeFileSync(outTxt, listingsText, 'utf8');
    console.log('Saved listing text to', outTxt);
  } finally {
    await driver.quit();
  }
}

run().catch(err => { console.error(err); process.exit(1); });
