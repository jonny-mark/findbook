/**
 * 目录页的「页码」只是版式示意：按书名与条目序位算出来的一串稳定数字，
 * 每次打开都一样，但不对应真实页码——它只负责让这一页看起来像书。
 */
export function hashCode(text: string): number {
  let h = 7;
  for (let i = 0; i < text.length; i += 1) h = (h * 31 + text.charCodeAt(i)) % 99991;
  return h;
}

export function tocPageNumbers(seed: string, count: number): number[] {
  let state = hashCode(seed) || 13;
  const next = () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state;
  };
  let page = 1 + (next() % 5);
  return Array.from({ length: count }, (_, index) => {
    if (index > 0) page += 5 + (next() % 34);
    return page;
  });
}

/** 看起来像「卷/章/部」的行，排版时给一点分量 */
export const TOC_LEVEL_ONE =
  /^(卷|第[一二三四五六七八九十百零〇0-9]+[章节篇卷部回讲]|Part\s|Chapter\s|附录|后记|尾声|前言|序言|序$|导论|引言|楔子|索引)/;
