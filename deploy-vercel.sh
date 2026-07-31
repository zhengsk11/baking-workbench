#!/usr/bin/env bash
set -e

# 烘焙工作台 - Vercel 一键部署脚本
# 使用方法：在项目根目录执行 ./deploy-vercel.sh

cd /workspace/baking-workbench

echo "=========================================="
echo "  烘焙工作台 · Vercel 部署脚本"
echo "=========================================="
echo ""

# 1. 确认依赖已安装
if ! command -v pnpm &>/dev/null; then
  echo "[1/4] 安装 pnpm..."
  npm install -g pnpm
fi

# 2. 安装项目依赖
if [ ! -d node_modules ]; then
  echo "[2/4] 安装项目依赖..."
  pnpm install
fi

# 3. 构建生产版本
echo "[3/4] 构建生产版本..."
pnpm build

# 4. 部署到 Vercel
echo "[4/4] 部署到 Vercel..."
echo ""
echo "首次运行会弹出浏览器/邮箱登录，按提示完成即可。"
echo "部署过程中问题答案推荐："
echo "  - Set up and deploy?  -> Y"
echo "  - Which scope?        -> 你的账号名"
echo "  - Link to existing project? -> N"
echo "  - Project name?       -> baking-workbench（回车默认）"
echo "  - In which directory? -> ./  （回车默认）"
echo "  - Want to modify settings? -> N"
echo ""
read -p "按回车开始部署..."
npx vercel --prod --yes

echo ""
echo "=========================================="
echo "  部署完成！"
echo "  打开上面的链接即可访问你的烘焙工作台"
echo "=========================================="
