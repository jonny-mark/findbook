export const site = {
  name: '灯下寻书',
  nameEn: 'LAMP & SHELF',
  /** 一句话定位，出现在标题与页脚 */
  tagline: '一座安静的私人书阁，替你把那本书找到。',
  intro:
    '这里不做书评，也不卖书。你告诉我想要的那本书长什么样，我在书架之间替你把它找出来，交到你手里。',
  nav: [
    { href: '/', label: '书阁' },
    { href: '/find', label: '委托寻书' },
    { href: '/orders', label: '我的委托' },
    { href: '/#留言', label: '馆内留言' },
  ],
  service: {
    replyHours: 12,
    openHours: '每天 09:00 – 24:00 接单',
    capacity: '同时在处理的委托不超过 15 单，满了会顺延',
  },
  stats: [
    { value: '4.99', unit: '元起', label: '一本书的寻书费用' },
    { value: '12', unit: '小时内', label: '首次答复的平均时间' },
    { value: '找不到', unit: '全额退', label: '确认无法找到即退款' },
  ],
  /** 页脚免责声明（用户要求原文保留） */
  disclaimer: {
    title: '免责声明',
    body:
      '费用不是卖书的费用，而是我帮用户找到它想要的电子书的劳动费用。',
    detail: [
      '本站仅提供「代为检索、比对、交付来源线索」的劳务服务，不销售、不发行、不传播任何图书的电子文件本身。',
      '交付内容为：可获取该书的正规渠道、馆藏线索、版本信息与比价建议；如你所在地区有合法获取途径，我会优先指向它。',
      '请读者自行确认获取与使用行为符合当地法律法规及版权要求。若委托无法完成，费用全额退还。',
    ],
  },
  contact: {
    email: 'hello@example.com',
    wechat: 'lamp_and_shelf',
    note: '邮件通常 12 小时内回；微信会稍慢一点，但都会看到。',
  },
  /** Twikoo 云函数地址。留空则留言区显示配置提示而不是报错。 */
  twikoo: {
    envId: process.env.NEXT_PUBLIC_TWIKOO_ENV_ID || '',
    /** 可填完整 URL（自建/CloudBase HTTP 访问路径），留空用官方 CDN */
    endpoint: process.env.NEXT_PUBLIC_TWIKOO_ENDPOINT || '',
  },
  icp: process.env.NEXT_PUBLIC_ICP || '',
} as const;

export const steps = [
  {
    no: '001',
    title: '告诉我它长什么样',
    body: '书名、书号、作者，或者只是一句「蓝色封面，讲一个男孩和一只狐狸」——都算线索。越具体，我找得越快。',
  },
  {
    no: '002',
    title: '确认报价，留一句话',
    body: '按本数自动计价，支付前你可以先留言：版本偏好、格式、交付方式、或者任何要提醒我的事。',
  },
  {
    no: '003',
    title: '我把它放到你手里',
    body: '找到后我按你留的联系方式交付；如果确实找不到，费用全额退还，并把已经排除的线索一并给你。',
  },
] as const;

export const hints = [
  { key: '书名', value: '含副标题、丛书名、原书名／英文名' },
  { key: '书号', value: 'ISBN、统一书号、豆瓣编号、出版社货号' },
  { key: '作者', value: '作者、译者、编者，哪怕是「一个日本作者」' },
  { key: '版本', value: '出版社、版次、年份、精装／平装、页数' },
  { key: '截图', value: '封面照片、目录页、书里某一段的截图' },
  { key: '记忆', value: '装帧颜色、开本大小、大概情节、在哪儿见过' },
] as const;
