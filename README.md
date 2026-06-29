# 虎虎的博客

基于 Astro + AstroPaper 主题的个人博客，支持中英双语。

## 🎯 快速开始

### 项目位置
```
/Users/mumong/.openclaw/workspace/projects/blog-huhu
```

### 当前状态
- ✅ **开发服务器已启动**：容器 `blog-huhu-blog-1` 正在运行
- ✅ **访问地址**：http://localhost:4321/
- ✅ **简历页面**：http://localhost:4321/resume
- ✅ **热更新已启用**：修改文件后自动刷新

## 🚀 启动方式（任选其一）

### 方式一：使用 Docker（推荐）
```bash
# 进入项目目录
cd /Users/mumong/.openclaw/workspace/projects/blog-huhu

# 启动容器（后台运行）
docker compose up -d

# 查看容器状态
docker compose ps

# 查看日志
docker compose logs -f

# 停止容器
docker compose down
```

### 方式二：本地 Node.js
```bash
# 进入项目目录
cd /Users/mumong/.openclaw/workspace/projects/blog-huhu

# 安装依赖（首次运行）
npm install

# 启动开发服务器
npm run dev

# 访问：http://localhost:4321/
```

## 📝 内容管理

### 1. 写文章
**文章存放位置**：`src/data/blog/`

**创建新文章**：
```bash
# 创建中文文章
touch src/data/blog/我的文章-zh.md

# 创建英文文章
touch src/data/blog/my-article-en.md
```

**文章模板**：
```markdown
---
title: "文章标题"
description: "文章描述"
pubDatetime: 2026-03-26T09:00:00
author: "虎虎"
tags: ["技术", "生活"]
draft: false
featured: false
lang: "zh"  # 或 "en"
---

# 文章正文

这里写文章内容...

![图片描述](../../assets/images/your-image.png)
```

**必填字段**：
- `title`: 文章标题
- `description`: 文章描述（SEO用）
- `pubDatetime`: 发布时间（ISO 8601格式）
- `tags`: 标签数组
- `lang`: 语言（`zh` 或 `en`）

### 2. 编辑简历
**简历文件**：`src/pages/resume.astro`

**编辑流程**：
1. 打开文件：`/Users/mumong/.openclaw/workspace/projects/blog-huhu/src/pages/resume.astro`
2. 修改 HTML + TailwindCSS 内容
3. 保存文件
4. 刷新浏览器：http://localhost:4321/resume

**简历内容建议**：
- 个人信息（姓名、联系方式、GitHub等）
- 工作经历（时间线形式）
- 技能标签云
- 项目展示
- 教育背景
- 证书/奖项

### 3. 添加图片
**图片存放位置**：`src/assets/images/`

**引用方式**：
```markdown
![图片描述](../../assets/images/your-image.png)
```

## 🔄 实时编辑流程

### Docker 容器已配置的挂载卷：
| 宿主机路径 | 容器路径 | 说明 |
|------------|----------|------|
| `./src/data/blog` | `/app/src/data/blog` | **文章目录** - 修改后自动更新 |
| `./src/pages/resume.astro` | `/app/src/pages/resume.astro` | **简历页面** - 修改后自动更新 |
| `./src/assets/images` | `/app/src/assets/images` | **图片资源** |
| `./src/config.ts` | `/app/src/config.ts` | 网站配置 |

### 操作步骤：
1. **修改文章**：编辑宿主机 `src/data/blog/` 下的 `.md` 文件
2. **修改简历**：编辑宿主机 `src/pages/resume.astro` 文件
3. **自动热更新**：容器内 Astro dev server 检测到文件变更
4. **刷新查看**：浏览器刷新页面即可看到更新

## ⚙️ 常用命令

### 部署和运维文档

当前网站采用 Astro 静态构建 + Nginx Docker 镜像部署。Mac 适合做开发和设计调试，长期公网服务建议放到 VPS、NAS、云服务器或静态托管平台。

详细说明见：[Personal Site Operations and Deployment](docs/operations-deployment.md)

### Docker 相关
```bash
# 启动服务
docker compose up -d

# 停止服务
docker compose down

# 查看容器状态
docker compose ps

# 查看实时日志
docker compose logs -f

# 重启容器
docker compose restart

# 进入容器（调试用）
docker compose exec blog bash
```

### 项目命令
```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview

# 格式化代码
npm run format

# 生成翻译模板
npm run translate my-article-zh.md en
```

## 📁 项目结构
```
blog-huhu/
├── src/
│   ├── data/blog/          ← 📝 文章目录（.md文件）
│   │   ├── examples/       ← 示例文章
│   │   ├── my-article-zh.md
│   │   └── my-article-en.md
│   ├── pages/
│   │   ├── resume.astro    ← 📄 简历页面
│   │   ├── index.astro     ← 首页
│   │   └── about.astro     ← 关于页面
│   ├── assets/images/      ← 🖼️ 图片资源
│   ├── components/         ← 组件目录
│   ├── config.ts           ← 网站配置
│   └── content.config.ts   ← 内容schema
├── scripts/
│   └── translate.js        ← 翻译脚本
├── Dockerfile              ← Docker构建文件
├── docker-compose.yml      ← Docker编排配置
├── package.json            ← 项目依赖
└── README.md               ← 本文件
```

## ⚠️ 重要注意事项

### 1. 文件路径
- 所有操作都在 **宿主机** 上进行
- 容器会自动同步修改
- 不要直接在容器内修改文件

### 2. 网络访问
- 本地访问：http://localhost:4321/
- 局域网访问：http://192.168.24.49:4321/
- Google Fonts 可能因网络问题加载失败，不影响使用

### 3. 内容格式
- 文章使用 Markdown 格式
- 简历使用 Astro 组件（HTML + TailwindCSS）
- 图片支持 PNG、JPG、WebP 格式

### 4. 备份建议
重要文章建议定期备份到 Git 或云存储。

## 🚨 故障排除

### 容器无法启动
```bash
# 检查端口占用
lsof -i :4321

# 强制重建容器
docker compose down
docker compose up -d --build
```

### 修改不生效
1. 检查文件是否保存
2. 查看容器日志：`docker compose logs -f`
3. 重启容器：`docker compose restart`

### 无法访问页面
1. 检查容器状态：`docker compose ps`
2. 检查端口映射：`docker port blog-huhu-blog-1`
3. 检查防火墙设置

## 📞 技术支持
如有问题，可通过 OpenClaw Control UI 联系 mumong 助手。

---

**最后更新**：2026-03-26  
**当前版本**：v1.0.0  
**维护者**：虎虎的私人助手 mumong
