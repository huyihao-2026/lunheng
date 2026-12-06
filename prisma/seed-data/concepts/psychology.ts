import type { ConceptSeed } from "../types";

export const psychologyNew: ConceptSeed[] = [
  {
    slug: "psych-classical-conditioning",
    title: "经典条件反射",
    titleEn: "Classical Conditioning",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "入门",
    depth: "deep",
    oneLiner:
      "一个中性刺激因为反复预告重要事件而获得引发反应的能力；它反对把偏好与情绪当成纯粹理性的产物。",
    content: {
      minutes: 7,
      definition:
        "经典条件反射指一个原本中性的刺激，因为反复与能引发反应的刺激配对，最终单独出现也能引发类似反应。巴甫洛夫的狗听到铃声就分泌唾液，而铃声本身并不含食物。学到的不是一个动作，而是一个预测：接下来要发生什么。",
      why:
        "它把学习从理性与意志中拿出来，放进可观察的刺激关系里。许多说不清来源的偏好与恐惧都由此形成：某种气味、某段音乐、某个人说话的语气，因为一次不愉快的经历而与紧张绑定。理解这套机制，才能理解广告为何反复配对，也才能理解创伤反应为何不讲道理。",
      sections: [
        {
          heading: "无条件、条件与预测",
          body: [
            "食物是无条件刺激，分泌是无条件反应；铃声起初中性，配对之后成为条件刺激，单独响起也能引发条件反应。条件反应往往更弱、更快，更像一种准备，而不是完整的生理反应。",
            "关键变量是预测力，而不是配对次数。Rescorla 与 Wagner 指出，只有当条件刺激提供了关于无条件刺激的额外信息时，学习才会发生。若铃声总在食物之后响起，它什么也预测不了，联结就很弱。这把「同时出现就联结」的联想主义，换成了信息论式的解释。",
          ],
        },
        {
          heading: "消退不是删除",
          body: [
            "停止配对后，条件反应会减弱，这叫消退。但消退不是把记忆抹掉：隔一段时间，反应可能自发恢复；换一个情境，反应也可能重新出现。原来的联结仍在，只是被新的抑制性学习压住。",
            "所以恐惧症的治疗不是靠讲道理让它消失，而是暴露：在安全条件下反复接触，建立新的、能与之竞争的联结。暴露的剂量、频率与情境泛化，比说服更关键；一次失败的暴露，反而可能强化原来的恐惧。",
          ],
        },
        {
          heading: "泛化、辨别与广告",
          body: [
            "泛化指对类似刺激也作出反应。华生与雷纳 1920 年的小阿尔伯特实验中，白鼠引起的恐惧迁移到了兔子与毛皮外套。辨别则相反：只对特定刺激反应，靠差别强化建立。",
            "广告利用的正是泛化：把商品与愉悦画面反复配对，让商品本身带上情绪色彩。但效果依赖注意与可信度，观众一旦意识到意图，联结会被削弱；单纯曝光能提升好感，却不等于购买。",
          ],
        },
      ],
      example:
        "一位化疗病人在第一次输液后，开始对输液室的消毒水味恶心。后来他走到同一层楼就反胃，尽管药还没开始用。气味成了条件刺激，身体提前做出准备反应。这不是想多了，而是身体学会了预测。",
      counter:
        "经典条件反射解释不了所有学习。小鼠学会按压杠杆取食，靠的是后果而不是配对；人类可以通过一次告知形成恐惧，无需反复配对。条件反应的方向也不一定与无条件反应相同：成瘾者在特定房间里产生的准备性反应，可能表现为耐受，而不是欣快。",
      misconception:
        "误以为条件反射只适用于动物和生理反应。它同样解释偏好、态度与情绪触发，但也不能包打天下；把每一种不喜欢都追溯成某次配对，是过度解释。",
      sentence: "中性刺激学会的，是接下来会发生什么。",
      oneExample: "消毒水味引发恶心。",
      oneCounter: "一次告知也能形成恐惧。",
      prompts: [
        "条件刺激需要具备什么条件，才能引发条件反应？",
        "为什么说消退不是遗忘？请用自发恢复解释。",
        "广告如何利用泛化，又为什么常常失效？",
      ],
      related: ["操作性条件反射", "习得性无助", "情绪调节"],
    },
    sources: [
      { title: "Conditioned Reflexes", author: "Ivan P. Pavlov", note: "1927 年英译本，条件反射研究的系统讲稿" },
      {
        title: "A Theory of Pavlovian Conditioning: Variations in the Effectiveness of Reinforcement and Nonreinforcement",
        author: "Robert A. Rescorla, Allan R. Wagner",
        note: "1972 年，提出预测误差决定学习强度",
      },
    ],
    tags: ["学习", "条件反射", "行为主义"],
    order: 0,
  },
  {
    slug: "psych-fundamental-attribution-error",
    title: "基本归因错误",
    titleEn: "Fundamental Attribution Error",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "入门",
    depth: "deep",
    oneLiner:
      "解释别人的行为时高估人品、低估处境；它反对把结构性问题简化成个人品质问题。",
    content: {
      minutes: 7,
      definition:
        "基本归因错误指解释他人行为时，高估人格、态度等内部因素，低估情境压力。同事迟到被读成散漫，而不是地铁故障；路人扶起摔倒者被读成善良，而不是旁边正好有医生。它是对他人的默认解释方式，不是偶发的判断失误。",
      why:
        "因为注意的焦点天然落在人身上。他人是画面中心，情境是模糊的背景；解释自己时恰好相反，我们看得到自己面对的压力。这个不对称制造了大量道德判断：把结构问题读成人的问题，把运气读成品质。",
      sections: [
        {
          heading: "焦点决定归因",
          body: [
            "琼斯与哈里斯 1967 年让受试者读一篇支持卡斯特罗的文章，并告知作者是被指派写这个立场的。受试者仍然认为作者本人偏左。知道立场是外部强加的，判断还是被人格吸引。",
            "摄像机实验更直接：同一段对话，镜头对准说话者时，观众认为说话者主导；对准倾听者时，判断反过来。归因跟着镜头走，而镜头就是注意的隐喻。",
          ],
        },
        {
          heading: "与自利偏差方向相反",
          body: [
            "基本归因错误是对他人的：把别人的行为归于人品。自利归因偏差是对自己的：成功归己，失败归情境。两者方向相反，共同点是都让解释服务于简化与自尊。",
            "行动者-观察者偏差描述同一件事的两套解释：我迟到是因为堵车，你迟到是因为你散漫。它不要求恶意，只需要信息不对称：行动者知道自己的处境，观察者只看见行为。",
          ],
        },
        {
          heading: "制度后果",
          body: [
            "事故调查若停在「人为失误」，系统就无需改变。绩效评估若只评人，流程缺陷就被掩埋。把基本归因错误当道德问题批评个人，往往错过真正的修复点。",
            "可行的纠偏不是更善良，而是换信息：问换一个人在同一情境里会怎样，查基线率，做盲评，让决策者看到被评价者的处境。情境线索越具体，归因越接近实际。",
          ],
        },
      ],
      example:
        "同事连续两周迟到，你判断他散漫。后来知道他每天要先送生病的孩子去门诊。行为没有变，解释换了；而换了解释，应对方式也换了。",
      counter:
        "情境解释也会过头。有些人确实稳定地不负责任，跨情境一致性是人格研究的主题；把所有行为都推给环境，会取消责任。边界是：当情境信息清晰、行为重复出现且跨情境一致时，人格解释并非错误。",
      misconception:
        "把它当成对别人苛刻的道德缺陷。它更像知觉与信息结构的产物；受教育程度高、擅长论证的人同样会犯，只是理由更漂亮。",
      sentence: "看别人看人品，看自己看处境。",
      oneExample: "同事迟到就是散漫。",
      oneCounter: "情境线索清晰时会修正。",
      prompts: [
        "为什么说基本归因错误与注意焦点有关？",
        "基本归因错误和自利归因偏差有何不同？",
        "在事故调查中，如何减少这种归因错误？",
      ],
      related: ["行动者-观察者偏差", "自利归因偏差", "刻板印象"],
    },
    sources: [
      {
        title: "The Intuitive Psychologist and His Shortcomings: Distortions in the Attribution Process",
        author: "Lee Ross",
        note: "1977 年，正式提出基本归因错误这一术语",
      },
      {
        title: "The Attribution of Attitudes",
        author: "Edward E. Jones, Victor A. Harris",
        note: "1967 年发表于 Journal of Experimental Social Psychology，立场归因实验",
      },
    ],
    tags: ["归因", "社会认知", "情境"],
    order: 0,
  },
  {
    slug: "psych-attachment-theory",
    title: "依恋理论",
    titleEn: "Attachment Theory",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "严肃",
    depth: "deep",
    oneLiner:
      "早期照料关系会形成关于「我是否值得被爱」的内部模型；它反对早期经验决定一生，也反对养育只是喂饱穿暖。",
    content: {
      minutes: 8,
      definition:
        "依恋理论由鲍尔比提出：婴儿与主要照料者的互动会形成一套内部工作模型，关于「我是否值得被爱」与「他人是否可靠」。安斯沃斯的陌生情境实验把它操作化：分离与重聚时的反应，比分离时哭不哭更能区分类型。",
      why:
        "它把早期关系从情感背景提升为发展结构，影响情绪调节、求助方式与亲密关系。它反对两种极端：一种认为婴儿只要吃饱穿暖，一种认为早期经历决定一生。依恋是倾向，不是判决。",
      sections: [
        {
          heading: "陌生情境实验",
          body: [
            "实验有八个场景：母亲与婴儿进入陌生房间、陌生人加入、母亲离开、母亲返回、再次离开等。分类的关键在重聚：安全型婴儿会难过，但被安抚后很快继续探索；回避型看似平静，生理指标却升高；矛盾型黏住又推开。",
            "梅因与所罗门后来增加了混乱型：重聚时动作僵硬、徘徊、冻结，常见于受过惊吓的照料关系。四种类型不是四个盒子，而是连续维度上的位置，边界处的人并不少见。",
          ],
        },
        {
          heading: "内部工作模型",
          body: [
            "反复的互动被内化成预期：哭了会不会有人来，表达需求会不会被嫌烦。安全型学到「信号有效」，回避型学到「信号没用，只能靠自己」，矛盾型学到「要放大信号才有人来」。",
            "哈赞与谢弗 1987 年把依恋扩展到成人爱情，发现三种类型在人群中的比例与婴儿相似。争论随之而来：成人依恋多用自评量表测量，和婴儿的行为观察并不是同一件事。",
          ],
        },
        {
          heading: "稳定与改变",
          body: [
            "元分析显示依恋风格中等稳定，会随关系经历改变。一段可靠的伴侣关系、稳定的治疗关系，都能修正内部工作模型；这不是童年决定论。",
            "边界在于：把成年后的每一次冲突都回溯到婴儿期，是过度解释。依恋解释的是亲密关系中的默认策略，不解释具体冲突的内容；后者更多与当下互动、沟通技能和处境有关。",
          ],
        },
      ],
      example:
        "伴侣出差一周回来。一个人迎上去要拥抱，一个人继续收拾行李，说回来就回来了。两种反应都不是不爱，而是重聚时调用不同的策略：前者确认联结，后者避免暴露需要。",
      counter:
        "依恋分类受文化影响。德国样本中回避型比例偏高，日本样本中矛盾型偏高，陌生情境的压力在不同育儿文化里含义不同。测量工具也不统一：行为观察、访谈、自评量表各有偏差。把它当成跨文化通用的人格标签，会丢掉这些差异。",
      misconception:
        "误以为依恋类型终身不变，或以为回避型就是冷漠。回避型常常感受得到紧张，只是学会了不表达；类型描述的是策略，不描述感情的有无。",
      sentence: "重聚时的反应，比分离时的眼泪更能说明关系。",
      oneExample: "重逢先要一个拥抱。",
      oneCounter: "分类比例随文化而变。",
      prompts: [
        "陌生情境实验为什么把重聚看得比分离更重要？",
        "内部工作模型包含哪两个基本判断？",
        "依恋风格在成年后还能改变吗？依据是什么？",
      ],
      related: ["内部工作模型", "情绪调节", "客体永久性"],
    },
    sources: [
      { title: "Attachment and Loss, Vol. 1: Attachment", author: "John Bowlby", note: "1969 年，依恋理论的奠基之作" },
      {
        title: "Patterns of Attachment: A Psychological Study of the Strange Situation",
        author: "Mary D. S. Ainsworth, Mary C. Blehar, Everett Waters, Sally Wall",
        note: "1978 年，陌生情境实验与三种依恋类型的系统报告",
      },
    ],
    tags: ["依恋", "发展", "亲密关系"],
    order: 0,
  },
  {
    slug: "psych-big-five",
    title: "大五人格",
    titleEn: "Big Five Personality Traits",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "严肃",
    depth: "deep",
    oneLiner:
      "用五个连续维度描述人格差异，而不是把人塞进类型；它反对星座式的人格分类与单题判断。",
    content: {
      minutes: 8,
      definition:
        "大五人格用五个连续维度描述人格差异：开放性、尽责性、外向性、宜人性、神经质。它不是把人分成五种类型，而是给每个人在五个维度上定位；分数高低没有绝对好坏，只有适应不同情境的代价与收益。",
      why:
        "它来自词汇学假设与因素分析，在多种语言与文化中大体复现，能中等程度地预测学业、工作表现、健康行为与关系稳定性。它反对把人格包装成类型学：类型好记，却丢掉了连续性与情境交互。",
      sections: [
        {
          heading: "五个维度",
          body: [
            "开放性高的人好奇、偏好新异与抽象；尽责性高的人有条理、守时、能延迟满足；外向性高的人从社交中获得能量；宜人性高的人合作、信任；神经质高的人更易体验焦虑与情绪波动。",
            "每个维度下还有更细的成分。尽责性可分为秩序感与自律，外向性可分为支配与热情。两个人同分，成分不同，行为表现可能差别很大。这也是把大五当标签会失真的原因。",
          ],
        },
        {
          heading: "从形容词到问卷",
          body: [
            "词汇学假设认为，群体中长期重要的差异会被语言编码成词。奥尔波特与奥德伯特 1936 年整理了上万个人格形容词，卡特尔据此聚类，图普斯与克里斯特尔 1961 年用因素分析得到五个稳定因素，戈德堡在 1980 年代把它命名为大五。",
            "因素分析找的是共同变异：哪些词总是一起出现。它不预设理论，而是从数据里长出结构。这也意味着维度命名依赖样本与语言，换一批词，边界可能移动。",
          ],
        },
        {
          heading: "稳定性与预测力",
          body: [
            "排序稳定性随年龄上升，三十岁后人格排序相当稳定；均值也会变，尽责性随年龄上升，神经质下降。人格不是石膏，更像缓慢流动的黏土。",
            "预测力是中等，相关系数多在 0.2 到 0.3：比随机好，远不足以决定个体命运。用性格测验筛人，既容易被应试策略改写，也可能触犯公平；它更适合自我理解与研究，不适合作为录取门槛。",
          ],
        },
      ],
      example:
        "一家公司用性格测试筛客服。尽责性高分者确实更少缺勤，但测试能被准备，也会把大量合格者误杀。真正有效的预测，来自结构化面试与试用期表现。",
      counter:
        "五因素不是唯一模型。HEXACO 增加诚实-谦逊，解释了大五遗漏的暗面特质；部分非工业社会样本中，五因素结构并不完整复现，说明它可能带有语言与样本的局限。",
      misconception:
        "误以为大五就是五种人，或者把神经质高分当成心理疾病。维度测量的是倾向强度，临床诊断看的是功能受损与持续时间，两者不是一回事。",
      sentence: "人格是一条连续谱，不是五个抽屉。",
      oneExample: "尽责性高的人更少迟到。",
      oneCounter: "五因素并非唯一模型。",
      prompts: [
        "为什么大五用维度而不是类型来描述人格？",
        "词汇学假设与因素分析各自起了什么作用？",
        "大五的预测力有限，这对招聘意味着什么？",
      ],
      related: ["特质理论", "自我效能感", "人格测验"],
    },
    sources: [
      {
        title: "An Alternative Description of Personality: The Big-Five Factor Structure",
        author: "Lewis R. Goldberg",
        note: "1990 年发表于 Journal of Personality and Social Psychology，五因素结构的代表性论文",
      },
      {
        title: "Revised NEO Personality Inventory (NEO-PI-R) and NEO Five-Factor Inventory (NEO-FFI) Professional Manual",
        author: "Paul T. Costa, Robert R. McCrae",
        note: "1992 年，五因素问卷的标准手册",
      },
    ],
    tags: ["人格", "个体差异", "心理测量"],
    order: 0,
  },
  {
    slug: "psych-two-factor-emotion",
    title: "情绪二因素理论",
    titleEn: "Two-Factor Theory of Emotion",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "严肃",
    depth: "deep",
    oneLiner:
      "情绪等于生理唤醒加上对唤醒的解释；它反对情绪是纯生理事件，也反对情绪只是想法。",
    content: {
      minutes: 7,
      definition:
        "情绪二因素理论由沙赫特与辛格 1962 年提出：情绪体验由生理唤醒与对唤醒的认知解释共同构成。同样的心跳加速，在考场被解释为焦虑，在约会中被解释为心动。唤醒提供强度，解释提供标签。",
      why:
        "它把认知放回情绪中心，反对情绪是纯生理事件与情绪是纯主观感受两种简化。它解释了许多日常错认：咖啡因的手抖被当成紧张，运动后的亢奋被当成愤怒，恐惧的余温被当成吸引。",
      sections: [
        {
          heading: "肾上腺素实验",
          body: [
            "受试者被注射肾上腺素，一组被告知会心悸、手抖，另一组不告知。随后他们与一个表演欣快或愤怒的同伙共处。未被告知的一组更容易按情境线索报告相应情绪：同伙欣快，他们也说愉快。",
            "这项实验的设计有漏洞：告知组可以用药效解释唤醒，未告知组才需要寻找解释。结论只在部分条件下成立，后续复制结果并不稳定；但它提出的问题，即唤醒如何被命名，比结论本身更重要。",
          ],
        },
        {
          heading: "唤醒是模糊的",
          body: [
            "生理唤醒本身不携带标签。心跳、出汗、胃部收紧，在恐惧、愤怒、兴奋中高度重叠。大脑要根据情境、他人表情、过去经验，给这团模糊的激活安一个名字。",
            "达顿与阿伦 1974 年的吊桥实验是著名应用：走过摇晃高桥的男性，更容易对随后遇到的女访谈员产生好感。恐惧的唤醒被误标为吸引。这个解释有争议，但唤醒错认的现象在后续研究中反复出现。",
          ],
        },
        {
          heading: "评价理论的接力",
          body: [
            "拉扎鲁斯把认知评价推到更前面：事件先被评估为与目标相关、有利或有害，情绪才被组织起来。评价可以是快速的、无意识的，不必是深思熟虑的判断。",
            "二因素理论因此是一个中间站：它承认认知，却把认知简化成给唤醒贴标签一步。后续研究显示评价是多维的，涉及目标、控制感、确定性、责任归属，不同评价组合产生不同情绪。",
          ],
        },
      ],
      example:
        "面试前手心出汗、心跳加快。若把它读成我要搞砸了，紧张会升级；若读成身体在调动资源，同样的唤醒会被体验成专注。唤醒没有变，解释变了。",
      counter:
        "生理唤醒不是情绪的必要条件。去大脑动物的研究显示，没有完整皮层也能出现情绪性反应；某些情绪可以在低唤醒下发生。反过来，没有唤醒的纯认知评价也能产生情绪。二因素理论解释的是解释如何塑造情绪，不是情绪只是解释。",
      misconception:
        "误以为情绪都是想出来的，或者以为唤醒越强情绪越强。唤醒度与效价是两个维度：高唤醒可以是兴奋，也可以是恐慌；把情绪等同于想法，会忽略身体这一半。",
      sentence: "先有心跳，再决定这是害怕还是心动。",
      oneExample: "咖啡因心悸被当成焦虑。",
      oneCounter: "没有唤醒也能有情绪。",
      prompts: [
        "在肾上腺素实验里，为什么未被告知副作用的一组更容易受影响？",
        "吊桥实验如何用唤醒错认解释吸引？",
        "二因素理论与拉扎鲁斯的评价理论有何差别？",
      ],
      related: ["认知评价理论", "情绪调节", "面部反馈假说"],
    },
    sources: [
      {
        title: "Cognitive, Social, and Physiological Determinants of Emotional State",
        author: "Stanley Schachter, Jerome E. Singer",
        note: "1962 年发表于 Psychological Review，二因素理论的原始报告",
      },
      {
        title: "Some Evidence for Heightened Sexual Attraction under Conditions of High Anxiety",
        author: "Donald G. Dutton, Arthur P. Aron",
        note: "1974 年发表于 Journal of Personality and Social Psychology，吊桥实验",
      },
    ],
    tags: ["情绪", "生理唤醒", "认知评价"],
    order: 0,
  },
  {
    slug: "psych-operant-conditioning",
    title: "操作性条件反射",
    titleEn: "Operant Conditioning",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "行为的后果在挑选行为：被奖励的增多，被惩罚的减少；它反对把习惯简单归因于意志力。",
    content: {
      minutes: 5,
      definition:
        "行为的后果决定它未来出现的频率：带来奖励的行为增多，带来惩罚的行为减少。斯金纳箱里，老鼠按压杠杆获得食物，按压率上升。它学习的是做什么，而不是什么跟什么一起出现。",
      why:
        "它把行为放在环境后果里解释，是教学、育儿、绩效制度与成瘾的共同底层。强化安排决定行为的坚持程度，赌场用可变比率，正因为不可预测最耐久。",
      sections: [
        {
          heading: "强化与惩罚不对称",
          body: [
            "正强化给好处，负强化撤走坏处，两者都增加行为；正惩罚施加坏处，负惩罚撤走好处，两者都减少行为。日常说的负强化，常被误当成惩罚。",
            "惩罚见效快，副作用却大：它抑制行为而不消除行为，停止后容易恢复，还教会逃避与攻击。塑造复杂行为，要靠逐步接近目标。",
          ],
        },
      ],
      example:
        "孩子哭闹后得到糖果，哭闹被强化；家长以为在安抚，实际在训练。",
      counter:
        "斯金纳的老鼠解释不了洞察学习，托尔曼的潜伏学习实验里，老鼠没有奖励也在形成认知地图。过度依赖奖励，还会挤出内在动机。",
      misconception:
        "把强化等同于贿赂。强化是后果与行为的偶然联结，贿赂是事前谈判。",
      sentence: "后果在挑选行为，不管你有没有意识到。",
      oneExample: "哭闹后拿到糖果。",
      oneCounter: "奖励会挤出内在动机。",
      prompts: [
        "正强化与负强化都会增加行为，区别在哪里？",
        "为什么惩罚往往只能暂时抑制行为？",
        "可变比率强化为什么最难消退？",
      ],
      related: ["经典条件反射", "习得性无助", "过度理由效应"],
    },
    sources: [
      { title: "Science and Human Behavior", author: "B. F. Skinner", note: "1953 年，操作性条件反射的系统阐述" },
    ],
    tags: ["学习", "强化", "行为主义"],
    order: 0,
  },
  {
    slug: "psych-working-memory",
    title: "工作记忆",
    titleEn: "Working Memory",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "思考时临时存放并操作信息的有限桌面；它反对把听不懂简单归因于学生不努力。",
    content: {
      minutes: 5,
      definition:
        "在几秒内保持并操作少量信息的系统，容量约四个组块。巴德利模型含中央执行、语音环路、视空间画板与情景缓冲。它不同于长时记忆，是思考的桌面。",
      why:
        "心算、阅读理解、跟随指令都靠它；超载时不是不努力，而是装不下。它也解释专家为何看起来轻松：图式把多个元素压成一个组块。",
      sections: [
        {
          heading: "四个组块，不是七个",
          body: [
            "米勒 1956 年的七加减二指复述条件下的短时记忆广度；改用不再复述的跑珠任务，考恩估计约为四个组块。组块多大，取决于专业知识。",
            "组块化把零散信息压成有意义的单元：棋手按棋型记棋盘，新手按单个棋子记。所以记不住常是缺结构，不是缺脑子。",
          ],
        },
      ],
      example:
        "心算 27 乘 43 时有人打电话来，刚算出的中间结果全丢了。",
      counter:
        "工作记忆训练能提高训练任务成绩，迁移到一般智力的证据却很薄弱。容量也不是固定硬件，组块与策略会改变有效容量。",
      misconception:
        "把工作记忆等同于短时记忆，或以为容量可以靠训练无限扩大。",
      sentence: "思考的桌面只有四个格子。",
      oneExample: "心算时接电话就忘数。",
      oneCounter: "训练很少迁移到智力。",
      prompts: [
        "工作记忆与短时记忆的区别是什么？",
        "为什么专家的有效容量看起来更大？",
        "工作记忆训练的效果为何难以迁移？",
      ],
      related: ["认知负荷", "图式", "组块"],
    },
    sources: [
      { title: "Working Memory", author: "Alan D. Baddeley, Graham Hitch", note: "1974 年，收于《学习的心理学》" },
      { title: "The Magical Number 4 in Short-Term Memory", author: "Nelson Cowan", note: "2001 年发表于 Behavioral and Brain Sciences" },
    ],
    tags: ["认知", "记忆", "容量"],
    order: 0,
  },
  {
    slug: "psych-schema",
    title: "图式",
    titleEn: "Schema",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "组织经验的认知框架，让人快速理解，也按预期补全缺口；它反对记忆是忠实录像。",
    content: {
      minutes: 5,
      definition:
        "组织经验的认知框架，规定某类情境里通常有什么、按什么顺序发生。进餐厅的图式包含找座、点单、付账。它让人不必每次从零理解，也让记忆按预期补全缺口。",
      why:
        "图式加速加工，也制造错误：巴特利特让受试者复述陌生故事，结果被改写成符合本文化图式的版本。目击证词、刻板印象与阅读理解都受它影响。",
      sections: [
        {
          heading: "同化与顺应",
          body: [
            "皮亚杰区分同化与顺应：同化是把新信息塞进旧图式，顺应是改图式以适应新信息。孩子把斑马叫成马是同化，学会区分是顺应。",
            "图式一旦成形就倾向自我维持：模糊信息被补成熟悉的样子，矛盾细节被忽略。专家图式更精细，新手图式更粗糙，二者都会补全，只是补得不同。",
          ],
        },
      ],
      example:
        "读一份省略步骤的菜谱，你会自动补上烧水，事后却记成它写过。",
      counter:
        "图式不是脚本录像，无法解释全部记忆；而且这个概念相当宽松，容易事后解释一切。实验室里的图式效应，大小随材料与延迟而变化。",
      misconception:
        "以为图式等于偏见。图式是中性的组织工具，偏见是它在群体判断上的僵化使用。",
      sentence: "你记住的，常是图式允许你记住的。",
      oneExample: "把斑马叫成马。",
      oneCounter: "图式效应随延迟而变。",
      prompts: [
        "同化与顺应的区别是什么？",
        "图式如何造成记忆错误？",
        "为什么说图式概念容易被滥用？",
      ],
      related: ["记忆重构", "刻板印象", "同化与顺应"],
    },
    sources: [
      { title: "Remembering: A Study in Experimental and Social Psychology", author: "Frederic C. Bartlett", note: "1932 年，图式与记忆重构的经典研究" },
      { title: "The Origin of Intelligence in the Child", author: "Jean Piaget", note: "1952 年英译本，同化与顺应的论述" },
    ],
    tags: ["认知", "记忆", "发展"],
    order: 0,
  },
  {
    slug: "psych-inattentional-blindness",
    title: "注意盲视",
    titleEn: "Inattentional Blindness",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "注意力集中时，明显却无关的东西可能完全看不见；它反对「看见」等于「记录下来」的常识。",
    content: {
      minutes: 4,
      definition:
        "注意力集中于某任务时，视野中明显但无关的物体可能完全不被看见。西蒙斯与沙布里斯的看不见的大猩猩实验里，数传球次数的人约有半数没看到走过场中的大猩猩。",
      why:
        "看见不是眼睛的被动记录，而是注意选择的结果。它解释驾驶分心、安检漏检与监控值守失误，也提醒我当时没看见与它没出现是两回事。",
      sections: [
        {
          heading: "看见需要注意",
          body: [
            "视网膜接收全部，但只有被注意的部分进入意识。非注意盲视与变化盲视是近亲：前者漏掉新出现的东西，后者漏掉正在发生的变化。",
            "预期会调节盲视：事先被告知可能有大猩猩，漏看率大降。专业训练能改善特定场景的搜索，却不能消除一般性的盲视。",
          ],
        },
      ],
      example:
        "边打电话边开车，错过突然并线的摩托车，事后坚持它没出现过。",
      counter:
        "大猩猩实验的效应量在重复研究中变小，部分受试者其实看见了只是没报告；未被注意的刺激仍可能影响反应，盲视不等于完全没有加工。",
      misconception:
        "误以为盲视是视力问题或粗心。它与视力无关，和注意分配有关；越专注越可能发生。",
      sentence: "专注让你看见该看的，也让你看不见别的。",
      oneExample: "数传球时漏掉大猩猩。",
      oneCounter: "未被注意仍会被加工。",
      prompts: [
        "非注意盲视与变化盲视有何不同？",
        "为什么越专注越容易发生盲视？",
        "大猩猩实验的重复研究揭示了什么问题？",
      ],
      related: ["认知负荷", "变化盲视", "选择性注意"],
    },
    sources: [
      { title: "Gorillas in Our Midst: Sustained Inattentional Blindness for Dynamic Events", author: "Daniel J. Simons, Christopher F. Chabris", note: "1999 年发表于 Perception" },
      { title: "Inattentional Blindness", author: "Arien Mack, Irvin Rock", note: "1998 年，系统提出非注意盲视" },
    ],
    tags: ["注意", "知觉", "安全"],
    order: 0,
  },
  {
    slug: "psych-spacing-effect",
    title: "间隔效应",
    titleEn: "Spacing Effect",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "把学习分散到多次间隔里，比一次学完记得更久；它反对考前突击与熟悉感等于掌握。",
    content: {
      minutes: 4,
      definition:
        "同样的总学习时间，分散到多次、间隔开，比集中一次学完记得更久。艾宾浩斯 1885 年就记录了这个现象，此后在词汇、技能与课堂知识上反复得到验证。",
      why:
        "间隔让每次提取都更费力，而费力提取才巩固记忆。集中学习给人已经会了的流畅错觉，考场上却提取不出。它是少数低成本、高收益的学习策略。",
      sections: [
        {
          heading: "为什么间隔有效",
          body: [
            "编码变异性：在不同时间、不同情境下学习，会留下更多提取线索。间隔期间发生的遗忘，也让再次学习成为一次重建。",
            "间隔长度应随保持期延长：一周后考试，间隔一天左右即可；要记数年，间隔应拉长到数周。太短没有遗忘，太长则重学成本过高。",
          ],
        },
      ],
      example:
        "背单词每天二十分钟，胜过考前连背三小时。",
      counter:
        "间隔效应在复杂技能与需要连续理解的材料上较弱；间隔过长导致完全遗忘，重学成本超过收益。边界是适度遗忘。",
      misconception:
        "以为集中复习更高效，因为当下感觉更熟。熟悉感与可提取性是两件事。",
      sentence: "让它忘一点，再想起来才更牢。",
      oneExample: "每天二十分钟胜过关前突击。",
      oneCounter: "间隔过长会从头再来。",
      prompts: [
        "为什么间隔期间的遗忘反而有帮助？",
        "间隔长度应如何随保持期调整？",
        "集中学习为什么会制造掌握的错觉？",
      ],
      related: ["测试效应", "遗忘曲线", "合意困难"],
    },
    sources: [
      { title: "Memory: A Contribution to Experimental Psychology", author: "Hermann Ebbinghaus", note: "1885 年，遗忘与分散学习的早期实验" },
      {
        title: "Distributed Practice in Verbal Recall Tasks: A Review and Quantitative Synthesis",
        author: "Nicholas J. Cepeda, Harold Pashler, Edward Vul, John T. Wixted, Doug Rohrer",
        note: "2006 年发表于 Psychological Bulletin 的元分析",
      },
    ],
    tags: ["记忆", "学习策略", "遗忘"],
    order: 0,
  },
  {
    slug: "psych-testing-effect",
    title: "测试效应",
    titleEn: "Testing Effect",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "从记忆里提取信息本身会增强记忆；它反对把考试只当测量工具，而非学习环节。",
    content: {
      minutes: 4,
      definition:
        "从记忆中提取信息本身会增强记忆，其效果好于同等时间的重复阅读。罗迪格与卡皮克 2006 年发现，学过文章后做回忆测试的一组，一周后的保持率高于反复阅读组。",
      why:
        "它把考试从评价工具变成学习工具。提取练习暴露知识缺口，迫使重建路径；重复阅读只增加熟悉感。它与间隔效应叠加，构成间隔提取。",
      sections: [
        {
          heading: "提取是学习，不是测量",
          body: [
            "阅读时信息在眼前，流畅感被误当成掌握；合上书回忆，才真正建立提取路径。答错后要立即纠正，否则错误会被强化。",
            "低风险小测比一次性大考更有效。测试难度也要匹配：太容易的再认题，训练效果远弱于自由回忆。",
          ],
        },
      ],
      example:
        "读完一章，合上书用自己的话写三条要点，再对照原文补漏。",
      counter:
        "测试效应依赖努力提取；开卷、可查、太简单的测试几乎无效。对高度陌生的材料，必须先学习再测试，否则只是挫败。",
      misconception:
        "以为多做选择题就行。再认比自由回忆容易，训练效果也弱。",
      sentence: "把书合上，才是记忆开始的时候。",
      oneExample: "合上书复述三条要点。",
      oneCounter: "开卷小测几乎没有用。",
      prompts: [
        "为什么提取比重复阅读更能巩固记忆？",
        "测试之后为什么必须及时反馈？",
        "什么样的测试几乎没有训练效果？",
      ],
      related: ["间隔效应", "合意困难", "元认知"],
    },
    sources: [
      { title: "Test-Enhanced Learning: Taking Memory Tests Improves Long-Term Retention", author: "Henry L. Roediger, Jeffrey D. Karpicke", note: "2006 年发表于 Psychological Science" },
      {
        title: "Retrieval Practice Produces More Learning than Elaborative Studying with Concept Mapping",
        author: "Jeffrey D. Karpicke, Janell R. Blunt",
        note: "2011 年发表于 Science",
      },
    ],
    tags: ["记忆", "学习策略", "考试"],
    order: 0,
  },
  {
    slug: "psych-social-loafing",
    title: "社会惰化",
    titleEn: "Social Loafing",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "群体中个人贡献无法识别时，人均努力会下降；它反对把人多的低效全归为道德问题。",
    content: {
      minutes: 5,
      definition:
        "在群体中完成可加总的任务时，个体付出的努力随人数增加而下降。林格尔曼的拉绳实验里，人越多，人均拉力越小。它多发生在个人贡献无法被识别的场合。",
      why:
        "它解释团队里搭便车的成因不全是道德，而是责任分散与贡献不可见。任务越可识别、越有意义、群体越凝聚，惰化越弱。",
      sections: [
        {
          heading: "什么时候不惰化",
          body: [
            "当个人产出可被评价、任务有挑战、成员在意群体时，努力反而上升，这叫社会助长。可见性与意义感，是最直接的两个杠杆。",
            "惰化与搭便车不同：前者是努力打折，后者是有意占便宜。前者更普遍，也更难指责，因为当事人常没有意识到自己在省力。",
          ],
        },
      ],
      example:
        "六人小组作业，最后只有两个人在写，其余人只在群里回收到。",
      counter:
        "集体主义文化中的惰化并不必然更强，研究结果并不一致；任务本身有趣时，人数增加未必降低投入。边界是可加总且不可识别。",
      misconception:
        "以为人一多就必然偷懒。若贡献可见、目标清晰，群体也能激发努力。",
      sentence: "人越多，每个人的力气越难算清。",
      oneExample: "六人小组两人干活。",
      oneCounter: "贡献可见时努力上升。",
      prompts: [
        "社会惰化与社会助长的条件差别是什么？",
        "为什么贡献可见性会改变努力程度？",
        "惰化和搭便车不是一回事，差别在哪？",
      ],
      related: ["搭便车", "责任分散", "群体极化"],
    },
    sources: [
      { title: "Many Hands Make Light the Work: The Causes and Consequences of Social Loafing", author: "Bibb Latané, Kipling Williams, Stephen Harkins", note: "1979 年发表于 Journal of Personality and Social Psychology" },
    ],
    tags: ["群体", "动机", "合作"],
    order: 0,
  },
  {
    slug: "psych-ingroup-bias",
    title: "内群体偏爱",
    titleEn: "In-group Bias",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "仅仅把人分成我们和他们，就足以产生资源倾斜；它反对偏见必须来自冲突或无知。",
    content: {
      minutes: 5,
      definition:
        "仅仅因为被划为同一群体，人就会给内群体成员更多资源与好评，即使分组依据毫无意义。塔杰费尔的最小群体实验里，按估计点数的偏差分组，受试者仍偏向本组。",
      why:
        "它说明偏见不必来自冲突或无知，分类本身就够了。它解释招聘中的同校偏好、派系，以及我们如何在没有理由的地方被制造出来。",
      sections: [
        {
          heading: "最小群体范式",
          body: [
            "分组越随意，偏向越能说明问题：没有历史、没有利益，只有类别标签。偏爱常表现为不给外群体更多，而不是明显剥削。",
            "偏向与自尊有关：给本组争光，也是在给自己争光。威胁感会放大偏向，安全感和共同目标则会削弱它。",
          ],
        },
      ],
      example:
        "随机分成两队后，队员给自己队多分奖金，尽管彼此并不认识。",
      counter:
        "最小群体效应在不同文化中强度不同；偏向内群体不必然伴随对外群体的敌意。接触假说提示，平等地位下的合作接触能削弱偏见。",
      misconception:
        "把内群体偏爱等同于种族主义。它是更基础的分类倾向，种族主义是它在权力结构中的极端形式。",
      sentence: "只要分成我们和他们，偏向就开始了。",
      oneExample: "随机分队后偏袒本队。",
      oneCounter: "偏爱不等于敌意。",
      prompts: [
        "最小群体实验为什么能说明分类本身的作用？",
        "内群体偏爱与外群体敌意有什么区别？",
        "什么条件能削弱内群体偏爱？",
      ],
      related: ["社会认同", "刻板印象威胁", "外群体同质效应"],
    },
    sources: [
      { title: "Experiments in Intergroup Discrimination", author: "Henri Tajfel", note: "1970 年发表于 Scientific American" },
      { title: "Social Categorization and Intergroup Behaviour", author: "Henri Tajfel, Michael Billig", note: "1973 年发表于 European Journal of Social Psychology" },
    ],
    tags: ["群体", "偏见", "社会认同"],
    order: 0,
  },
  {
    slug: "psych-stereotype-threat",
    title: "刻板印象威胁",
    titleEn: "Stereotype Threat",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "担心坐实关于自己群体的负面刻板印象，会占用认知资源、拉低表现；它反对把差距全归于能力。",
    content: {
      minutes: 5,
      definition:
        "当人处于可能印证关于自己群体负面刻板印象的情境中，表现会下降。斯蒂尔与阿伦森让黑人与白人学生做困难测验，被告知测验诊断智力时，黑人学生成绩明显低于不被如此告知时。",
      why:
        "它把成绩差距的一部分归因于情境而非能力：被提醒身份、担心坐实偏见，会占用工作记忆。它解释少数群体在考试、谈判与数学课堂上的发挥波动。",
      sections: [
        {
          heading: "担心的代价",
          body: [
            "威胁不改变能力，改变的是注意力分配：监控自己的表现、压制负面想法、解读他人反应，都在消耗本可用于解题的资源。越在意，越容易失手。",
            "削弱办法包括自我肯定、榜样示范、把测验框架为挑战而非诊断。改变评价情境，比要求当事人别紧张更有效。",
          ],
        },
      ],
      example:
        "女生在被告知数学测验用于测性别差异后，成绩低于同等水平的男生。",
      counter:
        "2015 年的大规模复制发现效应偏小且不稳定，部分原始研究难以复现。它可能存在，但不该被当作成绩差距的唯一解释。",
      misconception:
        "以为它证明某群体能力差，或以为当事人玻璃心。它描述的是情境触发的暂时损耗。",
      sentence: "怕坐实偏见，本身就要花力气。",
      oneExample: "自我肯定练习缩小差距。",
      oneCounter: "大规模复制效应很小。",
      prompts: [
        "刻板印象威胁通过什么机制影响表现？",
        "哪些干预能削弱它？",
        "大规模复制失败说明了什么？",
      ],
      related: ["刻板印象", "工作记忆", "归因"],
    },
    sources: [
      { title: "Stereotype Threat and the Intellectual Test Performance of African Americans", author: "Claude M. Steele, Joshua Aronson", note: "1995 年发表于 Journal of Personality and Social Psychology" },
      { title: "Does Stereotype Threat Theory Predict the Gender Achievement Gap in Mathematics?", author: "Flore, Wicherts", note: "2015 年元分析，效应量偏小" },
    ],
    tags: ["刻板印象", "表现", "情境"],
    order: 0,
  },
  {
    slug: "psych-obedience-authority",
    title: "服从权威",
    titleEn: "Obedience to Authority",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "在权威指令下，普通人也会执行平时不会做的事；它反对把越界归因于个人品性。",
    content: {
      minutes: 5,
      definition:
        "在权威指令下，人会执行自己平时不会做的行为。米尔格拉姆实验中，约三分之二的被试在实验者要求下，对陌生人施加了标注四百五十伏的电击，尽管对方惨叫。",
      why:
        "它揭示情境压力可以压过个人道德。服从不是残忍者的专利，普通人在结构化权威、渐进承诺与责任转移下都会继续。它解释组织中的越界如何发生。",
      sections: [
        {
          heading: "情境的力量",
          body: [
            "关键变量是距离与责任：受害者越远、权威越近、责任越被转移给系统，服从率越高。逐步升级的请求，让每一步都显得只比上一步多一点。",
            "反抗同样有情境条件：看到同伴拒绝、权威内部冲突、有人公开质疑，都会显著提高拒绝率。个体差异的解释力，远小于情境安排。",
          ],
        },
      ],
      example:
        "员工在上级签字下，对明显违规的流程照做，理由是上面定的。",
      counter:
        "佩里等学者查档案与访谈后指出，部分被试并未真信电击，米尔格拉姆本人也有数据选择。服从率随时代与国家变化很大，不能当成固定常数。",
      misconception:
        "以为服从者都是坏人，或以为实验证明人人都会电人。它证明的是情境的强作用，不是必然。",
      sentence: "权威把责任挪走，手就抬起来了。",
      oneExample: "上级签字后照做违规流程。",
      oneCounter: "同伴拒绝会提高反抗率。",
      prompts: [
        "哪些情境变量会提高服从率？",
        "为什么逐步升级的请求更有效？",
        "米尔格拉姆实验的档案争议是什么？",
      ],
      related: ["从众", "责任分散", "去个体化"],
    },
    sources: [
      { title: "Behavioral Study of Obedience", author: "Stanley Milgram", note: "1963 年发表于 Journal of Abnormal and Social Psychology" },
      { title: "Behind the Shock Machine", author: "Gina Perry", note: "2012 年，依据档案重审米尔格拉姆实验" },
    ],
    tags: ["服从", "权威", "情境"],
    order: 0,
  },
  {
    slug: "psych-foot-in-the-door",
    title: "登门槛效应",
    titleEn: "Foot-in-the-Door Technique",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "先答应一个小请求，之后更可能答应一个大请求；它反对把顺从当成一次性判断。",
    content: {
      minutes: 5,
      definition:
        "先答应一个小请求，之后更可能答应一个大请求。弗里德曼与弗雷泽 1966 年请居民在请愿书上签名，两周后再请他们在院子里立大广告牌，先签名者的同意率远高于直接请求组。",
      why:
        "小请求改变自我知觉：签了名的人把自己看成关心此事的人，后续请求便成了一次致性要求。它也是营销、募捐与谈判的常用路径。",
      sections: [
        {
          heading: "一致性压力",
          body: [
            "关键不是请求大小，而是第一次答应后形成的自我形象与承诺感。公开、自愿、付出过努力的小承诺，效果最强。",
            "与低球技术不同：登门槛先小后大，低球先给好条件再改条件。两者都利用承诺一致性，但后者更依赖沉没成本。",
          ],
        },
      ],
      example:
        "先请邻居在请愿书上签名，再请挂竞选标语牌，同意率翻倍。",
      counter:
        "效应不大且不稳，重复研究结果参差；若第二个请求明显属于不同主题，或第一次是被迫的，效应会消失。",
      misconception:
        "以为任何小忙都能换来大忙。只有当事人自愿、且把行为归因于自己时，链条才成立。",
      sentence: "先答应小的，大的就难拒绝了。",
      oneExample: "签名后更愿挂标语牌。",
      oneCounter: "主题不同则效应消失。",
      prompts: [
        "登门槛与低球技术的区别是什么？",
        "为什么自愿的小承诺最有效？",
        "效应为何难以稳定复制？",
      ],
      related: ["承诺一致性", "沉没成本", "互惠原则"],
    },
    sources: [
      { title: "Compliance without Pressure: The Foot-in-the-Door Technique", author: "Jonathan L. Freedman, Scott C. Fraser", note: "1966 年发表于 Journal of Personality and Social Psychology" },
      { title: "Influence: The Psychology of Persuasion", author: "Robert B. Cialdini", note: "1984 年，承诺与一致性章节" },
    ],
    tags: ["说服", "承诺", "顺从"],
    order: 0,
  },
  {
    slug: "psych-reciprocity",
    title: "互惠原则",
    titleEn: "Reciprocity Norm",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "接受别人的给予后，人会产生回报的义务感；它反对把馈赠都当成无私，也反对把回报都当成交易。",
    content: {
      minutes: 5,
      definition:
        "接受别人的给予后，人会产生回报的义务感，即使那份给予并不请自来。古尔德纳称之为普遍规范：几乎每种文化都惩罚只取不予的人。",
      why:
        "它维持合作，也被用来制造不对等：免费样品、先给帮助再提请求、谈判中的让步，都在激活回报压力。拒绝回报会带来社会代价。",
      sections: [
        {
          heading: "不对等的交换",
          body: [
            "互惠的强度取决于给予是否出乎意料、是否个性化、是否让人觉得是礼物而非交易。先让步也算给予：对方从高价退到低价，你会觉得该还一步。",
            "拒绝互惠需要把礼物重新定义为策略：识别出赠予背后的请求，义务感就减弱。但在长期关系里，斤斤计较同样破坏信任。",
          ],
        },
      ],
      example:
        "餐厅结账时送一颗薄荷糖，小费比例上升。",
      counter:
        "互惠规范在不同文化中的强度与形式不同；纯粹计算式的解释也会漏掉真实善意。把一切馈赠都当操纵，会损害合作。",
      misconception:
        "以为互惠就是等价交换。它更像一种义务感，回报可以并不对等。",
      sentence: "收了，就欠了。",
      oneExample: "薄荷糖提高小费。",
      oneCounter: "把馈赠都当操纵会伤信任。",
      prompts: [
        "互惠原则如何被用于说服？",
        "为什么先让步也算一种给予？",
        "如何区分礼物与策略？",
      ],
      related: ["登门槛效应", "承诺一致性", "社会规范"],
    },
    sources: [
      { title: "The Norm of Reciprocity: A Preliminary Statement", author: "Alvin W. Gouldner", note: "1960 年发表于 American Sociological Review" },
      { title: "Influence: The Psychology of Persuasion", author: "Robert B. Cialdini", note: "1984 年，互惠章节" },
    ],
    tags: ["社会规范", "合作", "说服"],
    order: 0,
  },
  {
    slug: "psych-self-serving-bias",
    title: "自利归因偏差",
    titleEn: "Self-serving Bias",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "成功归自己、失败归环境，对别人则相反；它反对把人对自己和对他人的解释当成同一把尺。",
    content: {
      minutes: 5,
      definition:
        "对自己的成功作内部归因、对失败作外部归因，对他人则相反。考好是自己聪明，考砸是题太偏；别人考好是题简单，考砸是他不行。",
      why:
        "它保护自尊，也制造人际摩擦与误判。管理者把业绩归功于策略、把下滑归咎于市场，就难以学习。它也与抑郁相关：反刍者常反向归因。",
      sections: [
        {
          heading: "自尊的账本",
          body: [
            "两种解释：动机说强调维护自我形象，认知说强调自己与对方的信息不同——我知道自己为考试熬了夜，却看不到别人也熬了。两者都有证据。",
            "它不全是坏事：适度偏向能维持动机与心理健康；过度则导致推责与学习停滞。团队复盘要刻意对抗它，先问系统，再问个人。",
          ],
        },
      ],
      example:
        "项目成功是团队执行力强，失败是客户需求变得太快。",
      counter:
        "在集体主义文化与亲密关系中，偏差方向会反转：人们更愿把成功归于他人、把失败归于自己。它不是普适常数。",
      misconception:
        "以为自利偏差等于撒谎。多数时候是无意识的解释倾斜，不是编造事实。",
      sentence: "赢了是我，输是运气。",
      oneExample: "成功归团队，失败归客户。",
      oneCounter: "东亚样本常出现反转。",
      prompts: [
        "自利归因偏差的动机解释与认知解释分别是什么？",
        "它什么时候有适应价值？",
        "文化如何改变归因方向？",
      ],
      related: ["基本归因错误", "归因", "自我防御"],
    },
    sources: [
      { title: "Self-Serving Biases in the Attribution of Causality: Fact or Fiction?", author: "Dale T. Miller, Michael Ross", note: "1975 年发表于 Psychological Bulletin" },
      { title: "Is There a Universal Positivity Bias in Attributions?", author: "Amy H. Mezulis, Lyn Y. Abramson, Janet S. Hyde, Benjamin L. Hankin", note: "2004 年发表于 Psychological Bulletin，自利归因偏差的元分析" },
    ],
    tags: ["归因", "自尊", "判断"],
    order: 0,
  },
  {
    slug: "psych-object-permanence",
    title: "客体永久性",
    titleEn: "Object Permanence",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "知道东西看不见之后仍然存在，是婴儿认知的一大步；它反对把婴儿的寻找失败当成没有记忆。",
    content: {
      minutes: 5,
      definition:
        "知道物体在看不见、听不到之后仍然存在。皮亚杰观察到，八九个月前的婴儿在玩具被布盖住后不再寻找，仿佛它消失了；约一岁后才稳定地掀布寻找。",
      why:
        "它是符号、语言与计划的前提：如果东西一离开视野就不存在，就无法谈论不在场的人或事。它也标志婴儿从感知运动阶段向表征过渡。",
      sections: [
        {
          heading: "A 非 B 错误",
          body: [
            "婴儿会先在被藏过的 A 处找，即使刚看见玩具被移到 B 处。皮亚杰认为这是图式惯性；后来的研究提示，是反应抑制与习惯未消退，而非完全缺乏永久性。",
            "用违反预期范式，三个月大的婴儿看物体消失又出现的魔术会看得更久，说明早期已有某种预期。显性寻找与内隐知识，并不同步。",
          ],
        },
      ],
      example:
        "九个月的孩子看着玩具被杯子盖住，转头就忘。",
      counter:
        "寻找失败不等于没有表征；婴儿的搜索还受动作计划与记忆负载限制。皮亚杰低估了婴儿，也高估了寻找任务测到的东西。",
      misconception:
        "以为藏猫猫说明婴儿不知道人还在。婴儿对人有更早的预期，对物体寻找才是任务难点。",
      sentence: "看不见，不等于不存在。",
      oneExample: "掀布找被盖住的玩具。",
      oneCounter: "三个月婴儿已有预期。",
      prompts: [
        "A 非 B 错误如何解释？",
        "违反预期范式测到了什么？",
        "为什么寻找失败不等于无表征？",
      ],
      related: ["心理理论", "图式", "同化与顺应"],
    },
    sources: [
      { title: "The Construction of Reality in the Child", author: "Jean Piaget", note: "1954 年英译本，客体永久性的阶段观察" },
      { title: "Object Permanence in 3.5- and 4.5-Month-Old Infants", author: "Renée Baillargeon", note: "1987 年发表于 Developmental Psychology" },
    ],
    tags: ["发展", "婴儿", "表征"],
    order: 0,
  },
  {
    slug: "psych-theory-of-mind",
    title: "心理理论",
    titleEn: "Theory of Mind",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "理解别人持有与自己不同的信念，并据此预测行为；它反对把孩子当成只按自己知道的世界行动。",
    content: {
      minutes: 5,
      definition:
        "理解他人拥有与自己不同的信念、欲望与意图，并据此预测行为。错误信念任务里，孩子知道糖果被换到别处，却要判断不知情的同伴会去哪里找；四岁左右多数能答对。",
      why:
        "它是共情、欺骗、合作与道德判断的基础。缺乏它会把他人的行为读成针对自己，或无法理解别人为何不知道你知道的事。",
      sections: [
        {
          heading: "知道别人不知道",
          body: [
            "错误信念是分水岭：三岁孩子常以自己的知识回答，四到五岁才稳定区分我知道与她知道。这是心智化能力发展的里程碑。",
            "自闭谱系儿童在此类任务上可能困难，但并非全无心理理论，而是应用不够灵活。成人也会在心累或强情绪下退回自我中心。",
          ],
        },
      ],
      example:
        "姐姐把弟弟的糖藏起来，没想到弟弟根本没看见。",
      counter:
        "错误信念任务依赖语言与执行功能，非语言版本显示婴儿更早具备敏感度；把它当成单一开关，会低估发展的连续性。",
      misconception:
        "以为心理理论等于情商，或以为自闭者完全没有共情。它测的是信念推理，不是全部社会能力。",
      sentence: "知道别人不知道，是件难事。",
      oneExample: "四岁才答对糖果题。",
      oneCounter: "非语言版本发现更早。",
      prompts: [
        "错误信念任务为什么被视为里程碑？",
        "心理理论与执行功能是什么关系？",
        "自闭谱系的心理理论缺陷有何争议？",
      ],
      related: ["观点采择", "共情", "客体永久性"],
    },
    sources: [
      { title: "Does the Chimpanzee Have a Theory of Mind?", author: "David Premack, Guy Woodruff", note: "1978 年发表于 Behavioral and Brain Sciences" },
      { title: "Beliefs about Beliefs: Representation and Constraining Function of Wrong Beliefs in Young Children's Understanding of Deception", author: "Heinz Wimmer, Josef Perner", note: "1983 年发表于 Cognition" },
    ],
    tags: ["发展", "社会认知", "共情"],
    order: 0,
  },
  {
    slug: "psych-zone-of-proximal-development",
    title: "最近发展区",
    titleEn: "Zone of Proximal Development",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "独立能做的与在帮助下能做的之间，是教学最该落的地方；它反对只按现有水平施教。",
    content: {
      minutes: 5,
      definition:
        "维果茨基提出，儿童独立能做的，与在成人或更有能力同伴帮助下能做的，之间的差距。教学若落在这一区间，既不太易也不至于无效。",
      why:
        "它把发展看成社会互动内化的结果，而不是孤立的成熟。支架、示范、提问都在区间内起作用；超出区间，帮助就变成代劳。",
      sections: [
        {
          heading: "支架",
          body: [
            "支架是临时的支持：先示范，再共同完成，最后撤走。有效支架对准的是孩子差一点就能做到的部分，而不是替他做完。",
            "区间随能力移动：昨天需要提示的，今天应独立完成。教师若一直停在原位，区间会变成依赖。同伴合作也能提供支架。",
          ],
        },
      ],
      example:
        "孩子拼图卡住，大人指一下边角位置，而不是直接替他拼。",
      counter:
        "概念难以操作化：区间边界无法直接测量，常靠事后判断。过度使用会变成放任或贴标签，维果茨基原文也语焉不详。",
      misconception:
        "以为最近发展区就是跳一跳够得着，或等于任何合作学习。它特指社会支持下的潜在水平。",
      sentence: "教在够得着、但还差一点的地方。",
      oneExample: "指一下拼图边角。",
      oneCounter: "区间边界难以测量。",
      prompts: [
        "支架为什么必须逐步撤走？",
        "最近发展区与跳一跳够得着的差别是什么？",
        "这个概念的操作化困难在哪？",
      ],
      related: ["支架", "心理理论", "同一性危机"],
    },
    sources: [
      { title: "Thought and Language", author: "Lev S. Vygotsky", note: "1934 年，最近发展区与教学关系的论述" },
      { title: "The Role of Tutoring in Problem Solving", author: "David Wood, Jerome S. Bruner, Gail Ross", note: "1976 年发表于 Journal of Child Psychology and Psychiatry，支架概念" },
    ],
    tags: ["发展", "教育", "社会互动"],
    order: 0,
  },
  {
    slug: "psych-identity-crisis",
    title: "同一性危机",
    titleEn: "Identity Crisis",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "青少年要在探索后形成连贯的自我认识，否则陷入角色混乱；它反对把青春期的迷茫只当叛逆。",
    content: {
      minutes: 5,
      definition:
        "埃里克森提出，青少年要在探索后形成连贯的自我认识，否则陷入角色混乱。它不只是叛逆，而是关于我是谁、要过什么样生活的主动探索与承诺。",
      why:
        "它把青春期从麻烦期改写成必要的探索期：过早承诺与长期游离都成问题。玛西亚按探索与承诺两个维度，分出同一性达成、延缓、早闭与扩散。",
      sections: [
        {
          heading: "探索与承诺",
          body: [
            "达成是先探索再承诺，延缓是正在探索，早闭是不经探索直接接受父母安排，扩散是既不探索也不承诺。四种状态并非一次定型，成年后仍会转换。",
            "文化影响路径：集体主义社会更看重关系与角色义务，探索的内容不同；但探索与承诺两个维度仍有解释力。离开学校、换工作也会重启危机。",
          ],
        },
      ],
      example:
        "大学休学一年试了三种实习，再决定读什么，是从延缓走向达成。",
      counter:
        "同一性危机并非所有文化、所有青少年都必经；研究多用访谈与问卷，状态分类的信度尚可，但危机一词被大众泛化成任何迷茫。",
      misconception:
        "以为同一性危机等于青春期叛逆。叛逆是行为冲突，危机是自我定义的探索。",
      sentence: "我是谁，得自己试着答。",
      oneExample: "休学试三种实习。",
      oneCounter: "并非所有文化都必经。",
      prompts: [
        "玛西亚四种同一性状态如何区分？",
        "探索与承诺为何缺一不可？",
        "同一性危机概念被如何泛化？",
      ],
      related: ["自我效能感", "心理社会发展", "价值观"],
    },
    sources: [
      { title: "Identity: Youth and Crisis", author: "Erik H. Erikson", note: "1968 年，同一性危机的系统阐述" },
      { title: "Development and Validation of Ego Identity Status", author: "James E. Marcia", note: "1966 年发表于 Journal of Personality and Social Psychology" },
    ],
    tags: ["发展", "青少年", "自我"],
    order: 0,
  },
  {
    slug: "psych-stages-of-moral-development",
    title: "道德发展阶段",
    titleEn: "Stages of Moral Development",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "学术",
    depth: "brief",
    oneLiner:
      "道德判断按前习俗、习俗、后习俗逐级发展；它反对把道德当成一套人人相同的教条。",
    content: {
      minutes: 6,
      definition:
        "科尔伯格用道德两难故事，把道德判断分为前习俗、习俗、后习俗三个水平六个阶段：从避罚与自利，到遵守社会规范，再到按普遍原则判断。阶段顺序固定，但并非人人到达最高阶段。",
      why:
        "它把道德从教条清单变成可研究的推理结构，也提醒道德教育的最近落点：高于现有阶段的说法，学生听不懂。",
      sections: [
        {
          heading: "阶段与性别之争",
          body: [
            "前习俗看后果与自身利益，习俗内化家庭与法律的期待，后习俗以契约与普遍正义为标准。海因茨偷药的故事里，理由比答案更能定位阶段。",
            "吉利根批评其样本以男性为主，把关怀伦理排在公正伦理之后；后续研究也确实发现关怀取向被低估。阶段模型还偏重西方个体主义情境。",
          ],
        },
      ],
      example:
        "十岁孩子说不能偷药因为会坐牢，十六岁说因为社会契约允许例外。",
      counter:
        "阶段顺序的跨文化证据较强，但最高阶段的存在与普遍性受质疑；道德判断与道德行为之间也有明显缺口。",
      misconception:
        "以为阶段越高人越好。它测的是推理结构，不是品行；高阶段者未必更少作恶。",
      sentence: "理由比答案更能说明道德。",
      oneExample: "偷药理由随年龄改变。",
      oneCounter: "判断与行为常脱节。",
      prompts: [
        "科尔伯格三个水平的核心差别是什么？",
        "吉利根的关怀伦理批评了什么？",
        "为什么道德判断不等于道德行为？",
      ],
      related: ["心理理论", "同一性危机", "共情"],
    },
    sources: [
      { title: "Stage and Sequence: The Cognitive-Developmental Approach to Socialization", author: "Lawrence Kohlberg", note: "1969 年，收于《社会化理论》" },
      { title: "In a Different Voice", author: "Carol Gilligan", note: "1982 年，对公正取向的批评" },
    ],
    tags: ["发展", "道德", "推理"],
    order: 0,
  },
  {
    slug: "psych-locus-of-control",
    title: "内控与外控",
    titleEn: "Locus of Control",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "相信结果取决于自己还是外部力量，会改变坚持与应对；它反对把控制感当成简单的积极思维。",
    content: {
      minutes: 5,
      definition:
        "罗特提出，人对自己行为与结果之间关系的信念有稳定差异：内控者认为结果取决于自己的努力与选择，外控者认为取决于运气、他人或制度。",
      why:
        "它预测面对失败时的坚持、健康行为与工作投入，也是归因训练的入口。但内控并非总是更好：无法控制的情境里，硬扛内控会带来自责。",
      sections: [
        {
          heading: "控制感的代价",
          body: [
            "内控与更好的学业、健康行为相关，部分通过努力与求助实现。外控者更易感到无力，但也更少为不可控的失败责备自己。",
            "控制感可以被情境塑造：给工人更多决定权，内控倾向上升。反过来，长期被剥夺控制，会滑向习得性无助，而不只是观念问题。",
          ],
        },
      ],
      example:
        "考试失利后，一个学生找方法，另一个说老师故意压分。",
      counter:
        "相关研究居多，因果方向不清；内控量表也混合了不同领域。在某些集体情境中，外控归因更被认可，未必是缺陷。",
      misconception:
        "以为外控就是消极、内控就是积极。匹配情境的控制信念才是有益的。",
      sentence: "结果归谁，决定下一步怎么走。",
      oneExample: "失利后找方法还是怪老师。",
      oneCounter: "不可控时内控会自责。",
      prompts: [
        "内控与外控如何影响坚持？",
        "为什么内控不总是更好？",
        "控制感能被环境改变吗？",
      ],
      related: ["习得性无助", "自利归因偏差", "自我效能感"],
    },
    sources: [
      { title: "Generalized Expectancies for Internal versus External Control of Reinforcement", author: "Julian B. Rotter", note: "1966 年发表于 Psychological Monographs" },
    ],
    tags: ["人格", "归因", "控制感"],
    order: 0,
  },
  {
    slug: "psych-defense-mechanisms",
    title: "防御机制",
    titleEn: "Defense Mechanisms",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "自我用无意识策略缓解焦虑，如压抑、投射与合理化；它反对把自欺简单当成不诚实。",
    content: {
      minutes: 5,
      definition:
        "自我用来缓解焦虑的无意识策略：压抑把念头排除在意识外，投射把自己不接受的冲动归给别人，合理化给失败编一个体面理由，升华把冲动导向被接受的活动。",
      why:
        "它把许多看似不合理的自我叙述解释成保护自尊的努力。识别防御有助于理解阻抗：咨询中迟到、忘记、转移话题，可能都在保护某个痛点。",
      sections: [
        {
          heading: "从病态到适应",
          body: [
            "弗洛伊德早期把防御与神经症相连；瓦兰特按成熟度排序，否认、投射较不成熟，幽默、升华较成熟。成熟防御与更好的适应相关。",
            "防御通常无意识，因此直接质问往往加固它。更有效的是描述观察到的模式，让对方自己看见。它也是日常自欺的通用名称。",
          ],
        },
      ],
      example:
        "被拒绝后说本来也没多喜欢对方，是酸葡萄式的合理化。",
      counter:
        "许多防御机制难以实证检验，概念边界模糊，同一行为可被贴上不同标签。它更适合当理解工具，而非诊断分类。",
      misconception:
        "以为防御机制都是病态的。人人每天都在用，成熟与不成熟是程度问题。",
      sentence: "焦虑进来，借口出去。",
      oneExample: "酸葡萄式合理化。",
      oneCounter: "概念难检验、边界模糊。",
      prompts: [
        "成熟防御与不成熟防御的区别是什么？",
        "为什么直接质问防御往往无效？",
        "防御机制概念的实证困难在哪？",
      ],
      related: ["认知失调", "自利归因偏差", "情绪调节"],
    },
    sources: [
      { title: "The Ego and the Id", author: "Sigmund Freud", note: "1923 年，防御与自我的结构模型" },
      { title: "Adaptation to Life", author: "George E. Vaillant", note: "1977 年，防御机制的成熟度分级" },
    ],
    tags: ["人格", "焦虑", "无意识"],
    order: 0,
  },
  {
    slug: "psych-self-efficacy",
    title: "自我效能感",
    titleEn: "Self-Efficacy",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "对自己能否完成某件具体任务的判断，会决定是否开始与能否坚持；它反对用自信一词笼统概括。",
    content: {
      minutes: 5,
      definition:
        "班杜拉提出，对自己能否完成特定任务的能力信念。它不是自尊，也不是技能本身，而是对能否调动技能去完成这件事的判断，因而随任务与情境变化。",
      why:
        "它预测坚持、目标设定与面对失败后的恢复。四种来源：亲身成败、替代经验、言语说服、生理与情绪状态；其中亲身成败最强，但归因方式会改变它的作用。",
      sections: [
        {
          heading: "信念如何形成",
          body: [
            "成功提升效能，失败降低效能，但取决于归因：把失败归为策略不足，效能受损小；归为能力不足，损伤大。所以反馈的内容比分数更关键。",
            "替代经验在看相似的人成功时最有效；言语说服最弱，且容易被现实击穿。焦虑时的心跳会被读成不能胜任的信号，进一步压低效能。",
          ],
        },
      ],
      example:
        "看过同水平同事做成一次演示后，自己敢接下一次。",
      counter:
        "效能与表现的相关不等于因果，高效能也可能导致过度自信与准备不足；量表常与自尊、结果预期混淆。",
      misconception:
        "以为自我效能就是自信或自尊。它针对具体任务，且包含对行动能力的判断。",
      sentence: "信不信做得到，会改变做不做。",
      oneExample: "同事做成后自己敢接。",
      oneCounter: "高效能也会导致轻敌。",
      prompts: [
        "自我效能的四个来源中哪个最强？",
        "归因如何改变成败对效能的影响？",
        "自我效能与自尊的区别是什么？",
      ],
      related: ["内控与外控", "习得性无助", "成长型思维"],
    },
    sources: [
      { title: "Self-Efficacy: Toward a Unifying Theory of Behavioral Change", author: "Albert Bandura", note: "1977 年发表于 Psychological Review" },
      { title: "Self-Efficacy: The Exercise of Control", author: "Albert Bandura", note: "1997 年，四种效能来源的系统论述" },
    ],
    tags: ["人格", "动机", "信念"],
    order: 0,
  },
  {
    slug: "psych-emotion-regulation",
    title: "情绪调节",
    titleEn: "Emotion Regulation",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "情绪可以被选择、改写或压抑，不同策略代价不同；它反对把调节等同于忍住了不发作。",
    content: {
      minutes: 5,
      definition:
        "格罗斯的过程模型把调节分为前因聚焦与反应聚焦：前者在情绪发生前改变情境或注意，如重新评价；后者在情绪发生后抑制表达，如憋住不哭。",
      why:
        "重新评价通常比表达抑制代价小：抑制会降低行为表达，却保留甚至增强生理唤醒，还损害记忆与社交。调节策略的选择，比情绪强度更影响适应。",
      sections: [
        {
          heading: "重评与压抑",
          body: [
            "认知重评改变对事件意义的解释，长期与更好的情绪与人际结果相关；表达抑制则消耗认知资源，让互动变得疏离。",
            "没有万能策略：高强度的当下，分心与离开现场更实际；长期看，回避会维持焦虑。灵活匹配情境，比认定某种策略最好更重要。",
          ],
        },
      ],
      example:
        "演讲前把紧张重评为兴奋，而不是硬压住手抖。",
      counter:
        "重评并非总优：过度重评会变成否认；文化也塑造表达规则，抑制在某些情境中是礼貌而非病态。",
      misconception:
        "以为情绪调节就是控制情绪、不表现出来。它也包括选择情境与改变解释。",
      sentence: "改解释，常比憋住更省力。",
      oneExample: "把紧张重评为兴奋。",
      oneCounter: "抑制会保留生理唤醒。",
      prompts: [
        "前因聚焦与反应聚焦调节的区别？",
        "为什么表达抑制代价更高？",
        "策略灵活性为何重要？",
      ],
      related: ["防御机制", "情绪二因素理论", "认知重评"],
    },
    sources: [
      { title: "The Emerging Field of Emotion Regulation: An Integrative Review", author: "James J. Gross", note: "1998 年发表于 Review of General Psychology" },
      { title: "Individual Differences in Two Emotion Regulation Processes", author: "James J. Gross, Oliver P. John", note: "2003 年发表于 Journal of Personality and Social Psychology" },
    ],
    tags: ["情绪", "调节", "策略"],
    order: 0,
  },
  {
    slug: "psych-facial-feedback",
    title: "面部反馈假说",
    titleEn: "Facial Feedback Hypothesis",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "面部表情的肌肉活动会轻微影响情绪体验；它反对把情绪只看成由内向外单行道，也反对把它夸成定律。",
    content: {
      minutes: 4,
      definition:
        "面部表情的肌肉活动会反过来影响情绪体验。斯特拉克等让被试咬着笔（被迫微笑）或含着笔（阻止微笑）看漫画，咬笔组觉得漫画更有趣。",
      why:
        "它挑战情绪单向由内而外的常识，支持具身认知。肉毒杆菌研究也发现，眉间注射后阅读情绪材料时的体验与加工变弱。",
      sections: [
        {
          heading: "复制之争",
          body: [
            "原始效应量不大；瓦根马克斯等 2016 年用多实验室复制，未发现可靠效应。争论集中在姿势控制是否真的诱发了对应表情，以及测量灵敏度。",
            "即使效应存在，也远小于表情与情境的社会信号作用。面部反馈更像调节器，不是情绪的发生器。它提醒别把一个小效应讲成身心定律。",
          ],
        },
      ],
      example:
        "咬着笔看漫画，评分比含着笔高。",
      counter:
        "多实验室复制失败，效应可能依赖具体表情与测量方式。总体证据弱于大众传播给人的印象。",
      misconception:
        "以为笑一笑就一定会开心。表情能轻微影响体验，但不能替代情境与认知。",
      sentence: "脸会回话，只是声音不大。",
      oneExample: "咬笔看漫画更有趣。",
      oneCounter: "多实验室复制失败。",
      prompts: [
        "面部反馈假说的原始实验如何设计？",
        "2016 年复制失败说明什么？",
        "为什么说它是调节器而非发生器？",
      ],
      related: ["情绪二因素理论", "具身认知", "情绪传染"],
    },
    sources: [
      { title: "Inhibiting and Facilitating Conditions of the Human Smile: A Nonobtrusive Test of the Facial Feedback Hypothesis", author: "Fritz Strack, Leonard L. Martin, Sabine Stepper", note: "1988 年发表于 Journal of Personality and Social Psychology" },
      { title: "Registered Replication Report: Strack, Martin, & Stepper (1988)", author: "E.-J. Wagenmakers 等", note: "2016 年发表于 Perspectives on Psychological Science" },
    ],
    tags: ["情绪", "具身", "表情"],
    order: 0,
  },
  {
    slug: "psych-emotional-contagion",
    title: "情绪传染",
    titleEn: "Emotional Contagion",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "情绪在人际间自动传播，先于语言发生；它反对把氛围当成看不见、摸不着的东西。",
    content: {
      minutes: 5,
      definition:
        "情绪在人与人之间自动传播：一个人的表情、语调与姿态被他人无意识地模仿，进而体验到相近情绪。它快于语言，常在意识到之前发生。",
      why:
        "它解释团队氛围、服务接触与家庭情绪如何扩散，也解释为什么刷负面信息会越刷越沉。领导者的情绪尤其容易被放大。",
      sections: [
        {
          heading: "自动的同步",
          body: [
            "模仿是自动的：对话中双方姿势、语速会趋同，面部反馈再把模仿转成体验。群体规模越大、关系越近，传染越强。",
            "传染有方向：高地位者的情绪更容易向下传，焦虑比平静更易扩散。意识到这一点，可以先调节自己的表达，再谈调节氛围。",
          ],
        },
      ],
      example:
        "一个人打哈欠，整个会议室跟着打。",
      counter:
        "传染不等于共情，也未必导致助人；它可能放大恐慌。数字环境中的传染证据较新，机制未必与面对面相同。",
      misconception:
        "以为情绪传染是脆弱或没边界。它是普遍的社会同步，只是强度不同。",
      sentence: "情绪比话先到。",
      oneExample: "打哈欠传遍会议室。",
      oneCounter: "恐慌也会被传染。",
      prompts: [
        "情绪传染的自动模仿机制是什么？",
        "为什么高地位者的情绪更易扩散？",
        "情绪传染与共情有何区别？",
      ],
      related: ["面部反馈假说", "共情", "心境一致性效应"],
    },
    sources: [
      { title: "Emotional Contagion", author: "Elaine Hatfield, John T. Cacioppo, Richard L. Rapson", note: "1993 年发表于 Current Directions in Psychological Science" },
      { title: "The Ripple Effect: Emotional Contagion and Its Influence on Group Behavior", author: "Sigal G. Barsade", note: "2002 年发表于 Administrative Science Quarterly" },
    ],
    tags: ["情绪", "社会", "同步"],
    order: 0,
  },
  {
    slug: "psych-mood-congruent-memory",
    title: "心境一致性效应",
    titleEn: "Mood-Congruent Memory",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "当前情绪会偏向与之一致的记忆与判断，让低落自我维持；它反对把悲观回忆只当性格问题。",
    content: {
      minutes: 5,
      definition:
        "当前情绪会偏向与之一致的记忆与判断：开心时更容易想起愉快经历，低落时更容易想起失败与威胁。鲍尔用情绪诱发实验展示了这种选择性提取。",
      why:
        "它解释情绪如何自我维持：低落让人回想更多负面材料，负面材料又加深低落。它也影响风险评估与对他人的判断，不只是记忆。",
      sections: [
        {
          heading: "情绪的回音室",
          body: [
            "效应在自由回忆与自传体记忆中较强，在再认与外显判断中较弱。情绪强度、材料与个人相关性都会调节它。",
            "它与心境依赖不同：一致性看内容与情绪是否匹配，依赖性看学习与提取时情绪是否相同。两者常被混用。",
          ],
        },
      ],
      example:
        "心情差时翻旧照片，想起的全是失败。",
      counter:
        "效应量中等且不稳，部分研究难以复制；临床抑郁中的负性偏向更稳定，但不能直接等同于实验室的心境一致性。",
      misconception:
        "以为难过时想到坏事是性格悲观。它至少部分是情绪对提取的自动偏向。",
      sentence: "心情挑出它想看的记忆。",
      oneExample: "低落时只想起失败。",
      oneCounter: "效应量中等且不稳。",
      prompts: [
        "心境一致性与心境依赖的区别是什么？",
        "它如何维持低落情绪？",
        "为什么复制结果不一致？",
      ],
      related: ["情绪传染", "可得性启发", "反刍"],
    },
    sources: [
      { title: "Mood and Memory", author: "Gordon H. Bower", note: "1981 年发表于 American Psychologist" },
      { title: "Affect and Memory: A Review", author: "Paul H. Blaney", note: "1986 年发表于 Psychological Bulletin" },
    ],
    tags: ["情绪", "记忆", "判断"],
    order: 0,
  },
  {
    slug: "psych-availability-heuristic",
    title: "可得性启发",
    titleEn: "Availability Heuristic",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "用例子想起来的容易程度判断概率，常对，也被曝光与情绪带偏；它反对把直觉频率当事实。",
    content: {
      minutes: 4,
      definition:
        "人们用例子在脑中浮现的容易程度来判断频率与概率。飞机失事画面鲜明，让人高估空难风险；身边有人生病，就觉得该病很常见。",
      why:
        "它常常有效，因为常见事件确实更容易被想起；但媒体曝光、情绪强度与个人经历会系统性扭曲它。它解释恐惧错配与政策偏好。",
      sections: [
        {
          heading: "容易想起不等于常见",
          body: [
            "影响可得性的因素包括近期性、鲜明性、情绪冲击与媒体报道密度。罕见但可怕的事件被反复报道，就在判断里变得常见。",
            "纠正办法不是让人别怕，而是换一种提问：给出基率，或要求先查统计再估计。单纯提醒偏差，效果有限。",
          ],
        },
      ],
      example:
        "看完坠机新闻后改坐长途汽车，尽管统计上更危险。",
      counter:
        "可得性解释有事后归因之嫌：任何高估都能说成容易想起。特沃斯基与卡尼曼用词频判断任务提供了较直接证据，但生态效度仍受质疑。",
      misconception:
        "以为可得性等于生动性。生动只是提高可得性的一种方式，重复与近期性同样有效。",
      sentence: "想得起来的，被当成常见的。",
      oneExample: "坠机新闻后改坐汽车。",
      oneCounter: "解释有过事归因之嫌。",
      prompts: [
        "哪些因素会提高可得性？",
        "可得性启发为什么常常有效？",
        "如何减少它的误导？",
      ],
      related: ["代表性启发", "心境一致性效应", "风险认知"],
    },
    sources: [
      { title: "Availability: A Heuristic for Judging Frequency and Probability", author: "Amos Tversky, Daniel Kahneman", note: "1973 年发表于 Cognitive Psychology" },
    ],
    tags: ["判断", "启发式", "概率"],
    order: 0,
  },
  {
    slug: "psych-representativeness-heuristic",
    title: "代表性启发",
    titleEn: "Representativeness Heuristic",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "按像不像典型形象判断概率，会忽略基率与样本量；它反对把故事的可信度当成可能性。",
    content: {
      minutes: 5,
      definition:
        "用某事物多大程度上像某个类别的典型形象，来判断它属于该类别的概率。图书馆员比农民更符合安静内向的刻板形象，于是人们把描述者判为图书馆员，忽略农民人数远多得多。",
      why:
        "它快速，却系统性忽略基率与样本大小。它产生合取谬误：琳达是银行出纳且女权主义者的描述，被认为比银行出纳更可能，尽管合取不可能更高。",
      sections: [
        {
          heading: "像不像与多不多",
          body: [
            "代表性回答的是像不像，概率要求的是多不多。忽略基率、忽略样本量、把随机序列读成有规律，都是它的产物。",
            "合取谬误是最干净的证据：细节越丰富，故事越可信，概率却越低。叙事直觉与概率计算，在这里分道扬镳。",
          ],
        },
      ],
      example:
        "相亲对象爱读书、内向，就断定他是图书管理员，而不是销售。",
      counter:
        "基率忽略并非总发生：当基率被明确强调、或信息极度稀缺时，人们会用基率。启发式与统计推理常并行。",
      misconception:
        "以为代表性启发就是刻板印象。它与刻板印象共享像不像的逻辑，但对象可以是任意类别。",
      sentence: "像不像，不等于多不多。",
      oneExample: "把安静的人判成图书管理员。",
      oneCounter: "强调基率时会纠正。",
      prompts: [
        "代表性启发如何导致基率忽略？",
        "合取谬误为什么反直觉？",
        "什么条件下人会使用基率？",
      ],
      related: ["可得性启发", "合取谬误", "刻板印象"],
    },
    sources: [
      { title: "Judgment under Uncertainty: Heuristics and Biases", author: "Amos Tversky, Daniel Kahneman", note: "1974 年发表于 Science" },
      { title: "Extensional versus Intuitive Reasoning: The Conjunction Fallacy in Probability Judgment", author: "Amos Tversky, Daniel Kahneman", note: "1983 年发表于 Psychological Review" },
    ],
    tags: ["判断", "启发式", "概率"],
    order: 0,
  },
  {
    slug: "psych-overconfidence",
    title: "过度自信",
    titleEn: "Overconfidence",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "严肃",
    depth: "brief",
    oneLiner:
      "对自己判断的准确度估计过高，表现为高估、高定位与过度精确；它反对把把握感当成准确率。",
    content: {
      minutes: 5,
      definition:
        "对自己判断的准确度估计过高。它有三种表现：高估，觉得自己比实际做得好；高定位，觉得自己比他人强；过度精确，对估计的区间给得太窄。",
      why:
        "它解释创业者为何前赴后继、专家为何难被说服、计划为何总延期。适度自信有助于行动，过度则导致准备不足与风险低估。",
      sections: [
        {
          heading: "三种过度自信",
          body: [
            "三种表现可以分离：高估常见于困难任务，高定位常见于容易任务，过度精确最普遍，连专家也难以避免。",
            "校准训练能改善区间估计，但迁移有限。更有效的是外部视角：参考同类项目的实际分布，而不是只从自己的计划推演。",
          ],
        },
      ],
      example:
        "九成司机认为自己驾驶水平高于中位数，统计上不可能。",
      counter:
        "过度自信的测量高度依赖任务与提问方式；在熟悉且反馈及时的任务上，专家校准可以很好。它不是普遍的人格缺陷。",
      misconception:
        "以为自信总是坏事，或以为过度自信等于自大。它是判断校准问题，不等于人际姿态。",
      sentence: "你以为的把握，常比实际准头高。",
      oneExample: "九成司机自认高于中位数。",
      oneCounter: "熟悉任务上专家校准良好。",
      prompts: [
        "过度自信的三种表现如何区分？",
        "为什么困难任务更容易高估？",
        "外部视角如何改善校准？",
      ],
      related: ["规划谬误", "后见之明偏误", "校准"],
    },
    sources: [
      { title: "The Trouble with Overconfidence", author: "Don A. Moore, Paul J. Healy", note: "2008 年发表于 Psychological Review" },
      { title: "Calibration of Probabilities: The State of the Art to 1980", author: "Sarah Lichtenstein, Baruch Fischhoff, Lawrence D. Phillips", note: "1982 年，收于《判断与决策》" },
    ],
    tags: ["判断", "元认知", "概率"],
    order: 0,
  },
  {
    slug: "psych-hindsight-bias",
    title: "后见之明偏误",
    titleEn: "Hindsight Bias",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "知道结果后，人会高估自己当初预测到它的程度；它反对把复盘建立在改写的记忆上。",
    content: {
      minutes: 4,
      definition:
        "知道结果后，人会高估自己当初预测到它的程度。事情发生后，原本模糊的信息变得顺理成章，记忆被改写成我早就知道。",
      why:
        "它让复盘失真：失败被读成明显失误，成功被读成必然，于是既学不到教训，也低估运气。它也伤害对他人判断的评价。",
      sections: [
        {
          heading: "我早就知道",
          body: [
            "两种机制：记忆重构让当时的判断被记成更接近结果；结果知识又让事件显得更可预测。两者都难以自觉。",
            "对策是事前记录预测与理由，事后再对照。没有书面记录，后见之明几乎无法靠内省抵抗。它也是医疗与司法复盘的常见污染源。",
          ],
        },
      ],
      example:
        "比赛结束后说早就看出会输，其实赛前还押了对方赢。",
      counter:
        "并非所有事后判断都是偏误，有些结果确实可预见；实验中的效应量也随延迟与结果意外程度变化。",
      misconception:
        "以为后见之明就是撒谎。多数是无意识的记忆改写，不是有意编造。",
      sentence: "知道了结局，过程就变得理所当然。",
      oneExample: "赛前押赢，赛后说早看出。",
      oneCounter: "有些结果确实可预见。",
      prompts: [
        "后见之明偏误的两种机制是什么？",
        "为什么书面记录是必要对策？",
        "它如何污染复盘？",
      ],
      related: ["过度自信", "确认偏误", "归因"],
    },
    sources: [
      { title: "Hindsight ≠ Foresight: The Effect of Outcome Knowledge on Judgment under Uncertainty", author: "Baruch Fischhoff", note: "1975 年发表于 Journal of Experimental Psychology: Human Perception and Performance" },
      { title: "Hindsight Bias", author: "Neal J. Roese, Kathleen D. Vohs", note: "2012 年发表于 Perspectives on Psychological Science" },
    ],
    tags: ["判断", "记忆", "复盘"],
    order: 0,
  },
  {
    slug: "psych-planning-fallacy",
    title: "规划谬误",
    titleEn: "Planning Fallacy",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "人会系统性低估任务的时间与成本，即使有过经验；它反对用最顺利的情景做计划。",
    content: {
      minutes: 4,
      definition:
        "人们系统性低估任务所需时间与成本，即使有过类似经验。卡尼曼与特沃斯基称之为规划谬误：计划基于最顺利的情景，而非同类项目的实际分布。",
      why:
        "它让工程超支、作业拖到最后一夜、装修永远延期。解法是外部视角：查同类任务的实际耗时分布，再做自上而下的修正，而不是从细节往上加。",
      sections: [
        {
          heading: "内部视角与外部视角",
          body: [
            "内部视角从自己的计划细节推演，聚焦于这次有什么不同；外部视角把当前项目放进同类项目的参考类，用基率做锚。",
            "即使知道基率，人仍会觉得自己这次是例外。所以有效做法是把基率直接写进承诺，而不是留给临场判断。",
          ],
        },
      ],
      example:
        "预计两周写完的报告，实际用了六周，而上一次同类报告也用了六周。",
      counter:
        "规划谬误并非所有情境都成立：重复性高、反馈快的任务校准较好；竞争性投标中，低估也可能是策略而非偏误。",
      misconception:
        "以为多留缓冲就行。缓冲常被后续需求吞掉，关键是参照类与承诺方式。",
      sentence: "计划照着最顺的那天写。",
      oneExample: "两周报告拖成六周。",
      oneCounter: "重复任务校准较好。",
      prompts: [
        "内部视角与外部视角的区别是什么？",
        "为什么预留的缓冲常被吞掉？",
        "规划谬误在什么情况下不成立？",
      ],
      related: ["过度自信", "沉没成本", "双曲贴现"],
    },
    sources: [
      { title: "Intuitive Prediction: Biases and Corrective Procedures", author: "Daniel Kahneman, Amos Tversky", note: "1979 年发表于 TIMS Studies in Management Science" },
      { title: "Exploring the Planning Fallacy: Why People Underestimate Their Task Completion Times", author: "Roger Buehler, Dale Griffin, Michael Ross", note: "1994 年发表于 Journal of Personality and Social Psychology" },
    ],
    tags: ["判断", "计划", "项目管理"],
    order: 0,
  },
  {
    slug: "psych-default-effect",
    title: "默认效应",
    titleEn: "Default Effect",
    domain: "心理学",
    domains: ["心理学"],
    difficulty: "入门",
    depth: "brief",
    oneLiner:
      "选项被设为默认，选择它的比例就大幅上升；它反对把不选择当成没有偏好。",
    content: {
      minutes: 5,
      definition:
        "当某个选项被设为默认，选择它的比例会大幅上升，即使人本可以低成本更改。器官捐献选择加入与选择退出的国家，同意率相差数十个百分点。",
      why:
        "它说明现状与不作为有巨大力量：很多人不选，是因为不选本身就是一个选择。默认既被用于助推，也被用于暗黑模式。",
      sections: [
        {
          heading: "不选也是一种选择",
          body: [
            "机制混合：惰性、把默认读成推荐、以及损失厌恶——改动默认被视为放弃现状。三种机制都指向同一结果：默认被保留。",
            "默认的伦理取决于可退出性与透明度。低成本的默认可以救人，隐藏的默认则在收割注意力与金钱。",
          ],
        },
      ],
      example:
        "软件默认勾选自动续费，取消入口藏得很深。",
      counter:
        "默认效应的大小随领域与可逆性变化，并非总能复制；长期看，被默认激怒的用户会反弹，信任成本可能高于收益。",
      misconception:
        "以为默认效应只对懒人有效。它同样影响认真思考的人，因为默认提供了现成的参照点。",
      sentence: "不选，往往就是选了默认。",
      oneExample: "默认勾选自动续费。",
      oneCounter: "长期会损耗信任。",
      prompts: [
        "默认效应有哪几种机制？",
        "默认的伦理边界在哪？",
        "为什么默认效应并非总能复制？",
      ],
      related: ["框架效应", "损失厌恶", "助推"],
    },
    sources: [
      { title: "Do Defaults Save Lives?", author: "Eric J. Johnson, Daniel Goldstein", note: "2003 年发表于 Science" },
      { title: "Nudge: Improving Decisions about Health, Wealth, and Happiness", author: "Richard H. Thaler, Cass R. Sunstein", note: "2008 年，默认选项与助推" },
    ],
    tags: ["判断", "选择", "助推"],
    order: 0,
  },
];
