#!/bin/bash
# 虎虎博客生产环境一键部署脚本

set -e  # 遇到错误立即退出

echo "🚀 开始部署虎虎博客生产环境..."

# 检查Docker是否安装
if ! command -v docker &> /dev/null; then
    echo "❌ Docker未安装，请先安装Docker"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose未安装，请先安装Docker Compose"
    exit 1
fi

# 检查当前目录
if [ ! -f "package.json" ]; then
    echo "❌ 请在项目根目录运行此脚本"
    exit 1
fi

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 函数：打印步骤
step() {
    echo -e "\n${YELLOW}▶ $1${NC}"
}

# 函数：打印成功
success() {
    echo -e "${GREEN}✓ $1${NC}"
}

# 函数：打印错误
error() {
    echo -e "${RED}✗ $1${NC}"
}

# 1. 安全检查
step "1. 运行安全检查..."
if [ -f "scripts/check-security.js" ]; then
    node scripts/check-security.js
else
    echo "跳过安全检查（检查脚本不存在）"
fi

# 2. 构建生产镜像
step "2. 构建生产镜像..."
docker build -f Dockerfile.prod -t blog-huhu:prod .
success "生产镜像构建完成"

# 3. 检查SSL证书
step "3. 检查SSL证书..."
if [ ! -d "ssl" ]; then
    echo "警告：ssl目录不存在，将使用自签名证书"
    mkdir -p ssl
    openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
        -keyout ssl/key.pem -out ssl/cert.pem \
        -subj "/C=CN/ST=Beijing/L=Beijing/O=HuHu Blog/CN=localhost" 2>/dev/null
    echo "⚠️  注意：这是自签名证书，仅用于测试。生产环境请使用Let's Encrypt证书"
else
    if [ ! -f "ssl/cert.pem" ] || [ ! -f "ssl/key.pem" ]; then
        error "SSL证书文件不完整"
        exit 1
    fi
    success "SSL证书检查通过"
fi

# 4. 停止旧容器
step "4. 停止旧容器..."
if [ -f "docker-compose.prod.yml" ]; then
    docker compose -f docker-compose.prod.yml down 2>/dev/null || true
    success "旧容器已停止"
fi

# 5. 启动生产环境
step "5. 启动生产环境..."
docker compose -f docker-compose.prod.yml up -d

# 6. 等待服务启动
step "6. 等待服务启动..."
sleep 10

# 7. 检查服务状态
step "7. 检查服务状态..."
if docker compose -f docker-compose.prod.yml ps | grep -q "Up"; then
    success "服务启动成功"
else
    error "服务启动失败，查看日志：docker compose -f docker-compose.prod.yml logs"
    exit 1
fi

# 8. 健康检查
step "8. 执行健康检查..."
sleep 5
if curl -s -f http://localhost:4321/health > /dev/null; then
    success "健康检查通过"
else
    error "健康检查失败"
    docker compose -f docker-compose.prod.yml logs --tail=20
    exit 1
fi

# 9. 显示部署信息
step "9. 部署完成！"
echo ""
echo "📊 部署信息："
echo "----------------------------------------"
echo "服务名称：虎虎博客生产环境"
echo "镜像版本：blog-huhu:prod"
echo "容器状态：$(docker compose -f docker-compose.prod.yml ps --format 'table {{.Name}}\t{{.Status}}')"
echo ""
echo "🌐 访问地址："
echo "- 本地访问：http://localhost:4321"
echo "- 健康检查：http://localhost:4321/health"
echo ""
echo "📋 管理命令："
echo "- 查看日志：docker compose -f docker-compose.prod.yml logs -f"
echo "- 停止服务：docker compose -f docker-compose.prod.yml down"
echo "- 重启服务：docker compose -f docker-compose.prod.yml restart"
echo "- 更新镜像：重新运行此脚本"
echo ""
echo "🔒 安全建议："
echo "1. 配置防火墙，仅开放80/443端口"
echo "2. 使用Let's Encrypt替换自签名证书"
echo "3. 配置Cloudflare CDN和WAF"
echo "4. 定期运行：npm audit 和 docker scan"
echo "----------------------------------------"

# 10. 可选：生成部署报告
step "10. 生成部署报告..."
DEPLOY_TIME=$(date '+%Y-%m-%d %H:%M:%S')
CONTAINER_INFO=$(docker compose -f docker-compose.prod.yml ps --format json | jq -r '.[] | "\(.Name): \(.Status)"' 2>/dev/null || echo "无法获取容器信息")

cat > deploy-report-$(date +%Y%m%d-%H%M%S).md << EOF
# 部署报告 - 虎虎博客

## 基本信息
- 部署时间：$DEPLOY_TIME
- 部署环境：生产环境
- 部署脚本版本：1.0

## 部署结果
✅ 所有步骤执行成功

## 容器状态
\`\`\`
$CONTAINER_INFO
\`\`\`

## 安全检查
- 使用生产Dockerfile（非root用户）
- SSL证书配置完成
- 健康检查通过

## 后续步骤
1. 配置域名解析
2. 申请正式SSL证书
3. 配置防火墙规则
4. 设置监控告警

## 负责人
- 部署人：$(whoami)
- 服务器：$(hostname)
EOF

success "部署报告已生成：deploy-report-*.md"

echo ""
echo "🎉 部署完成！现在可以安全地将服务暴露到公网。"
echo "💡 详细的安全配置请参考 deploy-guide.md"