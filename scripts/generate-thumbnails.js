#!/usr/bin/env node
/**
 * 生成缩略图脚本
 * 用法: node generate-thumbnails.js
 */

const fs = require('fs');
const path = require('path');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const CATEGORIES = ['family', 'classmate', 'marry'];
const THUMB_WIDTH = 400; // 缩略图宽度
const THUMB_QUALITY = 80; // 压缩质量

// 检查 sharp 是否安装
try {
  require.resolve('sharp');
} catch (e) {
  console.log('请先安装 sharp: npm install sharp');
  process.exit(1);
}

const sharp = require('sharp');

async function createThumbnail(srcPath, dstPath) {
  try {
    await sharp(srcPath)
      .resize(THUMB_WIDTH, null, { 
        withoutEnlargement: true,
        fit: 'inside'
      })
      .jpeg({ quality: THUMB_QUALITY, progressive: true })
      .toFile(dstPath);
    
    const srcSize = (fs.statSync(srcPath).size / 1024).toFixed(1);
    const dstSize = (fs.statSync(dstPath).size / 1024).toFixed(1);
    console.log(`✓ ${path.basename(dstPath)} (${srcSize}KB → ${dstSize}KB)`);
    return true;
  } catch (err) {
    console.log(`✗ ${path.basename(srcPath)}: ${err.message}`);
    return false;
  }
}

async function processCategory(category) {
  const srcDir = path.join(PUBLIC_DIR, category);
  const thumbDir = path.join(srcDir, 'thumb');
  
  // 创建缩略图目录
  if (!fs.existsSync(thumbDir)) {
    fs.mkdirSync(thumbDir, { recursive: true });
  }
  
  const files = fs.readdirSync(srcDir);
  const imageFiles = files.filter(f => 
    /\.(jpg|jpeg|png|gif|webp)$/i.test(f)
  );
  
  let success = 0;
  
  for (const filename of imageFiles) {
    const srcPath = path.join(srcDir, filename);
    const name = path.parse(filename).name;
    const dstPath = path.join(thumbDir, `${name}.jpg`);
    
    // 如果缩略图已存在且比原图新，则跳过
    if (fs.existsSync(dstPath)) {
      const srcStat = fs.statSync(srcPath);
      const dstStat = fs.statSync(dstPath);
      if (dstStat.mtime > srcStat.mtime) {
        console.log(`⏭ ${filename} (已存在)`);
        success++;
        continue;
      }
    }
    
    if (await createThumbnail(srcPath, dstPath)) {
      success++;
    }
  }
  
  return { total: imageFiles.length, success };
}

async function main() {
  console.log('开始生成缩略图...');
  console.log(`缩略图宽度: ${THUMB_WIDTH}px`);
  console.log(`压缩质量: ${THUMB_QUALITY}`);
  console.log();
  
  let totalAll = 0;
  let successAll = 0;
  
  for (const category of CATEGORIES) {
    console.log(`处理 ${category} 目录...`);
    const { total, success } = await processCategory(category);
    console.log(`  完成: ${success}/${total}`);
    console.log();
    totalAll += total;
    successAll += success;
  }
  
  console.log(`总计: ${successAll}/${totalAll} 张缩略图生成成功`);
}

main().catch(console.error);
