Selenium E2E tests

This folder contains Selenium + Mocha tests that mirror key behaviors from the existing Jasmine/Karma unit tests.

Quick start (Windows PowerShell):

# Install dev dependencies
npm install --save-dev mocha selenium-webdriver chromedriver start-server-and-test

# Run Angular dev server and execute Selenium tests
npm run e2e:selenium

Notes:
- Tests assume Chrome is installed and chromedriver compatible with your Chrome version.
- If you prefer headful mode for debugging, edit `e2e-selenium/helpers/webdriver.js` and set headless:false.
- Collecting client-side coverage from Selenium-driven tests requires instrumenting the bundle (e.g. using nyc/istanbul during build) and is not included here.
