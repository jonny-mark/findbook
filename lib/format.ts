/** 纯格式化工具：不含任何 node: 依赖，客户端组件可安全引用。 */

export function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('zh-CN', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function maskContact(contact: {
  email?: string;
  wechat?: string;
  phone?: string;
}): string {
  if (contact.email) {
    const [name, domain] = contact.email.split('@');
    if (!domain) return contact.email;
    const head = name.slice(0, 2);
    return `${head}${'*'.repeat(Math.max(2, name.length - 2))}@${domain}`;
  }
  if (contact.wechat) {
    const value = contact.wechat;
    return value.length <= 2 ? value : `${value.slice(0, 2)}***`;
  }
  if (contact.phone) {
    const value = contact.phone.replace(/\s/g, '');
    return value.length >= 7 ? `${value.slice(0, 3)}****${value.slice(-3)}` : value;
  }
  return '未填写';
}
