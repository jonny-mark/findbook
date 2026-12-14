/**
 * 内置馆藏库（离线可用的样例书目）。
 *
 * 用途：初步搜索在没有外网 / 外部 API 被限流时，仍然能返回一条完整的书目记录
 * （封面、作者、出版社、ISBN、目录）。元数据为示例编排，接正式数据源后以真实接口为准。
 */

export type CatalogCategory = '文学' | '艺术' | '古典' | '诗歌' | '数学' | '历史' | '哲学';

export interface CatalogBook {
  id: string;
  title: string;
  subtitle?: string;
  authors: string[];
  publisher: string;
  year: string;
  isbn: string;
  pages?: number;
  language: string;
  categories: CatalogCategory[];
  /** 目录预览（示例编排） */
  toc: string[];
  summary: string;
  palette: { bg: string; bg2: string; ink: string; foil: string };
  design: 'classic' | 'band' | 'grid' | 'type';
  /** 公版全本来源 */
  pd?: { label: string; url: string };
}

const p = {
  forest: { bg: '#1F3B38', bg2: '#122323', ink: '#EFE6D2', foil: '#C9A45C' },
  wine: { bg: '#6E2C28', bg2: '#3F1715', ink: '#F4E7CE', foil: '#D7B276' },
  night: { bg: '#18222F', bg2: '#0B1119', ink: '#DCE6EE', foil: '#8AAFC1' },
  sand: { bg: '#C9A87A', bg2: '#A4814F', ink: '#2A2016', foil: '#6B4A28' },
  clay: { bg: '#7C4A39', bg2: '#4E2A20', ink: '#F3E6D2', foil: '#CFA96F' },
  ochre: { bg: '#8A6B2E', bg2: '#5C451A', ink: '#F6ECD3', foil: '#E0C084' },
  bone: { bg: '#D3CCBC', bg2: '#B9B1A0', ink: '#231F19', foil: '#8C7A5C' },
  olive: { bg: '#3A4A36', bg2: '#22301F', ink: '#ECE6D4', foil: '#B7A472' },
  indigo: { bg: '#22395C', bg2: '#12203A', ink: '#E7ECF4', foil: '#9CB4D3' },
  slate: { bg: '#39434F', bg2: '#1F262E', ink: '#E9EDF1', foil: '#9FAEBE' },
  plum: { bg: '#4B3448', bg2: '#2B1C29', ink: '#F0E4EC', foil: '#C39AB3' },
  bronze: { bg: '#6B5637', bg2: '#3F311D', ink: '#F3EAD8', foil: '#C9AE7C' },
  ice: { bg: '#DDE2DC', bg2: '#BFC7BE', ink: '#232B26', foil: '#6E7D6C' },
  ash: { bg: '#55504A', bg2: '#332F2B', ink: '#F1EADF', foil: '#BFA98A' },
  teal: { bg: '#28434B', bg2: '#16292F', ink: '#E6EFEF', foil: '#9CBCBE' },
  rust: { bg: '#8A4A2C', bg2: '#562A17', ink: '#FAEAD6', foil: '#DCAE7C' },
} as const;

function mk(b: Omit<CatalogBook, 'language'> & { language?: string }): CatalogBook {
  return { language: '中文', ...b };
}

