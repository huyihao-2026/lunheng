# 数据与演示赛季

## 1. 两层种子

V2 把数据分成「官方内容」和「演示赛季」两层：

| 层 | 命令 | 内容 | 谁能看到 |
|---|---|---|---|
| 官方内容 | `pnpm db:seed` | 128 概念、24 篇精讲、30 话题、8 场景、120 词（CET4 60 / CET6 60）、1 个 Demo 账号（演示账号01，`isDemo=true`） | 所有用户 |
| 演示赛季 | `SEED_DEMO=1 pnpm db:seed:demo`，或 `pnpm db:seed:demo` | 在官方内容基础上重建 440 个 `isDemo=true` 的虚拟学员、好友关系、演示赛季榜单与 Demo 学习记录 | 仅 `isDemo` 账号（演示账号） |

> `pnpm db:seed:demo` 会先清空并重建全部数据，再写入 440 位演示学员；`pnpm db:seed` 只留 1 个 Demo 账号。两者都用于本地演示，不要对生产库随意执行。

## 2. 演示隔离

- `User.isDemo`：虚拟学员与演示账号为 `true`，真实注册用户为 `false`。
- 排行榜查询默认 `isDemo: false`，即真实用户只和真实用户比较。
- 只有当前登录用户本身是 `isDemo` 时，才把演示学员纳入排名，并显示「演示赛季」横幅。
- 未完成过一次完整训练（`weeklyScore = 0` 且无已完成 Session）的真实用户显示「未上榜」，不计算百分位、不生成 AI 观察。
- 演示账号登录时写入 `lh_demo` cookie（7 天），用于页面展示演示赛季标识。

## 3. 内容规模

- 概念：128（7 类计数 32 / 28 / 21 / 18 / 29 / 12 / 9，多标签可重叠）
- 深讲：24 篇，每篇 1200–1500 字
- 速览：104 篇
- 话题：30（难度 ★ 10 / ★★ 12 / ★★★ 8）
- 面试场景：8
- 英语词：120（CET4 60 / CET6 60）
- 跟读句：12（CET4 6 / CET6 6）
- 演示学员：440（仅 `SEED_DEMO=1`）

## 4. 新用户应为空

真实注册用户在完成第一次训练前，以下均为 0 或空态：

- `Session`、`ConceptProgress`、`WordProgress`、`Review`、`DailyStat`、`Badge`、`Note`
- streak / longestStreak / xp / weeklyScore / level 初始值
- 排行榜「未上榜」、AI 观察空态、知识库「本周新增 0」、图谱空态
- 英语「CET4 第 1 组」、今日已学 0、记忆保持 0、弱词空态、7 天柱状图空

可用 `pnpm exec tsx scripts/audit-new-user.ts <email>` 验证。

## 5. 重置与备份

```bash
# 只重置官方内容（会清空所有用户与学习记录）
pnpm db:seed

# 官方内容 + 演示赛季
pnpm db:seed:demo

# 仅备份 SQLite 文件
cp data/app.db data/app.backup.db
```

`data/`、`*.db` 已加入 `.gitignore`，不随代码提交。演示数据不包含真实个人信息；演示账号01与 440 位学员均为合成人物。
