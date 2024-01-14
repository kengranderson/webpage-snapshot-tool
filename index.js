'use strict';
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp'); // Required for thumbnail creation

const imgextn = '.jpg';          // File extension for JPEG
const fullpage = false;          // Set to false to clip to content size
const godelay = 5000;            // Delay in milliseconds
const thumbnailSize = { width: 256, height: 256 }; // Thumbnail dimensions

async function takeScreenshot(folderPath, file, createThumbnail) {
    console.log(`Processing file: ${file}`);
    const browser = await puppeteer.launch({headless: true});
    const page = await browser.newPage();
    const fileName = path.basename(file, '.html');
    const filePath = 'file://' + path.join(folderPath, file).split(path.sep).join('/');

    await page.goto(filePath, {waitUntil: 'networkidle0'});
    console.log(`Navigating to ${filePath}`);
    await page.waitForTimeout(godelay);

    const contentSize = await page.evaluate(() => {
        const body = document.querySelector('body');
        return {
            width: body.scrollWidth,
            height: body.scrollHeight
        };
    });

    console.log(`Content size: ${contentSize.width}x${contentSize.height}`);
    await page.setViewport({ width: contentSize.width, height: contentSize.height });

    const screenshotPath = path.join(folderPath, 'screenshots', fileName + imgextn);
    console.log(`Taking screenshot: ${screenshotPath}`);

    await page.screenshot({
        path: screenshotPath,
        type: 'jpeg', // Set screenshot type to jpeg
        quality: 80, // Optional: Adjust JPEG quality
        clip: {
            x: 0,
            y: 0,
            width: contentSize.width,
            height: contentSize.height
        }
    });
    console.log(`Saved screenshot: ${screenshotPath}`);

    if (createThumbnail) {
        const thumbnailPath = path.join(folderPath, 'screenshots', fileName + '_thumbnail' + imgextn);
        console.log(`Creating thumbnail: ${thumbnailPath}`);
        await sharp(screenshotPath)
            .resize(thumbnailSize.width, thumbnailSize.height)
            .jpeg({ quality: 80 }) // Convert to JPEG with specific quality
            .toFile(thumbnailPath);
    }

    await browser.close();
}

async function processFolder(folderPath, createThumbnail) {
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
            await takeScreenshot(folderPath, file, createThumbnail);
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
    const createThumbnail = process.argv.length > 3; // Thumbnails are created if any second argument is provided
    console.log(`Starting screenshot process for folder: ${folderPath}`);
    if (createThumbnail) {
        console.log('Thumbnails will also be generated.');
    }
    processFolder(folderPath, createThumbnail);
}

main();
