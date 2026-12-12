/**
 * 书架上的样书。
 *
 * 封面不是外链图片，而是按每本书的气质单独排的「铅字封面」：
 * 换网络、被防盗链、图源失效都不会变形，也不必担心版权图片。
 * 如果你之后想换成真实封面，只要给某本书加 coverUrl（本地 /public 或 https 图链），
 * BookCover 组件会自动优先用真实封面，加载失败再退回铅字版。
 */

export type CoverDesign = 'classic' | 'band' | 'grid' | 'type';

export interface ShelfBook {
  /** 馆藏编号，书脊与封面上的小字 */
  code: string;
  title: string;
  subtitle?: string;
  titleEn?: string;
  author: string;
  year: string;
  category: '文学' | '历史' | '社科' | '科学' | '思想' | '诗歌';
  palette: { bg: string; bg2: string; ink: string; foil: string };
  design: CoverDesign;
  coverUrl?: string;
  note?: string;
}

export const shelfBooks: ShelfBook[] = [
  {
    code: 'A-0391',
    title: '百年孤独',
    titleEn: 'CIEN AÑOS DE SOLEDAD',
    author: '加西亚·马尔克斯',
    year: '1967',
    category: '文学',
    palette: { bg: '#1F3B38', bg2: '#122323', ink: '#EFE6D2', foil: '#C9A45C' },
    design: 'classic',
    note: '范晔 译 · 南海出版公司',
  },
  {
    code: 'A-0128',
    title: '活着',
    author: '余华',
    year: '1992',
    category: '文学',
    palette: { bg: '#6E2C28', bg2: '#3F1715', ink: '#F4E7CE', foil: '#D7B276' },
    design: 'type',
    note: '作家出版社 · 精装',
  },
  {
    code: 'S-0044',
    title: '三体',
    subtitle: '地球往事三部曲 之一',
    titleEn: 'THE THREE-BODY PROBLEM',
    author: '刘慈欣',
    year: '2008',
    category: '科学',
    palette: { bg: '#18222F', bg2: '#0B1119', ink: '#DCE6EE', foil: '#8AAFC1' },
    design: 'band',
    note: '重庆出版社',
  },
  {
    code: 'H-0210',
    title: '人类简史',
    subtitle: '从动物到上帝',
    author: '尤瓦尔·赫拉利',
    year: '2011',
    category: '历史',
    palette: { bg: '#C9A87A', bg2: '#A4814F', ink: '#2A2016', foil: '#6B4A28' },
    design: 'grid',
  },
  {
    code: 'E-0071',
    title: '置身事内',
    subtitle: '中国政府与经济发展',
    author: '兰小欢',
    year: '2021',
    category: '社科',
    palette: { bg: '#7C4A39', bg2: '#4E2A20', ink: '#F3E6D2', foil: '#CFA96F' },
    design: 'classic',
  },
  {
    code: 'H-0305',
    title: '万历十五年',
    titleEn: '1587, A YEAR OF NO SIGNIFICANCE',
    author: '黄仁宇',
    year: '1981',
    category: '历史',
    palette: { bg: '#8A6B2E', bg2: '#5C451A', ink: '#F6ECD3', foil: '#E0C084' },
    design: 'type',
  },
  {
    code: 'L-0019',
    title: '局外人',
    titleEn: "L'ÉTRANGER",
    author: '阿尔贝·加缪',
    year: '1942',
    category: '文学',
    palette: { bg: '#D3CCBC', bg2: '#B9B1A0', ink: '#231F19', foil: '#8C7A5C' },
    design: 'classic',
  },
  {
    code: 'T-0088',
    title: '通往奴役之路',
    author: '弗里德里希·哈耶克',
    year: '1944',
    category: '思想',
    palette: { bg: '#3A4A36', bg2: '#22301F', ink: '#ECE6D4', foil: '#B7A472' },
    design: 'band',
  },
  {
    code: 'S-0126',
    title: '数学之美',
    author: '吴军',
    year: '2012',
    category: '科学',
    palette: { bg: '#22395C', bg2: '#12203A', ink: '#E7ECF4', foil: '#9CB4D3' },
    design: 'grid',
  },
  {
    code: 'A-0462',
    title: '呼吸',
    subtitle: '科学幻想的九个故事',
    titleEn: 'EXHALATION',
    author: '特德·姜',
    year: '2019',
    category: '文学',
    palette: { bg: '#39434F', bg2: '#1F262E', ink: '#E9EDF1', foil: '#9FAEBE' },
    design: 'type',
  },
  {
    code: 'A-0153',
    title: '看不见的城市',
    titleEn: 'LE CITTÀ INVISIBILI',
    author: '伊塔洛·卡尔维诺',
    year: '1972',
    category: '文学',
    palette: { bg: '#4B3448', bg2: '#2B1C29', ink: '#F0E4EC', foil: '#C39AB3' },
    design: 'classic',
  },
  {
    code: 'H-0177',
    title: '枪炮、病菌与钢铁',
    author: '贾雷德·戴蒙德',
    year: '1997',
    category: '历史',
    palette: { bg: '#77582C', bg2: '#4A3418', ink: '#F5EBD5', foil: '#D4B57E' },
    design: 'grid',
  },
  {
    code: 'A-0233',
    title: '献给阿尔吉侬的花束',
    titleEn: 'FLOWERS FOR ALGERNON',
    author: '丹尼尔·凯斯',
    year: '1966',
    category: '文学',
    palette: { bg: '#46607A', bg2: '#28394B', ink: '#EDF1F6', foil: '#A9C0D4' },
    design: 'band',
  },
  {
    code: 'A-0067',
    title: '雪国',
    titleEn: 'ゆきぐに',
    author: '川端康成',
    year: '1948',
    category: '文学',
    palette: { bg: '#DDE2DC', bg2: '#BFC7BE', ink: '#232B26', foil: '#6E7D6C' },
    design: 'type',
  },
  {
    code: 'L-0141',
    title: '我与地坛',
    author: '史铁生',
    year: '2002',
    category: '文学',
    palette: { bg: '#55504A', bg2: '#332F2B', ink: '#F1EADF', foil: '#BFA98A' },
    design: 'classic',
  },
  {
    code: 'H-0251',
    title: '叫魂',
    subtitle: '1768 年中国妖术大恐慌',
    author: '孔飞力',
    year: '1990',
    category: '历史',
    palette: { bg: '#6B5637', bg2: '#3F311D', ink: '#F3EAD8', foil: '#C9AE7C' },
    design: 'grid',
  },
];

export const categories = ['全部', '文学', '历史', '社科', '思想', '科学'] as const;
