/** يقرأ الأرقام كما يكتبها الطالب: ٤٥٠٠ أو 4,500 أو (600) للخسارة */
export function parseNumber(text: string): number | undefined {
  let s = text
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0))
    .replace(/٫/g, '.')
    .replace(/[,،٬\s\u200e\u200f]/g, '')
    .replace(/[−–]/g, '-');
  let sign = 1;
  const wrapped = /^\((.+)\)$/.exec(s);
  if (wrapped) {
    s = wrapped[1];
    sign = -1;
  }
  if (!/^-?\d+(\.\d+)?$/.test(s)) return undefined;
  return sign * Number(s);
}

export const fmtNum = (n: number) => (Math.round(n * 100) / 100).toLocaleString('en-US');
