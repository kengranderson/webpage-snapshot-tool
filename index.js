'use strict';
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const imgextn = '.png';           // Default file extension for screenshots
const fullpage = false;           // Set to false to clip to content size
const godelay = 5000;             // Delay in milliseconds

async function takeScreenshot(folderPath, file) {
    console.log(`Processing file: ${file}`);
    const browser = await puppeteer.launch({headless: true});
    const page = await browser.newPage();
    const fileName = path.basename(file, '.html');
    const filePath = 'file://' + path.join(folderPath, file).split(path.sep).join('/'); // Convert to file URL

    await page.goto(filePath, {waitUntil: 'networkidle0'});
    console.log(`Navigating to ${filePath}`);
    await page.waitForTimeout(godelay);

    // Evaluate the size of the main content or body of the page
    const contentSize = await page.evaluate(() => {
        const body = document.querySelector('body');
        const mainContent = document.querySelector('main') || body; // replace 'main' with a more specific selector if needed
        return {
            width: mainContent.scrollWidth,
            height: mainContent.scrollHeight
        };
    });

    console.log(`Content size: ${contentSize.width}x${contentSize.height}`);
    await page.setViewport({ width: contentSize.width, height: contentSize.height });

    const screenshotPath = path.join(folderPath, 'screenshots', fileName + imgextn);
    console.log(`Taking screenshot: ${screenshotPath}`);

    // Take screenshot with the size of the content
    await page.screenshot({path: screenshotPath, clip: {
        x: 0,
        y: 0,
        width: contentSize.width,
        height: contentSize.height
    }});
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
