/**
 * 演示赛季种子：先设置 SEED_DEMO=1，再执行官方内容 + 440 位演示学员。
 * 运行：pnpm db:seed:demo
 */
process.env.SEED_DEMO = "1";

import("./seed").catch((error) => {
  console.error(error);
  process.exit(1);
});
