#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
COMPOSE=(docker compose --env-file "$SCRIPT_DIR/.env" -f "$SCRIPT_DIR/docker-compose.prod.yml")

usage() {
  cat <<'EOF'
用法: ./deploy/deploy.sh <up|down|logs|ps|check|backup|restore> [备份文件]

  up       首次初始化 deploy/.env（如不存在）、校验 compose、构建并启动
  down     停止容器（保留数据卷）
  logs     跟踪 app 日志
  ps       查看容器状态与健康
  check    检查 app / Caddy 健康与 HTTPS
  backup   备份 SQLite 数据卷到 deploy/backups/
  restore  从备份文件恢复（会覆盖当前数据库）
EOF
}

need_docker() {
  command -v docker >/dev/null 2>&1 || { echo "缺少 docker，请先安装 Docker Engine + compose 插件" >&2; exit 1; }
  docker compose version >/dev/null 2>&1 || { echo "缺少 docker compose 插件" >&2; exit 1; }
}

init_env() {
  if [[ -f "$SCRIPT_DIR/.env" ]]; then
    return
  fi
  cp "$SCRIPT_DIR/env.example" "$SCRIPT_DIR/.env"
  local secret
  secret="$(openssl rand -hex 32)"
  # 兼容 GNU/BSD sed
  sed -i.bak "s|^AUTH_SECRET=.*|AUTH_SECRET=${secret}|" "$SCRIPT_DIR/.env"
  rm -f "$SCRIPT_DIR/.env.bak"
  chmod 600 "$SCRIPT_DIR/.env"
  echo "已生成 deploy/.env；请填写 DOMAIN、AI_API_KEY（可选）后重新运行 up。"
  echo "AUTH_SECRET 已自动生成，未打印。"
  exit 0
}

require_domain() {
  local domain
  domain="$(grep -E '^DOMAIN=' "$SCRIPT_DIR/.env" | head -1 | cut -d= -f2- | tr -d '\r')"
  if [[ -z "$domain" || "$domain" == "lunheng.example.com" ]]; then
    echo "请先在 deploy/.env 填写已解析到本机的 DOMAIN" >&2
    exit 1
  fi
  echo "$domain"
}

up() {
  need_docker
  init_env
  local domain
  domain="$(require_domain)"
  if [[ ! -d "$ROOT_DIR/asr-models/faster-whisper-small" ]]; then
    echo "缺少 asr-models/faster-whisper-small；请先按 docs/DEPLOY_HK.md 下载模型。" >&2
    exit 1
  fi
  "${COMPOSE[@]}" config >/dev/null
  "${COMPOSE[@]}" up -d --build
  echo "等待 app 健康检查（首次构建/播种可能需要 2-3 分钟）..."
  for _ in $(seq 1 60); do
    status="$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}starting{{end}}' lunheng 2>/dev/null || echo starting)"
    [[ "$status" == "healthy" ]] && break
    sleep 5
  done
  "${COMPOSE[@]}" ps
  echo "入口: https://${domain}"
}

backup() {
  need_docker
  local dir="$SCRIPT_DIR/backups"
  mkdir -p "$dir"
  local file="$dir/lunheng-$(date +%Y%m%d-%H%M%S).tar.gz"
  docker run --rm -v lunheng-prod_lunheng-data:/data:ro -v "$dir":/backup alpine \
    tar czf "/backup/$(basename "$file")" -C /data .
  echo "已备份: $file"
}

restore() {
  need_docker
  local file="${1:-}"
  [[ -n "$file" && -f "$file" ]] || { echo "用法: deploy.sh restore <备份文件>" >&2; exit 1; }
  local abs
  abs="$(cd "$(dirname "$file")" && pwd)/$(basename "$file")"
  docker run --rm -v lunheng-prod_lunheng-data:/data -v "$(dirname "$abs")":/backup alpine \
    sh -c "rm -rf /data/* && tar xzf /backup/$(basename "$abs") -C /data"
  "${COMPOSE[@]}" restart app
  echo "已恢复 $abs"
}

check() {
  need_docker
  "${COMPOSE[@]}" ps
  local health
  health="$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}unknown{{end}}' lunheng 2>/dev/null || echo missing)"
  echo "app container health: ${health}"
  local domain
  domain="$(require_domain)"
  curl -fsS -o /dev/null -w "https://${domain}/login: %{http_code}\n" "https://${domain}/login" || true
}

case "${1:-}" in
  up) up ;;
  down) need_docker; "${COMPOSE[@]}" down ;;
  logs) need_docker; "${COMPOSE[@]}" logs -f app ;;
  ps) need_docker; "${COMPOSE[@]}" ps ;;
  check) check ;;
  backup) backup ;;
  restore) shift; restore "${1:-}" ;;
  *) usage; exit 1 ;;
esac
