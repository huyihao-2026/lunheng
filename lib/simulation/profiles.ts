export type CandidateProfile = {
  background: string;
  strengths: string[];
  gaps: string[];
};

export type ScenarioProfile = {
  company: string;
  position: string;
  stage: string;
  interviewerName: string;
  interviewerTitle: string;
  candidate: CandidateProfile;
  rounds: number;
};

/**
 * 给每个场景一个真实、限定好的面试上下文。
 * 面试官、公司、岗位和候选人画像都在开场前展示，避免“AI 随便问”。
 */
export const SCENARIO_PROFILES: Record<string, ScenarioProfile> = {
  "product-pressure": {
    company: "星舟科技",
    position: "产品经理（校招）",
    stage: "C 轮 · 校园招聘",
    interviewerName: "陆凛",
    interviewerTitle: "高级产品经理 · 8 年面试官",
    candidate: {
      background: "大三在读，做过校园二手交易和社团招新项目，没有大厂实习。",
      strengths: ["用户感受敏锐", "愿意承认不确定", "能把场景讲具体"],
      gaps: ["数据证据偏少", "容易先铺背景再给结论"],
    },
    rounds: 4,
  },
  "product-standard": {
    company: "云杉协作",
    position: "产品经理（校招）",
    stage: "B 轮 SaaS · 校园招聘",
    interviewerName: "周岚",
    interviewerTitle: "产品负责人",
    candidate: {
      background: "大二在读，参与过课程项目和学生会协作工具的原型设计。",
      strengths: ["逻辑清楚", "善于拆流程", "对协作场景有观察"],
      gaps: ["商业理解偏弱", "缺少上线后的数据复盘"],
    },
    rounds: 4,
  },
  "consulting-case": {
    company: "北辰咨询",
    position: "咨询分析师（校招）",
    stage: "战略咨询 · 校园招聘",
    interviewerName: "沈砚",
    interviewerTitle: "项目经理",
    candidate: {
      background: "大二在读，打过商赛，但没有真实企业项目经验。",
      strengths: ["数字敏感", "愿意先搭框架", "表达有条理"],
      gaps: ["行业常识不足", "容易急着给结论而漏掉假设"],
    },
    rounds: 4,
  },
  "marketing-brand": {
    company: "拾光消费",
    position: "品牌管培生（校招）",
    stage: "新消费品牌 · 校园招聘",
    interviewerName: "许知夏",
    interviewerTitle: "品牌总监",
    candidate: {
      background: "大三在读，运营过校园公众号，做过一次小规模品牌活动。",
      strengths: ["创意表达", "对年轻用户有体感", "内容执行力强"],
      gaps: ["数据归因经验少", "容易把创意当成完整方案"],
    },
    rounds: 4,
  },
  "civil-service": {
    company: "东州市市直机关",
    position: "综合管理岗（公务员）",
    stage: "省考 · 结构化面试",
    interviewerName: "周明",
    interviewerTitle: "面试考官",
    candidate: {
      background: "本科在读，参加过社区志愿服务，没有机关工作经历。",
      strengths: ["条理清楚", "服务意识强", "态度稳定"],
      gaps: ["政策理解停留在概念", "举例不够具体"],
    },
    rounds: 4,
  },
  "teacher-demo": {
    company: "青禾中学",
    position: "高中语文教师（校招）",
    stage: "公办中学 · 校园招聘",
    interviewerName: "顾文清",
    interviewerTitle: "教研组长",
    candidate: {
      background: "师范生在读，做过两次家教，但没有独立带班经验。",
      strengths: ["亲和力强", "文本细读扎实", "愿意听追问"],
      gaps: ["课堂节奏控制", "对突发状况的处理经验少"],
    },
    rounds: 4,
  },
  "research-defense": {
    company: "东海大学",
    position: "应用心理学学硕（复试）",
    stage: "高校 · 学术型硕士复试",
    interviewerName: "梁思齐",
    interviewerTitle: "硕士生导师",
    candidate: {
      background: "本科应届，做过一项关于拖延行为的小样本问卷研究。",
      strengths: ["好奇心强", "读过一些原始文献", "愿意修正观点"],
      gaps: ["研究方法训练不足", "统计与因果推断容易说过头"],
    },
    rounds: 4,
  },
  "english-interview": {
    company: "Northshore FMCG",
    position: "Management Trainee",
    stage: "FMCG · Campus Recruitment",
    interviewerName: "Ms. Harper",
    interviewerTitle: "Regional Talent Manager",
    candidate: {
      background: "大二在读，CET-6，参加过英文演讲社团，没有海外经历。",
      strengths: ["敢开口", "表达有热情", "愿意用例子说明"],
      gaps: ["长句结构不稳", "面试里容易背准备好的答案"],
    },
    rounds: 4,
  },
};

export function profileFor(slug: string): ScenarioProfile | undefined {
  return SCENARIO_PROFILES[slug];
}
