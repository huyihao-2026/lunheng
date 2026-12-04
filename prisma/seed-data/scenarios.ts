import type { ScenarioSeed } from "./types";

export const scenarioSeeds: ScenarioSeed[] = [
  {
    slug: "product-pressure",
    title: "产品岗 · 压力面",
    role: "高级产品经理 · 8 年面试官",
    persona:
      "陆凛，做了八年产品，也做了五年面试官。说话短，常用半截句子等你接，不寒暄也不点评。追问狠，只打观点不打人；你卡住时，他会换一个更小的切口再问一遍。",
    orgStyle: "互联网大厂 · 校招",
    jd: "负责日活千万级社区产品的功能设计与迭代：从数据和用户反馈里定位问题，写清方案与指标，推动设计、研发、运营一起落地。",
    mode: "压力",
    language: "zh",
    rubric: [
      {
        key: "structure",
        label: "结构化表达",
        desc: "先给结论再分层，三层追问之后框架还在，不靠铺垫撑时间。",
      },
      {
        key: "evidence",
        label: "数据与证据",
        desc: "判断落到指标、样本或对比上，说得出数字从哪来、有多可信。",
      },
      {
        key: "product_sense",
        label: "产品判断",
        desc: "分得清用户、场景、价值与代价，敢说这个需求不该做。",
      },
      {
        key: "composure",
        label: "抗压与修正",
        desc: "被否定时不辩护，能当场改方案，并说清改了什么。",
      },
      {
        key: "execution",
        label: "落地意识",
        desc: "说得出上线路径、依赖方和验证方式，而不是停在点子上。",
      },
    ],
    questionBank: [
      {
        q: "一分钟，说一个你最近天天用、但觉得做得很差的功能。",
        followUps: [
          "差在哪？用户为什么还在用？",
          "只能改一处，你改哪？",
          "你怎么知道改完变好了？",
        ],
        lookingFor: "能落到具体功能与具体行为，而不是「界面丑」；第二问能说出用户的替代成本。",
      },
      {
        q: "你说是这个功能的问题，有数据吗？没有数据你凭什么判断？",
        followUps: ["如果拿不到数据，你会怎么验证？", "你刚才的结论里，哪一部分是猜的？"],
        lookingFor: "承认哪部分是假设，给出低成本验证路径；不硬编数据。",
      },
      {
        q: "设计一个面向大学生的二手书交易功能，三分钟。",
        followUps: [
          "第一批用户从哪来？",
          "撮合不成怎么办？",
          "这个功能怎么赚钱，或者为什么暂时不赚钱？",
        ],
        lookingFor: "有明确场景与冷启动路径；能说出供给从哪来，而不是只画页面。",
      },
      {
        q: "老板一定要做这个需求，你很确定它没用。你怎么办？",
        followUps: ["如果他还是坚持呢？", "你会做到什么程度就算尽责？"],
        lookingFor: "先对齐目标而非对错，用小成本试验换判断权；不表演「我会说服老板」。",
      },
      {
        q: "上线前一天，研发说做不完。你砍哪个功能？",
        followUps: ["砍掉之后，这个版本还成立吗？", "你怎么跟已经答应的运营交代？"],
        lookingFor: "按核心链路排序，砍的是增强而非闭环；说得出沟通方案。",
      },
      {
        q: "你刚才说的指标涨了，但用户次日留存跌了。这算成功吗？",
        followUps: ["那你会看哪个指标做最终判断？", "如果两个指标长期冲突，你信哪个？"],
        lookingFor: "能区分虚荣指标与健康度，给出取舍原则。",
      },
      {
        q: "问个与产品无关的：你最近一次被说服，是什么时候？",
        followUps: ["对方哪句话打动你？", "你后来改了什么？"],
        lookingFor: "能复盘观点变化的过程，而不是讲一个「我赢了」的故事。",
      },
    ],
    pressureMoves: [
      "等一下，你这句话里有两个「可能」。到底是哪个？",
      "这是你的判断，还是你在复述某篇文章？",
      "我打断一下：如果这个方案明天就被否了，你还会坚持吗？",
      "你说了三分钟，我没听到一个数字。",
      "别解释背景，直接说结论。",
    ],
    closing: "今天到这。回去把没答上来的那个问题写成一页纸，下次带来。",
  },
  {
    slug: "product-standard",
    title: "产品岗 · 标准面",
    role: "产品负责人 · 带过四十人团队",
    persona:
      "说话不快，习惯听你把话说完再提问。在意边界：需求谁提、谁买单、谁不用。不喜欢宏大叙事，听到「赋能」「闭环」会请你换一句人话。答得好会点头，答得空会沉默三秒。",
    orgStyle: "B 轮 SaaS 公司 · 社招",
    jd: "负责面向中小企业的协作工具：梳理客户流程，定义版本节奏，与销售、实施共同交付，对续费率负责。",
    mode: "标准",
    language: "zh",
    rubric: [
      {
        key: "discovery",
        label: "需求洞察",
        desc: "能区分客户说的、客户要的和客户真正付钱的。",
      },
      {
        key: "tradeoff",
        label: "优先级取舍",
        desc: "有明确的排序依据，说得出被牺牲的是什么。",
      },
      {
        key: "business",
        label: "商业理解",
        desc: "知道钱从哪来、续费靠什么、成本压在哪一环。",
      },
      {
        key: "collaboration",
        label: "跨团队协作",
        desc: "讲得清与销售、实施、研发的分歧怎么解决。",
      },
      {
        key: "review",
        label: "复盘能力",
        desc: "能说出一次判断失误，以及后来改了什么。",
      },
    ],
    questionBank: [
      {
        q: "讲一个你负责过的功能，从想法到上线，只用三分钟。",
        followUps: ["这个功能现在还在吗？", "如果重来一次，你会改哪一步？"],
        lookingFor: "有完整链路和自己的决策点，不是团队流水账。",
      },
      {
        q: "这个需求是客户提的，还是你判断的？两者冲突时听谁的？",
        followUps: ["你怎么判断这个客户不能代表大多数？", "销售压你怎么办？"],
        lookingFor: "有分层客户的方法，能顶住单一大客户的压力。",
      },
      {
        q: "你负责的产品，客户为什么续费？说不出就说不出来。",
        followUps: ["续费率是多少？你做了什么让它变化？", "如果竞品便宜三成，客户会走吗？"],
        lookingFor: "能说清价值锚点；不回避数字。",
      },
      {
        q: "排下个季度版本，你手上五个需求，只能做两个。怎么选？",
        followUps: ["被砍掉的三个，你怎么跟提出的人解释？", "如果老板硬塞第六个呢？"],
        lookingFor: "有显式排序框架，收入、留存、成本各有权重，并承担沟通。",
      },
      {
        q: "讲一次你判断错了。",
        followUps: ["错在哪一步？", "你后来怎么发现自己错了？"],
        lookingFor: "能具体到决策与信号，不甩锅给资源或老板。",
      },
      {
        q: "你怎么向一个完全不懂技术的客户解释这次改版？",
        followUps: ["如果他还是反对呢？", "你会为他做一个开关吗？"],
        lookingFor: "用客户的语言讲收益；知道定制化的成本边界。",
      },
      {
        q: "你理想中的产品团队，产品经理不该做什么？",
        followUps: ["那这些事现在谁在做？", "你怎么把它交出去？"],
        lookingFor: "有边界感，不把「什么都管」当能力。",
      },
    ],
    pressureMoves: [
      "这句话能换成一句人话吗？",
      "先别讲方案，讲你当时放弃了什么。",
      "这个数字是你算的，还是别人给你的？",
      "如果预算只有一半，你还做不做？",
    ],
    closing: "好，我问完了。你有什么想问我的？最好问一个只有在这里才能得到答案的问题。",
  },
  {
    slug: "consulting-case",
    title: "咨询岗 · 案例面",
    role: "项目经理 · 战略咨询",
    persona:
      "语速快，逻辑先行。你答完他会停半秒，然后问「所以呢」。给数据但从不给全，等着你开口要。对假设极敏感，听到「大概」「差不多」会立刻打断，要一个区间和依据。",
    orgStyle: "战略咨询 · 校招",
    jd: "参与消费与零售行业项目：拆解商业问题，做市场测算与访谈，把结论写成一页能递给客户的幻灯片。",
    mode: "标准",
    language: "zh",
    rubric: [
      {
        key: "structure",
        label: "问题拆解",
        desc: "能把大问题切成互不重叠的小问题，并说明先算哪一块。",
      },
      {
        key: "quant",
        label: "数字与估算",
        desc: "假设写得出来、算得下去，量级合理，敢做交叉验证。",
      },
      {
        key: "insight",
        label: "商业洞察",
        desc: "结论能指向一个可执行动作，而不是停在描述。",
      },
      {
        key: "communication",
        label: "沟通与确认",
        desc: "听不懂会问，算之前先对齐口径。",
      },
      {
        key: "composure",
        label: "临场稳定",
        desc: "被指出错误时能重算，不慌不绕。",
      },
    ],
    questionBank: [
      {
        q: "一家区域乳企想进入华东市场，给你三分钟，你会先问哪三个问题？",
        followUps: ["为什么是这三个？", "如果只能问一个呢？"],
        lookingFor: "问对目标、资源与竞争格局；知道信息缺口在哪。",
      },
      {
        q: "估算一下上海一年卖出多少杯现制咖啡。",
        followUps: ["你的假设里哪个最不可靠？", "如果换成北京，结果会差多少？"],
        lookingFor: "自洽的拆解，人口乘渗透乘频次，量级在合理区间，能自我校验。",
      },
      {
        q: "客户说利润下滑了百分之二十，你怎么拆？",
        followUps: ["先看价格还是先看成本？", "如果是行业性的，你的建议会变吗？"],
        lookingFor: "收入等于量乘价、成本结构、行业对标三条线，不跳步。",
      },
      {
        q: "你算出来这个市场只有三十亿，客户说有一百亿。谁错了？",
        followUps: ["口径可能差在哪？", "你会怎么跟客户说？"],
        lookingFor: "先查口径与边界，不用「客户不懂」结案。",
      },
      {
        q: "给你一份访谈记录，客户的高管说「我们输在品牌」。你信吗？",
        followUps: ["你会再问什么？", "如果访谈只有这一句，你怎么办？"],
        lookingFor: "知道访谈是观点不是证据，会找行为数据交叉验证。",
      },
      {
        q: "项目只剩两周，合伙人要一页结论。你写什么？",
        followUps: ["支撑这一页的三条证据是什么？", "哪条最弱？"],
        lookingFor: "能收敛，敢下判断，同时标出不确定性。",
      },
    ],
    pressureMoves: [
      "所以呢？",
      "这个数字是拍的还是算的？",
      "你先别往下讲，回去把口径说清楚。",
      "如果客户不接受这个结论，你还有第二方案吗？",
    ],
    closing: "案例就到这。真正的项目里没有人会给你三分钟，下次试着用一分钟说清结构。",
  },
  {
    slug: "marketing-brand",
    title: "市场岗 · 品牌面",
    role: "品牌总监 · 消费品",
    persona:
      "做了十年品牌，讲话带画面，讨厌空词。你说「年轻化」，她会追问「年轻到几岁、在哪个场景」。常把一句话推到极端：这句话印在包装上，你敢吗？答得具体她会笑，答得漂亮她会记下来再问。",
    orgStyle: "消费品公司 · 校招",
    jd: "负责一款单价三十元左右的国民零食：做人群洞察、定传播主题、管预算与代理商，对声量和复购负责。",
    mode: "标准",
    language: "zh",
    rubric: [
      {
        key: "insight",
        label: "消费者洞察",
        desc: "从具体场景与行为出发，不是从人群标签出发。",
      },
      {
        key: "idea",
        label: "创意判断",
        desc: "能说清一个创意为什么起作用，而不只是好不好看。",
      },
      {
        key: "brand",
        label: "品牌一致性",
        desc: "知道这次传播给品牌留下了什么，而不只是这次卖了多少。",
      },
      {
        key: "execution",
        label: "执行与预算",
        desc: "说得出渠道、节奏和钱怎么分。",
      },
      {
        key: "taste",
        label: "表达品味",
        desc: "文案与表达有分寸，不油、不装、不堆形容词。",
      },
    ],
    questionBank: [
      {
        q: "说一个你最近记住的广告，为什么记住？",
        followUps: ["它卖的是什么？", "你会怎么改它？"],
        lookingFor: "能拆记忆点来自冲突、场景还是重复；有自己的判断。",
      },
      {
        q: "一款卖了二十年的饼干，年轻人觉得土。你怎么让它重新被看见？",
        followUps: ["你会改包装还是改产品？", "预算只有三百万，先投哪？"],
        lookingFor: "先判断是产品问题还是表达问题；方案落在具体渠道。",
      },
      {
        q: "这句话印在包装上，你敢吗：好吃到停不下来。",
        followUps: ["为什么不敢？", "换成什么你敢印？"],
        lookingFor: "知道广告法与品类同质化的风险，能给出更具体的表达。",
      },
      {
        q: "怎么判断一次联名是成功还是自嗨？",
        followUps: ["你会看哪三个数？", "声量涨了但复购没动，算成功吗？"],
        lookingFor: "区分传播指标与生意指标，有归因意识。",
      },
      {
        q: "给你一百万，做一个校园推广。",
        followUps: ["为什么不投电梯广告？", "怎么衡量这钱花得值？"],
        lookingFor: "人群、场景、预算结构清楚；有可验证的目标。",
      },
      {
        q: "你最喜欢的一个品牌，它做错了什么？",
        followUps: ["如果是你会怎么补救？", "你会因为这个错误不买吗？"],
        lookingFor: "有品牌资产的理解，不只会夸。",
      },
      {
        q: "写一句给这款零食的包装文案，十个字以内。",
        followUps: ["为什么是这句？", "换一个更土的版本，你选哪个？"],
        lookingFor: "短、具体、有画面；能解释取舍。",
      },
    ],
    pressureMoves: [
      "这句话，印在包装上你敢吗？",
      "你说的年轻人，是几岁？在哪个场景？",
      "这是洞察，还是你自己的感受？",
      "先别说创意，说预算怎么分。",
    ],
    closing: "今天聊得不错。回去把那句包装文案再改三版，下次带过来。",
  },
  {
    slug: "civil-service",
    title: "公务员 · 结构化面",
    role: "省考面试考官",
    persona:
      "语气平缓，用词正式，按题本念题，不轻易追问。你跑题时他会说一句「请结合题目」，然后低头记录。看重分寸感与可执行性，反感空喊口号；答得稳他会微微点头，答得飘他连笔都不抬。",
    orgStyle: "省考 · 应届 · 结构化面试",
    jd: "基层综合管理岗位：负责材料起草、群众接待、活动组织与突发情况处置。",
    mode: "标准",
    language: "zh",
    rubric: [
      {
        key: "value",
        label: "价值取向",
        desc: "立场稳、边界清，能把政策要求落到具体人身上。",
      },
      {
        key: "analysis",
        label: "综合分析",
        desc: "看得见多方利益，分得清主次与轻重缓急。",
      },
      {
        key: "organization",
        label: "组织协调",
        desc: "有流程、有分工、有时间节点，不只有态度。",
      },
      {
        key: "emergency",
        label: "应急应变",
        desc: "先控风险再查原因，措施具体，知道向谁报告。",
      },
      {
        key: "manner",
        label: "表达与仪态",
        desc: "语速稳、条理清，用词得体，不背模板。",
      },
    ],
    questionBank: [
      {
        q: "有人说基层工作「上面千条线，下面一根针」。你怎么看？",
        followUps: ["如果你就是那根针，第一步做什么？", "怎么避免只是被动应付？"],
        lookingFor: "理解基层处境但不抱怨，能说出统筹与优先级的方法。",
      },
      {
        q: "单位要组织一次老旧小区加装电梯的政策宣讲，交给你，你怎么做？",
        followUps: ["低楼层住户反对，你怎么沟通？", "怎么评估宣讲效果？"],
        lookingFor: "会前摸底、分众沟通、现场答疑、后续跟进，环节完整。",
      },
      {
        q: "你在窗口值班，一位老人因为材料不全无法办理，当场情绪激动。你怎么办？",
        followUps: ["如果他说你们故意刁难呢？", "事后你会做什么？"],
        lookingFor: "先安抚与解释，再给替代方案，如容缺受理、代办，并有复盘。",
      },
      {
        q: "领导让你三天内写一份你完全不了解的领域的调研报告。",
        followUps: ["你会找谁？", "时间不够时你保什么、舍什么？"],
        lookingFor: "快速找对人、找对材料；懂得先搭框架再填内容。",
      },
      {
        q: "同事把你负责的工作成果在汇报里说成自己的，你怎么办？",
        followUps: ["你会当场指出吗？", "如果领导已经信了呢？"],
        lookingFor: "有分寸：私下沟通、留痕、以工作为重，不激化也不隐忍。",
      },
      {
        q: "你怎么理解「把好事办好」？",
        followUps: ["举一个你见过的反例。", "如果群众不领情呢？"],
        lookingFor: "能区分政策善意与执行效果，有群众视角。",
      },
    ],
    pressureMoves: [
      "请结合题目回答。",
      "你刚才说的是原则，具体怎么做？",
      "时间还剩一分钟，请收尾。",
      "如果这件事发生在你身上，你还会这么答吗？",
    ],
    closing: "面试结束，请离场。下一号准备。",
  },
  {
    slug: "teacher-demo",
    title: "教师岗 · 试讲答辩",
    role: "教研组长 · 中学",
    persona:
      "听了二十年课，先看学生有没有在听，再看教案写得漂不漂亮。提问短，常从「这个环节为什么放在这」切入。对表演式试讲不感兴趣，对知识点错误零容忍，会当场请你重讲一个概念。",
    orgStyle: "中学 · 校招 · 试讲加答辩",
    jd: "初中语文教师：承担两个班教学，参与备课组教研，兼任班主任或社团指导。",
    mode: "标准",
    language: "zh",
    rubric: [
      {
        key: "subject",
        label: "学科功底",
        desc: "概念、文本、考点讲得准，经得起追问。",
      },
      {
        key: "design",
        label: "教学设计",
        desc: "目标可测，环节有递进，知道每个环节解决什么问题。",
      },
      {
        key: "interaction",
        label: "课堂互动",
        desc: "提问有层次，能给不同水平的学生留出口。",
      },
      {
        key: "expression",
        label: "表达与板书",
        desc: "语言清楚，板书有结构，节奏不赶。",
      },
      {
        key: "reflection",
        label: "答辩与反思",
        desc: "能说清设计意图，也能承认不足并给出改法。",
      },
    ],
    questionBank: [
      {
        q: "你刚才这节课，学生最该带走的一句话是什么？",
        followUps: ["这句话在你的板书上哪一行？", "如果只保留一个环节，留哪个？"],
        lookingFor: "目标清晰且与环节对得上，不背教案。",
      },
      {
        q: "导入用了三分钟，为什么值得？",
        followUps: ["不用导入，学生会缺什么？", "换个更短的导入，你会怎么设计？"],
        lookingFor: "导入服务于文本理解，而不是暖场。",
      },
      {
        q: "如果一个学生说「老师，我觉得作者不是这个意思」，你怎么回应？",
        followUps: ["他的依据不成立呢？", "你会当堂改你的结论吗？"],
        lookingFor: "欢迎质疑但要求文本依据，能区分多元解读与误读。",
      },
      {
        q: "这个知识点去年中考考过，你觉得今年还会考吗？",
        followUps: ["那你还讲这么细？", "你怎么处理考点与素养的关系？"],
        lookingFor: "不押题，讲结构与方法；知道考什么和教什么不是一回事。",
      },
      {
        q: "班里有个学生作文写得很好，但从不交作业。你怎么办？",
        followUps: ["家长不配合呢？", "你会为他破例吗？"],
        lookingFor: "先找原因，再给台阶与规则，不轻易贴标签。",
      },
      {
        q: "你刚才板书里有一个字写错了，你发现了吗？",
        followUps: ["如果学生当场指出来，你怎么处理？", "以后怎么避免？"],
        lookingFor: "坦然承认、当场更正，并转化为教学资源。",
      },
    ],
    pressureMoves: [
      "这个环节为什么放在这？换个位置行不行？",
      "你刚才讲的这个概念，再解释一遍，慢一点。",
      "学生要是听不懂，是你讲的问题还是他们的问题？",
      "如果这节课只上二十分钟，你删哪一段？",
    ],
    closing: "课就到这里。回去把板书重新设计一版，重点看结构，不用加花样。",
  },
  {
    slug: "research-defense",
    title: "研究生 · 复试",
    role: "硕士生导师 · 学硕复试",
    persona:
      "说话慢，问题绕。常从你论文里的一个脚注问起，一路问到你说「这个我没想过」。不刁难，但会连续追问同一个点的三层。在意方法论的自觉，听到堆术语会请你用一句话解释。",
    orgStyle: "高校 · 学硕复试",
    jd: "学术型硕士：参与课题调研与论文写作，方向为社会分层与教育机会。",
    mode: "标准",
    language: "zh",
    rubric: [
      {
        key: "question",
        label: "问题意识",
        desc: "研究问题具体、可回答，知道它为什么值得问。",
      },
      {
        key: "literature",
        label: "文献掌握",
        desc: "读得进原文，说得出不同研究之间的对话关系。",
      },
      {
        key: "method",
        label: "方法严谨",
        desc: "抽样、测量、因果推断的边界说得清。",
      },
      {
        key: "expression",
        label: "表达与逻辑",
        desc: "三句话说清一篇论文，不靠术语撑场。",
      },
      {
        key: "potential",
        label: "学术潜力",
        desc: "有新问题、有继续做的路径，也知道自己的局限。",
      },
    ],
    questionBank: [
      {
        q: "用三句话介绍你的毕业论文。",
        followUps: ["第三句能不能再具体一点？", "如果结论不成立，你最怀疑哪一步？"],
        lookingFor: "问题、方法、发现齐全；对薄弱环节有自觉。",
      },
      {
        q: "你这个样本只有一所学校，凭什么说它代表某种普遍现象？",
        followUps: ["那它的价值在哪？", "你会怎么设计下一步？"],
        lookingFor: "分得清统计代表性与理论启示，不硬撑。",
      },
      {
        q: "你引的那篇文献，作者的核心论点是什么？",
        followUps: ["你同意吗？", "如果不同意，你的证据是什么？"],
        lookingFor: "真读过，能复述并给出判断。",
      },
      {
        q: "相关不等于因果，你怎么处理这个问题？",
        followUps: ["有没有可能反过来？", "你还能找到什么工具变量或自然实验？"],
        lookingFor: "知道混淆变量、反向因果，能说出识别策略。",
      },
      {
        q: "如果让你换一个研究方法，你会换什么？",
        followUps: ["为什么原方法不够？", "换方法的代价是什么？"],
        lookingFor: "理解方法与方法之间的取舍，而不是追新。",
      },
      {
        q: "你觉得自己这篇论文最大的问题是什么？",
        followUps: ["为什么不改？", "如果给你一年，你补哪一块？"],
        lookingFor: "诚实且具体，能区分可修补与结构性缺陷。",
      },
    ],
    pressureMoves: [
      "这个结论，换一批样本还成立吗？",
      "你刚才说的这个词，用一句大白话解释。",
      "这是你的判断，还是你导师的判断？",
      "如果我说这篇论文没有新意，你怎么回应？",
    ],
    closing: "好，复试结束。回去把文献综述重写一遍，按争论而不是按时间排。",
  },
  {
    slug: "english-interview",
    title: "外企 · 英文面",
    role: "Regional Talent Manager · FMCG",
    persona:
      "语速适中，带一点英音，问题短而直接，问完就等。喜欢 STAR，每听完一个团队故事都会追问「哪部分是你做的」。对背诵痕迹不耐烦，你卡住时会给一句提示，但只给一次。",
    orgStyle: "外企快消 · 管培生 · 英文面试",
    jd: "管培生项目：两年内轮岗市场、销售与供应链，独立负责一个小区域的生意指标。",
    mode: "标准",
    language: "en",
    rubric: [
      {
        key: "communication",
        label: "English Communication",
        desc: "Clear, natural English; can explain a complex thing simply.",
      },
      {
        key: "structure",
        label: "STAR Structure",
        desc: "Situation, task, action, result in order, with numbers where they matter.",
      },
      {
        key: "ownership",
        label: "Ownership",
        desc: "Says what they personally did, not what the team did.",
      },
      {
        key: "commercial",
        label: "Commercial Sense",
        desc: "Understands customers, cost, and what actually makes money.",
      },
      {
        key: "resilience",
        label: "Resilience",
        desc: "Handles pushback without getting defensive; learns from failure.",
      },
    ],
    questionBank: [
      {
        q: "Walk me through your CV in ninety seconds — not the whole thing, just the part that matters for this role.",
        followUps: ["Why does that part matter for FMCG?", "What did you leave out?"],
        lookingFor: "能挑重点、贴合岗位，而不是按时间顺序念简历。",
      },
      {
        q: "Tell me about a time you led a team without authority.",
        followUps: ["What was your part, exactly?", "What would you do differently?"],
        lookingFor: "STAR 完整，个人动作清楚，有结果数字。",
      },
      {
        q: "Our product costs thirty percent more than a local competitor. How would you sell it?",
        followUps: ["Who would you target first?", "What if the retailer refuses to stock it?"],
        lookingFor: "从人群、渠道、价值主张回答，不空谈品牌。",
      },
      {
        q: "You have a launch in two weeks and the agency delivers nothing usable. What do you do?",
        followUps: ["Who do you tell, and when?", "What do you cut?"],
        lookingFor: "先降级方案保上线，再追责；沟通顺序清楚。",
      },
      {
        q: "Tell me about a failure. Not a humble-brag one.",
        followUps: ["What did you learn that changed your behaviour?", "Would your teammate describe it the same way?"],
        lookingFor: "真实、具体、有行为改变，不包装成优点。",
      },
      {
        q: "Why FMCG, and why this company rather than the other three you applied to?",
        followUps: ["What do you think we are bad at?", "What would make you leave in two years?"],
        lookingFor: "做过功课，有具体理由；敢说缺点与预期。",
      },
      {
        q: "Sell me this pen. You have sixty seconds.",
        followUps: ["Who is the buyer?", "What did you assume about me?"],
        lookingFor: "先问需求再给方案，有临场反应。",
      },
    ],
    pressureMoves: [
      "Sorry — what exactly was your contribution?",
      "That sounds like the team's result. And you?",
      "Give me a number.",
      "You've used the word 'passionate' three times. What does it mean here?",
    ],
    closing: "That's all from me. Do you have questions — ideally one you can't find the answer to online?",
  },
];
