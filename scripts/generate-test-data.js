#!/usr/bin/env node

/**
 * Usage:
 *   node generate-test-data.js <targetDir> <numFiles> <numDirs>
 *
 * Example:
 *   node generate-test-data.js C:\TestData 50000 1000
 */

const fs = require('fs');
const path = require('path');

const [, , targetDir, numFiles = '100', numDirs = '10'] = process.argv;

if (!targetDir) {
  console.error('Usage: node generate-test-data.js <targetDir> [numFiles] [numDirs]');
  process.exit(1);
}

const fileCount = parseInt(numFiles, 10);
const dirCount = parseInt(numDirs, 10);

const EXTENSIONS = ['.txt', '.log', '.json', '.csv', '.md', '.xml', '.html', '.js', '.ts', '.yml'];

function randomExt() {
  return EXTENSIONS[Math.floor(Math.random() * EXTENSIONS.length)];
}

function randomSize() {
  return Math.floor(Math.random() * 10000);
}

function randomContent(size) {
  return 'x'.repeat(size);
}

async function run() {
  // Create target directory if it doesn't exist
  await fs.promises.mkdir(targetDir, { recursive: true });

  console.log(`Generating ${dirCount} directories in ${targetDir}...`);

  // Create subdirectories
  for (let i = 0; i < dirCount; i++) {
    const dirPath = path.join(targetDir, `dir_${String(i).padStart(6, '0')}`);
    await fs.promises.mkdir(dirPath, { recursive: true });

    if (i % 100 === 0) process.stdout.write(`  dirs: ${i}/${dirCount}\r`);
  }
  console.log(`  dirs: ${dirCount}/${dirCount} ✓`);

  console.log(`Generating ${fileCount} files in ${targetDir}...`);

  // Create files — write in parallel batches to keep it fast
  const BATCH = 500;
  for (let i = 0; i < fileCount; i += BATCH) {
    const batch = [];
    for (let j = i; j < Math.min(i + BATCH, fileCount); j++) {
      const ext = randomExt();
      const filePath = path.join(targetDir, `file_${String(j).padStart(8, '0')}${ext}`);
      batch.push(fs.promises.writeFile(filePath, randomContent(randomSize())));
    }
    await Promise.all(batch);
    process.stdout.write(`  files: ${Math.min(i + BATCH, fileCount)}/${fileCount}\r`);
  }
  console.log(`  files: ${fileCount}/${fileCount} ✓`);

  console.log(`\nDone! Created ${dirCount} dirs and ${fileCount} files in:\n  ${targetDir}`);
}

run().catch((err) => {
  console.error('Error:', err.message);
  process.exit(1);
});
