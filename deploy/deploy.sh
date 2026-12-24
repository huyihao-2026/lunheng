#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
COMPOSE=(docker compose --env-file "$SCRIPT_DIR/.env" -f "$SCRIPT_DIR/docker-compose.prod.yml")
if [[ -f "$SCRIPT_DIR/offline" ]]; then export ASR_IMAGE=lunheng:whisper-760e5e43; fi

usage() {
  cat <<'EOF'
用法: bash deploy/deploy.sh <init|up|down|logs|ps|check|backup|restore> [参数]

  init     生成 deploy/.env；可追加公网 IPv4 或域名，不覆盖已有文件
  up       校验 compose、构建并启动；已导入镜像时使用 up --no-build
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
    echo 'deploy/.env 已存在，请编辑该文件。' >&2
    return 1
  fi
  local secret password host="${1:-lunheng.example.com}"
  [[ "$host" =~ ^[a-zA-Z0-9.-]+$ ]] || { echo '请只填公网 IPv4 或域名' >&2; exit 1; }
  secret="$(openssl rand -hex 32)"
  password="$(openssl rand -hex 16)"
  (umask 077; set -C; sed -e "s|^DOMAIN=.*|DOMAIN=$host|" -e "s|^AUTH_SECRET=.*|AUTH_SECRET=$secret|" \
    -e "s|^DEMO_PASSWORD=.*|DEMO_PASSWORD=$password|" "$SCRIPT_DIR/env.example" > "$SCRIPT_DIR/.env")
  echo '已生成 deploy/.env 和随机密钥。确认 DOMAIN，按需填写 AI_API_KEY，再运行 up。'
}

configure_host() {
  DOMAIN="$(sed -n 's/^DOMAIN=//p' "$SCRIPT_DIR/.env" | tr -d '\r')"
  if [[ ! "$DOMAIN" =~ ^[a-zA-Z0-9.-]+\.[a-zA-Z0-9-]+$ || "$DOMAIN" == "lunheng.example.com" ]]; then
    echo '请在 deploy/.env 填写固定公网 IPv4 或已解析的域名，不带 https://、路径或端口。' >&2
    exit 1
  fi
  TLS_POLICY=domain_tls
  if [[ "$DOMAIN" =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]]; then TLS_POLICY=ip_tls; fi
  export DOMAIN TLS_POLICY
}

login_ready() {
  [[ "$(curl -sS --max-time 8 --resolve "$DOMAIN:443:127.0.0.1" -o /dev/null -w '%{http_code}' "https://$DOMAIN/login")" == 200 ]]
}

up() {
  need_docker
  if [[ ! -f "$SCRIPT_DIR/.env" ]]; then init_env; return; fi
  configure_host
  if grep -q '^AUTH_SECRET=replace-with-' "$SCRIPT_DIR/.env"; then
    echo '请替换 AUTH_SECRET 占位值。' >&2; exit 1
  fi
  local f mode="${1:---build}"
  if [[ -f "$SCRIPT_DIR/offline" ]]; then mode=--no-build; fi
  [[ "$mode" == --build || "$mode" == --no-build ]] || { usage; exit 1; }
  for f in config.json tokenizer.json vocabulary.txt model.bin; do
    [[ -s "$ROOT_DIR/asr-models/faster-whisper-small/$f" ]] || { echo "语音模型缺少 $f，见 docs/DEPLOY_HK.md" >&2; exit 1; }
  done
  (cd "$ROOT_DIR/asr-models/faster-whisper-small" && echo '3e305921506d8872816023e4c273e75d2419fb89b24da97b4fe7bce14170d671  model.bin' | sha256sum -c -)
  "${COMPOSE[@]}" config >/dev/null
  if [[ "$mode" == --no-build ]]; then
    "${COMPOSE[@]}" up -d --no-build --pull never
  else
    "${COMPOSE[@]}" up -d --build
  fi
  echo '等待 Caddy 签发证书并验证登录页…'
  for _ in $(seq 1 30); do
    if login_ready 2>/dev/null && [[ "$(docker inspect -f '{{.State.Health.Status}}' lunheng-asr)" == healthy ]]; then check; return; fi
    sleep 5
  done
  check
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
  configure_host
  "${COMPOSE[@]}" ps
  login_ready || { echo 'HTTPS 检查失败，检查 80/443 和 docker logs lunheng-caddy。' >&2; return 1; }
  echo "本机 HTTPS 登录页正常，请从手机复测 https://$DOMAIN/login"
  "${COMPOSE[@]}" exec -T app node -e "fetch('http://127.0.0.1:3000/api/asr/health',{signal:AbortSignal.timeout(6000)}).then(r=>r.json()).then(h=>{console.log(h);if(!h.ok||h.provider!=='whisper')process.exit(1)})" || {
    echo '语音未就绪，检查 docker logs lunheng-asr，稍后重试 check。' >&2; return 1;
  }
  echo '正在用 20 秒中文样本测试模型加载与转写…'
  "${COMPOSE[@]}" exec -T app node -e '
    const form = new FormData();
    form.set("file", new Blob([require("node:fs").readFileSync(0)], {type:"audio/wav"}), "test.wav");
    form.set("model", process.env.WHISPER_MODEL);
    form.set("language", "zh");
    form.set("vad_filter", "true");
    fetch(process.env.WHISPER_BASE_URL + "/audio/transcriptions", {method:"POST", body:form, signal:AbortSignal.timeout(60000)})
      .then(async r => {
        if (!r.ok || !(await r.json()).text?.includes("程序正义")) throw Error("未识别出样本关键词");
        console.log("中文转写正常");
      }).catch(e => {console.error(e.message); process.exitCode=1});
  ' < "$ROOT_DIR/tests/fixtures/asr-zh-20s.wav"
}

case "${1:-}" in
  init) init_env "${2:-}" ;;
  up) up "${2:-}" ;;
  down) need_docker; "${COMPOSE[@]}" down ;;
  logs) need_docker; "${COMPOSE[@]}" logs -f app ;;
  ps) need_docker; "${COMPOSE[@]}" ps ;;
  check) check ;;
  backup) backup ;;
  restore) shift; restore "${1:-}" ;;
  *) usage; exit 1 ;;
esac
