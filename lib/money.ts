/** 金额工具：一律以「分」为整数存储 */
export function yuan(cents: number): string {
  return (cents / 100).toFixed(2);
}

export function yuanLabel(cents: number): string {
  return `¥${yuan(cents)}`;
}
