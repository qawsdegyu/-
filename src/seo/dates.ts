/** الأربعاء 30 كانون الأول 2026. تُكتب من أجزائها حتى لا تختلف الفواصل بين إصدار Node وآخر */
export function dayLabel(date: string, year = true) {
  const day = new Date(`${date}T00:00:00Z`);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('ar-JO-u-nu-latn', { ...options, timeZone: 'UTC' }).format(day);
  return [part({ weekday: 'long' }), day.getUTCDate(), part({ month: 'long' }), ...(year ? [day.getUTCFullYear()] : [])].join(' ');
}
