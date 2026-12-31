import type { SelectOption } from '../select-field/select-field.tsx';
import { isHolidaySeason, STORED_STYLES, USUAL_STYLE } from '../wired-styles.ts';
import type { WiredTextReader } from '../wired-texts.tsx';

const nameStyle = (style: string): string => `${style.charAt(0).toUpperCase()}${style.slice(1)}`;

export const listWiredStyles = (text: WiredTextReader): readonly SelectOption<string>[] => {
  const usualName = nameStyle(isHolidaySeason(new Date()) ? 'holidays' : 'midnight');
  return [
    { value: USUAL_STYLE, title: text('wiredmenu.settings.preferences.wired_style.default', { name: usualName }) },
    ...STORED_STYLES.map(({ stored, style }) => ({ value: stored, title: nameStyle(style) })),
  ];
};
