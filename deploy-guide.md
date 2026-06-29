# 虎虎博客 - 公网部署安全指南

> 当前真实的开发、Docker 生产部署、Cloudflare Tunnel、公网验证和未来迁移流程，请优先参考 `docs/operations-deployment.md`。
> 本文件保留为公网安全检查清单，不再作为唯一部署步骤来源。

## 🎯 部署目标
将博客安全地部署到公网，确保：
1. **数据安全**：防止数据泄露
2. **服务稳定**：防止DoS攻击
3. **访问安全**：HTTPS加密传输
4. **权限最小化**：最小权限原则

## 📋 部署前检查清单

### 1. 代码安全检查
- [ ] 移除敏感信息（API密钥、密码等）
- [ ] 检查依赖安全漏洞：`npm audit`
- [ ] 更新所有依赖到最新安全版本
- [ ] 移除开发调试代码

### 2. 服务器环境准备
- [ ] 操作系统更新到最新安全补丁
- [ ] 配置防火墙（仅开放必要端口）
- [ ] 安装Docker和Docker Compose
- [ ] 配置非root用户运行Docker

### 3. 域名和SSL证书
- [ ] 注册域名并配置DNS
- [ ] 申请SSL证书（Let's Encrypt免费）
- [ ] 配置证书自动续期

## 🚀 部署步骤

### 步骤1：构建生产镜像
```bash
# 切换到项目目录
cd /Users/mumong/.openclaw/workspace/projects/blog-huhu

# 构建生产镜像
docker build -f Dockerfile.prod -t blog-huhu:prod .

# 验证镜像
docker images | grep blog-huhu
```

### 步骤2：配置SSL证书（推荐使用Let's Encrypt）
```bash
# 创建SSL证书目录
mkdir -p ssl

# 使用certbot获取证书（需要域名已解析）
# 或者使用自签名证书测试：
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout ssl/key.pem -out ssl/cert.pem \
  -subj "/C=CN/ST=Beijing/L=Beijing/O=HuHu Blog/CN=your-domain.com"
```

### 步骤3：启动生产环境
```bash
# 使用生产配置启动
docker compose -f docker-compose.prod.yml up -d

# 检查服务状态
docker compose -f docker-compose.prod.yml ps
docker compose -f docker-compose.prod.yml logs -f
```

### 步骤4：配置防火墙（以Ubuntu为例）
```bash
# 安装ufw
sudo apt update && sudo apt install ufw

# 配置防火墙规则
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp   # HTTP（用于证书验证）
sudo ufw allow 443/tcp  # HTTPS
sudo ufw enable

# 查看状态
sudo ufw status verbose
```

### 步骤5：配置监控和日志
```bash
# 查看实时日志
docker compose -f docker-compose.prod.yml logs -f --tail=100

# 设置日志轮转（在宿主机）
sudo tee /etc/logrotate.d/blog-huhu << EOF
/var/lib/docker/containers/*/*.log {
    daily
    rotate 7
    compress
    delaycompress
    missingok
    copytruncate
}
EOF
```

## 🔒 安全加固措施

### 1. 容器安全
- **非root用户运行**：Dockerfile中已配置 `USER nodejs`
- **只读文件系统**：`read_only: true`
- **无新权限**：`no-new-privileges:true`
- **资源限制**：CPU和内存限制防止资源耗尽

### 2. 网络安全
- **HTTPS强制**：Nginx配置HTTP重定向到HTTPS
- **安全头**：CSP、HSTS、X-Frame-Options等
- **速率限制**：可在Nginx中配置
- **IP白名单**：如需限制访问来源

### 3. 应用安全
- **输入验证**：Astro静态站点，XSS风险较低
- **依赖安全**：定期运行 `npm audit`
- **敏感信息**：使用环境变量，不硬编码

### 4. 数据安全
- **无数据库**：静态博客，无数据泄露风险
- **备份策略**：定期备份文章内容
- **版本控制**：所有内容在Git中管理

## 🛡️ 高级安全选项（可选）

### 1. 使用Cloudflare
- 免费CDN和DDoS防护
- WAF（Web应用防火墙）
- 速率限制和机器人防护
- 配置步骤：
  1. 将DNS解析到Cloudflare
  2. 启用代理（橙色云）
  3. 配置安全规则

### 2. 使用Fail2ban防暴力破解
```bash
# 安装Fail2ban
sudo apt install fail2ban

# 创建Nginx jail配置
sudo tee /etc/fail2ban/jail.local << EOF
[nginx-http-auth]
enabled = true
port = http,https
filter = nginx-http-auth
logpath = /var/log/nginx/access.log
maxretry = 3
bantime = 3600
EOF

sudo systemctl restart fail2ban
```

### 3. 定期安全扫描
```bash
# 使用trivy扫描镜像漏洞
docker run --rm aquasec/trivy image blog-huhu:prod

# 使用snyk检查依赖
npx snyk test
```

## 🚨 应急响应计划

### 发现问题时：
1. **立即隔离**：`docker compose -f docker-compose.prod.yml down`
2. **分析日志**：检查异常访问模式
3. **更新修复**：修复漏洞后重新部署
4. **通知用户**：如有数据影响

### 定期维护：
- 每周：检查依赖安全更新
- 每月：更新基础镜像
- 每季度：安全审计和渗透测试

## 📞 技术支持

### 监控指标
- 服务可用性：`http://your-domain.com/health`
- 响应时间：< 500ms
- 错误率：< 0.1%

### 报警设置
- 服务不可用超过5分钟
- 异常流量突增
- 安全事件日志

---

## 🎉 部署完成检查

访问以下地址验证：
1. HTTPS访问：`https://your-domain.com/`
2. 健康检查：`https://your-domain.com/health`
3. 安全头检查：使用 https://securityheaders.com/
4. SSL检查：使用 https://www.ssllabs.com/ssltest/

一切正常后，你的博客就安全地运行在公网上了！
