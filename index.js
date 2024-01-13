'use strict';
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const imgextn = '.png';           // Default file extension for screenshots
const fullpage = true;            // Capture full page
const godelay = 5000;             // Delay in milliseconds
const viewportWidth = 1280;       // Fixed viewport width
const viewportHeight = 800;       // Fixed viewport height

async function takeScreenshot(folderPath, file) {
    console.log(`Processing file: ${file}`);
    const browser = await puppeteer.launch({headless: true});
    const page = await browser.newPage();
    const fileName = path.basename(file, '.html');
    const filePath = 'file://' + path.join(folderPath, file).split(path.sep).join('/'); // Convert to file URL

    console.log(`Setting viewport to ${viewportWidth}x${viewportHeight}`);
    await page.setViewport({ width: viewportWidth, height: viewportHeight });
    console.log(`Navigating to ${filePath}`);
    await page.goto(filePath, {waitUntil: 'networkidle0'});
    console.log(`Waiting for ${godelay} milliseconds`);
    await page.waitForTimeout(godelay);

    const screenshotPath = path.join(folderPath, 'screenshots', fileName + imgextn);
    console.log(`Taking screenshot: ${screenshotPath}`);
    await page.screenshot({path: screenshotPath, fullPage: fullpage});
    console.log(`Saved screenshot: ${screenshotPath}`);

    await browser.close();
}

async function processFolder(folderPath) {
    console.log(`Processing folder: ${folderPath}`);
    const screenshotFolderPath = path.join(folderPath, 'screenshots');

    if (!fs.existsSync(screenshotFolderPath)) {
        console.log(`Creating screenshots folder at ${screenshotFolderPath}`);
        fs.mkdirSync(screenshotFolderPath, { recursive: true });
    }

    const files = fs.readdirSync(folderPath);
    console.log(`Found ${files.length} files in the folder`);
    for (const file of files) {
        if (file.endsWith('.html')) {
            await takeScreenshot(folderPath, file);
        }
    }
    console.log('Completed processing all files.');
}

function main() {
    if (process.argv.length < 3) {
        console.error('Please provide a folder path as an argument.');
        process.exit(1);
    }

    const folderPath = process.argv[2];
    console.log(`Starting screenshot process for folder: ${folderPath}`);
    processFolder(folderPath);
}

main();
