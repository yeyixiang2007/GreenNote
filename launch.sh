# 1) 基础环境
sudo apt update -y && sudo apt install -y curl git docker.io
sudo systemctl enable --now docker
corepack enable

# 2) 数据库(PostgreSQL)与对象存储(MinIO)
sudo docker run -d --name greennote-postgres --restart unless-stopped \
  -e POSTGRES_USER=greennote -e POSTGRES_PASSWORD=greennote -e POSTGRES_DB=greennote \
  -p 5432:5432 postgres:16

# MinIO 管理控制台默认 http://<SERVER_HOST>:9001
export MINIO_ACCESS_KEY=greennote
export MINIO_SECRET_KEY=greennote123
sudo docker run -d --name greennote-minio --restart unless-stopped \
  -p 9000:9000 -p 9001:9001 \
  -e MINIO_ROOT_USER=$MINIO_ACCESS_KEY -e MINIO_ROOT_PASSWORD=$MINIO_SECRET_KEY \
  minio/minio server /data --console-address ":9001"

# 3) 进入项目并安装依赖
cd /path/to/GreenNote
pnpm install

# 4) 后端环境变量（管理员、鉴权、计算系数、存储、数据库）
export DATABASE_URL="postgresql://greennote:greennote@localhost:5432/greennote?schema=public"
export JWT_SECRET="changeme-please"
export ADMIN_EMAILS="admin@greennote.com"
export ADMIN_ALL="false"
export CARBON_PER_POINT_KG="1"
export STORAGE_ENDPOINT="http://localhost:9000"
export STORAGE_ACCESS_KEY="$MINIO_ACCESS_KEY"
export STORAGE_SECRET_KEY="$MINIO_SECRET_KEY"
export STORAGE_BUCKET="greennote"
export STORAGE_AUTO_INIT="true"

# 5) 生成客户端、迁移并灌入种子数据
pnpm -C apps/backend prisma:generate
pnpm -C apps/backend prisma:migrate
pnpm -C apps/backend prisma:seed

# 6) 启动后端与前端（开发模式）
# 前端需告诉浏览器请求后端的地址；将 SERVER_HOST 替换为你的服务器 IP 或域名
export SERVER_HOST="your.server.ip.or.domain"
pnpm -C apps/backend dev & \
VITE_API_BASE_URL="http://$SERVER_HOST:3000/api" pnpm -C apps/frontend dev --host 0.0.0.0 --port 5173 & \
wait
