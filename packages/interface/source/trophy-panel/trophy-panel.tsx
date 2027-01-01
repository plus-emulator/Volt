import { createMemo } from 'solid-js';
import type { ContentsControls } from '../contents-controls.ts';
import type { TrophyContent } from '../opened-furniture.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { Plaque, type PlaqueMetal } from '../plaque/plaque.tsx';

interface TrophyPanelProps {
  readonly trophy: TrophyContent;
  readonly controls: ContentsControls;
}

const METALS_BY_COLOR: ReadonlyMap<number, PlaqueMetal> = new Map([
  [2, 'silver'],
  [3, 'bronze'],
]);

export const TrophyPanel = (props: TrophyPanelProps) => {
  const readText = useWindowTexts();
  const colorNumber = createMemo(() => props.controls.loadColorNumber(props.trophy.typeId));
  return (
    <Plaque
      metal={METALS_BY_COLOR.get(colorNumber()) ?? 'gold'}
      title={readText('widget.furni.trophy.title')}
      text={props.trophy.text}
      date={props.trophy.date}
      name={props.trophy.winnerName}
      onClose={props.controls.close}
    />
  );
};
