import { readBadgeDisplay } from '@volt/world';
import { createEffect, createMemo, Loading } from 'solid-js';
import { listRarityWords } from '../badge-details/list-rarity-words.ts';
import { followFurniture } from '../follow-furniture.ts';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import { followSource } from '../follow-source.ts';
import { Plaque } from '../plaque/plaque.tsx';
import { useWindowTexts } from '../window-texts.tsx';

export const BadgeDisplayPanel = (props: FurniturePanelProps<'badges' | 'room'>) => {
  const readText = useWindowTexts();
  const furniture = followFurniture(props);
  const display = () => readBadgeDisplay(furniture());
  const { badges, commands } = props.controls.badges;
  const described = followSource(badges, (source) => source.described);
  const badge = () => (described()?.code === display().badgeCode ? described() : undefined);
  const describer = createMemo(() => props.controls.badges.loadDescriber());
  const engrave = (): string => {
    const { text, title } = describer()(display().badgeCode);
    return readText('badge.display.engraving.text', { badgename: title, badgedesc: `\n${text}` });
  };
  createEffect(() => display().badgeCode, commands.requestDescription);
  const describeRarity = (): readonly string[] => {
    const shown = badge();
    return shown ? [listRarityWords(shown, readText).join(' - ')] : [];
  };
  return (
    <Loading>
      <Plaque
        metal={badge()?.rarity === 'unique' ? 'gold' : 'silver'}
        rarity={badge()?.rarity}
        title={readText('widget.furni.badge_display.title')}
        text={[engrave(), ...describeRarity()].join('\n\n')}
        date={display().date}
        name={display().ownerName}
        onClose={props.onClose}
      />
    </Loading>
  );
};
