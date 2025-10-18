const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const chromedriver = require('chromedriver');
const { ServiceBuilder } = require('selenium-webdriver/chrome');

async function buildDriver(opts = {}) {
  // E2E_HEADLESS env var controls headless behavior (default: 'true')
  const envHeadless = process.env.E2E_HEADLESS;
  const headless = typeof opts.headless === 'boolean' ? opts.headless : (envHeadless ? envHeadless !== 'false' : true);
  const options = new chrome.Options();
  if (headless) options.addArguments('--headless=new', '--no-sandbox', '--disable-gpu');
  options.addArguments('--window-size=1280,1024');

  // Use chromedriver binary installed by the chromedriver npm package
  const service = new ServiceBuilder(chromedriver.path);
  return new Builder().forBrowser('chrome').setChromeOptions(options).setChromeService(service).build();
}

module.exports = { buildDriver };