export const catalog: CatalogBook[] = [
  // ── 文学（外国 · 不常见） ─────────────────────────
  mk({
    id: 'pedro-paramo',
    title: '佩德罗·巴拉莫',
    authors: ['胡安·鲁尔福'],
    publisher: '译林出版社',
    year: '2011',
    isbn: '9787544706377',
    pages: 175,
    categories: ['文学'],
    palette: p.clay,
    design: 'classic',
    toc: ['一 · 我来科马拉找我父亲', '二 · 佩德罗·巴拉莫', '三 · 苏萨娜·圣胡安', '四 · 半个月亮下的村子', '五 · 那些没有声音的人', '六 · 多洛雷斯妈妈的记忆', '七 · 雷德里亚神父的忏悔', '八 · 婚礼与死亡的夜晚', '九 · 米盖尔之死', '十 · 回声与尘土'],
    summary: '一个儿子回到母亲口中的故乡，发现村子里的人都已经死了。马尔克斯说他把这本书倒着背了下来。',
  }),
  mk({
    id: 'miguel-street',
    title: '米格尔街',
    authors: ['V.S.奈保尔'],
    publisher: '南海出版公司',
    year: '2013',
    isbn: '9787544265679',
    pages: 246,
    categories: ['文学'],
    palette: p.sand,
    design: 'band',
    toc: ['一 · 布拉姆利的花园', '二 · 胆小鬼哈特', '三 · 曼曼的树', '四 · 布莱克·华兹华斯', '五 · 乔治与苹果', '六 · 电力角', '七 · 绿色的鸟', '八 · 我怎样离开米格尔街'],
    summary: '一条街上的十七个人，一人一个故事。' ,
  }),
  mk({
    id: 'crocodile-street',
    title: '鳄鱼街',
    subtitle: '布鲁诺·舒尔茨小说全集',
    authors: ['布鲁诺·舒尔茨'],
    publisher: '广西师范大学出版社',
    year: '2018',
    isbn: '9787559802604',
    pages: 420,
    categories: ['文学'],
    palette: p.plum,
    design: 'type',
    toc: ['八月', '显形', '鸟', '尾巴', '蟑螂', '风', '黑夜', '父亲最后一次逃亡', '死季', '沙漏下的疗养院', '孤独'],
    summary: '一个父亲不断变成蟑螂、鸟和螃蟹的世界，波兰语散文里最不肯讲道理的那一支。',
  }),
  mk({
    id: 'tartar-desert',
    title: '鞑靼人的沙漠',
    authors: ['迪诺·布扎蒂'],
    publisher: '上海译文出版社',
    year: '2019',
    isbn: '9787532779087',
    pages: 258,
    categories: ['文学'],
    palette: p.ochre,
    design: 'grid',
    toc: ['一 · 被派往巴斯蒂亚尼堡', '二 · 那扇永远不来敌人的窗', '三 · 他学会了辨认沙丘', '四 · 城墙上的月亮', '五 · 远方的朋友', '六 · 一场虚假的警报', '七 · 三十年', '八 · 最后一晚'],
    summary: '一个军官在要塞里等了一辈子一场不会来的战争。等待本身成了这部小说的主角。',
  }),
  mk({
    id: 'we-zamyatin',
    title: '我们',
    authors: ['叶夫根尼·扎米亚京'],
    publisher: '译林出版社',
    year: '2013',
    isbn: '9787544735599',
    pages: 238,
    categories: ['文学'],
    palette: p.night,
    design: 'classic',
    toc: ['记录一 · 最英明的线', '记录三 · 睡不着的夜', '记录六 · 不合时宜的一天', '记录十一 · 没有数字的人', '记录十四 · 我看见了天空', '记录二十 · 玻璃之外', '记录二十八 · 一小时中的一辈子', '记录三十三 · 墙', '记录四十 · 事实如此'],
    summary: '《1984》和《美丽新世界》之前的那本反乌托邦，用玻璃城与统一时间表写了一整部。',
  }),
  mk({
    id: 'good-soldier-svejk',
    title: '好兵帅克',
    authors: ['雅罗斯拉夫·哈谢克'],
    publisher: '人民文学出版社',
    year: '2016',
    isbn: '9787020115105',
    pages: 890,
    categories: ['文学'],
    palette: p.rust,
    design: 'type',
    toc: ['第一卷 · 在后方', '第二卷 · 布拉格街头', '第三卷 · 前线', '第四卷 · 继续往前走', '附 · 作者年表与版本说明'],
    summary: '一个看起来什么都不会的士兵，用胡言乱语把整个帝国拖下了水。',
  }),
  mk({
    id: 'onyegin',
    title: '叶甫盖尼·奥涅金',
    authors: ['亚历山大·普希金'],
    publisher: '人民文学出版社',
    year: '2004',
    isbn: '9787020046645',
    pages: 320,
    categories: ['诗歌', '文学'],
    palette: p.forest,
    design: 'classic',
    toc: ['第一章 · 无聊的青年', '第二章 · 达吉雅娜的信', '第三章 · 多余人', '第四章 · 决斗', '第五章 · 多年以后', '第六章 · 莫斯科的舞会', '第七章 · 重逢与拒绝', '第八章 · 他最后的告白'],
    summary: '俄语诗体小说的开山之作，一整部小说写在十四行诗的节奏里。',
  }),

  // ── 艺术 ──────────────────────────────────────
  mk({
    id: 'story-of-art',
    title: '艺术的故事',
    authors: ['E.H.贡布里希'],
    publisher: '广西美术出版社',
    year: '2008',
    isbn: '9787807463716',
    pages: 688,
    categories: ['艺术'],
    palette: p.bone,
    design: 'grid',
    toc: ['一 · 论艺术和艺术家', '二 · 奇特的起源', '三 · 永恒的敌人', '五 · 自然的魔力（希腊）', '六 · 跨过卢比孔河', '十二 · 教堂的凯旋', '十七 · 理性的时代', '十八 · 启蒙与革命', '二十五 · 走向现代', '结束语 · 艺术与风格'],
    summary: '没有晦涩术语的美术史：从洞穴壁画讲到二十世纪，谁读都不会被落下。',
  }),
  mk({
    id: 'techniques-of-the-observer',
    title: '观察者的技术',
    subtitle: '论十九世纪的视觉与现代化',
    authors: ['乔纳森·克拉里'],
    publisher: '华东师范大学出版社',
    year: '2017',
    isbn: '9787567574267',
    pages: 236,
    categories: ['艺术', '哲学'],
    palette: p.slate,
    design: 'band',
    toc: ['一 · 视觉的解体', '二 · 风景与身体', '三 · 立体视镜', '四 · 时间与摄影', '五 · 观察者的位置', '后记 · 看的技术'],
    summary: '视觉不是天生的，是被十九世纪的机器与制度训练出来的。工艺美术与哲学在这里碰头。',
  }),
  mk({
    id: 'form-problem',
    title: '造型艺术中的形式问题',
    authors: ['阿道夫·希尔德布兰德'],
    publisher: '商务印书馆',
    year: '2019',
    isbn: '9787100173144',
    pages: 190,
    categories: ['艺术'],
    palette: p.ice,
    design: 'classic',
    toc: ['一 · 视觉与运动', '二 · 形式与空间', '三 · 浮雕的原则', '四 · 雕塑与绘画的分界', '五 · 形式的观念'],
    summary: '一本短书，把「我们到底怎么看见一个形体」讲到了骨头里。',
  }),

  // ── 古典 ──────────────────────────────────────
  mk({
    id: 'republic',
    title: '理想国',
    authors: ['柏拉图'],
    publisher: '商务印书馆',
    year: '1986',
    isbn: '9787100011361',
    pages: 480,
    categories: ['古典', '哲学'],
    palette: p.bronze,
    design: 'classic',
    toc: ['卷一 · 什么是正义', '卷二 · 城邦的起源', '卷三 · 教育的两面', '卷四 · 城邦的三个部分', '卷五 · 哲学王', '卷六 · 善的理念', '卷七 · 洞穴与光明', '卷八 · 四种政体', '卷九 · 暴政', '卷十 · 诗与摹仿'],
    summary: '柏拉图最重要的对话，一场关于正义、教育、政体与真相的长谈。',
    pd: { label: 'Internet Archive 公版全本', url: 'https://archive.org/details/republic00platuoft' },
  }),
  mk({
    id: 'elements',
    title: '几何原本',
    authors: ['欧几里得'],
    publisher: '商务印书馆',
    year: '2020',
    isbn: '9787100190349',
    pages: 960,
    categories: ['古典', '数学'],
    palette: p.indigo,
    design: 'grid',
    toc: ['第一卷 · 点线面与二十三条定义', '第二卷 · 五条公设', '第三卷 · 圆与弦', '第四卷 · 内接多边形', '第五卷 · 比例论', '第六卷 · 相似形', '第七卷 · 数的基本概念', '第九卷 · 无穷多的素数', '第十卷 · 无理量', '第十三卷 · 五种正多面体'],
    summary: '两千年来的逻辑样板：把「显然」逼成「必须证明」，再把证明排成一条链。',
    pd: { label: 'Internet Archive 公版全本', url: 'https://archive.org/details/euclidselement00eucl' },
  }),
  mk({
    id: 'wenxin-diaolong',
    title: '文心雕龙',
    authors: ['刘勰'],
    publisher: '中华书局',
    year: '2012',
    isbn: '9787101088406',
    pages: 460,
    categories: ['古典'],
    palette: p.forest,
    design: 'type',
    toc: ['原道', '徵圣', '宗经', '辨骚', '明诗', '乐府', '诠赋', '杂文', '神思', '体性', '风骨', '通变', '时序', '物色', '知音'],
    summary: '中国文学批评里最完整的一部体系书，五十篇，从「文之枢纽」讲到「时序」与「知音」。',
    pd: { label: '中国哲学书电子化计划', url: 'https://ctext.org/wenxin-diaolong/zh' },
  }),
  mk({
    id: 'shishuo-xinyu',
    title: '世说新语',
    authors: ['刘义庆'],
    publisher: '中华书局',
    year: '2011',
    isbn: '9787101080166',
    pages: 640,
    categories: ['古典'],
    palette: p.ash,
    design: 'classic',
    toc: ['德行第一', '言语第二', '政事第三', '文学第四', '方正第五', '雅量第六', '识鉴第七', '赏誉第八', '品藻第九', '任诞第二十三', '简傲第二十四', '排调第二十五'],
    summary: '魏晋人物的碎语与风度，一千多条小故事，把「人」写得比历史鲜活。',
    pd: { label: '中国哲学书电子化计划', url: 'https://ctext.org/shi-shuo-xin-yu/zh' },
  }),

  // ── 诗歌 ──────────────────────────────────────
  mk({
    id: 'duino-elegies',
    title: '杜伊诺哀歌',
    authors: ['赖内·玛利亚·里尔克'],
    publisher: '同济大学出版社',
    year: '2009',
    isbn: '9787560839676',
    pages: 180,
    categories: ['诗歌'],
    palette: p.teal,
    design: 'classic',
    toc: ['第一哀歌 · 天使与呼唤', '第二哀歌 · 少女与镜像', '第三哀歌 · 身体的羞怯', '第四哀歌 · 舞者与绳', '第五哀歌 · 流浪的杂技人', '第六哀歌 · 英雄与少年', '第七哀歌 · 春天与存在', '第八哀歌 · 向前的生物', '第九哀歌 · 为何是此地', '第十哀歌 · 悲恸之城', '附 · 里尔克手记'],
    summary: '十首哀歌，十年写成。里尔克最完整的一次关于天使、死亡与爱的独白。',
  }),
  mk({
    id: 'waste-land',
    title: '荒原',
    authors: ['T.S.艾略特'],
    publisher: '上海译文出版社',
    year: '2012',
    isbn: '9787532758924',
    pages: 160,
    categories: ['诗歌'],
    palette: p.slate,
    design: 'type',
    toc: ['一 · 死者的葬仪', '二 · 对弈', '三 · 火诫', '四 · 水里的死亡', '五 · 雷霆的话', '附 · 艾略特注'],
    summary: '二十世纪最重的一首现代诗，四百多行里塞进了一整个文明的废墟。',
  }),
  mk({
    id: 'tangshi-biecai',
    title: '唐诗别裁集',
    authors: ['沈德潜'],
    publisher: '上海古籍出版社',
    year: '2013',
    isbn: '9787532534655',
    pages: 720,
    categories: ['诗歌', '古典'],
    palette: p.bone,
    design: 'grid',
    toc: ['卷之一 · 五言古诗', '卷之二 · 五言古诗', '卷之五 · 七言古诗', '卷之八 · 五言律诗', '卷之十 · 七言律诗', '卷之十二 · 七言律诗', '卷之十六 · 五言绝句', '卷之十九 · 五言绝句', '卷之二十 · 七言绝句', '附 · 诗人小传'],
    summary: '清人沈德潜的唐诗选本，选得比《唐诗三百首》狠，注得也细。',
    pd: { label: '中国哲学书电子化计划', url: 'https://ctext.org/wiki.pl?if=gb&res=394' },
  }),
  mk({
    id: 'dylan-lyrics',
    title: '鲍勃·迪伦诗歌集',
    subtitle: '1961—2012',
    authors: ['鲍勃·迪伦'],
    publisher: '广西师范大学出版社',
    year: '2017',
    isbn: '9787549597953',
    pages: 960,
    categories: ['诗歌', '文学'],
    palette: p.night,
    design: 'band',
    toc: ['卷 1 · 暴雨将至', '卷 2 · 像一块滚石', '卷 3 · 沿着瞭望塔', '卷 4 · 时代在变', '卷 5 · 最末一班车', '卷 6 · 一切都会好', '索引 · 歌名与专辑'],
    summary: '诺奖之后的中文版全集，歌词按专辑顺序排，附英文原文。',
  }),

  // ── 数学 ──────────────────────────────────────
  mk({
    id: 'loss-of-certainty',
    title: '数学：确定性的丧失',
    authors: ['M.克莱因'],
    publisher: '湖南科学技术出版社',
    year: '2007',
    isbn: '9787535732774',
    pages: 480,
    categories: ['数学'],
    palette: p.olive,
    design: 'grid',
    toc: ['一 · 数学的起源', '三 · 欧几里得的体系', '四 · 微积分与极限', '七 · 解析几何与代数', '九 · 非欧几何的冲击', '十一 · 无穷的性质', '十三 · 布尔代数与逻辑', '十四 · 集合论的裂缝', '十七 · 哥德尔不完备', '二十 · 数学是什么'],
    summary: '讲清楚一件让人睡不着的往事：数学家曾经以为自己在写永恒真理，后来发现那只是一个更漂亮的故事。',
  }),
  mk({
    id: 'apology-mathematician',
    title: '一个数学家的辩白',
    authors: ['G.H.哈代'],
    publisher: '大连理工大学出版社',
    year: '2014',
    isbn: '9787561190318',
    pages: 120,
    categories: ['数学'],
    palette: p.indigo,
    design: 'classic',
    toc: ['一 · 数学家的谦卑', '二 · 美与证明', '三 · 真实与无用', '四 · 哈代与哈代式', '五 · 一个无用的职业'],
    summary: '一位数学家给自己的一生做的辩护：无用，所以纯粹。',
  }),
  mk({
    id: 'prime-obsession',
    title: '素数之恋',
    subtitle: '黎曼猜想与数学中最伟大的问题',
    authors: ['约翰·德比希尔'],
    publisher: '上海科技教育出版社',
    year: '2012',
    isbn: '9787542851191',
    pages: 380,
    categories: ['数学'],
    palette: p.plum,
    design: 'band',
    toc: ['一 · 素数的第一课', '二 · 谁握有世界的钥匙', '四 · 欧拉的金钥匙', '六 · 黎曼的一页纸', '七 · 猜想的诞生（1859）', '九 · 零点与证明', '十一 · 计算的时代', '十三 · 一百五十年之后', '十五 · 还没被回答的那句话'],
    summary: '一本能把黎曼猜想讲到夜里两点还不想睡的书，附完整公式推导两条路线。',
  }),
  mk({
    id: 'how-to-solve-it',
    title: '怎样解题',
    subtitle: '数学思维的新方法',
    authors: ['G.波利亚'],
    publisher: '上海科技教育出版社',
    year: '2007',
    isbn: '9787542840003',
    pages: 340,
    categories: ['数学'],
    palette: p.sand,
    design: 'grid',
    toc: ['一 · 在教室中', '二 · 怎样解题：四个步骤', '三 · 探索的规则', '四 · 逆向工作', '五 · 辅助问题', '六 · 人怎样学会解题'],
    summary: '从「理解题目」到「回顾」，四步话术型方法，教解题也教教人解题。',
  }),

  // ── 历史 ──────────────────────────────────────
  mk({
    id: 'soulstealers',
    title: '叫魂',
    subtitle: '1768 年中国妖术大恐慌',
    authors: ['孔飞力'],
    publisher: '生活·读书·新知三联书店',
    year: '2012',
    isbn: '9787108040152',
    pages: 420,
    categories: ['历史'],
    palette: p.bronze,
    design: 'grid',
    toc: ['一 · 盛世与妖术', '二 · 笔画的魔力', '三 · 作为事件的妖术', '四 · 官员的处境', '五 · 弘历的焦虑', '六 · 官僚的挣扎', '七 · 妖术的终结', '九 · 尾声与档案'],
    summary: '用一桩持续十个月的妖术恐慌，写透乾隆朝的官僚机器与皇帝的心思。',
  }),
  mk({
    id: 'no-significance',
    title: '万历十五年',
    authors: ['黄仁宇'],
    publisher: '生活·读书·新知三联书店',
    year: '1997',
    isbn: '9787108009821',
    pages: 300,
    categories: ['历史'],
    palette: p.ochre,
    design: 'type',
    toc: ['一 · 万历皇帝', '二 · 首辅申时行', '三 · 张居正', '四 · 活着的祖宗', '五 · 海瑞', '六 · 戚继光', '七 · 李贽', '后记 · 我的大历史观'],
    summary: '「公元 1587 年，在中国为明万历十五年，论岁月，实为平平淡淡的一年。」然后一切都在这一年定型。',
  }),
];

export function catalogById(id: string): CatalogBook | undefined {
  return catalog.find((b) => b.id === id);
}

export function catalogSearch(query: string): CatalogBook[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const tokens = q.split(/[\s,，·]+/).filter(Boolean);
  return catalog
    .map((book) => {
      const haystack = [
        book.title,
        book.subtitle,
        ...book.authors,
        book.publisher,
        book.isbn,
        book.year,
        ...book.categories,
        book.summary,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      let score = 0;
      for (const token of tokens) {
        if (book.title.toLowerCase().includes(token)) score += 12;
        else if (book.authors.some((a) => a.toLowerCase().includes(token))) score += 8;
        else if (book.isbn.replace(/-/g, '') === token.replace(/-/g, '')) score += 20;
        else if (haystack.includes(token)) score += 4;
      }
      return { book, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.book);
}

export const catalogCategories = ['全部', '文学', '艺术', '古典', '诗歌', '数学', '历史', '哲学'] as const;
