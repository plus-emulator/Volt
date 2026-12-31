import type { SelectOption } from '../select-field/select-field.tsx';
import type { WiredTextReader } from '../wired-texts.tsx';

const USUAL_STYLE = '';
const WIRED_STYLES = ['light', 'dark', 'midnight', 'twilight', 'forest', 'rose', 'frost', 'crimson'];
const DECEMBER = 11;
const LAST_HOLIDAY = 6;

const isHolidaySeason = (today: Date): boolean =>
  today.getUTCMonth() === DECEMBER || (today.getUTCMonth() === 0 && today.getUTCDate() <= LAST_HOLIDAY);

const nameStyle = (style: string): string => `${style.charAt(0).toUpperCase()}${style.slice(1)}`;

export const listWiredStyles = (text: WiredTextReader): readonly SelectOption<string>[] => {
  const usualName = nameStyle(isHolidaySeason(new Date()) ? 'holidays' : 'midnight');
  return [
    { value: USUAL_STYLE, title: text('wiredmenu.settings.preferences.wired_style.default', { name: usualName }) },
    ...WIRED_STYLES.map((style) => ({ value: style, title: nameStyle(style) })),
  ];
};
