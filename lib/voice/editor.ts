// 只在本题出现目标词时修正近音词，不根据范文补写内容。
const terms: Record<string, string[]> = {
  程序正义: ['程序正意','成序正义','程序正益'],
  结果正义: ['结果正意','结果正益'], 沉没成本: ['沉默成本','沉末成本'],
  机会成本: ['机会成夲'], 边际效用: ['编辑效用','边际校用'],
  幸存者偏差: ['幸存者偏擦','幸存者片差'], 认知失调: ['认知失掉'],
  确认偏误: ['确认偏物','确认偏悟'], 证伪: ['证尾','正伪'],
  因果关系: ['因果关西'], 博弈论: ['博易论','博议论'], 纳什均衡: ['纳什军衡','那什均衡'],
  锚定效应: ['矛定效应','毛定效应'], 从众效应: ['从重效应'],
  反事实: ['反事时'], 奥卡姆剃刀: ['奥卡姆替刀'], 囚徒困境: ['囚图困境'],
};
export function topicHints(context: string) {
  const words = context.split(/\s+/).filter(word => /^[一-龥]{3,12}$/.test(word));
  return [...new Set([...words, ...Object.keys(terms).filter(term => context.includes(term))])].slice(0, 16);
}

const typos: Record<string,string> = { '必需做到':'必须做到', '以经':'已经', '举个列子':'举个例子', '可见一班':'可见一斑', '再接再励':'再接再厉', '相辅相承':'相辅相成' };
export function proofread(source: string, context = '') {
  let text = source;
  const changes: string[] = [];
  function fix(from: string, to: string) {
    if (!text.includes(from) || from === to) return;
    text = text.split(from).join(to);
    changes.push(from + ' → ' + to);
  }
  for (const [term, variants] of Object.entries(terms)) {
    if (context.includes(term)) for (const variant of variants) fix(variant, term);
  }
  for (const [from,to] of Object.entries(typos)) fix(from,to);
  return { text, changes };
}

export function punctuateSpeech(input: string) {
  let text = input.trim().replace(/([\u4e00-\u9fff])\s+(?=[\u4e00-\u9fff])/g,'$1')
    .replace(/[，,]+/g,'，').replace(/，([。！？；])/g,'$1').replace(/([。！？；])，/g,'$1')
    .replace(/([^，。！？；：、\s])(?=而是|但是|不过|所以(?!然)|因此|而且|却没有|也就是说|换句话说)/g,'$1，')
    .replace(/([^，。！？；：、\s])(?=例如|比如说|举个例子|其次|最后一点|总之|综上所述)/g,'$1。')
    .replace(/(^|[。！？；，])(首先|其次|最后一点|例如|比如说|举个例子|总之|因此|综上所述)(?=[\u4e00-\u9fff])/g,'$1$2，')
    .replace(/([。！？])\1+/g,'$1').replace(/[，；]+$/,'');
  if (text && !/[。！？!?]$/.test(text)) text += /[吗呢]$/.test(text) ? '？' : '。';
  return text;
}

// 笔记与复盘按相同的分句判断，避免把试麦或第一句闲聊当成观点。
function clauses(text: string) {
  return punctuateSpeech(text).split(/(?<=[。！？!?；;])|\n|，(?=因为|所以(?!然)|因此|例如|比如|举个例子|但是|不过|首先|其次|总之|综上所述)/)
    .map(s => s.trim().replace(/^(?:嗯|呃|然后呢|怎么说呢)[， ]*/, '')).filter(Boolean);
}

function isClaim(part: string, topic: string, definition: string) {
  const line = part.replace(/[，、：\s]/g, '');
  if (/[?？]|[吗嘛呢][。！!；;]?$|^(?:例如|比如|举个例子|因为|原因是|首先|其次|最后一点|但是|不过|只有|除非|需要注意)/.test(line)) return false;
  const body = line.replace(/^(?:我认为|我觉得|我的观点是|我的判断是|我的结论是|结论是|所以(?!然)|因此|总之|综上所述)/, '').replace(/[。！!；;]+$/, '');
  if (body.length < 4 || /试麦|测试麦克风|听得[到见]|录得到|有杂音|不知道|没想好|不清楚|怎么说/.test(body)) return false;
  if (body === topic || !/(?:是|指的是|意味着|要求|强调|关注|关心|在于|要|应当|应该|必须|不能|可以|需要|取决于|影响|导致|使得|比.+更|有利于|支持|反对|值得).+/.test(body)) return false;
  if (!topic || body.includes(topic)) return true;
  // 允许换词复述，但单个常用词的重合不足以证明切题。
  const reference = `${topic} ${definition}`;
  const terms = new Set<string>();
  for (let i = 0; i < body.length - 1; i++) {
    const pair = body.slice(i, i + 2);
    if (/^[\u4e00-\u9fff]{2}$/.test(pair) && reference.includes(pair) && !/^(应该|可以|需要|我们|一个|是否|什么|就是|不是|因为|所以|如何|认为)$/.test(pair)) {
      terms.add(pair);
      i++;
    }
  }
  return terms.size >= 2;
}

export function findClaim(source: string, topic = '', definition = '') {
  return clauses(proofread(source, topic).text).findIndex(part => isClaim(part, topic, definition));
}

export function organizeNote(source: string, context = '', definition = '') {
  const { text, changes } = proofread(source, context);
  const groups = new Map<string,string[]>();
  const parts = clauses(text);
  if (!parts.some(part => isClaim(part, context, definition))) return '【原始记录】\n' + source;
  for (let part of parts) {
    const label = /^(例如|比如|举个例子)/.test(part) ? '例子' : /^(但是|不过|只有|除非|需要注意)/.test(part) ? '适用条件与限制' : isClaim(part, context, definition) ? '核心观点' : /^(因为|原因是|首先|其次|最后一点)/.test(part) ? '理由与要点' : '补充说明';
    part = part.replace(/^(?:因为(?!.*所以)|所以(?!然)|因此|例如|比如说|比如|举个例子|首先|其次|最后一点|总之|综上所述|我的观点是|我认为(?!是)|然后就是)[，： ]*(?=.{2})/,'').replace(/；$/,'。');
    if (!part) continue;
    const list = groups.get(label) ?? [];
    list.push(punctuateSpeech(part));
    groups.set(label,list);
  }
  const paragraphs: string[] = [];
  for (const label of ['核心观点','理由与要点','例子','适用条件与限制','补充说明']) {
    const items = groups.get(label);
    if (items) paragraphs.push('【'+label+'】\n'+items.map((v,i)=>items.length>1 ? (i+1)+'．'+v : v).join('\n'));
  }
  if (changes.length) paragraphs.push('【用词校对 · 请核对】\n'+changes.join('；'));
  return paragraphs.join('\n\n') || source;
}
