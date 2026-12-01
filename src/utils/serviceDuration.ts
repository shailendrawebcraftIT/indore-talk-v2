export const durationToMinutes = (dur: string): number => {
  if (!dur) return 30;
  const clean = dur.trim().toLowerCase();
  if (clean.includes('day')) {
    const days = parseFloat(clean);
    return isNaN(days) ? 0 : Math.round(days * 24 * 60);
  }
  if (clean.includes('hr')) {
    const floatVal = parseFloat(clean.replace(/[^0-9.]/g, ''));
    return isNaN(floatVal) ? 60 : Math.round(floatVal * 60);
  }
  const num = parseInt(clean.replace(/[^0-9]/g, ''), 10);
  return isNaN(num) ? 30 : num;
};

export const minutesToDurationLabel = (minutes?: number | string): string => {
  if (!minutes) return '';
  const num = Number(minutes);
  if (isNaN(num)) return String(minutes);
  if (num > 0 && num % 1440 === 0) {
    const days = num / 1440;
    return `${days} ${days === 1 ? 'day' : 'days'}`;
  }
  if (num < 60) return `${num}min`;
  if (num === 60) return '1 hr';
  if (num % 60 === 0) return `${num / 60} hrs`;
  return `${(num / 60).toFixed(1)} hrs`;
};

