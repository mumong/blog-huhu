#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BLOG_DIR = path.join(__dirname, '../src/data/blog');

// 简单的翻译函数（实际使用时可接入翻译API）
async function translateContent(content, targetLang) {
  console.log(`\n⚠️  需要手动翻译或接入翻译API`);
  console.log(`目标语言: ${targetLang}`);
  return content; // 返回原文，需手动翻译
}

// 解析frontmatter
function parseFrontmatter(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return null;
  
  const [, frontmatter, body] = match;
  return { frontmatter, body };
}

// 生成翻译版本
async function generateTranslation(filePath, targetLang) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const parsed = parseFrontmatter(content);
  
  if (!parsed) {
    console.error(`❌ 无法解析: ${filePath}`);
    return;
  }
  
  const { frontmatter, body } = parsed;
  
  // 更新frontmatter中的lang字段
  const updatedFrontmatter = frontmatter.replace(
    /lang:\s*"?(zh|en)"?/,
    `lang: "${targetLang}"`
  );
  
  // 生成新文件名
  const basename = path.basename(filePath, '.md');
  const newFilename = `${basename.replace(/-(zh|en)$/, '')}-${targetLang}.md`;
  const newPath = path.join(path.dirname(filePath), newFilename);
  
  // 写入新文件（内容需手动翻译）
  const newContent = `---\n${updatedFrontmatter}\n---\n${body}`;
  fs.writeFileSync(newPath, newContent);
  
  console.log(`✅ 已创建: ${newFilename}`);
  console.log(`   请手动翻译内容`);
}

// 主函数
async function main() {
  const args = process.argv.slice(2);
  
  if (args.length < 2) {
    console.log('用法: npm run translate <文件名> <目标语言>');
    console.log('示例: npm run translate astro-blog-build-guide-zh.md en');
    process.exit(1);
  }
  
  const [filename, targetLang] = args;
  const filePath = path.join(BLOG_DIR, filename);
  
  if (!fs.existsSync(filePath)) {
    console.error(`❌ 文件不存在: ${filePath}`);
    process.exit(1);
  }
  
  if (!['zh', 'en'].includes(targetLang)) {
    console.error('❌ 目标语言必须是 zh 或 en');
    process.exit(1);
  }
  
  await generateTranslation(filePath, targetLang);
}

main();
