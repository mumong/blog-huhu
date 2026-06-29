# 虎虎博客 - 快速操作指南

## 📍 项目位置
`/Users/mumong/.openclaw/workspace/projects/blog-huhu`

## 🚀 当前状态
- ✅ **开发容器运行中**：`blog-huhu-blog-1`（端口4321）
- ✅ **热更新正常**：文件修改后自动刷新
- ✅ **文章数量**：3篇原创 + 示例文章
- ✅ **简历页面**：已优化，包含完整个人信息
- ✅ **安全配置**：已准备生产环境部署方案

## 🌐 访问地址
- 开发环境：http://localhost:4321/
- 简历页面：http://localhost:4321/resume
- 健康检查：http://localhost:4321/health

## 🔒 安全部署准备

### 生产环境已就绪
- ✅ **生产Dockerfile**：`Dockerfile.prod`（非root用户，多阶段构建）
- ✅ **生产编排**：`docker-compose.prod.yml`（安全配置，资源限制）
- ✅ **Nginx配置**：`nginx.conf`（HTTPS，安全头，速率限制）
- ✅ **部署脚本**：`deploy.sh`（一键部署）
- ✅ **安全指南**：`deploy-guide.md`（详细安全配置）

### 快速部署到公网
```bash
# 一键部署生产环境
npm run deploy:prod

# 或分步部署
npm run deploy:build    # 构建生产镜像
npm run deploy:up      # 启动生产环境
npm run deploy:logs    # 查看生产日志
```

## 📝 内容管理

### 添加/修改文章
1. 编辑文件：`src/data/blog/文章名.md`
2. 保存文件
3. 刷新浏览器查看效果

### 文章格式模板
```markdown
---
title: "文章标题"
description: "文章描述"
pubDatetime: 2026-03-26T09:00:00
author: "虎虎"
tags: ["标签1", "标签2"]
draft: false
featured: false
---

文章正文...
```

### 修改简历
1. 编辑文件：`src/pages/resume.astro`
2. 保存文件
3. 刷新 http://localhost:4321/resume

## 🛠️ 常用命令

### 开发环境（Docker）
```bash
# 查看容器状态
docker ps | grep blog-huhu

# 查看日志
docker compose logs -f

# 停止容器
docker compose down

# 重新启动
docker compose up -d
```

### 生产环境
```bash
# 安全检查
npm run security:audit
./scripts/check-security.js

# 部署生产
./deploy.sh

# 管理生产环境
npm run deploy:down    # 停止
npm run deploy:logs    # 查看日志
npm run deploy:up      # 启动
```

### 本地开发方式
```bash
# 进入项目目录
cd /Users/mumong/.openclaw/workspace/projects/blog-huhu

# 安装依赖（首次）
npm install

# 启动开发服务器
npm run dev
```

## 🔧 故障排除

### 端口被占用
```bash
# 查找占用4321端口的进程
lsof -i :4321

# 停止占用进程
kill -9 <PID>
```

### 容器启动失败
```bash
# 查看详细错误
docker compose logs --tail=50

# 重新构建镜像
docker compose build --no-cache
```

### 热更新不工作
1. 检查文件是否在挂载卷内
2. 查看容器日志：`docker compose logs -f`
3. 重启容器：`docker compose restart`

## 🛡️ 安全建议（公网部署前）

1. **获取SSL证书**
   ```bash
   # 使用Let's Encrypt（需要域名）
   certbot certonly --standalone -d your-domain.com
   ```

2. **配置防火墙**
   ```bash
   # Ubuntu示例
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw enable
   ```

3. **使用Cloudflare**
   - 免费CDN和DDoS防护
   - WAF（Web应用防火墙）
   - 配置DNS解析到Cloudflare

4. **定期安全检查**
   ```bash
   npm run security:audit      # 检查依赖漏洞
   npm run security:scan       # 扫描Docker镜像
   ./scripts/check-security.js # 运行安全检查
   ```

## 📞 技术支持
- 查看完整文档：`README.md`
- 安全部署指南：`deploy-guide.md`
- 检查当前状态：本文件
- 实时编辑：修改文件后自动生效

---

**最后更新**：2026-03-26 13:00
**状态**：✅ 开发环境正常，✅ 生产环境就绪
**安全等级**：🛡️ 已配置基础安全，公网部署前需完成SSL和防火墙配置