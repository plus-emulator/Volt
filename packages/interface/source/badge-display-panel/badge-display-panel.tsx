import { readBadgeDisplay } from '@volt/world';
import { createMemo, Loading } from 'solid-js';
import { followFurniture } from '../follow-furniture.ts';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import { Plaque } from '../plaque/plaque.tsx';
import { useWindowTexts } from '../window-texts.tsx';

export const BadgeDisplayPanel = (props: FurniturePanelProps<'badges' | 'room'>) => {
  const readText = useWindowTexts();
  const furniture = followFurniture(props);
  const display = () => readBadgeDisplay(furniture());
  const describer = createMemo(() => props.controls.badges.loadDescriber());
  const engrave = (): string => {
    const { text, title } = describer()(display().badgeCode);
    return readText('badge.display.engraving.text', { badgename: title, badgedesc: `\n${text}` });
  };
  return (
    <Loading>
      <Plaque
        metal="silver"
        title={readText('widget.furni.badge_display.title')}
        text={engrave()}
        date={display().date}
        name={display().ownerName}
        onClose={props.onClose}
      />
    </Loading>
  );
};
