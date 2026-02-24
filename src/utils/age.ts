const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

export function calculateAge(birthday: string): number {
  const birthDate = new Date(birthday);
  const today = new Date();

  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  return age;
}

export function getAgeGroup(age: number): 'toddler' | 'kid' | 'preteen' {
  if (age < 4) {
    return 'toddler';
  } else if (age < 8) {
    return 'kid';
  } else {
    return 'preteen';
  }
}

export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}月${d.getDate()}日 星期${WEEKDAYS[d.getDay()]}`;
}

export function getMoodColor(moodEmoji?: string): { main: string; light: string; dark: string } {
  const colors = {
    green: { main: '#22C55E', light: '#DCFCE7', dark: '#16A34A' },
    blue: { main: '#3B82F6', light: '#DBEAFE', dark: '#1D4ED8' },
    purple: { main: '#A855F7', light: '#F3E8FF', dark: '#7E22CE' },
    orange: { main: '#F97316', light: '#FFEDD5', dark: '#C2410C' },
  };
  const colorOrder = ['green', 'blue', 'purple', 'orange'];
  const index = Math.abs((moodEmoji?.charCodeAt(0) || 0) % 4);
  return colors[colorOrder[index] as keyof typeof colors] || colors.green;
}

export function getMoodLabel(moodEmoji?: string): string {
  const labels: Record<string, string> = {
    '😊': '开心',
    '😢': '难过',
    '😠': '生气',
    '😨': '害怕',
    '🤩': '超棒',
    '😌': '平静',
  };
  return labels[moodEmoji || ''] || '开心';
}
