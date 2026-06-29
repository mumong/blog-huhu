#!/usr/bin/env node
/**
 * 虎虎博客安全预检查脚本
 * 在部署前运行，检查常见安全问题
 */

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const RED = '\x1b[31m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const RESET = '\x1b[0m';

console.log(`${YELLOW}🔒 开始安全预检查...${RESET}\n`);

let hasErrors = false;
let hasWarnings = false;

// 检查敏感文件
function checkSensitiveFiles() {
  console.log('📁 检查敏感文件...');
  
  const sensitivePatterns = [
    /\.env$/,
    /\.pem$/,
    /\.key$/,
    /\.crt$/,
    /\.pfx$/,
    /secret/i,
    /password/i,
    /private/i,
    /config\.json$/,
    /credentials/i
  ];
  
  const files = [];
  function walk(dir) {
    const items = fs.readdirSync(dir, { withFileTypes: true });
    for (const item of items) {
      const fullPath = path.join(dir, item.name);
      if (item.isDirectory()) {
        // 跳过node_modules和.git
        if (!item.name.includes('node_modules') && !item.name.includes('.git')) {
          walk(fullPath);
        }
      } else {
        files.push(fullPath);
      }
    }
  }
  
  walk(process.cwd());
  
  const sensitiveFiles = files.filter(file => {
    const filename = path.basename(file);
    return sensitivePatterns.some(pattern => pattern.test(filename));
  });
  
  if (sensitiveFiles.length > 0) {
    console.log(`${RED}❌ 发现敏感文件：${RESET}`);
    sensitiveFiles.forEach(file => {
      console.log(`   ${file}`);
    });
    hasErrors = true;
  } else {
    console.log(`${GREEN}✓ 未发现敏感文件${RESET}`);
  }
}

// 检查npm依赖漏洞
function checkNpmAudit() {
  console.log('\n📦 检查npm依赖漏洞...');
  try {
    const result = execSync('npm audit --json', { stdio: 'pipe' });
    const audit = JSON.parse(result.toString());
    
    if (audit.metadata && audit.metadata.vulnerabilities) {
      const vulns = audit.metadata.vulnerabilities;
      const total = Object.values(vulns).reduce((a, b) => a + b, 0);
      
      if (total > 0) {
        console.log(`${YELLOW}⚠️  发现${total}个漏洞：${RESET}`);
        console.log(`   严重: ${vulns.critical || 0}`);
        console.log(`   高危: ${vulns.high || 0}`);
        console.log(`   中危: ${vulns.moderate || 0}`);
        console.log(`   低危: ${vulns.low || 0}`);
        hasWarnings = true;
      } else {
        console.log(`${GREEN}✓ 未发现已知漏洞${RESET}`);
      }
    }
  } catch (error) {
    console.log(`${YELLOW}⚠️  npm audit执行失败，跳过依赖检查${RESET}`);
  }
}

// 检查Dockerfile安全配置
function checkDockerfile() {
  console.log('\n🐳 检查Dockerfile安全配置...');
  
  const prodDockerfile = path.join(process.cwd(), 'Dockerfile.prod');
  if (!fs.existsSync(prodDockerfile)) {
    console.log(`${RED}❌ 未找到生产Dockerfile${RESET}`);
    hasErrors = true;
    return;
  }
  
  const content = fs.readFileSync(prodDockerfile, 'utf8');
  const checks = [
    {
      name: '使用非root用户',
      pattern: /USER\s+(?!root\b)/,
      required: true
    },
    {
      name: '使用Alpine基础镜像',
      pattern: /FROM.*alpine/,
      required: true
    },
    {
      name: '多阶段构建',
      pattern: /FROM.*AS.*builder/,
      required: true
    },
    {
      name: '仅安装生产依赖',
      pattern: /--only=production/,
      required: true
    }
  ];
  
  let allPassed = true;
  checks.forEach(check => {
    if (check.pattern.test(content)) {
      console.log(`${GREEN}✓ ${check.name}${RESET}`);
    } else if (check.required) {
      console.log(`${RED}❌ ${check.name}${RESET}`);
      allPassed = false;
    } else {
      console.log(`${YELLOW}⚠️  ${check.name}（可选）${RESET}`);
    }
  });
  
  if (!allPassed) {
    hasErrors = true;
  }
}

// 检查配置文件中的硬编码密钥
function checkHardcodedSecrets() {
  console.log('\n🔑 检查硬编码密钥...');
  
  const configFiles = [
    'src/config.ts',
    'astro.config.mjs',
    'tailwind.config.mjs'
  ];
  
  const secretPatterns = [
    /api[_-]?key\s*[:=]\s*['"][^'"]{10,}['"]/i,
    /secret\s*[:=]\s*['"][^'"]{10,}['"]/i,
    /password\s*[:=]\s*['"][^'"]{6,}['"]/i,
    /token\s*[:=]\s*['"][^'"]{10,}['"]/i
  ];
  
  let foundSecrets = false;
  
  configFiles.forEach(file => {
    const filePath = path.join(process.cwd(), file);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      secretPatterns.forEach(pattern => {
        if (pattern.test(content)) {
          console.log(`${RED}❌ 在${file}中发现疑似硬编码密钥${RESET}`);
          foundSecrets = true;
        }
      });
    }
  });
  
  if (!foundSecrets) {
    console.log(`${GREEN}✓ 未发现硬编码密钥${RESET}`);
  } else {
    hasErrors = true;
  }
}

// 主函数
async function main() {
  console.log(`${YELLOW}=== 虎虎博客安全预检查 ===${RESET}\n`);
  
  checkSensitiveFiles();
  checkNpmAudit();
  checkDockerfile();
  checkHardcodedSecrets();
  
  console.log(`\n${YELLOW}=== 检查完成 ===${RESET}`);
  
  if (hasErrors) {
    console.log(`\n${RED}❌ 发现严重问题，请修复后再部署！${RESET}`);
    process.exit(1);
  } else if (hasWarnings) {
    console.log(`\n${YELLOW}⚠️  发现警告，建议修复但可以继续部署${RESET}`);
    console.log(`${YELLOW}   运行 "npm run security:audit" 查看详细漏洞信息${RESET}`);
    process.exit(0);
  } else {
    console.log(`\n${GREEN}✅ 所有安全检查通过，可以安全部署！${RESET}`);
    process.exit(0);
  }
}

main().catch(error => {
  console.error(`${RED}安全检查脚本执行失败：${error}${RESET}`);
  process.exit(1);
});