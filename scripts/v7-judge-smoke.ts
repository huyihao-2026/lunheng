import { evaluateTranscript } from "@/lib/evaluation/evaluate";
import { enhanceEvaluation } from "@/lib/ai/judge";

async function main() {
  const transcript = "程序正义不是结果公平，而是看这个结果怎么产生的。规则要事先公开，双方都能说话，裁判不能有私利。比如分蛋糕，切的人最后拿。";
  const base = evaluateTranscript({ transcript, durationSec: 45, pauses: [] });
  const out = await enhanceEvaluation(base, transcript, "smoke-v7");
  console.log(JSON.stringify({
    provider: out.aiProvider,
    sameScore: out.overall === base.overall,
    summary: out.summary,
    nextAction: out.nextAction,
    rewrites: out.rewrite.length,
  }, null, 2));
}

main();
