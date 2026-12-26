# 中文转写：Paraformer + 独立标点

适用于现有 Next.js + Whisper 项目。默认配置保留 Whisper；使用下列覆盖文件启用 Sherpa。仅对中文请求优先使用 Paraformer。英文、中文服务繁忙、超时或无有效结果时仍需要 Whisper，因此请保留原有 WHISPER_*、ASR_MODEL 和模型文件。

## 本机使用

在仓库根目录执行。先单独准备中文服务，避免下载模型时影响已有站点：

```powershell
docker compose -f docker-compose.yml -f docker-compose.sherpa.yml up -d --build sherpa
docker compose -f docker-compose.yml -f docker-compose.sherpa.yml logs -f sherpa
```

首次启动从 sherpa-onnx GitHub Releases 下载两个模型归档，耗时取决于网络。等到服务启动完成后退出日志跟踪，用 `curl.exe http://127.0.0.1:8010/health` 查看模型名。模型保存在独立卷。若 GitHub 下载中断，重新启动 sherpa 服务即可重试。仅绑定本机地址，服务本身无账号认证，勿直接暴露到公网。

- 本地 `pnpm dev`：在 `.env.local` 设置 `ASR_PROVIDER=sherpa` 和 `SHERPA_URL=http://127.0.0.1:8010`，重启开发服务器。
- Docker 应用：`docker compose -f docker-compose.yml -f docker-compose.sherpa.yml up -d --build app`。按现有 compose 约定，需要预先准备 Whisper 模型。
- 已有原生应用：可在同机单独运行上述 sherpa 容器，使用与开发环境相同的两个变量，保留原有 ASR。应用的 `/api/asr/health` 在主服务不可用时会反映 Whisper 状态；实际每次使用的引擎以 `/api/asr` 返回的 provider 为准。
- 回退：原生应用改回 `ASR_PROVIDER=whisper` 并重启；Docker 应用仅用 `docker compose -f docker-compose.yml up -d app` 重建配置。再停止 sherpa，无需删除数据卷。

## 识别范围和限制

- 使用 [Paraformer 中文 2024-03-09](https://k2-fsa.github.io/sherpa/onnx/pretrained_models/offline-paraformer/paraformer-models.html) 的 INT8 权重及 [CT-Transformer](https://github.com/k2-fsa/sherpa-onnx/releases/tag/punctuation-models)。使用前核对上游模型许可。单进程串行推理，应用与两个识别引擎同机运行时应实测峰值内存和等待时间。
- 录音中沿用 4 秒重叠分片预览，并非有状态流式解码。停止后使用原始整段录音，超过 25 秒按低能量位置切段；标点输出若改变正文则弃用。最终稿比实时稿少至少 4 个字且缩短至少 15% 时，保留实时稿，提供整段稿供选择。实时稿也可能有重复，并非一定更准。
- 每次传入至多 16 个主题词。当前离线 Paraformer 接口不提供解码热词参数；服务在识别后，对同音同调、等长且仅一字不同的词做校对。不会根据参考答案补句。原有近音词规则仍在客户端运行。建议对照原始录音检查专名和否定词。
- 使用同一批手机录音对比 Whisper 和 Sherpa，分别记录错字、漏字、术语错误、等待时间和内存，再决定是否切换生产。暂未提供准确率或速度基准。
