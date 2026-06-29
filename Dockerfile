FROM node:20-alpine

WORKDIR /app

# 复制依赖文件
COPY package*.json ./

# 安装依赖（在容器内安装，确保native binding正确）
RUN npm ci

# 复制源代码（排除node_modules）
COPY . .

# 暴露端口
EXPOSE 4321

# 启动开发服务器
CMD ["sh", "-c", "npx astro dev --host 0.0.0.0 --port 4321"]
