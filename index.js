'use strict';
const Log = require('simple-text-log');
const logOut = new Log(require('./runlogopt.js'));
const logcon = true;
const fs = require('fs');
const puppeteer = require('puppeteer');
const path = require('path');

function log(payload) {
    if(logcon) console.log(payload);
    logOut.writeTS(payload);
};

log('***********************************');
log('begin....');

let targetopt = null;
if(process.argv.length > 2) {
    targetopt = require(process.argv[2]);
} else {
    log('ERROR - missing target config file argument');
    process.exit(0);
}

const imgpath  = ((typeof targetopt.imgpath === 'string') && (targetopt.imgpath.length >= 2) ? targetopt.imgpath : './');
const imgextn  = (typeof targetopt.imgextn === 'string' ? targetopt.imgextn : '.png');
const fullpage = targetopt.fullpage;
const folderPath = targetopt.folderPath; // Folder path should be provided in targetopt

async function takeScreenshot(file) {
    const browser = await puppeteer.launch({headless: true});
    const page = await browser.newPage();
    const fileName = path.basename(file, '.html');
    const filePath = 'file://' + path.join(folderPath, file).split(path.sep).join('/'); // Convert to file URL

    await page.goto(filePath, {waitUntil: 'networkidle0'});
    if (targetopt.godelay && targetopt.godelay > 0) {
        await page.waitForTimeout(targetopt.godelay);
    }

    const screenshotPath = path.join(imgpath, fileName + imgextn);
    await page.screenshot({path: screenshotPath, fullPage: fullpage});
    log(`Saved screenshot: ${screenshotPath}`);

    await browser.close();
}

fs.readdir(folderPath, async (err, files) => {
    if (err) {
        log(`ERROR reading directory: ${err}`);
        return;
    }

    for (const file of files) {
        if (file.endsWith('.html')) {
            await takeScreenshot(file);
        }
    }
});

log('Snapshots process started...');
