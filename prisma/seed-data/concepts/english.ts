import type { ConceptSeed } from "../types";

export const englishNew: ConceptSeed[] = [
  {
    slug: "english-connected-speech",
    title: "语流音变",
    titleEn: "Connected Speech",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "严肃",
    depth: "deep",
    oneLiner:
      "语流音变指连续说话时相邻语音彼此影响而产生的连读、弱读、同化与省音，它反对把每个单词都按词典音独立念出。",
    content: {
      minutes: 8,
      definition:
        "语流音变是连续话语中相邻音段彼此作用而产生的系统性变化，包括连读、弱读、同化、省音与缩约。词典给出的是单词孤立时的标准读音，真实语流给出的则是这些读音在时间、重音与邻音环境里的变形。它不是含糊其辞，而是一套有条件的省力规则；掌握它，等于拿到一把把连续语音切回词形的钥匙。",
      why:
        "听不懂母语者，常常不是词汇量不够，而是无法把连续语音切回词典词形。知道音变规则，才能把 gonna 还原成 going to、把 whaddaya 还原成 what are you；说的时候用上音变，节奏才会从逐词蹦跳变成成串流动。反过来，只按拼写发音，会让每一句都像在朗读词表。",
      sections: [
        {
          heading: "连读与省音",
          body: [
            "连读最常见的是辅音接元音：take it 读成 ta-kit，an hour 的 n 滑向 hour。词尾 r 在元音前复活，far away 读成 fa-ra-way；爆破音相遇时前者只成阻不出声，next day 的 t 就此消失，good boy 的 d 也常常只做口型。这些变化不是口音，而是英语节奏的自然产物。",
            "省音不是随意吞音，而是有条件的弱化：辅音丛里重复或费力的音被删，friendship 的 d、Christmas 的 t 属于历史性省音，recently 里的 t 则常被整段吃掉。学习时先辨认这些固定模式，再在慢速朗读里保留、在自然语速里放开，不必一开始就模仿到底。",
          ],
        },
        {
          heading: "弱读与同化",
          body: [
            "功能词在句子里通常弱读：can 变成 /kən/，for 变成 /fə/，and 只剩 /ən/，of 只剩 /əv/。弱读让实词获得重音，句子才有信息重心；把所有词都读满，每个词都清楚，整句反而没有重点，听者也不知道该抓哪一处。弱读不是偷懒，而是把力气分配给承载新信息的词。",
            "同化发生在发音部位彼此迁就时：ten bikes 的 n 变成 m，don't you 变成 don't cha，did you 变成 didja，would you 变成 wouldja。同化在快速口语里几乎必然出现，但在正式朗读与慢速教学里会被有意抑制，因此同一个词在不同场合会有不同面貌，不能拿一种面貌去否定另一种。",
          ],
        },
        {
          heading: "音变的分寸",
          body: [
            "音变受语速、正式度、方言与场合调节。新闻播报、听力考试的精听材料音变较少；朋友闲聊、影视对白音变密集。把一套规则套到所有场合，既会误听，也会让自己的发音显得做作，像是在表演某种口音。判断标准不是有没有音变，而是这一处音变是否妨碍理解。",
            "更稳的顺序是先识别、后产出。听力里遇到听不懂的串，先按音变规则还原，再查词；口语里先保证重音与意群，音变会随速度自然出现。刻意堆砌 gonna、wanna，只会显得在模仿，而不是在说话；真正自然的口语，音变是节奏的副产品，不是装饰。",
          ],
        },
      ],
      example:
        "一段日常对话里，What are you going to do about it? 在快速语流中变成 Whaddaya gonna do about it? 能还原的人听到的是六个词，不能还原的人以为遇到了新单词，于是卡在原地。反过来，说话人若在正式会议上把每个音都吞掉，听众同样要费力还原。",
      counter:
        "音变也有边界。正式演讲、法律宣读、精听材料里，发音人会有意减少同化与省音；此时硬套口语规则，会把清楚的音听成别的词。反过来，在需要传达数字、姓名与地址时，说话人也应主动放慢、少用省音。音变能力是双向的：既要在快语流里还原，也要在关键处恢复清晰。",
      misconception:
        "常见误解是把连读当成把词随便粘在一起。真正的音变有条件、可预测，也不改变词的身份；无规则的吞音造成的是含糊，不是地道。另一个误解是以为音变只属于听力，其实它同时是口语节奏的来源：不会连读的人，说话总是一顿一顿，像在念单词表。",
      sentence: "音变有规则，听懂靠还原，说好靠节奏。",
      oneExample: "wanna 还原为 want to",
      oneCounter: "正式慢速场合音变很少。",
      prompts: [
        "把 take it、far away、next day 三处音变各解释一遍。",
        "为什么弱读反而让句子更清楚？请从信息重心回答。",
        "什么场合应当主动减少连读与省音？举一个具体例子。",
      ],
      related: ["意群", "句子重音", "填充词"],
    },
    sources: [
      {
        title: "English Phonetics and Phonology: A Practical Course",
        author: "Peter Roach",
        note: "连读、弱读、同化与省音的系统描述见前六章",
      },
      {
        title: "Teaching Pronunciation: A Course Book and Reference Guide",
        author: "Marianne Celce-Murcia, Donna M. Brinton, Janet M. Goodwin",
      },
    ],
    tags: ["口语", "语音", "听力"],
    order: 0,
  },
  {
    slug: "english-cohesion-coherence",
    title: "衔接与连贯",
    titleEn: "Cohesion and Coherence",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "严肃",
    depth: "deep",
    oneLiner:
      "衔接是句与句之间靠指代、连接词与词汇复现建立的显性黏合，连贯是读者在意义上感到顺理成章；它反对把连接词堆砌当成文章有条理。",
    content: {
      minutes: 8,
      definition:
        "衔接指语篇表层通过指代、替代、省略、连接词与词汇复现建立起来的显性联系；连贯指读者借助背景知识、体裁预期与逻辑，把语篇理解成一个整体的感受。前者是文本里的线，后者是读者心里的路。二者相关，却不是同一件事，也不能互相替代。好的语篇让线藏在下面，让路显在上面。",
      why:
        "写作课常教连接词，却少讲指代链与词汇复现，结果文章满是 however、therefore，读起来仍然散。分清二者，才能判断问题出在表面缺线，还是意义本身缺路；修改时也才知道先动结构还是先动词句。只加连接词，等于在断裂处贴标签，缝并没有合上。",
      sections: [
        {
          heading: "五种衔接手段",
          body: [
            "韩礼德与哈桑把衔接分为五类：指代（it、this、they）、替代（do so、one）、省略（重复部分留空）、连接（however、because）与词汇衔接（同义、反义、上下义、重复）。五类手段共同把句子缝成段落，其中连接词只是最显眼的一种，远不是全部。",
            "中国学习者最常用的是连接词，最不熟的是词汇衔接。其实后者更耐用：同一主题用 report、study、finding、data 形成词链，读者自然知道还在同一话题里；只靠 however 转折，词与词之间仍是断的。词链同时也告诉读者哪些词属于同一个概念家族。",
          ],
        },
        {
          heading: "连贯靠读者补全",
          body: [
            "连贯不是作者单方面宣布的。读者用常识、体裁知识与上下文填空：看到「原因是」就期待解释，看到「例如」就准备接受例证。作者要做的，是把新旧信息按已知到未知的顺序排好，让每一句都踩在前一句上。这个顺序比连接词更能决定阅读是否顺畅。",
            "连接词过密反而暴露逻辑空洞。两个没有因果关系的句子用 therefore 连起来，只会让谬误更显眼；真正有因果时，删掉 therefore 读者也懂。判断标准很朴素：遮住连接词，段落是否还能读通。若能读通，连接词只是标点；若读不通，加多少连接词也没用。",
          ],
        },
        {
          heading: "过度与不足",
          body: [
            "衔接不足表现为指代不明、话题跳换、例子与论点脱节；衔接过度表现为每句一个连接词、代词满天飞、同义反复。两种毛病常同时出现：作者感到接不上，于是猛加连接词，却没有补上缺失的那一步推理。看起来处处有标记，实际处处是断点。",
            "修改时先画指代链：每个 it、this、they 指向谁，能否唯一确定；再画词链：核心名词是否有同义或上下义替换；最后才删多余连接词。顺序反了，就会在表面打磨，而结构仍然漏风。一个实用检查是隔一天再读，凡需要回头找主语的地方，都是衔接该补的地方。",
          ],
        },
      ],
      example:
        "一份产品说明每句都以 Therefore 开头，却因主语在 we、the system、users 之间反复跳换而读不懂。作者固定指代对象，让每句开头承接上句末尾的旧信息，再删掉一半连接词，文章反而顺了。改动没有增加任何新论据，只是把线接上、把路铺平。",
      counter:
        "连贯终究是读者判断，不完全由作者控制。同一篇文本，领域内读者觉得顺理成章，外行却觉得跳跃，因为补桥所需的背景不同。因此不能只靠文本自证连贯，还要匹配目标读者：面向专家可省略背景，面向大众必须把桥搭出来。忽略读者，衔接再密也只是作者的自说自话。",
      misconception:
        "常见误解是把连贯等同于连接词齐全，仿佛 however 一放，逻辑就成立。连接词只标记关系，不创造关系；关系不存在时，它只是把断裂处标得更清楚。另一个误解是以为衔接越多越严谨，实际常常相反：标记过密会让读者忙于处理信号，反而看不见内容。",
      sentence: "衔接是线，连贯是路，线多不等于路通。",
      oneExample: "删掉一半连接词，先固定指代。",
      oneCounter: "专家读者能自动补上背景。",
      prompts: [
        "用一段自己的文章画出指代链与词链，各找一处断点。",
        "为什么说遮住连接词还能读通，才算真有逻辑？",
        "面向专家与面向大众，补背景的方式有何不同？",
      ],
      related: ["主题句", "逻辑路标", "段落展开"],
    },
    sources: [
      {
        title: "Cohesion in English",
        author: "M. A. K. Halliday, Ruqaiya Hasan",
        note: "1976 年，五种衔接手段的经典分类",
      },
      { title: "Style: Lessons in Clarity and Grace", author: "Joseph M. Williams" },
    ],
    tags: ["写作", "语篇", "修改"],
    order: 0,
  },
  {
    slug: "english-high-low-context",
    title: "高语境与低语境",
    titleEn: "High-Context and Low-Context Cultures",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "严肃",
    depth: "deep",
    oneLiner:
      "高语境文化把大量意义放在关系、场合与语气里，低语境文化尽量把话说明白；它反对用一套沟通标准评判所有文化。",
    content: {
      minutes: 8,
      definition:
        "高语境与低语境是爱德华·霍尔提出的区分：高语境交流中，意义更多依赖共享背景、身份关系、时机与语气，话语本身只承载一部分；低语境交流则尽量把意图写进明说的话语，减少对背景的依赖。它描述的是一条连续谱，不是非黑即白的民族标签。",
      why:
        "跨文化误读多发生在这条缝上：高语境者觉得低语境者啰嗦、咄咄逼人；低语境者觉得高语境者含糊、不表态。理解这条轴，才能把「他到底同不同意」翻译成可操作的信号，而不是简单归因于对方性格。它也让母语者意识到，自己的「清楚」只是众多清楚标准之一。",
      sections: [
        {
          heading: "霍尔的分野",
          body: [
            "霍尔在《超越文化》里用这条轴解释为何相似的话在不同社会产生不同效果。美国、北欧、德国常被放在偏低语境一端，日本、中国、阿拉伯世界常被放在偏高语境一端。这些位置是倾向，不是定律；同一个国家内部，城乡、行业与代际差异可能比国家之间还大。",
            "高语境并不意味着信息少，而是信息分布在别处：谁在场、谁先开口、话说几分、沉默多久，都在传递内容。低语境也不是信息多，而是把本可意会的东西尽量言传，以降低误读成本。两种策略各有代价：前者省话但门槛高，后者费话但可追踪。",
          ],
        },
        {
          heading: "职场里的表现",
          body: [
            "邮件要不要复述背景、会议上「我们再研究一下」意味着什么、拒绝是否必须明说，都是这条轴的具体表现。高语境里，沉默、延迟与「有点困难」都可能是回答；低语境里，没有明确日期与责任人，就等于没有答应。误读往往不是因为词不懂，而是因为把对方的信号系统当成了自己的。",
            "一个常见冲突是：低语境的项目经理写 We need the report by Friday, or the launch slips，认为已经把后果说清；高语境的合作方回 We will look into it，认为已经表达了为难。前者听成承诺，后者其实在求助。解决办法不是谁改性格，而是共同约定可验证的回复格式：给日期，或明确障碍。",
          ],
        },
        {
          heading: "连续谱与个体",
          body: [
            "霍尔本人也强调这是启发式工具。真实互动中，语境依赖随话题、权力与熟悉度变化：谈技术细节时同一个人可能很直接，谈人事评价时又变得含蓄。把国家标签直接套到个人身上，是另一种刻板印象，而且会让人忽略眼前的实际信号。",
            "更可靠的用法是把它当假设生成器：先观察对方在什么话题上要求书面确认、在什么场合依赖暗示，再调整自己的明确度。跨文化能力不是学会某国人的「性格」，而是学会在不确定时主动确认，并给对方留出修正的空间。",
          ],
        },
      ],
      example:
        "一次跨国合作中，低语境的一方在邮件里列出三个选项与截止日期，高语境的一方只回「我们会认真考虑」。前者以为对方已选定，后者以为已表达保留。后来双方在每封邮件末尾加一行：请回复选择、日期或具体顾虑。误读没有消失，但变得可被发现。",
      counter:
        "这条轴被批评过于粗糙，容易把复杂社会压成两个标签，也解释不了同一文化内部的冲突。它更适合解释初次接触的错位，不适合预测具体个人的行为。边界是：用它提出假设，用观察验证假设；一旦观察与标签冲突，以观察为准，而不是反过来。",
      misconception:
        "常见误解是把高语境当成说话绕，把低语境当成直率，并顺势排出优劣。语境高低描述的是信息分布方式，不是道德或效率高低；高语境的含蓄可以保护关系，低语境的直白也可以减少误解。真正的问题是双方是否共享同一套解码规则。",
      sentence: "语境高低，是信息放在话里还是话外的差别。",
      oneExample: "「我们再研究一下」可能是婉拒。",
      oneCounter: "同一文化内部的差异同样很大。",
      prompts: [
        "用霍尔的两端解释一次你亲历的跨文化误会。",
        "为什么高语境里沉默也能算一种回答？",
        "把国家标签套到个人身上会带来什么风险？",
      ],
      related: ["文化脚本", "语域", "礼貌原则"],
    },
    sources: [
      {
        title: "Beyond Culture",
        author: "Edward T. Hall",
        note: "1976 年，高语境与低语境区分的出处",
      },
      { title: "The Silent Language", author: "Edward T. Hall" },
    ],
    tags: ["跨文化", "沟通", "职场"],
    order: 0,
  },
  {
    slug: "english-spaced-repetition",
    title: "间隔重复",
    titleEn: "Spaced Repetition",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "入门",
    depth: "deep",
    oneLiner:
      "间隔重复是把复习分散到逐渐拉长的时间点，而不是一次猛背；它反对考前突击和「多读几遍就记住」的直觉。",
    content: {
      minutes: 7,
      definition:
        "间隔重复指在遗忘开始之前安排下一次提取，并随掌握程度逐步拉长间隔。它的核心不是反复接触，而是在快要忘记时费力想起，也就是提取练习。艾宾浩斯的遗忘曲线提供了经验基础，现代排程算法把它变成每天可执行的复习清单。",
      why:
        "集中复习带来短期的熟悉感，却留下很浅的记忆痕迹；间隔让每次提取都略带困难，而这点困难正是长期保持的来源。对英语学习，它把「背单词」从一次性事件变成可维护的系统：每天十几分钟，守住已经学过的内容，而不是不断从零开始。",
      sections: [
        {
          heading: "遗忘曲线与间隔效应",
          body: [
            "艾宾浩斯在十九世纪用无意义音节做自我实验，发现遗忘先快后慢：刚学完的头一天损失最大，之后曲线趋于平缓。间隔重复的做法，是在曲线陡降之前安排一次复习，把记忆重新拉回高位，而不是等忘光了再重学。每次成功提取，都会让下一次遗忘来得更慢。",
            "间隔效应在大量实验里稳定出现：同样总时长，分三次学比集中一次学，长期保持更好。关键变量是间隔长度与提取难度：间隔太短，提取不费力，收益小；间隔太长，完全忘记，变成重学。理想位置是「有点费劲但想得起来」，这也是算法要不断校准的点。",
          ],
        },
        {
          heading: "提取比重读有效",
          body: [
            "重读制造流畅性错觉：眼睛扫过熟悉的句子，大脑把「读得顺」误判为「记住了」。合上书回想则暴露真实缺口，哪怕想不起来，随后的核对也会让记忆更牢。这就是测试效应：考试不只是测量，它本身就是一种学习。",
            "因此卡片的问题要设计成提取任务，而不是再认任务。只问「这个词认识吗」几乎不产生提取；问「用这个词造一个关于通勤的句子」，才逼你调动词义、搭配与语境。错误也有价值，但必须紧接着反馈，否则错误的提取会被加固。",
          ],
        },
        {
          heading: "间隔多长，怎么用",
          body: [
            "常见起点是新词隔一天、三天、七天、二十一天各复习一次；答错缩短间隔，答对拉长间隔。每天固定十五分钟，远胜周末连坐三小时，因为后者在一天内制造了大量「刚学过」的假熟悉。排程表是脚手架，不是教条，睡眠、情绪与使用场景都会改变实际效果。",
            "更重要的是把卡片接到真实使用上：当天读过的文章、写过的句子、聊过的话题，都可以变成卡片内容。只背孤立词义，间隔再科学也只能守住「认识」；把词放进搭配与句子，复习时才同时在练用法。卡片负责底线，阅读、写作与对话负责把词变成能力。",
          ],
        },
      ],
      example:
        "两个学生同样花六小时背三百个词。甲在考前一夜背完，一周后只剩六十个；乙分十二次、每次半小时，按一、三、七、二十一天复习，一周后剩两百一十个，而且能在句子里用出八十个。总时长相同，差别只在时间分布与每次是否真的提取。",
      counter:
        "间隔重复对孤立事实最有效，对流畅表达、篇章理解与临场反应帮助有限。只刷卡片会造出「认识但说不出」的词汇，因为卡片剥离了语境与时间压力。边界是：卡片守住记忆底线，真实阅读、写作与对话负责把词变成能力；两者不是替代关系，而是分工关系。",
      misconception:
        "常见误解是把间隔重复等同于用某个应用打卡。工具只是排程器；如果卡片内容是被动的词义配对，间隔再科学也只是把遗忘推迟。另一个误解是认为复习必须轻松愉快，实际上适度费力才是有效信号，太顺手的复习往往在浪费时间。",
      sentence: "在快忘时想起，比反复重读更牢。",
      oneExample: "第一、三、七、二十一天各复习一次。",
      oneCounter: "只刷卡片换不来流利表达。",
      prompts: [
        "用遗忘曲线解释为什么考前一晚背完忘得最快。",
        "把一张「认识吗」卡片改写成提取任务。",
        "间隔重复与真实阅读各自负责什么？",
      ],
      related: ["提取练习", "搭配", "认知负荷"],
    },
    sources: [
      {
        title: "Make It Stick: The Science of Successful Learning",
        author: "Peter C. Brown, Henry L. Roediger III, Mark A. McDaniel",
      },
      {
        title: "Memory: A Contribution to Experimental Psychology",
        author: "Hermann Ebbinghaus",
        note: "1885 年，遗忘曲线的原始实验",
      },
    ],
    tags: ["学习法", "记忆", "词汇"],
    order: 0,
  },
  {
    slug: "english-thought-groups",
    title: "意群",
    titleEn: "Thought Groups",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "意群是说话时按意义与呼吸切出的短块，它反对逐词匀速念完，也反对把停顿放在错误的位置。",
    content: {
      minutes: 6,
      definition:
        "意群是说话时按语义与语法切分出的短片段，通常三到七个词，块内连贯、块间可以停顿。它既是听力的切分单位，也是口语的呼吸单位，决定一句话被听成几段。",
      why:
        "停顿位置会改变意思。I didn't go because it rained 在 because 前停与不停，解释并不相同；把意群切对，听者才不用替你重新断句，也才不会把修饰语挂到错误的地方。",
      sections: [
        {
          heading: "按意义切，不按标点切",
          body: [
            "意群常与短语、从句的边界重合，却不等于标点。长主语、介词短语、关系从句都可能自成一块；块内不要停，块间可以停。逗号多的地方未必该停，没有逗号的长主语反而必须停。",
            "练习时先标出每句的动词与连接词，再在它们前面试停；录音回听，若停顿让意思变形，就换位置。宁可少停，不要乱停：停顿是给听者处理时间的，不是给自己找气口的。",
          ],
        },
      ],
      example:
        "The report that the committee released yesterday / was shorter than expected. 在从句后停，听者能跟上；若在 released 后停，会误以为句子已经结束。",
      counter:
        "意群不是固定模板。语速快时块会合并，正式朗读时块更细；同一句话由不同人切，可能都对。边界是：停顿时不能切断修饰关系，也不能把动词与宾语拆开。",
      misconception:
        "把意群等同于标点符号。逗号多的地方未必该停，没有逗号的长主语反而必须停；照标点停顿，常把句子切成碎片。",
      sentence: "停顿要落在意义边界，不落在词与词之间。",
      oneExample: "从句结束处换气，不要拆动词与宾语。",
      oneCounter: "快语速时相邻意群会合并。",
      prompts: [
        "给一句十五词的长句标出两处可停与一处不可停。",
        "为什么照标点停顿常常出错？",
        "语速变化时，意群边界应如何调整？",
      ],
      related: ["句子重音", "语流音变", "即兴停顿"],
    },
    sources: [
      {
        title: "Teaching Pronunciation: A Course Book and Reference Guide",
        author: "Marianne Celce-Murcia, Donna M. Brinton, Janet M. Goodwin",
      },
      { title: "English Phonetics and Phonology: A Practical Course", author: "Peter Roach" },
    ],
    tags: ["口语", "节奏", "听力"],
    order: 0,
  },
  {
    slug: "english-sentence-stress",
    title: "句子重音",
    titleEn: "Sentence Stress",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "句子重音是把一句话里最需要对方注意的词读重，它反对每个词平均用力、让听者自己找重点。",
    content: {
      minutes: 6,
      definition:
        "句子重音是句中承载新信息或对比焦点的词所获得的突显，通常落在实词上，其余词弱读。它给一句话安上信息重心，也告诉听者该回答哪个隐含问题。",
      why:
        "重音位置一变，回答的问题就变了。I didn't say that 重读 I、say 或 that，分别是三种辩解；听不出重音，就听不出说话人真正想否认什么。",
      sections: [
        {
          heading: "新信息重，旧信息轻",
          body: [
            "英语倾向把重音放在新信息上，把已提及的内容压轻。A: Where's the report? B: I sent the report yesterday. 第二句里 report 是旧信息，重音落在 sent 或 yesterday，句子才自然。",
            "对比重音可以移动位置，用来纠正对方的预设：I said Tuesday, not Thursday. 此时重音不在新信息，而在被纠正的那一项。重音是说话人的选择，不是语法自动分配的结果。",
          ],
        },
      ],
      example:
        "She gave the book to him, not me. 重读 him 与 me，区分的是接收对象；若重读 gave，强调的则是「给」这个动作本身。",
      counter:
        "重音受语调、情绪与方言影响，并非所有实词都重读。为了抑扬顿挫而乱加重音，会让句子听起来像朗诵。边界是：重音必须服务于信息对比，而不是装饰。",
      misconception:
        "以为大声就是重音。重音是音高、时长与音强的组合，单纯提高音量只会显得喊叫，反而不自然。",
      sentence: "重音落在新信息上，位置就是态度。",
      oneExample: "I didn't say that.",
      oneCounter: "每句都重读等于没有重点。",
      prompts: [
        "同一句 I didn't say that 换三处重音，各是什么意思？",
        "什么是旧信息？为什么它通常不重读？",
        "对比重音与常规重音的分工是什么？",
      ],
      related: ["意群", "语流音变", "语调"],
    },
    sources: [
      { title: "English Phonetics and Phonology: A Practical Course", author: "Peter Roach" },
      {
        title: "Teaching Pronunciation: A Course Book and Reference Guide",
        author: "Marianne Celce-Murcia, Donna M. Brinton, Janet M. Goodwin",
      },
    ],
    tags: ["口语", "语音", "信息结构"],
    order: 0,
  },
  {
    slug: "english-intonation",
    title: "语调",
    titleEn: "Intonation",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "语调是句子层面音高的升降模式，用来区分陈述、疑问与态度，它反对把语调只当感情装饰。",
    content: {
      minutes: 6,
      definition:
        "语调是句子层面音高的升降起伏，包括降调、升调与降升调。它标记句子功能、信息新旧与说话态度，和句子重音共同构成口语的旋律。",
      why:
        "同一串词换语调，功能就变了：降调收束表示陈述或确定，升调常表示疑问、未完成或礼貌，降升调则暗示保留与异议。听不出语调，就分不清对方是在确认还是在挑战。",
      sections: [
        {
          heading: "降调、升调与降升调",
          body: [
            "降调多用于陈述、wh- 疑问与命令，给听者到此为止的信号；升调多用于 yes/no 疑问、列举未完与确认，表示话没说完或请对方接话。",
            "降升调最容易被忽略：It's fine 说得先降后升，字面是没问题，却暗示其实有问题。英语里这种保留比直接反对更常见，也更容易被听漏。",
          ],
        },
      ],
      example:
        "同一句 You're coming? 用升调是询问；会议里 We can try that 若句尾降升，往往意味着保留意见，而不是同意。",
      counter:
        "语调受方言、情绪与场景影响，同一模式在不同地区功能不同。把升调一律当疑问会误听；边界是结合重音、停顿与上下文判断。",
      misconception:
        "以为语调只是有没有感情。它首先承担语法与信息功能：标记陈述或疑问、信息新旧与话轮是否结束，情绪只是其中一层。",
      sentence: "语调先标功能，再传态度。",
      oneExample: "It's fine 先降后升",
      oneCounter: "升调不一定是提问",
      prompts: [
        "英语语调主要承担哪些功能？",
        "降升调为什么容易被忽略？",
        "为什么不能只靠语调判断态度？",
      ],
      related: ["句子重音", "意群", "语流音变"],
    },
    sources: [
      {
        title: "English Phonetics and Phonology",
        author: "Peter Roach",
        note: "剑桥教材，语调与重音章节",
      },
      {
        title: "The Communicative Value of Intonation in English",
        author: "David Brazil",
        note: "1997 年，提出语调的互动功能",
      },
    ],
    tags: ["口语", "语调", "语用"],
    order: 0,
  },
  {
    slug: "english-backchannel",
    title: "反馈信号",
    titleEn: "Backchannels",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "反馈信号是听者用 uh-huh、right、I see 等短音表示「我在听、请继续」，它反对把倾听当成完全沉默。",
    content: {
      minutes: 5,
      definition:
        "反馈信号是听者在他人发言时发出的简短回应，如 mm-hm、yeah、right、I see。它不争夺话轮，只标记注意力、理解或情绪，让说话人知道频道仍然畅通。",
      why:
        "缺少反馈，说话人会怀疑连接中断，或以为对方不同意。恰当反馈能维持话轮而不抢话；在电话与线会议上，它几乎是唯一的在场证明。",
      sections: [
        {
          heading: "最小回应与它的风险",
          body: [
            "反馈信号通常很短，音高偏低，不构成完整话轮。它们的分工不同：uh-huh 标记在听，right 标记跟上，I see 标记理解，really 则可能带惊讶或怀疑。",
            "风险在于把反馈当成同意。英语的 right 多数时候只表示跟随，不表示赞成；跨文化场合更易误读。重要决定必须复述确认，不能靠一串 uh-huh 推定共识。",
          ],
        },
      ],
      example:
        "电话里每十几秒一个 mm-hm，让对方知道线路还在；若完全静默，对方会问 Are you still there? 但在谈判桌上，频繁点头并不等于接受条款。",
      counter:
        "反馈密度因文化、渠道与关系而异。有些文化期待密集回应，有些认为频繁插声不礼貌；视频会议里信号还会被延迟吞掉。边界是：用复述确认关键信息，不靠语气词定案。",
      misconception:
        "把 uh-huh 当承诺。它多数时候只标记注意力；真正的承诺需要明确的动词与时间，例如 I'll send it by Friday。",
      sentence: "反馈信号证明在听，不证明同意。",
      oneExample: "电话里每十秒一个 mm-hm。",
      oneCounter: "点头不等于接受条款。",
      prompts: [
        "uh-huh、right、I see 各标记什么？",
        "为什么不能把反馈信号当成同意？",
        "线上会议里如何确认对方真的跟上了？",
      ],
      related: ["语调", "寒暄", "文化脚本"],
    },
    sources: [
      {
        title: "On Getting a Word in Edgewise",
        author: "Victor H. Yngve",
        note: "1970 年，backchannel 一词的早期来源",
      },
      { title: "Discourse Analysis", author: "Gillian Brown, George Yule" },
    ],
    tags: ["口语", "倾听", "互动"],
    order: 0,
  },
  {
    slug: "english-small-talk",
    title: "寒暄",
    titleEn: "Small Talk",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "寒暄是围绕天气、交通、周末等低风险话题的短对话，功能是建立关系而非交换信息，它反对一见面就直奔正事。",
    content: {
      minutes: 6,
      definition:
        "寒暄是社交场合中围绕低风险话题展开的短对话，话题包括天气、通勤、周末安排与共同处境。它的主要功能是确认关系、降低摩擦，而不是获取事实。",
      why:
        "英语职场里，寒暄是进入合作的缓冲带。跳过它常被读作冷淡或急躁；做得好，后面的正事反而更容易推进，因为双方已经建立了最低限度的熟悉。",
      sections: [
        {
          heading: "安全话题与退出",
          body: [
            "话题有一条风险阶梯：天气、交通、场地最安全；工作、旅行次之；收入、健康、婚育、政治则属高风险。初次见面应停在前两层，等对方主动往下走。",
            "寒暄需要出口。常用退出语包括 Anyway, I should let you go 或 Let's grab a coffee sometime，后者若无具体时间，多半是礼貌收尾。识别退出语，能避免把客套当邀约。",
          ],
        },
      ],
      example:
        "会前两分钟聊天气与通勤，再自然转到议程，比直接说 Let's start 更少摩擦；但若对方只回单字，继续追问私事就会越界。",
      counter:
        "寒暄长度因文化、场合而异。北欧与德国职场可能更短，强行闲聊反而尴尬；远程会议里，过度寒暄会挤占议程。边界是读对方的回应长度，而不是背固定脚本。",
      misconception:
        "以为寒暄要妙语连珠。它的目标是低压力地共处，不是表演幽默；让对方轻松接话，比金句更重要。",
      sentence: "寒暄先建关系，再谈事情。",
      oneExample: "会前两分钟聊通勤。",
      oneCounter: "对方只回单字就收住。",
      prompts: [
        "列出寒暄的安全话题与高风险话题各三个。",
        "哪些句子通常是礼貌收尾而非真邀请？",
        "远程会议里寒暄应控制在多长？",
      ],
      related: ["反馈信号", "文化脚本", "禁忌话题"],
    },
    sources: [
      {
        title: "Small Talk",
        author: "Justine Coupland",
        note: "2000 年编集，系统讨论寒暄的交际功能",
      },
    ],
    tags: ["口语", "社交", "跨文化"],
    order: 0,
  },
  {
    slug: "english-outlining",
    title: "提纲",
    titleEn: "Outlining",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "提纲是把文章的主张与支撑按层级先排成骨架再写正文，它反对想到哪写到哪、靠句子堆出结构。",
    content: {
      minutes: 6,
      definition:
        "提纲是用层级列表预先安排文章的主张、理由与证据，让论证关系在动笔前可见。它不是目录，而是用判断句写成的论证地图。",
      why:
        "写作卡住多半不是句子问题，而是不知道下一段要证明什么。提先把关系暴露出来：哪条理由支撑哪个主张，哪条证据重复，哪一段其实可以删。",
      sections: [
        {
          heading: "三层就够",
          body: [
            "最实用的提纲只有三层：中心主张、两到四条理由、每条理由下的证据。每层都写成完整判断句，例如「远程会议降低决策速度」，而不是「远程会议的问题」。",
            "写完提纲后做一次压力测试：遮住每条理由，主张还成立吗？若成立，理由就是装饰；若某条证据同时支持两条理由，说明二者可能重复。提纲越具体，正文越省力。",
          ],
        },
      ],
      example:
        "一篇一千五百词报告先列三行：主张、三条理由、每条两项证据。写正文时只填肉，不再决定骨架，半天完成初稿，且没有跑题段落。",
      counter:
        "提纲也会锁死思路。探索性写作需要先写零稿，再从成品倒推结构；过早列提纲，会把还没想清的东西提前固定。边界是：研究性写作可先写后列，说明文与报告宜先列后写。",
      misconception:
        "把提纲当目录。目录由名词短语组成，提纲由判断句组成；前者只说明写什么，后者说明要证明什么。",
      sentence: "提纲要写判断，不写名词。",
      oneExample: "主张、三条理由、六项证据。",
      oneCounter: "探索性写作宜先写后列。",
      prompts: [
        "把「远程会议的问题」改写成一句可论证的主张。",
        "如何用提纲发现重复段落？",
        "什么情况下不该先列提纲？",
      ],
      related: ["段落展开", "主题句", "修改"],
    },
    sources: [
      {
        title: "The Craft of Research",
        author: "Wayne C. Booth, Gregory G. Colomb, Joseph M. Williams",
      },
    ],
    tags: ["写作", "结构", "论证"],
    order: 0,
  },
  {
    slug: "english-paragraph-development",
    title: "段落展开",
    titleEn: "Paragraph Development",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "段落展开是用举例、因果、对比、定义或过程把一个判断撑开，它反对一段里堆互不相干的话。",
    content: {
      minutes: 6,
      definition:
        "段落展开是段落内部组织证据的方式，常见模式有举例、因果、对比、定义、分类与过程。它决定一个判断如何被一步步撑开，而不只是被重复。",
      why:
        "读者需要知道段落内部如何推进。展开方式决定证据怎么排、句子怎么接；没有展开，主题句只是一句口号，后面全是同义反复。",
      sections: [
        {
          heading: "一段一种主法",
          body: [
            "每段应有一种主导展开方式。主张「远程会议降低决策速度」，就用因果链：信息延迟、反复确认、拍板延后；主张「两种方案各有代价」，就用对比：逐项并列，最后给判据。",
            "混合模式可以有，但要有主次。先举例再转折，属于举例为主、对比为辅；若一段里同时定义、分类、叙事、论证，读者会失去线索。段落结尾通常回到主张，说明证据支持了什么。",
          ],
        },
      ],
      example:
        "论点「远程会议降低决策速度」，用因果展开：关键信息在会后补、补完再约下一次会、拍板被推迟两周。三步都是同一因果链，读者无需额外推理。",
      counter:
        "叙事段可以靠时间推进，不必有明确论点；文学写作里段落边界常服从节奏与视角。边界是：说明文与议论文需要可辨认的展开逻辑，其他文体可以更自由。",
      misconception:
        "以为段落越长越充分。长度不是深度；重复同义句只是填充，真正的展开是增加新证据或新推理步骤。",
      sentence: "一段一种主法，证据步步推进。",
      oneExample: "因果链：延迟、确认、拍板推后。",
      oneCounter: "叙事段可只按时间推进。",
      prompts: [
        "为「远程会议降低决策速度」写一条四步因果链。",
        "如何判断一段的展开方式是否混乱？",
        "叙事段落为什么可以没有主题句？",
      ],
      related: ["主题句", "衔接与连贯", "提纲"],
    },
    sources: [
      { title: "The Elements of Style", author: "William Strunk Jr., E. B. White" },
      { title: "On Writing Well", author: "William Zinsser" },
    ],
    tags: ["写作", "段落", "结构"],
    order: 0,
  },
  {
    slug: "english-revision",
    title: "修改",
    titleEn: "Revision",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "修改是先把稿子放凉、再从读者角度重写结构与句子的过程，它反对把修改等同于改错别字。",
    content: {
      minutes: 6,
      definition:
        "修改是写作的第二个阶段：先检查主张是否成立、结构是否支撑主张，再处理段落、句子与用词。它与校对不同，校对只管拼写、标点与格式。",
      why:
        "初稿解决「有没有」，修改解决「清不清楚、值不值得读」。两者混在一起，写作者会过早雕琢句子，而放过结构问题；句子越漂亮，错误反而越难看见。",
      sections: [
        {
          heading: "从大到小改",
          body: [
            "修改顺序应从大到小：主张、结构、段落、句子、词。先做反向提纲，用一段话复述每节在论证什么；若某节无法归入主张，就该删或改。结构定了，再处理句子。",
            "句子层面最有效的一招是朗读。读不顺的地方，多半是主语太远、修饰语堆叠或节奏单调；另一个办法是隔一天再看，陌生感会暴露昨天看不见的跳跃。",
          ],
        },
      ],
      example:
        "一份十二页提案，作者先做反向提纲，发现第三节与结论重复，删掉两页；再把长句拆短，最后才改错别字。顺序反过来的话，删节会让前面的润色白做。",
      counter:
        "时间紧时只能做局部修改。新闻截稿、考试作文没有多轮空间；此时至少留一次通读，专门看主张是否前后一致。边界是：结构错误无法靠润色补救。",
      misconception:
        "以为修改就是润色。结构错了，句子再漂亮也只是把错误说得更动听；修改的第一动作应是删与挪，而不是换词。",
      sentence: "先改结构，再改句子，最后改字。",
      oneExample: "反向提纲发现重复，先删两页。",
      oneCounter: "截稿前只能通读一遍。",
      prompts: [
        "什么是反向提纲？它如何暴露结构问题？",
        "为什么修改要从大到小？",
        "只有十分钟时，修改应优先看什么？",
      ],
      related: ["提纲", "衔接与连贯", "句式变化"],
    },
    sources: [
      { title: "Revising Prose", author: "Richard A. Lanham" },
      { title: "On Revision: The Only Writing That Counts", author: "William Germano" },
    ],
    tags: ["写作", "修改", "编辑"],
    order: 0,
  },
  {
    slug: "english-paraphrase",
    title: "改写",
    titleEn: "Paraphrasing",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "改写是用自己的句法与词序复述原意，而不是替换同义词，它反对把改写做成同义词连连看。",
    content: {
      minutes: 6,
      definition:
        "改写是在保留原意的前提下，改变句子的语法结构、主语、语态与词序，用自己的语言重新表达。它检验的是理解关系，而不是词汇替换能力。",
      why:
        "学术写作与口语转述都需要改写。真正的改写证明你理解了因果、条件与限定，而不只是认得词；同义词替换常留下原句骨架，查重与读者都能看出来。",
      sections: [
        {
          heading: "改结构，不是改词",
          body: [
            "有效改写的动作包括：换主语、改语态、拆句或合句、调整从句顺序、把名词化还原成动词。The delay was caused by a shortage of parts 可改为 A parts shortage delayed the launch，主语与动词都变了，信息保留。",
            "改写后要核对限定词：all、some、may、must 不能悄悄升降级；数字、时间与条件必须一致。若原句有歧义，改写应保留歧义或明确说明，而不是替作者做决定。",
          ],
        },
      ],
      example:
        "原文说部分供应商因零件短缺推迟交付，改写为「零件供应不足使多家供应商的交货时间后移」，主语与句式都换，程度仍限定在「多家」，没有扩大成全部。",
      counter:
        "有些文本不宜改写：法律条款、公式定义、直接引语必须原样引用。改写也不能用来掩盖抄袭，来源仍需标注。边界是：改写改变表达，不改变归属。",
      misconception:
        "以为换几个同义词就算改写。同义词替换往往保留原句结构与搭配，既不算自己的语言，也容易改变语气；真正的改写先动句子骨架。",
      sentence: "改结构保原意，不换词装原创。",
      oneExample: "换主语与语态，保留限定词。",
      oneCounter: "法律条款不能改写。",
      prompts: [
        "把一句被动句改写成主动句，并检查限定词。",
        "为什么同义词替换不算改写？",
        "哪些文本必须原样引用？",
      ],
      related: ["修改", "数据引用", "衔接与连贯"],
    },
    sources: [
      { title: "They Say / I Say: The Moves That Matter in Academic Writing", author: "Gerald Graff, Cathy Birkenstein" },
      {
        title: "The Craft of Research",
        author: "Wayne C. Booth, Gregory G. Colomb, Joseph M. Williams",
      },
    ],
    tags: ["写作", "学术", "转述"],
    order: 0,
  },
  {
    slug: "english-sentence-variety",
    title: "句式变化",
    titleEn: "Sentence Variety",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "句式变化是交替使用长短句与不同开头，让节奏服务于意思，它反对每句都用主语加动词加宾语的匀速写法。",
    content: {
      minutes: 5,
      definition:
        "句式变化指在长短、松紧、开头方式与语气上做有意的交替，使段落有起伏。它不是每句换花样，而是让句子长度与结构跟随信息的重要性。",
      why:
        "连续同构句会让读者疲劳，也让重点无处凸显。短句收束、长句铺陈，才有节奏；开头变化则能调整信息焦点，把读者注意力引到该看的地方。",
      sections: [
        {
          heading: "长短与开头",
          body: [
            "长短交替最实用：两三个长句铺开背景，一个短句落下判断。短句放在段末，常比放在段首更有力；连续三个短句则会显得急促，适合紧张场景而非说明。",
            "开头也可以变：副词前置、分词短语、介词短语、从句都可以把旧信息放到句首。但变化要服务清晰，倒装与生僻结构若只为求新，会分散注意力。",
          ],
        },
      ],
      example:
        "三个长句描述故障链条后接一句 It failed，短句把结论砸下来；若每句都二十词，读者读到最后已经不知道哪句是重点。",
      counter:
        "变化不是目的。技术文档、法律文本常需要高度一致的句式以降低歧义，此时单调是优点。边界是：先保清晰与可检索，再谈节奏。",
      misconception:
        "以为变化就是每句换结构。刻意倒装、堆叠从句会让文章更难读；真正的变化是让长度与开头跟随内容，而不是为了不同而不同。",
      sentence: "长短跟着意思走，不是为变而变。",
      oneExample: "三个长句后接一句 It failed。",
      oneCounter: "法律文本需要统一句式。",
      prompts: [
        "把一段全是二十词句子的段落改成有长短起伏。",
        "短句放在段末为什么更有力？",
        "哪些文体反而需要句式统一？",
      ],
      related: ["修改", "段落展开", "平行结构"],
    },
    sources: [
      { title: "The Sense of Style", author: "Steven Pinker" },
      { title: "Style: Lessons in Clarity and Grace", author: "Joseph M. Williams" },
    ],
    tags: ["写作", "节奏", "句法"],
    order: 0,
  },
  {
    slug: "english-euphemism",
    title: "委婉语",
    titleEn: "Euphemism",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "委婉语是用较温和的说法替代直接、冒犯或禁忌的表达，它反对把话说得越直越好、不顾对方感受。",
    content: {
      minutes: 6,
      definition:
        "委婉语是用温和、间接或中性的说法替代死亡、疾病、身体、裁员等敏感表达，如 pass away 代替 die。它处理的是面子与情绪，不是信息本身。",
      why:
        "在坏消息、身体与裁员等场合，措辞选择直接影响对方能否接受。得体的委婉语留出缓冲；不当的委婉语则像在回避责任，让人更不安。",
      sections: [
        {
          heading: "委婉的代价",
          body: [
            "委婉语有真实功能：告知死亡、疾病、失业时，它给听者留出情绪处理的时间。但它也会磨损：一旦某个说法被普遍识破，新的说法又会出现，形成委婉语跑步机。",
            "更严重的问题是转移责任。把解雇叫优化、把侵略叫特别行动，听着温和，却让行为主体消失。判断标准不是听起来是否客气，而是关键信息有没有被藏起来。",
          ],
        },
      ],
      example:
        "裁员通知写 role elimination 而非 firing，语气缓和了；但员工更需要知道原因、补偿与时间。若通篇只有委婉语，信任反而下降。",
      counter:
        "委婉语常被权力利用，但在医疗与丧葬场景里，它又是必要的照顾。边界是：涉及责任、权利与可核验事实时，清楚优先；涉及身体与悲痛时，温和优先。",
      misconception:
        "以为委婉就是虚伪。温和措辞本身不是问题，问题是用它掩盖责任；同一句话，配上明确原因与补救，就不再是话术。",
      sentence: "委婉可以缓冲，不能藏住责任。",
      oneExample: "pass away 代替 die。",
      oneCounter: "优化一词常掩盖裁员责任。",
      prompts: [
        "举一个必要委婉语与一个逃避责任的委婉语。",
        "什么是委婉语跑步机？",
        "坏消息里，温和与清楚如何兼顾？",
      ],
      related: ["语域", "反讽", "文化脚本"],
    },
    sources: [
      {
        title: "Euphemism and Dysphemism: Language Used as Shield and Weapon",
        author: "Keith Allan, Kate Burridge",
      },
      { title: "Forbidden Words: Taboo and the Censoring of Language", author: "Keith Allan, Kate Burridge" },
    ],
    tags: ["语用", "措辞", "面子"],
    order: 0,
  },
  {
    slug: "english-apology-strategies",
    title: "道歉策略",
    titleEn: "Apology Strategies",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "道歉策略是承认责任、表达遗憾、提出补救与承诺改变的组合，它反对只说一句 sorry 就要求翻篇。",
    content: {
      minutes: 6,
      definition:
        "道歉策略是实施道歉时可调用的成分组合：承认责任、表达遗憾、说明影响、提出补救、承诺不再犯。不同场合取不同子集，效果取决于对方是否感到被理解。",
      why:
        "道歉的效果不取决于形容词多强烈，而取决于责任是否明确、影响是否被看见。缺少责任承认的道歉，会被读成公关话术；只有自责没有补救，则把负担推回给对方。",
      sections: [
        {
          heading: "五要素与强弱",
          body: [
            "最强的是明示责任加补救：我低估了测试时间，让你连夜改稿，我今晚补上，以后每周同步。较弱的是间接表达：这事确实不太理想，我们再看看。后者在权力不对等时常见，但容易被视为回避。",
            "文化差异也在这里：有的文化看重言语承认，有的看重实际补偿；有的期待公开道歉，有的认为私下说清更体面。判断标准是对方需要哪一种，而不是自己习惯哪一种。",
          ],
        },
      ],
      example:
        "项目延期后，负责人说：我低估了测试时间，责任在我；这让你周末加班；我今天补一版；以后每周三同步进度。四句话分别对应责任、影响、补救与改变。",
      counter:
        "过度道歉会稀释重点，也可能在法律责任上造成不利；有些场合，对方要的是解决而不是认错。边界是：先判断对方需要承认还是需要方案，再决定说多少。",
      misconception:
        "以为道歉越隆重越有效。重复自责而不补救，会把情绪负担转回给对方；有效的道歉以具体行动收尾。",
      sentence: "认责、说影响、给补救，才算道歉。",
      oneExample: "我低估了时间，今晚补上。",
      oneCounter: "只自责不补救是转嫁负担。",
      prompts: [
        "把一句 sorry 扩展成包含四要素的道歉。",
        "为什么过度道歉反而无效？",
        "什么场合应少说道歉、多给方案？",
      ],
      related: ["请求策略", "礼貌原则", "委婉语"],
    },
    sources: [
      {
        title: "Apology: A Speech Act Set",
        author: "Elite Olshtain, Andrew D. Cohen",
        note: "1983 年，道歉言语行为的成分分析",
      },
      {
        title: "Cross-Cultural Pragmatics: Requests and Apologies",
        author: "Shoshana Blum-Kulka, Juliane House, Gabriele Kasper",
      },
    ],
    tags: ["语用", "道歉", "跨文化"],
    order: 0,
  },
  {
    slug: "english-request-strategies",
    title: "请求策略",
    titleEn: "Request Strategies",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "请求策略是用直接度、理由与缓和语提出要求，它反对把命令包装成问句就算礼貌，也反对绕得让人听不懂。",
    content: {
      minutes: 6,
      definition:
        "请求策略指提出请求时选择的直接程度与辅助手段：从命令式、愿望陈述、预备性提问到暗示，配合理由、道歉与缓和语。直接度要与权力距离、负担大小匹配。",
      why:
        "请求同时威胁对方的自主与面子。直接度不足，对方抓不到重点；直接度过度，对方感到被强迫。选对策略，才能在效率与关系之间取得平衡。",
      sections: [
        {
          heading: "直接度的刻度",
          body: [
            "常见梯度是：命令式 Send me the file；愿望陈述 I need the file；预备性提问 Could you send me the file?；暗示 It would be great to have the file today。越往后越间接，也越依赖对方解码。",
            "缓和语包括 could、possibly、by any chance、if you have time，以及说明理由与承认打扰。它们不是越多越好；叠加三层缓和，会让紧急请求显得不紧急。",
          ],
        },
      ],
      example:
        "对同事说 Could you send me the file by noon? 比 Send me the file 留有余地；但在事故处理中，直接说 Send it now 反而更负责。",
      counter:
        "过度间接在跨文化与高压场景里常失效：对方可能没听出这是请求，或把暗示当闲聊。边界是：负担越大越需缓和，时间越紧越需明确；两者冲突时，先说明紧急。",
      misconception:
        "以为加 please 就礼貌。please 不能抵消命令式的强迫感；礼貌来自给对方拒绝空间与选择余地，而不是一个副词。",
      sentence: "直接度配场合，please 不是万能。",
      oneExample: "Could you send it?",
      oneCounter: "紧急时直接说 Send it now。",
      prompts: [
        "把一句命令改写成三个不同直接度的请求。",
        "缓和语为什么不能无限叠加？",
        "紧急场景里，礼貌与清楚如何取舍？",
      ],
      related: ["道歉策略", "礼貌原则", "语域"],
    },
    sources: [
      {
        title: "Cross-Cultural Pragmatics: Requests and Apologies",
        author: "Shoshana Blum-Kulka, Juliane House, Gabriele Kasper",
        note: "1989 年，请求策略的跨语言比较",
      },
    ],
    tags: ["语用", "请求", "礼貌"],
    order: 0,
  },
  {
    slug: "english-refusal-strategies",
    title: "拒绝策略",
    titleEn: "Refusal Strategies",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "拒绝策略是在不破坏关系的前提下说不的表达方式，它反对把直接拒绝当成唯一诚实的选项。",
    content: {
      minutes: 6,
      definition:
        "拒绝策略是拒绝请求、邀请或提议时的语言手段，包括直接说不、给理由、道歉、提供替代方案与缓和语气。它同时处理信息与关系，是典型的面子威胁行为。",
      why:
        "英语里赤裸的 No 在平辈间尚可，在上下级或跨文化场合常显得生硬。母语者更常用理由、感谢与替代方案来软化拒绝；只学句型不学策略，容易把礼貌听成虚伪。",
      sections: [
        {
          heading: "直接、间接与替代",
          body: [
            "直接拒绝清楚但风险高，适合紧急或原则问题；间接拒绝常用 I'd love to, but... 先表达意愿，再说明障碍，把拒绝放在理由之后。",
            "更高阶的是给替代方案：不能参加周五的会，可以提议改到周一，或先提交书面意见。拒绝的是这件事，不是这段关系。",
          ],
        },
      ],
      example:
        "同事邀你周末帮忙，可以说 I'd like to help, but I'm already committed. Could we look at it Monday? 先接住善意，再给限制，最后留出口。",
      counter:
        "策略有文化与权力差异：高语境文化更依赖暗示，低语境文化可能把过度铺垫读成不干脆；对上级与对朋友也不同。边界是看关系与后果，而不是背模板。",
      misconception:
        "以为委婉就是撒谎。好的拒绝信息清楚、关系保留：对方知道你没答应，也知道你重视他；含糊其辞才会制造二次请求。",
      sentence: "拒绝一件事，不拒绝一个人。",
      oneExample: "I'd love to, but...",
      oneCounter: "委婉不等于含糊",
      prompts: [
        "英语拒绝通常包含哪些成分？",
        "为什么直接说 No 有风险？",
        "替代方案如何保住关系？",
      ],
      related: ["请求策略", "礼貌原则", "文化脚本"],
    },
    sources: [
      {
        title: "Pragmatic Transfer in ESL Refusals",
        author: "Leslie M. Beebe, Tomoko Takahashi, Robin Uliss-Weltz",
        note: "1990 年，比较母语者与学习者的拒绝策略",
      },
    ],
    tags: ["语用", "拒绝", "礼貌"],
    order: 0,
  },
  {
    slug: "english-metaphor",
    title: "隐喻",
    titleEn: "Metaphor",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "隐喻是用一个经验域去理解另一个经验域，如把争论看成战争，它反对把隐喻只当修辞装饰。",
    content: {
      minutes: 6,
      definition:
        "隐喻是把来源域的框架投射到目标域上的表达与思维方式，如 argument is war、time is money。它不只是诗句里的装饰，而是日常语言组织经验的基本手段。",
      why:
        "隐喻决定我们注意什么、忽略什么。把争论说成攻防，就很难同时把对方当合作者；把市场说成机器，就会忽略信任与规范。看懂隐喻，才能看懂论证的预设。",
      sections: [
        {
          heading: "概念隐喻与新鲜隐喻",
          body: [
            "莱考夫与约翰逊区分概念隐喻与新鲜隐喻。前者已沉入语言，如 more is up、time is money，说话人未必意识到；后者由作者临时创造，用来打开新视角。",
            "概念隐喻会形成连贯的表达网络：争论是战争，于是有 attack、defend、position、win。它们不是彼此独立的修辞，而是同一框架的不同侧面。",
          ],
        },
      ],
      example:
        "政策讨论把移民说成洪水，随之而来的动词就是涌入、泛滥、筑堤；换成「邻居」框架，动词会变成接待、安置、共处。框架一换，可行方案也换了。",
      counter:
        "隐喻也会误导。把复杂系统比作机器，会暗示只要换零件就能修好，忽略其中的信任与历史。边界是：用隐喻解释后，要说明它在哪失效；不能让它替你完成论证。",
      misconception:
        "以为隐喻只属于诗歌。商业、科学、政策话语都靠隐喻建立共识；「增长引擎」「信息高速公路」都是概念隐喻，不是装饰。",
      sentence: "隐喻搭框架，框架定视线。",
      oneExample: "争论是战争，于是有攻防。",
      oneCounter: "机器隐喻会忽略信任。",
      prompts: [
        "找出三个日常英语里的概念隐喻。",
        "同一议题换两个隐喻，可行方案如何变化？",
        "隐喻在论证中可能怎样误导？",
      ],
      related: ["类比", "反讽", "框架效应"],
    },
    sources: [
      {
        title: "Metaphors We Live By",
        author: "George Lakoff, Mark Johnson",
        note: "1980 年，概念隐喻理论的代表著作",
      },
      { title: "Poetics", author: "Aristotle", note: "讨论隐喻与明喻的早期经典" },
    ],
    tags: ["修辞", "认知", "论证"],
    order: 0,
  },
  {
    slug: "english-irony",
    title: "反讽",
    titleEn: "Irony",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "反讽是说与意指相反的话并让听者察觉这层落差，它反对把句子的字面意思当成全部意思。",
    content: {
      minutes: 6,
      definition:
        "反讽是字面意义与说话意图相反、且说话人期待听者识别这层反差的表达。它可以是温和的自嘲，也可以是尖锐的批评，关键在于双方共享足够的语境。",
      why:
        "反讽用于批评、自嘲与建立亲密：它把判断的责任部分交给听者，因此既安全又尖锐。但一旦语境不足，它就会变成误解或冒犯。",
      sections: [
        {
          heading: "字面与意图的落差",
          body: [
            "反讽靠信号成立：语调夸张、事实明显不符、共享的背景知识。项目第三次延期后有人说 Great, right on schedule，听者靠事实与语气的反差解码。",
            "书面反讽风险最高：没有语调，表情符号又可能显得轻浮。跨文化场合更易失效，对方可能逐字理解，或觉得你在阴阳怪气。关系不够近、渠道不够丰富时，最好别用。",
          ],
        },
      ],
      example:
        "同事交了一份迟到的报告，你说 Lovely, just what I needed，语气与事实相反；若对方不熟悉你，可能真以为你在夸他。",
      counter:
        "反讽不是万能的批评工具。它把理解成本推给对方，在权力不对等时还可能被读作羞辱。边界是：关系足够近、语境足够清楚、后果不严重，才适合用。",
      misconception:
        "以为反讽等于讽刺。反讽可以是温和的自嘲，讽刺则明确带有攻击意图；二者的差别在目标与伤害程度，不在句式。",
      sentence: "反讽靠落差，落差要靠共享语境。",
      oneExample: "延期后说 right on time",
      oneCounter: "跨文化书面沟通慎用反讽。",
      prompts: [
        "反讽成立需要哪些信号？",
        "为什么书面与跨文化场合更易失效？",
        "反讽与讽刺的界线在哪里？",
      ],
      related: ["委婉语", "夸张", "语域"],
    },
    sources: [
      { title: "A Rhetoric of Irony", author: "Wayne C. Booth" },
      { title: "The Compass of Irony", author: "D. C. Muecke" },
    ],
    tags: ["修辞", "语用", "语气"],
    order: 0,
  },
  {
    slug: "english-hyperbole",
    title: "夸张",
    titleEn: "Hyperbole",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "夸张是故意放大数量或程度以制造效果，它反对把修辞当事实陈述、用夸张代替可靠证据。",
    content: {
      minutes: 5,
      definition:
        "夸张是故意超出事实的表述，用来传递态度、情绪或强调，如 I've told you a million times。听者通常会自动打折，因此它传递的是感受，不是数据。",
      why:
        "夸张让语言有温度，也能快速建立共情：排队排到天荒地老，比「等了很久」更能让对方感到你的疲惫。但它在事实性语境里会反噬。",
      sections: [
        {
          heading: "夸张的协作性",
          body: [
            "夸张成立依赖听者的合作：双方都知道这不是字面陈述。语调、语境与常识共同发出信号；若听者认真核对数字，夸张就变成了谎言。",
            "在论证里，夸张最危险。把「部分用户不满」说成「所有用户都愤怒」，会立刻招来出处追问；一旦被拆穿，整段论证的可信度都会下降。",
          ],
        },
      ],
      example:
        "This queue is a lifetime long 传递的是感受；若在数据报告里写 all customers hate it，就需要调查支撑，否则只是夸张冒充结论。",
      counter:
        "夸张与虚假陈述只隔一层语境。广告与政治话语常借夸张规避事实核查，听者若不打折就会受骗。边界是：态度可以夸张，事实必须可核验。",
      misconception:
        "以为夸张就是不准确。在口语互动中，它是精确的态度表达，只是不精确的事实表达；把两者混为一谈，会误判说话人的意图。",
      sentence: "夸张传态度，不传数据。",
      oneExample: "a million times",
      oneCounter: "把部分用户说成全部",
      prompts: [
        "夸张靠什么信号让听者不打字面理解？",
        "为什么夸张在论证里容易反噬？",
        "广告中的夸张与虚假陈述如何区分？",
      ],
      related: ["反讽", "具体化", "隐喻"],
    },
    sources: [
      {
        title: "Hyperbole in English: A Corpus-based Study of Exaggeration",
        author: "Claudia Claridge",
      },
      { title: "Talking Voices: Repetition, Dialogue, and Imagery in Conversational Discourse", author: "Deborah Tannen" },
    ],
    tags: ["修辞", "口语", "语气"],
    order: 0,
  },
  {
    slug: "english-rhetorical-question",
    title: "反问",
    titleEn: "Rhetorical Question",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "反问是形式为问句、功能为断言或号召的表达，它反对把每一个普通问句都当成信息请求。",
    content: {
      minutes: 5,
      definition:
        "反问是形式上是疑问句、实际上不期待回答的表达，功能包括强调断言、表达责备、发出号召。答案往往已经藏在问句里，听者只需在心里同意。",
      why:
        "反问把结论留给听者自己补，比直接断言更有参与感，也更能施压。它还能在演讲里制造停顿，让听众短暂地自我回答，从而记住观点。",
      sections: [
        {
          heading: "答案已在问句里",
          body: [
            "Who cares? 的意思是没人关心；If we knew the deadline, would we still be guessing? 的意思是「我们不知道」。问句的预设已经给出答案，回答反而多余。",
            "反问也能责备：How many times do I have to say this? 并不要求数字。语调通常下降，音量不一定高；连续使用则会变成审讯，让对方只想结束对话。",
          ],
        },
      ],
      example:
        "演讲者问 So why do we keep doing it? 停两秒，再给理由。听众在心里回答，注意力被拉回；若每段都来一次，效果会迅速衰减。",
      counter:
        "反问在冲突中容易被读作咄咄逼人，在跨文化场合还可能被当成真问题而认真回答。边界是：先给事实，再用一次反问收束；不要用反问代替论证。",
      misconception:
        "以为反问不需要答案。它不需要口头答案，但需要听者在心里同意；若预设不被接受，反问就会变成挑衅。",
      sentence: "反问把答案藏在问句的预设里。",
      oneExample: "Who cares? 意为没人关心。",
      oneCounter: "连续反问会变成审讯。",
      prompts: [
        "把一句反问还原成陈述句，看预设是什么。",
        "反问与真问题在语调上如何区分？",
        "为什么反问不能代替论证？",
      ],
      related: ["句子重音", "夸张", "开场钩子"],
    },
    sources: [
      {
        title: "Classical Rhetoric for the Modern Student",
        author: "Edward P. J. Corbett, Robert J. Connors",
      },
    ],
    tags: ["修辞", "演讲", "语气"],
    order: 0,
  },
  {
    slug: "english-retrieval-practice",
    title: "提取练习",
    titleEn: "Retrieval Practice",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "提取练习是先合上书回想再核对答案的学习方式，它反对用重读和划重点制造「我懂了」的感觉。",
    content: {
      minutes: 6,
      definition:
        "提取练习是从记忆中主动调出信息，再核对反馈的学习方式，包括自测、复述、默写与做题。它把测试从评价工具变成学习工具。",
      why:
        "记忆强度取决于提取时的努力，而不是输入时的熟悉。重读让内容看起来顺眼，却不一定能调出；先考后学，才会暴露真正的缺口。",
      sections: [
        {
          heading: "先考再学",
          body: [
            "读完一节后合上书，用三句话复述论证，再回去补漏；比重读两遍更费劲，但一周后还记得。提取失败也有价值，只要紧接着核对，正确的路径会被重新标记。",
            "反馈要及时。答错后隔一天再看，错误已经固化；当场核对并说明为什么错，才把提取变成学习。题目也应尽量接近使用场景，例如用词造句，而不是只选词义。",
          ],
        },
      ],
      example:
        "复习一篇文章时，先写下三个要点再对照原文，发现自己漏掉转折，于是回读那一段；下次复习只测漏掉的部分，时间减半，记忆反而更稳。",
      counter:
        "提取练习对完全陌生的材料效果差，因为无物可提；连续测验也会打击信心。边界是：先有可理解的输入，再提取；测后立即反馈，难度略高于舒适区即可。",
      misconception:
        "以为反复阅读等于学习。流畅感是熟悉感，不是可提取性；合上书能说出来，才算真的掌握。",
      sentence: "先合书回想，再核对补漏。",
      oneExample: "读一节，合书复述三句。",
      oneCounter: "完全陌生时先学再测。",
      prompts: [
        "把一次重读改写成一次提取练习。",
        "提取失败后应该立刻做什么？",
        "为什么流畅感会误导学习者？",
      ],
      related: ["间隔重复", "搭配", "认知负荷"],
    },
    sources: [
      {
        title: "Make It Stick: The Science of Successful Learning",
        author: "Peter C. Brown, Henry L. Roediger III, Mark A. McDaniel",
      },
      {
        title: "Test-Enhanced Learning: Taking Memory Tests Improves Long-Term Retention",
        author: "Henry L. Roediger III, Jeffrey D. Karpicke",
        note: "2006 年，测试效应的代表性实验",
      },
    ],
    tags: ["学习法", "记忆", "自测"],
    order: 0,
  },
  {
    slug: "english-word-roots",
    title: "词根词缀",
    titleEn: "Word Roots and Affixes",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "词根词缀是把单词拆成意义单位来记的方法，它反对把每个单词都当成孤立的字母串硬背。",
    content: {
      minutes: 6,
      definition:
        "词根词缀指单词中承载核心意义的词根，以及改变词义或词性的前缀、后缀。掌握常见词根与构词规则，能把生词拆成可理解的部分，也能从已知词推出新词。",
      why:
        "英语大量词汇由拉丁、希腊词根构成。知道 port 是搬运，就能把 import、export、transport 连成一张网；构词意识让词汇量从线性增长变成网状增长。",
      sections: [
        {
          heading: "拆词与猜词",
          body: [
            "拆词先找词根，再看前缀与后缀：pre- 表示在前，dict 表示说，predict 就是预先说出。后缀常决定词性，-tion 多为名词，-ize 多为动词。",
            "猜词要设边界：词根可能多义，拼写也会变化；把 report 拆成 re+port 未必帮助理解报告。猜完要查词典核实，尤其警惕假朋友与专业术语。",
          ],
        },
      ],
      example:
        "读到 irreversible，可拆成 ir-(不)、revers(转)、-ible(可)，猜出不可逆转；再查词典确认，比直接背整词更容易迁移。",
      counter:
        "词根法不是万能钥匙。高频词、功能词与短语动词往往不适合拆解；过度拆词还会把词义讲碎。边界是先用好高频词，再拆学术长词。",
      misconception:
        "以为背完词根表就能读懂生词。词根只给线索，词义还受语境、搭配与词性影响；不查词典核实，猜词就会变成编故事。",
      sentence: "把生词拆开，再把语境装回去。",
      oneExample: "predict = pre+dict",
      oneCounter: "不是所有词都能拆",
      prompts: [
        "常见词根如何帮助猜词？",
        "前缀和后缀各承担什么功能？",
        "为什么拆完还要查词典？",
      ],
      related: ["搭配", "间隔重复", "提取练习"],
    },
    sources: [
      {
        title: "Learning Vocabulary in Another Language",
        author: "I. S. P. Nation",
        note: "2001 年，词汇学习研究的系统综述",
      },
      {
        title: "English Word-Formation",
        author: "Laurie Bauer",
        note: "1983 年，英语构词法导论",
      },
    ],
    tags: ["词汇", "构词", "学习法"],
    order: 0,
  },
  {
    slug: "english-interlanguage",
    title: "中介语",
    titleEn: "Interlanguage",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "中介语是学习者在母语与目标语之间形成的、有系统规则的过渡语言，它反对把学习者错误看成随机疏忽。",
    content: {
      minutes: 6,
      definition:
        "中介语是塞林克提出的概念：学习者建构的、既不同于母语也不同于目标语的过渡系统，有自己的规则与阶段。错误往往是这套规则的外显，而不是粗心。",
      why:
        "中介语的错误有规律，反映学习者对目标语的假设。理解它，才能知道该纠什么、不该纠什么；把所有偏差都当错误，会打断学习者正常的建构过程。",
      sections: [
        {
          heading: "错误是证据",
          body: [
            "中国学习者常省略第三人称单数 -s，因为母语没有这一形态；也可能过度使用规则，造出 goed、buyed。前者是母语迁移，后者是规则泛化，二者都是中介语在工作的证据。",
            "中介语会停滞，形成化石化：长期停在某个水平，错误固定下来。原因可能是缺少反馈、缺少使用压力，也可能是过早追求流利。边界是：理解错误来源，不等于纵容所有错误；高频、影响理解的错误仍需针对性练习。",
          ],
        },
      ],
      example:
        "学习者说 He go to school yesterday，同时漏掉时态与第三人称标记；这不是两句随机错误，而是中介语尚未分化时态与主谓一致两条规则的体现。",
      counter:
        "中介语不是一条人人必经的直线。学习者可能停滞、倒退，也可能因教学跳过某些阶段；个体差异很大。用「中介语」解释一切，会忽略动机、输入与互动的作用。",
      misconception:
        "以为中介语就是半吊子英语。它是一个有内在逻辑的独立系统，只是尚未达到目标语规范；研究它，是为了理解学习路径，而不是给水平贴标签。",
      sentence: "错误有规则，规则会演化。",
      oneExample: "He go yesterday",
      oneCounter: "中介语也会长期停滞。",
      prompts: [
        "举一个母语迁移与一个规则泛化的例子。",
        "什么是化石化？它可能由什么造成？",
        "理解中介语对纠错有什么帮助？",
      ],
      related: ["语言迁移", "提取练习", "间隔重复"],
    },
    sources: [
      {
        title: "Interlanguage",
        author: "Larry Selinker",
        note: "1972 年，中介语概念的代表论文",
      },
      { title: "Rediscovering Interlanguage", author: "Larry Selinker" },
    ],
    tags: ["学习法", "二语习得", "错误分析"],
    order: 0,
  },
  {
    slug: "english-cultural-scripts",
    title: "文化脚本",
    titleEn: "Cultural Scripts",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "文化脚本是一个文化共享的、关于「在这种场合该说什么」的默认剧本，它反对把本文化的礼貌当成普遍礼貌。",
    content: {
      minutes: 6,
      definition:
        "文化脚本是某个文化共享的交际默认值：什么场合该说什么、该多直接、该不该拒绝、该如何回应赞美。它像剧本，规定角色与台词的范围，参与者通常不自觉。",
      why:
        "同一句 Would you like to come? 在不同脚本里可能是真诚邀请、客套或施压。不懂脚本，语法再对也会读错意图；而脚本错误常比语法错误更冒犯人。",
      sections: [
        {
          heading: "脚本藏在默认里",
          body: [
            "英语文化的脚本之一，是邀请要给具体时间地点；只说 sometime 多半是客套。另一个是回应赞美：直接否认显得谦虚，简单道谢更符合英语习惯。这些默认值，母语者从不解释。",
            "脚本会随代际、地区、媒介与关系变化，也会被个人改写。用脚本解释一切，会滑向刻板印象；更稳的用法是把它当假设，再用对方的实际反应修正。",
          ],
        },
      ],
      example:
        "英式客套里 We must have lunch sometime 常无具体安排；把它当邀约，追问日期，会让对方尴尬。反过来，给出具体时间的邀请，才是可执行的信号。",
      counter:
        "脚本不是法律。有人确实用 sometime 表达真诚，也有人故意打破脚本制造亲密；跨文化能力包括识别例外。边界是：先按脚本理解，再给对方澄清的机会。",
      misconception:
        "以为学会语法就学会了交际。语法正确但脚本错误，常被读作失礼；脚本知识是交际能力的一部分，不是额外装饰。",
      sentence: "脚本是默认值，不是铁律。",
      oneExample: "sometime 多半是客套",
      oneCounter: "有人会故意打破脚本。",
      prompts: [
        "举一个英语邀请脚本与中文的差异。",
        "回应赞美时，英语与中文的默认脚本有何不同？",
        "为什么脚本解释容易滑向刻板印象？",
      ],
      related: ["高语境与低语境", "寒暄", "禁忌话题"],
    },
    sources: [
      {
        title: "Cross-Cultural Pragmatics: The Semantics of Human Interaction",
        author: "Anna Wierzbicka",
        note: "文化脚本方法的代表著作",
      },
    ],
    tags: ["跨文化", "语用", "礼貌"],
    order: 0,
  },
  {
    slug: "english-taboo-topics",
    title: "禁忌话题",
    titleEn: "Taboo Topics",
    domain: "英语表达",
    domains: ["英语表达"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "禁忌话题是特定场合不宜主动触及的内容，如收入、年龄、政治与宗教，它反对把直言当成跨文化通用美德。",
    content: {
      minutes: 5,
      definition:
        "禁忌话题是在特定关系与场合中不宜主动询问或评论的内容，常见于收入、年龄、婚育、体重、政治与宗教。禁忌不是没有话说，而是关系未到。",
      why:
        "在英语职场，收入、婚育与党派常属高风险区；贸然提问会被读作越界。了解禁忌，不是变得虚伪，而是避免把好奇变成对方的负担。",
      sections: [
        {
          heading: "风险分级",
          body: [
            "风险有层级：天气、交通、食物最安全；工作与旅行次之；收入、年龄、健康、婚育更高；政治、宗教与性向最高。层级因地区与场合变化，但初次见面应停在前两层。",
            "安全替代存在：想知道对方职业，问 What do you do? 而不是 How much do you make?；想关心近况，问 How have you been? 而不是追问私事。先观察对方是否主动提起。",
          ],
        },
      ],
      example:
        "初次见面问 How much do you make? 在多数英语职场都越界；换成 What do you do? 既自然又留有余地。若对方主动谈收入，才可以继续。",
      counter:
        "禁忌边界随场景变化：亲密朋友、面试、记者采访各有规则；过度回避也会显得疏离。边界是：关系深度决定话题深度，而不是一套固定清单。",
      misconception:
        "以为英语文化什么都能聊。直接指的是表达清楚，不是侵入隐私；把冒犯当坦率，是跨文化交际里最常见的误读之一。",
      sentence: "关系未到，话题别越界。",
      oneExample: "问职业，不问收入。",
      oneCounter: "过度回避也会显得疏离。",
      prompts: [
        "列出初次见面可问与不可问的话题各三个。",
        "为什么收入在英语职场属于高风险话题？",
        "对方主动提起敏感话题时，应如何回应？",
      ],
      related: ["寒暄", "文化脚本", "高语境与低语境"],
    },
    sources: [
      {
        title: "Forbidden Words: Taboo and the Censoring of Language",
        author: "Keith Allan, Kate Burridge",
        note: "2006 年，禁忌语与语言审查的系统研究",
      },
    ],
    tags: ["跨文化", "社交", "礼貌"],
    order: 0,
  },
];
