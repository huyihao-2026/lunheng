import type { ConceptSeed } from "./types";

export const briefConceptsC: ConceptSeed[] = [
  {
    slug: "signposting",
    title: "逻辑路标",
    titleEn: "Signposting",
    domain: "英语表达",
    domains: ["英语表达", "逻辑与论证"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "逻辑路标是用 first、however 这类短语标出论证位置的做法，它反对把结构留给听众自己猜。",
    content: {
      minutes: 6,
      definition:
        "逻辑路标是说话或写作时明确标出结构位置的短语，如 first、however、to be precise，让听众知道现在走到哪一步、下一步转向哪里。它不增加新信息，只负责给论证装上路牌。",
      why:
        "口头论证最大的成本是听众迷失方向。路标把隐含的结构变成可听见的结构，人一旦知道这是第二点、后面还有一点，就愿意继续跟；反之，内容再好也会在中途散掉。",
      sections: [
        {
          heading: "三类路标各司其职",
          body: [
            "第一类是序列路标，标示位置：first、second、finally、let me turn to。第二类是对比路标，标示转折：however、that said、on the contrary。第三类是精度路标，标示你在收紧或放宽：to be precise、roughly speaking、more importantly。三类混用，结构反而模糊。",
            "使用路标的关键是稀疏。每两三百词一个就够，且要与实际结构一致：说了 two reasons，就真的只给两个。把 however 当口头禅，等于在每个路口都竖牌，听众很快不再看牌。",
          ],
        },
      ],
      example:
        "一场六分钟的报告里，讲者用「我先给结论，再给两个理由，最后说一个风险」开场，之后每转到新部分都重复一句路标，听众全程没有走神。",
      counter:
        "路标也有代价。在短句、快节奏的场合，密集的 firstly、secondly 会让语言显得僵硬，像在念公文；此时靠语序和停顿暗示结构更自然。",
      misconception:
        "常见误解是把路标当成连接词的近义词，越多越显得有逻辑。实际上路标是结构的外露，结构本身混乱时，加路标只会让混乱更显眼。",
      sentence: "路标不增加内容，只让结构被听见。",
      oneExample: "先结论，再两点，最后风险。",
      oneCounter: "短发言里路标过密会显得僵硬。",
      prompts: [
        "你能给一段没有路标的发言补上路标吗？",
        "序列、对比、精度三类路标各举一例。",
        "为什么说路标越多不等于越有逻辑？",
      ],
      related: ["主题句", "三段式", "元话语"],
    },
    sources: [
      { title: "Style: Lessons in Clarity and Grace", author: "Joseph M. Williams" },
      { title: "Practical English Usage", author: "Michael Swan" },
    ],
    tags: ["口语结构", "衔接", "演讲"],
    order: 98,
  },
  {
    slug: "topic-sentence",
    title: "主题句",
    titleEn: "Topic sentence",
    domain: "英语表达",
    domains: ["英语表达", "逻辑与论证"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "主题句是把一段的可争论判断放在开头的写法，它反对让读者读到段尾才猜出你在主张什么。",
    content: {
      minutes: 6,
      definition:
        "主题句是一段的第一个完整判断，用一句话说明这段要证明什么，后面的句子都作为证据、限定或反驳服务于它。它承诺一段的方向，也接受读者的检验。",
      why:
        "读者读一段话时在找一个可抓住的主张。主题句把这个主张提前交出，读者便能带着预期读下去；缺了它，读者要读到段尾才猜出你在说什么，理解成本翻倍。",
      sections: [
        {
          heading: "主题句要可争论",
          body: [
            "好的主题句不是「这段讲成本」，而是「压低成本的做法在第三年反而推高了总支出」。前者是话题，后者是判断；只有判断才能被证据支持或被反驳，段落也才有推进的方向。",
            "主题句通常放在段首，但在说服性写作里也可以先给一个短场景，再用第二句落出判断。位置可以变，功能不能少：读者必须在段落的四分之一处知道你站在哪一边。",
          ],
        },
      ],
      example:
        "一份产品评审文档里，每段开头都是「延迟上线有三类代价」「三类代价中只有一类可逆」，评审者五分钟就抓到了全部论点。",
      counter:
        "主题句也有失效的时候。叙事段落故意延后判断，让读者先经历再理解；此时硬加主题句，会把悬念杀死。",
      misconception:
        "有人以为主题句等于标题句，必须写得笼统漂亮。真正有用的主题句往往具体到可以被证伪，甚至带着数字和条件。",
      sentence: "主题句把可争论的判断放在段首。",
      oneExample: "第三年总支出反而上升。",
      oneCounter: "叙事段落需要延迟判断。",
      prompts: [
        "把「这段讲成本」改写成可争论的主题句。",
        "主题句和标题句的区别是什么？",
        "什么时候应该延迟给出主题句？",
      ],
      related: ["三段式", "逻辑路标", "具体化"],
    },
    sources: [
      { title: "The Elements of Style", author: "William Strunk Jr. & E. B. White" },
    ],
    tags: ["段落", "写作", "论证"],
    order: 99,
  },
  {
    slug: "three-part-structure",
    title: "三段式",
    titleEn: "Three-part structure",
    domain: "英语表达",
    domains: ["英语表达", "逻辑与论证"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "三段式把内容压成开场、主体、收束三个可数单元，它反对把材料按想到的顺序平铺给听众。",
    content: {
      minutes: 5,
      definition:
        "三段式是把发言或文章切成「先说要说什么、然后说、最后说刚才说了什么」的骨架，对应开场、主体、收束三个功能段，而不是三个随意排列的段落。",
      why:
        "听众的工作记忆有限，最多同时握住三条线索。三段式把内容压成三个可数的单元，让人跟得住、记得住，也让你在被打断后知道该回到哪里。",
      sections: [
        {
          heading: "三是上限，不是配额",
          body: [
            "三段式的三来自认知负荷，不是修辞迷信。两个单元显得单薄，四个以上开始滑出记忆，三个刚好能被复述。主体内部仍可再分三点，但每一层都别超过三。",
            "三段式最容易被做成空壳：开场说我将讲三点，主体其实是三段并列的清单，收尾重复标题。真正起作用的是每段之间的推进关系，问题、方案、代价，或现象、原因、后果。",
          ],
        },
      ],
      example:
        "一位工程师用「现状有多慢、慢在哪、改完能快多少」讲完性能优化，会后有人能原样复述这三步。",
      counter:
        "三段式不适合探索性讨论。当结论尚未形成，硬套问题、方案、收益的框架会逼你提前站队，把还没想清楚的部分伪装成确定。",
      misconception:
        "三段式不等于写三个段落，也不等于八股。它可以是一段话里的三个句子，也可以是四十分钟报告里的三个乐章。",
      sentence: "三层结构，是因为人只记得住三层。",
      oneExample: "问题、方案、代价。",
      oneCounter: "探索阶段套三段式会假装确定。",
      prompts: [
        "为什么是三层，而不是四层或五层？",
        "三段式和罗列清单的差别在哪？",
        "什么场合应该放弃三段式？",
      ],
      related: ["主题句", "逻辑路标", "开场钩子"],
    },
    sources: [
      { title: "The Minto Pyramid Principle", author: "Barbara Minto" },
    ],
    tags: ["结构", "演讲", "写作"],
    order: 100,
  },
  {
    slug: "active-voice",
    title: "主动语态",
    titleEn: "Active voice",
    domain: "英语表达",
    domains: ["英语表达", "逻辑与论证"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "主动语态让施动者站在主语位置，读者先看到谁做了什么；它反对用被动句把责任藏起来。",
    content: {
      minutes: 5,
      definition:
        "主动语态让句子的施动者出现在主语位置，读者先看到谁做了什么，而不是先看到什么被做了。它把动作、责任和结果绑在同一个句首。",
      why:
        "英语的默认阅读习惯是把句首当作信息的起点。主动句把责任和动作放在最前面，句子更短、更清楚，也更容易被追问「那是谁做的」。",
      sections: [
        {
          heading: "被动不是错误，是遮蔽",
          body: [
            "被动语态本身没有错。当施动者未知、无关紧要，或你想把焦点留在受事上，被动更合适：The samples were stored at four degrees。问题出在用它藏人：Mistakes were made 这句话里，没有人犯错误。",
            "判断该用哪一种，可以问两个问题：谁该为这个动作负责？读者更关心人还是结果？两个答案都指向人，就用主动；都指向结果，被动反而更干净。",
          ],
        },
      ],
      example:
        "事故报告初稿写「决定被作出了」，改稿后写「值班主管在凌晨两点决定继续运行」，责任立刻落到了具体的人和时间上。",
      counter:
        "在学术写作里，过度主动也会失真。实验步骤用被动，是因为执行者确实是任何一位操作者，写成 we 反而暗示了不必要的个人色彩。",
      misconception:
        "把主动语态当成好文风的硬指标，会导致满篇 we 开头，句式单调，还会把本该隐藏的施动者硬拉出来。",
      sentence: "主动句先交代谁做了什么。",
      oneExample: "值班主管决定继续运行。",
      oneCounter: "施动者无关时被动更干净。",
      prompts: [
        "把「错误被犯下了」改成主动句，会多出什么信息？",
        "学术写作中为什么常用被动？",
        "主动语态什么时候会伤害清晰度？",
      ],
      related: ["名词化", "英汉句式差异", "语域"],
    },
    sources: [
      { title: "Style: Lessons in Clarity and Grace", author: "Joseph M. Williams" },
    ],
    tags: ["句式", "清晰度", "写作"],
    order: 101,
  },
  {
    slug: "nominalization",
    title: "名词化",
    titleEn: "Nominalization",
    domain: "英语表达",
    domains: ["英语表达", "语言学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "名词化把动作变成名词，能压缩信息也会抽掉施动者；它反对靠长名词短语冒充专业的写法。",
    content: {
      minutes: 6,
      definition:
        "名词化是把动词或形容词变成名词，比如 decide 变 decision、fail 变 failure，让一个动作在句子里以实体的身份出现。它是书面语压缩信息的主要手段。",
      why:
        "名词化能压缩信息，让复杂概念可以被指称、被计数、被比较。但它也把动作藏进名词里，读者看不到谁在做、对谁做，句子随之变长变虚。",
      sections: [
        {
          heading: "压缩与抽干只差一步",
          body: [
            "适度的名词化是学术语言的必需品：income inequality、market failure 这类说法让一整段论证可以被一个短语提起。问题在于叠加，the implementation of the evaluation of the proposal，四个动作套在一起，读者要拆半天。",
            "一个实用的改法是找「动作名词加弱动词」的组合：make a decision、conduct an analysis、provide an explanation，把它们还原成 decide、analyze、explain，句子通常立刻短一截。被动句还常与名词化连用，两者叠加时，读者要拆两层才能找到动作。",
          ],
        },
      ],
      example:
        "原句「我们对系统性能进行了优化」，改后「我们把查询时间从八百毫秒降到一百二十毫秒」，动作和结果都回来了。",
      counter:
        "不能一律去名词化。当动作本身就是讨论对象，比如「这次失败值得研究」，把 failure 拆成 it failed 反而丢失了它作为一个事件的整体性。",
      misconception:
        "很多人以为长名词短语显得专业。实际上读者判断专业与否，看的是信息密度，不是词的长度；空洞的名词化只是把动词埋起来。",
      sentence: "名词化压缩信息，也藏起施动者。",
      oneExample: "对性能进行了优化。",
      oneCounter: "动作即对象时不必拆开。",
      prompts: [
        "把「进行了讨论」还原成动词，句子变了什么？",
        "什么时候名词化是必要的？",
        "名词化如何掩盖责任？",
      ],
      related: ["主动语态", "语域", "中式英语"],
    },
    sources: [
      { title: "An Introduction to Functional Grammar", author: "M. A. K. Halliday" },
      { title: "Style: Lessons in Clarity and Grace", author: "Joseph M. Williams" },
    ],
    tags: ["句式", "学术写作", "信息密度"],
    order: 102,
  },
  {
    slug: "hedging",
    title: "模糊限制语",
    titleEn: "Hedging",
    domain: "英语表达",
    domains: ["英语表达", "逻辑与论证"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "模糊限制语标记结论的确定程度与适用条件，它反对把有限证据说成放之四海皆准的全称判断。",
    content: {
      minutes: 6,
      definition:
        "模糊限制语是给判断加上强度和条件的一类表达，如 may、tend to、in most cases、it is likely that，用来说明结论的确定程度。它修饰的不是态度，是证据强度。",
      why:
        "论证的可信度不只来自结论，也来自你对不确定性的诚实。全称判断最容易被一个反例击倒；加了限度的判断虽然弱一点，却更难被推翻，也更像专业判断。",
      sections: [
        {
          heading: "限制的是范围，不是态度",
          body: [
            "模糊限制分两种。一种是认识性的，标记证据强度：the data suggest、this may indicate。另一种是态度性的，缓和面子：I am afraid I disagree。前者关乎真假，后者关乎关系，混用会让学术写作显得软弱。",
            "限制语要放在它真正修饰的判断旁边。「一般来说，这种方法在数据稀疏时失效」比「这种方法可能不太好」有用得多，因为前者说清了在什么条件下、以什么方式失效。",
          ],
        },
      ],
      example:
        "审稿意见写「该结论在小样本下可能不成立」，作者据此补了一组稳健性检验，而不是删掉结论。",
      counter:
        "限制语过量会稀释主张。每隔一句加 may、perhaps、to some extent，读者最后不知道你到底相信什么，这在政策建议里尤其致命。",
      misconception:
        "有人把模糊限制等同于含糊其辞。两者方向相反：好的限制语是精确地指出不确定在哪里，含糊其辞是回避指出。",
      sentence: "限制语标出结论的确定程度。",
      oneExample: "数据提示，而非证明。",
      oneCounter: "句句可能，等于没有主张。",
      prompts: [
        "认识性限制和态度性限制有什么区别？",
        "把「这一定有效」改成有信息量的限制句。",
        "限制语过多会造成什么后果？",
      ],
      related: ["语域", "让步", "数据引用"],
    },
    sources: [
      { title: "Practical English Usage", author: "Michael Swan" },
    ],
    tags: ["语气", "学术写作", "说服"],
    order: 103,
  },
  {
    slug: "register",
    title: "语域",
    titleEn: "Register",
    domain: "英语表达",
    domains: ["英语表达", "语言学"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "语域是语言随场合、关系与媒介而变的档位，它反对把正式当成唯一正确、甚至更高级的说话方式。",
    content: {
      minutes: 6,
      definition:
        "语域是因场合而变的语言变体。同一件事在论文、邮件、饭桌上说法不同，选词、句式、称呼和缩写都会跟着调整。它不是口音，而是你在什么场合用什么档位。",
      why:
        "语法正确但语域错位，是外语使用者最常见的失礼。把论文腔带进晚餐，或把聊天缩写带进求职信，听者接收到的不是内容，而是「你不清楚这是什么场合」。",
      sections: [
        {
          heading: "三个开关",
          body: [
            "语域至少受三个变量影响：场合正式程度、参与者关系、媒介是说是写。正式场合倾向完整句、被动、抽象名词；亲近关系倾向缩写、省略、口语标记。邮件处在中间地带，最容易出错。",
            "判断语域不能只靠单词表。同一个词在不同语域里含义不同：kids 在家庭对话里中性，在学术论文里突兀；commence 在公文里正常，在朋友聊天里像开玩笑。要看整段的密度，而不是单个词。",
          ],
        },
      ],
      example:
        "给教授的第一封邮件写 Hey, quick q，内容再礼貌也会留下坏印象；改成 Dear Professor Li, I hope this finds you well 并不虚伪，只是把语域调到了对的档位。",
      counter:
        "语域不是越正式越好。过度正式的邮件会制造距离，在扁平团队里甚至显得推卸；把「请审阅」换成「帮我看一眼」，有时才是恰当的礼貌。",
      misconception:
        "把语域理解成正式等于高级。语域的核心是匹配，不是等级；错配在两个方向上都算错。",
      sentence: "语域是语言与场合的匹配。",
      oneExample: "邮件别用 Hey 开头。",
      oneCounter: "过度正式也会失礼。",
      prompts: [
        "影响语域的三个变量是什么？",
        "为什么同一个词在不同场合会突兀？",
        "过度正式为什么也是语域错误？",
      ],
      related: ["语码转换", "礼貌性否定", "英汉句式差异"],
    },
    sources: [
      { title: "Register, Genre, and Style", author: "Douglas Biber & Susan Conrad" },
    ],
    tags: ["语域", "得体", "写作"],
    order: 104,
  },
  {
    slug: "collocation",
    title: "搭配",
    titleEn: "Collocation",
    domain: "英语表达",
    domains: ["英语表达", "语言学"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "搭配是词与词长期共现形成的习惯组合，它反对把每个词单独翻译再拼接起来的造句方式。",
    content: {
      minutes: 6,
      definition:
        "搭配是词与词之间长期形成的习惯组合，比如 make a decision 而不是 do a decision，heavy rain 而不是 strong rain；它没有多少逻辑，却是母语者判断像不像英语的主要依据。",
      why:
        "单词都认识、组合却不对，是外语表达最明显的破绽。搭配错误不影响理解，但会让听者不断分心；反过来，用对几个地道搭配，句子的可信度立刻上升。而且搭配错误往往躲得过语法检查，只能靠听感与语料积累发现。",
      sections: [
        {
          heading: "搭配靠共现，不靠翻译",
          body: [
            "搭配的来源是高频共现，不是语义推导。中文说大雨，直译成 big rain 就错了，英语固定用 heavy rain。类似的还有 take a shower、pay attention、strong tea、close friend，逐字翻译几乎必错。",
            "学习搭配的有效单位是「动词加名词」和「形容词加名词」两类。记 decision 时顺便记 make a decision、take a decision、reach a decision，比单独背三个动词更有用，因为考场和会议里你要用的是组合。",
          ],
        },
      ],
      example:
        "简历里写 I did a research on user behavior，改成 I conducted research on user behavior 后，同一段经历读起来专业得多。",
      counter:
        "搭配不是铁律。创造性的搭配恰恰是文学语言的来源，硬守常用组合会让文字平庸；但在学术、商务、考试这类以清晰为目标的场合，先守规矩再谈突破。",
      misconception:
        "以为搭配可以靠语法规则推出。搭配的任意性正是它的难点：为什么是 make a mistake 而不是 do a mistake，没有理由，只有习惯。",
      sentence: "搭配是习惯，不是逻辑。",
      oneExample: "是 heavy rain。",
      oneCounter: "文学创作可以故意破格。",
      prompts: [
        "为什么 big rain 是错的？",
        "记搭配时为什么要记整个组合？",
        "什么场合可以打破固定搭配？",
      ],
      related: ["中式英语", "语域", "名词化"],
    },
    sources: [
      {
        title: "Oxford Collocations Dictionary for Students of English",
        author: "Oxford University Press",
      },
    ],
    tags: ["词汇", "地道", "写作"],
    order: 105,
  },
  {
    slug: "parallelism",
    title: "平行结构",
    titleEn: "Parallelism",
    domain: "英语表达",
    domains: ["英语表达", "逻辑与论证"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "平行结构让并列成分保持同一语法形状，它反对在同一层级里混用动词、名词和从句造成解析困难。",
    content: {
      minutes: 5,
      definition:
        "平行结构是把并列的成分做成同样的语法形状：同样词性、同样时态、同样句式，让读者一眼看出它们属于同一层级。它是句法上的对齐，不是修辞上的装饰。",
      why:
        "并列关系靠形式提示。形式不一致，读者会误判层级，把并列读成递进或因果；形式一致，句子会自己产生节奏，也更容易被记住。",
      sections: [
        {
          heading: "先对齐，再修辞",
          body: [
            "最基础的平行是词性一致：reading, writing, and speaking，而不是 reading, writing, and to speak。再往上是短语一致、从句一致。层级越高，破坏平行的代价越大，因为读者要重新解析整句的结构。",
            "平行也用于对照：ask not what your country can do for you, ask what you can do for your country。两个分句只换了代词和语序，对照就被形式本身放大了，不需要额外解释。",
          ],
        },
      ],
      example:
        "使命陈述原写「我们帮助客户降本、提升效率，以及让风险可以被管理」，改成「降本、提效、控风险」三个动宾短语，读起来像一句话而不是三份文件。",
      counter:
        "平行过度会让文字机械。三项以上全部同构，容易变成排比腔；在演讲里连续同构可以制造气势，但第四项就该换形状。在有信息落差的地方故意破格，反而能突出重点。",
      misconception:
        "以为平行只关乎美感。它首先是解析问题：不平行会制造歧义，让读者不知道第三项是并列还是结果。",
      sentence: "并列的内容要有并列的形状。",
      oneExample: "降本、提效、控风险。",
      oneCounter: "全篇排比会显得机械。",
      prompts: [
        "把「读书、写作和去演讲」改成平行结构。",
        "平行结构如何帮助读者解析长句？",
        "什么时候应该故意打破平行？",
      ],
      related: ["三段式", "逻辑路标", "具体化"],
    },
    sources: [
      { title: "The Sense of Style", author: "Steven Pinker" },
    ],
    tags: ["句式", "节奏", "写作"],
    order: 106,
  },
  {
    slug: "suspense-and-release",
    title: "悬念与释放",
    titleEn: "Suspense and release",
    domain: "英语表达",
    domains: ["英语表达", "心理学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "悬念与释放是先压住答案再按时交出，它反对一开口就把结论说完、让后面的证据变成复习。",
    content: {
      minutes: 6,
      definition:
        "悬念与释放是先压住答案、制造一个待解的缺口，再在合适的位置把信息交出来；它控制的是听众想知道的那段时间，而不是信息本身。",
      why:
        "论证不是信息倾倒。人只对自己正在等待的东西保持注意；提前给出结论，后面的证据就变成复习，听众的注意力会自然滑走。",
      sections: [
        {
          heading: "缺口要具体，释放要及时",
          body: [
            "有效的悬念不是故弄玄虚，而是明确提出一个具体问题：为什么同一套流程在两个团队手里效率差三倍？问题越具体，听众越愿意等答案。空泛的「接下来我要讲一个惊人的事实」只会引发戒备。",
            "释放的时机比强度重要。压太久，听众会烦躁；压太短，等于没有悬念。经验做法是让缺口跨过一个证据段：先给一半线索，再在下一段交出答案，让等待本身产生信息。",
          ],
        },
      ],
      example:
        "讲者先展示两组相差三倍的交付数据，停顿，再说明差别来自需求评审的顺序，听众在答案出现前已经开始自己猜。",
      counter:
        "在需要快速决策的场合，悬念是浪费。董事会要的是一页结论；把答案藏到第三页，只会让人觉得你在操纵。",
      misconception:
        "把悬念当成隐瞒。悬念承诺了答案并按时交付，隐瞒是不承诺也不交付；前者建立信任，后者消耗信任。",
      sentence: "先制造缺口，再按时填上。",
      oneExample: "先看这组相差三倍的数据。",
      oneCounter: "决策场合要先给结论。",
      prompts: [
        "什么样的悬念是有效的？",
        "悬念压太久会怎样？",
        "悬念和隐瞒的区别是什么？",
      ],
      related: ["开场钩子", "结尾回扣", "具体化"],
    },
    sources: [
      { title: "TED Talks: The Official TED Guide to Public Speaking", author: "Chris Anderson" },
    ],
    tags: ["叙事", "演讲", "注意力"],
    order: 107,
  },
  {
    slug: "concreteness",
    title: "具体化",
    titleEn: "Concreteness",
    domain: "英语表达",
    domains: ["英语表达", "心理学"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "具体化把抽象判断换成可感知的细节，它反对用显著提升这类标签代替读者能自己看见的证据。",
    content: {
      minutes: 6,
      definition:
        "具体化是把抽象判断换成可感知的细节：不说效率很低，而说一份报表要等三天；让读者看见画面，而不是接收标签。它把结论的推导权交回给读者。",
      why:
        "抽象词在不同人脑里对应不同经验，说显著提升等于没说。具体细节提供共同参照，读者才能自己得出结论；而自己得出的结论，比被通知的结论更牢固。",
      sections: [
        {
          heading: "细节要选，不是堆",
          body: [
            "具体化不是把知道的都写上。有效的细节服务于判断：要证明流程慢，就写等待时长和交接次数；要证明团队疲惫，就写凌晨两点的提交记录。与论点无关的细节只会拖慢节奏。",
            "一个可操作的检验是能不能被画出来。如果一句话无法在脑中成像，它多半还停在标签层面。把「用户体验不佳」改成「用户第三次点击后仍在同一个页面」，画面就出现了。",
          ],
        },
      ],
      example:
        "公益募捐文案写「每年有四千名儿童因为距离辍学，最近的一所中学在十一公里外」，比「教育公平亟需关注」多出可想象的距离。",
      counter:
        "具体也可能误导。单个生动的案例会被当成普遍规律，这正是可得性造成的偏差；具体细节必须与数据的分母一起出现，否则就是用画面替代统计。",
      misconception:
        "以为具体就是加形容词。极其糟糕的体验仍然抽象；具体靠的是可核对的细节，不是程度副词。",
      sentence: "让读者看见，而不是被通知。",
      oneExample: "一份报表等三天。",
      oneCounter: "生动个案不能替代分母。",
      prompts: [
        "把「效率很低」改写成可被画出来的句子。",
        "具体细节过多会有什么问题？",
        "为什么生动案例可能误导判断？",
      ],
      related: ["类比", "数据引用", "主题句"],
    },
    sources: [
      { title: "On Writing Well", author: "William Zinsser" },
    ],
    tags: ["细节", "写作", "说服"],
    order: 108,
  },
  {
    slug: "analogy",
    title: "类比",
    titleEn: "Analogy",
    domain: "英语表达",
    domains: ["英语表达", "逻辑与论证"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "类比借熟悉事物的结构解释陌生事物，帮人快速建立直觉；它反对把表面相似当成因果证明。",
    content: {
      minutes: 6,
      definition:
        "类比是借一个结构相似的熟悉事物来解释陌生事物，靠的是关系对应，而不是表面相似：把电流比作水流，对应的是压力、阻力与流量之间的关系。",
      why:
        "人理解新事物时先找旧模型。一个好的类比能在几秒内建立整套直觉，让听众带着正确的预期听下去；省下的解释成本，往往超过类比本身的不精确。",
      sections: [
        {
          heading: "类比负责启发，不负责证明",
          body: [
            "类比的力量来自映射：把源域的对象、关系和因果整体搬到目标域。水流类比之所以好用，是因为电压、电阻、电流三者之间的关系，恰好对应水压、管阻、流量之间的关系。",
            "但类比不是论证。两个事物在某方面相似，不保证在另方面也相似；用「公司就像家庭」推出一位 CEO 该为员工养老，是把描述性类比当成了规范性依据。类比可以提出假设，不能用来结案。",
          ],
        },
      ],
      example:
        "解释缓存时用「把常用工具放在手边的抽屉里」，听众立刻明白为什么命中率比容量更重要。",
      counter:
        "类比选错会系统性地带偏思路。把大脑比作计算机，会让研究者长期忽略情绪与身体的作用；隐喻一旦成为默认框架，就很难被质疑。",
      misconception:
        "以为类比越像越好。类比的用处恰恰在于抓住关键结构，允许其余部分不像；追求全面相似，通常意味着它已经没在解释什么。",
      sentence: "类比建立直觉，不承担证明。",
      oneExample: "电流像水流。",
      oneCounter: "公司像家庭，推不出义务。",
      prompts: [
        "好类比的标准是什么？",
        "为什么类比不能用来证明结论？",
        "举一个被错误类比带偏的例子。",
      ],
      related: ["具体化", "模糊限制语", "反驳模板"],
    },
    sources: [
      { title: "Metaphors We Live By", author: "George Lakoff & Mark Johnson" },
    ],
    tags: ["解释", "隐喻", "论证"],
    order: 109,
  },
  {
    slug: "data-citation",
    title: "数据引用",
    titleEn: "Data citation",
    domain: "英语表达",
    domains: ["英语表达", "逻辑与论证"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "数据引用要交代来源、口径与比较基准，让数字可被检验；它反对把数字从语境里拎出来当权威。",
    content: {
      minutes: 6,
      definition:
        "数据引用不是把数字念出来，而是交代数字的来源、口径与比较基准，让听众知道这个数字能支持什么、不能支持什么。数字的可信度来自它的上下文，而不是它的位数。",
      why:
        "数字自带权威感，也最容易被误用。同一组数据换个分母、换个时间窗，结论可以完全相反；不交代口径的引用，实际上是把判断权偷偷转移给了数字。",
      sections: [
        {
          heading: "三个必须交代",
          body: [
            "引用数据至少要交代三件事：谁统计的、统计的是谁、跟什么比。只说增长了百分之三十没有信息量，因为不知道基数、周期和对照组；补上相比去年同期、来自全国三百家门店的退货率，听众才能自己判断。",
            "口语里还要处理数字的可感性。把百分点说成每百人里多三个，把万亿换算成人均，听众才有体感。换算不是简化，而是把数字放回它要被使用的尺度上。",
          ],
        },
      ],
      example:
        "汇报时说「转化率从百分之二点一升到二点四，样本是两周内的一万八千次访问」，比单说提升百分之十四更可信，也更难被追问倒。",
      counter:
        "过度交代会淹没重点。给非专业听众念置信区间和方法附录，等于把举证责任推给对方；正式论文与电梯汇报需要不同的精度。",
      misconception:
        "以为数字越精确越可信。小数点后两位常常是虚假精度，样本只有三十人时，提升百分之十二点七反而暴露了不严谨。",
      sentence: "数字要带来源、口径和基准。",
      oneExample: "同比，三百家门店。",
      oneCounter: "小数点后两位未必更可信。",
      prompts: [
        "引用一个数字时至少要交代哪三件事？",
        "为什么虚假精度会损害可信度？",
        "怎么让大数字变得有体感？",
      ],
      related: ["具体化", "模糊限制语", "类比"],
    },
    sources: [
      { title: "How to Lie with Statistics", author: "Darrell Huff" },
    ],
    tags: ["数据", "证据", "汇报"],
    order: 110,
  },
  {
    slug: "refutation-template",
    title: "反驳模板",
    titleEn: "Refutation template",
    domain: "英语表达",
    domains: ["英语表达", "逻辑与论证"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "反驳模板先准确复述对方最强的版本，再定位分歧、给出替代解释；它反对上来就打稻草人。",
    content: {
      minutes: 6,
      definition:
        "反驳模板是一套固定的论证动作：先准确复述对方最强的版本，再指出它在哪个条件下失效，最后给出替代解释。三个步骤的顺序本身就是说服力的一部分。",
      why:
        "反驳的难点不是攻击，而是先让对方承认你理解了他。跳过复述直接开火，会被当成打稻草人；复述得越准确，你的批评越难被回避。",
      sections: [
        {
          heading: "三步：复述、定位、替代",
          body: [
            "第一步用对方的话或更清楚的版本复述，直到对方说对，这就是我的意思。第二步定位分歧：是事实不同、因果不同，还是价值排序不同。第三步给出替代解释，说明为什么你的版本能解释同一批现象且更少例外。",
            "模板不是让你机械套话，而是防止漏步。最常见的漏步是跳过第二步，直接把「你错了」当成结论；听众只听到两个立场相撞，不知道争议究竟在哪一层。",
          ],
        },
      ],
      example:
        "「你说提高最低工资会减少低技能岗位，这在需求弹性高的行业确实如此；但在护理这类需求刚性行业，数据显示岗位数几乎没变。」",
      counter:
        "模板也有失效场景。当对方观点本身建立在不实信息上，先复述再反驳会赋予它不该有的合法性；此时应先纠正事实，再谈分歧。",
      misconception:
        "以为反驳要全面否定。有效的反驳常常只需击穿一个关键前提，其余部分可以承认；全盘否定反而显得你没读懂。",
      sentence: "先复述到对方点头，再指出分歧。",
      oneExample: "这在弹性高的行业成立。",
      oneCounter: "事实不实时先纠正再谈。",
      prompts: [
        "为什么反驳前要复述对方观点？",
        "事实分歧和价值分歧要怎么区分？",
        "什么情况下不该先复述？",
      ],
      related: ["让步", "模糊限制语", "类比"],
    },
    sources: [
      { title: "Thank You for Arguing", author: "Jay Heinrichs" },
    ],
    tags: ["论证", "反驳", "辩论"],
    order: 111,
  },
  {
    slug: "concession",
    title: "让步",
    titleEn: "Concession",
    domain: "英语表达",
    domains: ["英语表达", "逻辑与论证"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "让步是先承认对方成立的部分再转向，它反对那种假装没有反例、句句都正确的说话姿态。",
    content: {
      minutes: 5,
      definition:
        "让步是先承认对方观点中成立的部分，再说明它不足以推翻自己的主张；它在句法上常以 although、admittedly、it is true that 开头，在结构上是反驳的前半段。",
      why:
        "不让步的论证显得脆弱，因为它假装没有反例。主动承认一个真实的代价，会换来听众对你其余判断的信任；这也是把对手变成共同审视者的方式。",
      sections: [
        {
          heading: "让步要真，转向要准",
          body: [
            "让步最有杀伤力的形式是承认一个具体、有代价的事实：这项政策确实会让短期成本上升。空泛的「当然，任何事物都有两面性」不是让步，是躲闪，听众听得出你在走过场。",
            "让步之后必须转向，否则整段就停在自我削弱上。转向词要直接：but、however、even so，然后立刻给出为什么这个代价可以接受，或为什么对方高估了它。让步是铺垫，不是结论。",
          ],
        },
      ],
      example:
        "「远程办公确实削弱了即兴碰撞，这一点我不否认；但过去三年的离职数据显示，通勤时间才是招聘失败的第一位原因。」",
      counter:
        "让步过多会变成自我拆台。连续三段承认对方有理，听众会记住你的承认，忘掉你的主张；让步的额度要与论点的强度匹配。",
      misconception:
        "以为让步等于示弱。真正的示弱是不设边界地同意；让步是选定一个战场承认失利，好把注意力集中到你更有把握的地方。",
      sentence: "先认真承认，再准确转向。",
      oneExample: "短期成本确实会上升。",
      oneCounter: "连让三次就没人记得主张。",
      prompts: [
        "空泛的让步为什么无效？",
        "让步之后应该怎么转向？",
        "让步多少算过度？",
      ],
      related: ["反驳模板", "模糊限制语", "语域"],
    },
    sources: [
      {
        title: "The Craft of Research",
        author: "Wayne C. Booth, Gregory G. Colomb & Joseph M. Williams",
      },
    ],
    tags: ["论证", "说服", "修辞"],
    order: 112,
  },
  {
    slug: "opening-hook",
    title: "开场钩子",
    titleEn: "Opening hook",
    domain: "英语表达",
    domains: ["英语表达", "心理学"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "开场钩子用具体场景、反差数字或直接提问抢下注意力，它反对用背景介绍消耗最初的十几秒。",
    content: {
      minutes: 5,
      definition:
        "开场钩子是用一句话把听众从「我在听」拉到「我想知道」，通常靠一个具体场景、一个反常识数字或一个直接的问题。它是注意力的入口，不是内容的摘要。",
      why:
        "开场的十几秒决定了听众给你多少注意力预算。先讲背景和自我介绍，等于在预算最低的时候花掉它；先给一个让人不舒服的事实，后面的结构才有机会被听进去。",
      sections: [
        {
          heading: "钩子要指向论点",
          body: [
            "钩子不是段子。它与主题之间必须有一条清晰的线，否则听众被勾起的好奇会在你转入正题时变成失望。最好的钩子本身就是论点的缩影：先展示症状，再承诺解释病因。",
            "三类可靠的钩子：具体场景，如上周三一位用户在第三步放弃了；反差数字，如同样的人力两个团队产出差三倍；直接提问，如果你的报表要等三天，你还会每周看它吗。共同点是可以立刻被想象。",
          ],
        },
      ],
      example:
        "一场关于流程改造的分享，开场只有一句：「这份报表在系统里要跑三天，而它决定的是明天的排产。」全场安静下来。",
      counter:
        "钩子也有风险。在追悼、道歉、危机通报这类场合，花哨的开场会被视为不敬；此时最有力的开场是直接说事实。",
      misconception:
        "以为钩子必须惊人。真正起作用的是相关和具体，而不是夸张；一个平淡但精准的细节，比一句耸动的断言更能留住人。",
      sentence: "先给一个非听不可的理由。",
      oneExample: "报表要跑三天。",
      oneCounter: "危机场合直接说事实。",
      prompts: [
        "什么样的开场算钩子，而不是段子？",
        "钩子和论点之间应该是什么关系？",
        "什么场合不该用钩子？",
      ],
      related: ["悬念与释放", "结尾回扣", "具体化"],
    },
    sources: [
      { title: "Talk Like TED", author: "Carmine Gallo" },
    ],
    tags: ["演讲", "开场", "注意力"],
    order: 113,
  },
  {
    slug: "callback",
    title: "结尾回扣",
    titleEn: "Callback",
    domain: "英语表达",
    domains: ["英语表达", "逻辑与论证"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "结尾回扣重新提起开场的意象或问题，让首尾形成闭环；它反对把结尾写成要点的原样复读。",
    content: {
      minutes: 5,
      definition:
        "结尾回扣是在收束时重新提起开场的意象、问题或那句话，让首尾形成闭环，听众因此感到这段内容是一个整体，而不是散装信息。",
      why:
        "人对结尾的记忆权重高于中段。结尾若只是重复要点，听众带走的是清单；若回到开场的那个画面，听众带走的是一个完整的判断。",
      sections: [
        {
          heading: "回扣不是复读",
          body: [
            "回扣要求开场埋下一个可以在结尾被重新解释的东西。开场说这份报表要跑三天，结尾说三天之后排产会已经开完了，同一个事实在结尾获得了新的含义，这叫回扣；原样重复一遍，只是复读。",
            "回扣之后还要留一步行动。听众知道该做什么，闭环才算完成：去查一次自己的报表要跑多久，或者在下一次评审前问一句数据从哪来。行动要小到今晚就能做。",
          ],
        },
      ],
      example:
        "关于时间管理的演讲以「你上一次完整读完一份报告是什么时候」开场，结尾回到同一问题，并给出「今晚只读结论页」的建议。",
      counter:
        "回扣不适合所有文体。技术文档、事故报告需要的是清晰的索引与后续步骤，文学性的闭环反而会稀释可操作性。",
      misconception:
        "以为结尾必须升华。把具体结论拔高成「让我们一起拥抱变化」，会让前面的证据失去落点；回扣的对象应该是你真正讲过的内容。",
      sentence: "结尾回到开场，闭环才成立。",
      oneExample: "三天之后，会已经开完了。",
      oneCounter: "技术文档更需要索引。",
      prompts: [
        "回扣和复读的差别在哪？",
        "为什么结尾的记忆权重更高？",
        "回扣之后为什么要给一个具体行动？",
      ],
      related: ["开场钩子", "悬念与释放", "三段式"],
    },
    sources: [
      { title: "The Art of Public Speaking", author: "Stephen E. Lucas" },
    ],
    tags: ["演讲", "结尾", "结构"],
    order: 114,
  },
  {
    slug: "strategic-pause",
    title: "即兴停顿",
    titleEn: "Strategic pause",
    domain: "英语表达",
    domains: ["英语表达", "心理学"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "即兴停顿是在关键判断前后主动留白，让重点自己浮出来；它反对用不停嘴掩盖没想清楚。",
    content: {
      minutes: 5,
      definition:
        "即兴停顿是在关键判断前后主动留出的静默，用来分隔结构、加重信息，或给自己争取组织下一句的时间。它是口语里的标点，不是忘词的征兆。",
      why:
        "声音的连续会抹平层级。一个两秒的停顿，等于告诉听众上一句讲完了；同样的句子，加上停顿，重点会自己浮出来，不需要靠提高音量。",
      sections: [
        {
          heading: "停顿是标点，不是空白",
          body: [
            "停顿的位置比长度重要。三种位置最有效：抛出结论之后、关键数字之前、转向反驳之前。长度一到两秒足够，超过三秒听众会开始怀疑设备出了问题，或怀疑你忘了词。",
            "停顿也是应对追问的工具。被问住时，先说这个问题值得想一下，然后停两秒，比用 uh、well 填满要可信得多；前者显示克制，后者显示慌张。",
          ],
        },
      ],
      example:
        "讲者在说出「真正的原因是评审顺序」之前停了两秒，这句话因此成了整场报告被记住的一句。",
      counter:
        "停顿在音频节目里要谨慎。没有画面支撑，长静默会被听成剪辑错误；此时用一句过渡语代替静默更自然。",
      misconception:
        "以为停顿是冷场。冷场是没有内容的等待，停顿是有内容的留白；听众分得清你是在压重点，还是不知道该说什么。",
      sentence: "静默两秒，重点自己浮出来。",
      oneExample: "真正的原因，然后停两秒。",
      oneCounter: "音频里长静默像剪辑错误。",
      prompts: [
        "停顿最适合放在哪些位置？",
        "被问住时为什么停顿比填充词好？",
        "广播里为什么不宜长时间停顿？",
      ],
      related: ["填充词", "逻辑路标", "悬念与释放"],
    },
    sources: [
      { title: "TED Talks: The Official TED Guide to Public Speaking", author: "Chris Anderson" },
    ],
    tags: ["口语", "节奏", "演讲"],
    order: 115,
  },
  {
    slug: "filler-words",
    title: "填充词",
    titleEn: "Filler words",
    domain: "英语表达",
    domains: ["英语表达", "心理学"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "填充词是占住话轮的 um、like、就是，它反对把流利误当成不停顿，结果一句话里塞满噪音。",
    content: {
      minutes: 5,
      definition:
        "填充词是说话时用来占住话轮的短音，如 um、uh、like、you know，以及中文里的那个、就是；它们不承载信息，只表示我还在说。",
      why:
        "填充词本身不是错误，母语者也在用。问题在密度：一分钟十几个 um，会让听众怀疑你没想清楚；而完全不允许自己停顿，反而会制造更多填充词。",
      sections: [
        {
          heading: "用停顿换掉填充",
          body: [
            "填充词的功能是防止话轮被抢走。在多人对话里它有用；在单向陈述里它多余，因为没有人会打断你。判断标准很简单：如果你并不担心被打断，就不需要占位。",
            "减少填充词最有效的办法不是注意别说，而是允许停顿。人之所以用 um，是因为不敢静下来；把两秒静默当成合法的过渡，填充词会自然减少一半。",
          ],
        },
      ],
      example:
        "模拟面试录音里，候选人一分钟说了十一次「就是」，回听时他自己都听不见内容，只听见这个词。",
      counter:
        "完全清零既不现实也没必要。偶尔的 um 让语言显得自然，过度干净反而像背稿；目标是让它不干扰理解，而不是彻底消失。把注意力放回结构，比盯着自己的口头禅更有效。",
      misconception:
        "以为填充词是词汇量不足的表现。多数时候它源于紧张和节奏失控，与词汇量无关；背更多单词不会让 um 减少。",
      sentence: "不敢停，才会有 um。",
      oneExample: "一分钟十一次「就是」。",
      oneCounter: "偶尔的 um 反而自然。",
      prompts: [
        "填充词的功能是什么？",
        "为什么允许停顿能减少填充词？",
        "填充词多等于词汇量小吗？",
      ],
      related: ["即兴停顿", "元话语", "逻辑路标"],
    },
    sources: [
      {
        title: "Um...: Slips, Stumbles, and Verbal Blunders, and What They Mean",
        author: "Michael Erard",
      },
    ],
    tags: ["口语", "流利度", "习惯"],
    order: 116,
  },
  {
    slug: "metadiscourse",
    title: "元话语",
    titleEn: "Metadiscourse",
    domain: "英语表达",
    domains: ["英语表达", "语言学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "元话语是关于这段话本身的话，负责指路和调节距离；它反对让读者猜结构，也反对表演写作过程。",
    content: {
      minutes: 6,
      definition:
        "元话语是关于这段话本身的话：如我先说结论、下面分三点、这一点很重要；它不推进内容，只管理读者对内容的理解和阅读节奏。",
      why:
        "读者不知道你的结构，就知道该在哪里用力。元话语把写作的意图显性化，让读者能预判、能跳读，也让长文本变得可导航。没有元话语的长文，读者只能靠猜来分配注意力，读到一半就放弃。",
      sections: [
        {
          heading: "导航可以，表演不行",
          body: [
            "元话语分两类：引导性的，如 first、in other words、as we saw earlier；互动性的，如 surprisingly、it is important to note、you may object。前者指路，后者调节与读者的距离，两类都应短而少。",
            "失控的元话语会变成自我表演：「我想在这里稍微展开一下，可能有点跑题，但我觉得有必要说明」。读者被迫读你的写作过程，而不是读内容。删掉这类句子，信息几乎不损失。",
          ],
        },
      ],
      example:
        "一篇长报告在每节开头用一句「本节回答什么、不回答什么」，读者可以按需跳读，评审时间省了一半。",
      counter:
        "学术写作需要一定量的元话语来标示论证步骤，尤其在跨学科读者面前；全部删掉，结构会重新变得隐含。",
      misconception:
        "以为元话语是废话。恰当的导航句是效率工具；真正该删的是关于自己写作状态的絮语。",
      sentence: "指路可以，表演写作过程不行。",
      oneExample: "本节只回答一个问题。",
      oneCounter: "跨学科写作需要导航。",
      prompts: [
        "引导性元话语和互动性元话语有什么区别？",
        "哪些元话语该删？",
        "为什么学术写作需要保留一部分元话语？",
      ],
      related: ["逻辑路标", "主题句", "语域"],
    },
    sources: [
      { title: "Style: Lessons in Clarity and Grace", author: "Joseph M. Williams" },
    ],
    tags: ["写作", "结构", "可读性"],
    order: 117,
  },
  {
    slug: "polite-disagreement",
    title: "礼貌性否定",
    titleEn: "Polite disagreement",
    domain: "英语表达",
    domains: ["英语表达", "语言学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "礼貌性否定先承认对方有道理，再用更窄的措辞提出异议；它反对把「你错了」当成论证的起点。",
    content: {
      minutes: 6,
      definition:
        "礼貌性否定是在表达不同意见时，先承认对方的立场有道理，再用更窄的措辞提出异议，如 I see your point, but I would read that differently。它调整的是语气，不是立场。",
      why:
        "否定在英语里是高风险动作。直接说 you are wrong，对方听到的是地位挑战而不是论证；把它包装成「我的读法不同」，分歧还在，关系没断。",
      sections: [
        {
          heading: "对事不对人，靠句式完成",
          body: [
            "英语里常见的软化手段有四种：把主语从 you 换成 I，如 I am not sure I follow；把断言换成疑问，如 Could it be that...；把否定挪到动词上，如 I do not think that holds；先给肯定再转折，如 That is a fair point, but。四者可以叠加，但别全用。",
            "礼貌不等于含糊。真正有效的做法是让分歧点非常具体：我不同意的是你的第三步推断，不是你的出发点。这样对方知道该防守哪里，也不会觉得被整体否定。",
          ],
        },
      ],
      example:
        "评审会上有人说「这个方案根本行不通」，改成「我担心的是第三阶段的迁移成本，前面的判断我同意」，会议立刻从对抗转成讨论。",
      counter:
        "礼貌也有文化边界。在部分北欧和以色列团队里，过度软化会被读成不自信；直接说 I disagree，反而是尊重的表现，也更省时间。",
      misconception:
        "以为礼貌性否定就是绕圈子。绕圈子是让人猜你的立场；礼貌性否定只是调整语气，立场必须清楚。",
      sentence: "软化语气，但别软化立场。",
      oneExample: "我担心的是第三步。",
      oneCounter: "有的团队更认直接。",
      prompts: [
        "英语里软化否定的四种手段是什么？",
        "为什么礼貌性否定不等于含糊？",
        "什么文化背景下直接否定更合适？",
      ],
      related: ["语域", "让步", "模糊限制语"],
    },
    sources: [
      {
        title: "Politeness: Some Universals in Language Usage",
        author: "Penelope Brown & Stephen C. Levinson",
      },
    ],
    tags: ["语用", "会议", "沟通"],
    order: 118,
  },
  {
    slug: "syntactic-differences",
    title: "英汉句式差异",
    titleEn: "Syntactic differences between English and Chinese",
    domain: "英语表达",
    domains: ["英语表达", "语言学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "英汉句式差异指英语重形合、汉语重意合，它反对把中文流水句逐句搬进英语还指望读起来自然。",
    content: {
      minutes: 6,
      definition:
        "英语句子靠主谓骨架和连接词层层嵌套，汉语句子靠语义和语序串联，短句多、主语常省；两种语言的组织逻辑不同，直译句式往往两头不讨好。",
      why:
        "中国学习者写英语时最容易犯的错，不是单词，而是把中文的流水句按顺序塞进英文，结果出现一串逗号连接、没有主干的句子。",
      sections: [
        {
          heading: "先立主干，再挂枝",
          body: [
            "英语重形合：主谓宾先立起来，再用从句、分词、介词短语往外挂。汉语重意合：句子按时间与逻辑顺序铺开，关系靠意思衔接。写英语时如果先想中文再逐句翻译，主干会被状语淹没。",
            "一个可操作的训练是一句话一个主干。写完一段，找出每句的主语和谓语，如果找不到，说明它还是中文的流水句。定语过长时拆成两句，比硬塞进一个从句更清楚。",
          ],
        },
      ],
      example:
        "「因为下雨，所以我们取消了活动，大家都很失望」直译成三句逗号连接；地道的写法是先立主干：We cancelled the event because of the rain, which disappointed everyone。",
      counter:
        "差异不是鸿沟。现代汉语也在大量吸收英语的从句结构，学术中文里的长定语很常见；把差异当成禁令，会写出不自然的汉语。",
      misconception:
        "以为英语句子必须长。英语的优势是层次清楚，不是长度；三个短句加一个连接词，常常比一个套了三层从句的长句更有力。",
      sentence: "英语先立主干，汉语顺着事理走。",
      oneExample: "先找主语和谓语。",
      oneCounter: "长句不是英语的优点。",
      prompts: [
        "形合和意合分别指什么？",
        "怎么判断一句话是中文流水句的直译？",
        "为什么英语句子不一定越长越好？",
      ],
      related: ["中式英语", "主动语态", "名词化"],
    },
    sources: [
      { title: "英汉对比研究", author: "连淑能" },
    ],
    tags: ["对比", "句式", "翻译"],
    order: 119,
  },
  {
    slug: "chinglish",
    title: "中式英语",
    titleEn: "Chinglish",
    domain: "英语表达",
    domains: ["英语表达", "语言学"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "中式英语是语法勉强成立、搭配与语序按汉语拼装的英语；它反对把「能听懂」当成「说对了」。",
    content: {
      minutes: 6,
      definition:
        "中式英语指语法上勉强成立、但搭配与语序按汉语习惯拼装的英语，如 open the light、I very like it；它的问题不在单词量，而在组合规则被母语覆盖。",
      why:
        "中式英语最难自查，因为每一处都能在中文里找到对应。听者能懂，却会持续分心；在求职、投稿、商务这些以可信度为目标的场合，这种分心是实打实的成本。",
      sections: [
        {
          heading: "三类高频来源",
          body: [
            "第一类是搭配直译：open the light 是开灯，eat medicine 是吃药。第二类是冗余修饰：very unique、new innovation、repeat again，英语里这些词本身已含程度。第三类是语序与主语：There have many people 是很多人的直译，I very like 则把副词塞在了动词前。",
            "修正的办法不是背更多单词，而是整块替换。遇到一个中文表达，先问英语里有没有现成的说法，再问它的搭配是什么；把 learn knowledge 换成 acquire knowledge 或 gain knowledge，比记住一条规则有用。",
          ],
        },
      ],
      example:
        "简历初稿写 I very like this project and I learned many knowledges，改后 I enjoyed this project and learned a great deal from it，内容没变，可信度完全不同。",
      counter:
        "中式英语有时是身份标记。在创意写作、跨文化社群里，刻意保留的汉语式表达可以制造风格；问题只在需要中性清晰的场合。",
      misconception:
        "以为中式英语等于语法错误。它多数时候语法没错，错在母语者不这么说；这也是它比语法错误更难被自动检查出来的原因。",
      sentence: "语法对、搭配错，最难自查。",
      oneExample: "open the light。",
      oneCounter: "创意写作里可以是风格。",
      prompts: [
        "中式英语的三大来源是什么？",
        "为什么它比语法错误更难自查？",
        "什么场合可以保留汉语式表达？",
      ],
      related: ["搭配", "英汉句式差异", "名词化"],
    },
    sources: [
      { title: "The Translator's Guide to Chinglish", author: "Joan Pinkham" },
    ],
    tags: ["中式英语", "搭配", "写作"],
    order: 120,
  },
  {
    slug: "signifier-and-signified",
    title: "能指与所指",
    titleEn: "Signifier and signified",
    domain: "语言学",
    domains: ["语言学", "逻辑与论证"],
    difficulty: "学术",
    depth: "brief",
    oneLiner:
      "能指是词的声音与书写形式，所指是它唤起的观念；这一区分反对把词直接等同于现实中的事物。",
    content: {
      minutes: 7,
      definition:
        "能指是词的声音或书写形式，所指是它唤起的观念；索绪尔用这一对概念说明，符号不是词与物的对应，而是形式与概念的结合。符号因此有两面，缺一不可。",
      why:
        "这个区分让语言研究从「词对不对应现实」转向「符号系统内部如何运作」。它也解释了一个日常困惑：同一个词在不同人心里指向不同画面，争论常常不在事实，而在所指。",
      sections: [
        {
          heading: "符号的两面",
          body: [
            "索绪尔把符号比作一张纸：思想是正面，声音是背面，不能切开。能指不是物理声音，而是声音在社群中的心理印迹；所指也不是具体事物，而是概念。所以树这个词不指向窗外那棵树，而指向树这个概念。",
            "这一区分带来一个后果：意义来自系统内的差异，而不是来自与现实的直接挂钩。中文的羊覆盖山羊与绵羊，英语分 sheep 与 goat，两套系统的切分方式不同，所指的边界也就不同。",
          ],
        },
      ],
      example:
        "同一场会议，效率在管理者心里指人均产出，在工程师心里指构建时间；两个人用同一个能指，争论的其实是两个所指。",
      counter:
        "能指与所指的二分也被批评过于静态。实际交流中，所指会随语境和互动不断调整，把符号当成固定配对，会忽略这种协商过程。",
      misconception:
        "以为能指就是词，所指就是物。这是最常见的误读；所指是概念，不是现实中的对象，符号并不直接对应世界。",
      sentence: "形式与概念结合，才成为符号。",
      oneExample: "同一个效率，两种所指。",
      oneCounter: "所指会随语境协商变动。",
      prompts: [
        "能指和所指分别指什么？为什么所指不是实物？",
        "索绪尔为什么说符号像一张纸？",
        "同一个词为什么会在两个人心里指向不同东西？",
      ],
      related: ["语言任意性", "语码转换", "指示语"],
    },
    sources: [
      { title: "Course in General Linguistics", author: "Ferdinand de Saussure" },
    ],
    tags: ["符号学", "语义", "索绪尔"],
    order: 121,
  },
  {
    slug: "arbitrariness",
    title: "语言任意性",
    titleEn: "Arbitrariness",
    domain: "语言学",
    domains: ["语言学", "逻辑与论证"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "语言任意性指能指与所指之间没有自然必然的联系，只靠社群约定；它反对词与物有本质对应。",
    content: {
      minutes: 6,
      definition:
        "语言任意性指能指与所指之间没有自然必然的联系：为什么叫狗而不叫别的，无法从狗的属性推导出来，只能由语言社群约定。它是索绪尔符号理论的第一原则。",
      why:
        "任意性打破了词即事物本质的直觉。它意味着翻译不可能逐词对应，也意味着语言的变化没有内在目的；理解这一点，才不会把母语的切分方式当成世界的本来面目。",
      sections: [
        {
          heading: "任意，但不自由",
          body: [
            "任意性不等于说话者可以随便造词。约定一旦形成，个人就得遵守；你说狗指猫，别人听不懂。任意性描述的是符号的起源，不是使用时的自由。",
            "任意性也有反例。拟声词如 cuckoo、布谷，和部分象似结构如重叠表反复，显示了能指与所指的某些自然联系，语言并非完全任意。更准确的说法是：任意性是主导原则，不是绝对规律。",
          ],
        },
      ],
      example:
        "英语 water、法语 eau、汉语水指同一物，语音毫无相似；如果词与物有必然联系，所有语言都该用相近的声音。",
      counter:
        "任意性容易被推过头。语法结构并非全然任意，某些语序偏好与加工效率有关；把一切都归为约定，会忽略认知约束。",
      misconception:
        "以为任意性说明语言是纯粹随意的。约定、历史、认知限制共同作用，任意只描述能指与所指的初始关系。",
      sentence: "音与义之间，只有约定。",
      oneExample: "water、eau、水。",
      oneCounter: "拟声词不完全任意。",
      prompts: [
        "任意性是否意味着个人可以随便造词？",
        "拟声词为什么被视为反例？",
        "任意性和翻译困难有什么关系？",
      ],
      related: ["能指与所指", "语码转换", "普遍语法"],
    },
    sources: [
      { title: "Course in General Linguistics", author: "Ferdinand de Saussure" },
      { title: "A Course in Modern Linguistics", author: "Charles F. Hockett" },
    ],
    tags: ["符号学", "语言本质", "索绪尔"],
    order: 122,
  },
  {
    slug: "code-switching",
    title: "语码转换",
    titleEn: "Code-switching",
    domain: "语言学",
    domains: ["语言学", "社会学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "语码转换是同一说话人在一段话里切换语言或方言，它反对把这种切换简单看成词穷或语言能力不足。",
    content: {
      minutes: 6,
      definition:
        "语码转换是同一个说话人在同一段话里切换语言或方言变体，如普通话夹英语、正式语与家乡话交替；它不是词穷，而是有结构、有功能的常规行为。",
      why:
        "切换往往标记身份、立场和关系。用英语说专业术语，用方言说亲昵或威胁，都是在给这句话定调；不理解这一点，会把有意的转换误读成语言能力不足。",
      sections: [
        {
          heading: "转换有语法，也有社交",
          body: [
            "语码转换受语法约束，不是随便插词。多数双语者的切换发生在句法边界上，且遵守两种语言各自的规则。社会语言学把它分为情境型，即场合变了，与隐喻型，即场合没变、用切换改变语气。",
            "功能上，切换可以做三件事：引用，用原话转述；标记群体归属，老乡之间切方言；管理面子，用外语说难听的话以减少冒犯。同一个切换动作，在不同社群里的含义可能相反。",
          ],
        },
      ],
      example:
        "会议上全程普通话的产品经理，在解释一个技术缺陷时切到英语术语，再切回来总结影响；切换标记了这一段属于工程语境。",
      counter:
        "语码转换也可能被污名化。在强调标准语的学校里，学生的方言切换常被当成不守规矩；把功能分析放在评价之前，才看得清代价由谁承担。",
      misconception:
        "以为切换说明两种语言都不精。研究普遍显示，熟练的双语者切换更频繁也更有规律；切换是资源，不是缺陷。",
      sentence: "切换语言，是在给这句话定调。",
      oneExample: "术语切英语，结论切回来。",
      oneCounter: "切换常被误读为不熟练。",
      prompts: [
        "语码转换受哪些语法约束？",
        "情境型与隐喻型转换有什么区别？",
        "为什么切换有时会被污名化？",
      ],
      related: ["语域", "能指与所指", "指示语"],
    },
    sources: [
      { title: "Social Motivations for Codeswitching", author: "Carol Myers-Scotton" },
    ],
    tags: ["社会语言学", "双语", "身份"],
    order: 123,
  },
  {
    slug: "conversational-implicature",
    title: "会话含义",
    titleEn: "Conversational implicature",
    domain: "语言学",
    domains: ["语言学", "逻辑与论证"],
    difficulty: "学术",
    depth: "brief",
    oneLiner:
      "会话含义是没说出口却被推断出来的意思，它反对只按字面理解对话，也反对把暗示当成越隐晦越高级。",
    content: {
      minutes: 7,
      definition:
        "会话含义是说话人没有明说、但听者依据语境推断出来的意思：回答「外面几度」时说「我毛衣都穿上了」，含义是很冷。它属于说话人意图，而不是句子的字面内容。",
      why:
        "大量日常交流靠推断完成。只听字面，会把讽刺当赞美、把拒绝当考虑；理解含义如何产生，才能分辨对方是没说出、还是不想说。",
      sections: [
        {
          heading: "从字面到推断",
          body: [
            "格莱斯指出，含义来自对合作原则的遵守或故意违反。对方问你觉得我的方案怎么样，你说格式很整齐，字面是评价，含义是回避；听者之所以能推断，是因为他假定你不会无缘无故只夸格式。",
            "含义可以取消，字面不能。格式很整齐，而且内容我也很认可这句话取消了前面的暗示；而格式很整齐的字面意思无法被取消。这个可取消性是判断含义的常用检验。",
          ],
        },
      ],
      example:
        "导师看完初稿说「你这周读了不少文献」，学生听出的是「论证还没成型」，于是主动问该删哪部分。",
      counter:
        "推断也会出错。跨文化场合里，含义所依赖的预设可能不共享；把对方的客气当成拒绝，或把直接当成敌意，都是推断越界。",
      misconception:
        "以为含义等于弦外之音，越隐晦越高级。含义是听者用最小代价推出来的，过度曲折的暗示通常只会导致误读。",
      sentence: "没说出口的意思，靠推断成立。",
      oneExample: "格式很整齐。",
      oneCounter: "推断会跨文化失准。",
      prompts: [
        "会话含义是怎么被推断出来的？",
        "什么是含义的可取消性？",
        "为什么跨文化场合更容易误读含义？",
      ],
      related: ["合作原则", "指示语", "语域"],
    },
    sources: [
      { title: "Studies in the Way of Words", author: "H. P. Grice" },
    ],
    tags: ["语用学", "推断", "格莱斯"],
    order: 124,
  },
  {
    slug: "cooperative-principle",
    title: "合作原则",
    titleEn: "Cooperative principle",
    domain: "语言学",
    domains: ["语言学", "逻辑与论证"],
    difficulty: "学术",
    depth: "brief",
    oneLiner:
      "合作原则假定交谈双方在为共同目标贡献信息，由此衍生四条准则；它反对把交流当成各说各话。",
    content: {
      minutes: 7,
      definition:
        "合作原则是格莱斯提出的假设：交谈双方默认彼此在为共同目标贡献信息，并据此衍生出数量、质量、关系、方式四条准则。它不是规则，而是听者推断的起点。",
      why:
        "它解释了为什么答非所问也能被理解。正因为我们假设对方在合作，才会把一句不相关的话当成有含义的回答；没有这个默认，交流无法开始。",
      sections: [
        {
          heading: "四条准则与故意违反",
          body: [
            "数量：该说的说够，不多说。质量：不说假话、不说无据的话。关系：说相关的话。方式：清楚、简洁、避免歧义。四条不是规则，而是听者用来推断的假设；说话人违反时，听者会先假设他仍在意合作，进而寻找含义。",
            "违反与遵守同样重要。医生对病人说我们尽力了，违反数量准则，信息不足，听者据此推断坏消息；诗人故意违反方式准则，制造歧义，正是在利用这套默认。",
          ],
        },
      ],
      example:
        "同事问会议几点开始，回答邮件里有，字面不合作，但听者推断出你应该自己查，我不便代答。",
      counter:
        "合作原则以共同目标为前提，而争吵、审讯、谈判常常没有共同目标；在这些场合，违反准则不是例外，而是常态。",
      misconception:
        "以为四条准则是必须遵守的语法规则。它们是听者推断的依据，违反不仅允许，而且是幽默、委婉、讽刺的来源。",
      sentence: "默认对方在合作，才有推断。",
      oneExample: "我们尽力了。",
      oneCounter: "争吵时没有共同目标。",
      prompts: [
        "四条准则分别是什么？",
        "为什么故意违反准则也能被理解？",
        "合作原则在什么场合不适用？",
      ],
      related: ["会话含义", "指示语", "语域"],
    },
    sources: [
      { title: "Studies in the Way of Words", author: "H. P. Grice" },
    ],
    tags: ["语用学", "格莱斯", "交流"],
    order: 125,
  },
  {
    slug: "deixis",
    title: "指示语",
    titleEn: "Deixis",
    domain: "语言学",
    domains: ["语言学", "逻辑与论证"],
    difficulty: "学术",
    depth: "brief",
    oneLiner:
      "指示语是意义依赖说话人位置的词，如我、这里、明天；它反对把句子从语境里抽出来谈意义。",
    content: {
      minutes: 6,
      definition:
        "指示语是依赖语境才能确定所指的词，如我、这里、现在、明天；离开说话人和说话时刻，这些词没有固定意义。它们把句子锚定在具体场景上。",
      why:
        "指示语暴露了语言的一个基本事实：意义不只在句子里，也在说话的位置上。不理解指示，就无法理解转述、录音和文本为什么总在丢失信息。",
      sections: [
        {
          heading: "五种坐标",
          body: [
            "常见的指示分五类：人称，如我、你；空间，如这里、那里；时间，如现在、明天；篇章，如上一段、下面；社会，如老师、您。每一类都以说话人为原点建立坐标，换一个说话人，坐标就整体平移。",
            "转述的困难正来自这里。把我明天来这里改成第三人称转述，必须同时改人称、时间和地点，否则读者无法定位；法律文书和新闻写作因此大量使用绝对时间与全称，以减少坐标依赖。",
          ],
        },
      ],
      example:
        "录音里一句「明天下午三点在这里见」，脱离了录制时间和地点就完全无法执行；补上日期和地址，它才成为有效信息。",
      counter:
        "指示并非总是模糊。面对面交谈中，指示语效率极高，因为坐标由场景自动提供；要求人时刻说全称，反而增加负担。",
      misconception:
        "以为指示语只是代词的语法问题。它首先是意义对语境的依赖，涉及时间、空间与社会关系，不只是词性分类。",
      sentence: "意义锚定在说话人的位置上。",
      oneExample: "明天三点这里见。",
      oneCounter: "面对面时指示最高效。",
      prompts: [
        "指示语分哪几类？",
        "为什么转述会丢失指示信息？",
        "指示语为什么不算模糊？",
      ],
      related: ["会话含义", "能指与所指", "语码转换"],
    },
    sources: [
      { title: "Pragmatics", author: "Stephen C. Levinson" },
    ],
    tags: ["语用学", "语境", "指称"],
    order: 126,
  },
  {
    slug: "critical-period-hypothesis",
    title: "关键期假说",
    titleEn: "Critical period hypothesis",
    domain: "语言学",
    domains: ["语言学", "心理学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "关键期假说认为语言习得存在窗口期，错过之后母语式水平更难达到；它反对什么时候学都一样。",
    content: {
      minutes: 6,
      definition:
        "关键期假说认为语言习得存在一段窗口期，通常截止于青春期前后；错过之后，母语式的语音和语法习得会变得极为困难。它借自发展生物学，用来解释年龄效应。",
      why:
        "它关系到教育政策与个人选择：外语该多早开始、成人还能不能学到母语水平。它也提醒我们，儿童学语言快不是因为更聪明，而是因为时间窗口。",
      sections: [
        {
          heading: "证据与争议",
          body: [
            "支持证据主要来自三类：严重的社会剥夺案例，如被隔离长大的儿童，后期语言能力难以恢复正常；失聪者不同年龄植入人工耳蜗的语音发展差异；移民的最终口音与到达年龄的强相关。",
            "争议在于边界。语音层面的关键期证据最强，语法次之，词汇几乎看不到截止线；成人学外语仍能达到很高的可交际水平，只是很难被误认为母语者。把它说成过了十二岁就学不会，是过度推论。",
          ],
        },
      ],
      example:
        "同一移民家庭里，六岁到美国的妹妹没有口音，十四岁到美国的哥哥保留了明显口音，两人在家说同一种语言。",
      counter:
        "关键期假说无法完全解释个体差异。动机、输入量、教学质量和身份认同，都能显著改变最终水平；把一切都归给年龄，会掩盖这些可干预的因素。",
      misconception:
        "以为关键期一过就学不会外语。研究支持的是达到母语者水平的概率下降，不是学习能力归零。",
      sentence: "窗口会关，但不会彻底关死。",
      oneExample: "六岁与十四岁的口音差。",
      oneCounter: "动机和输入同样关键。",
      prompts: [
        "关键期假说的三类主要证据是什么？",
        "为什么说语音的关键期证据最强？",
        "「过了十二岁就学不会」错在哪？",
      ],
      related: ["普遍语法", "语码转换", "语域"],
    },
    sources: [
      { title: "Biological Foundations of Language", author: "Eric H. Lenneberg" },
    ],
    tags: ["语言习得", "年龄", "双语"],
    order: 127,
  },
  {
    slug: "universal-grammar",
    title: "普遍语法",
    titleEn: "Universal grammar",
    domain: "语言学",
    domains: ["语言学", "心理学"],
    difficulty: "学术",
    depth: "brief",
    oneLiner:
      "普遍语法假设人天生具备语言官能的初始结构，儿童因此能从有限输入习得语言；它反对白板说。",
    content: {
      minutes: 7,
      definition:
        "普遍语法是乔姆斯基提出的假设：人类天生具备一套语言官能的初始结构，限定了所有自然语言可能的语法形式，儿童因此能在有限输入下习得语言。",
      why:
        "它要回答的是刺激的贫乏：儿童听到的句子有限且杂乱，却能造出从未听过的合法句子。若没有先天的约束，这种习得速度难以解释。",
      sections: [
        {
          heading: "原则与参数",
          body: [
            "早期版本把它设想为原则与参数：所有语言共享一套原则，差异只在少数参数上，如是否允许主语省略。儿童习得语言，被理解为根据输入设定这些开关。",
            "批评同样有力。功能主义与基于使用的理论认为，语言结构可以从通用认知能力、统计学习和交流需求中涌现，不必预设语言专用模块；跨语言的多样性也比参数模型能容纳的更丰富。",
          ],
        },
      ],
      example:
        "从未听过「那只猫可能已经离开了」的儿童，仍能判断什么是合法语序、什么不是，这种判断力难以只靠模仿解释。",
      counter:
        "普遍语法难以直接证伪。当某种语言现象不符合预期时，理论可以增加参数或接口来解释；可证伪性的不足，是它最常被批评的地方。",
      misconception:
        "以为普遍语法主张所有语言语法相同。它主张的是共同的天赋约束，表层差异恰恰是它要解释的对象。",
      sentence: "有限输入，长出无限句子。",
      oneExample: "儿童能造没听过的句子。",
      oneCounter: "理论难以被证伪。",
      prompts: [
        "普遍语法要解释的核心问题是什么？",
        "原则与参数模型怎么处理语言差异？",
        "对普遍语法的主要批评有哪些？",
      ],
      related: ["关键期假说", "语言任意性", "能指与所指"],
    },
    sources: [
      { title: "Reflections on Language", author: "Noam Chomsky" },
    ],
    tags: ["句法学", "天赋论", "乔姆斯基"],
    order: 128,
  },
];
