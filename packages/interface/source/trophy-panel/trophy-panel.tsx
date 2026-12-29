import type { TrophyContent } from '@volt/world';
import { createMemo } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import type { ContentsControls } from '../contents-controls.ts';
import { Plaque, type PlaqueMetal } from '../plaque/plaque.tsx';

interface TrophyPanelProps {
  readonly trophy: TrophyContent;
  readonly building: BuildingControls;
  readonly controls: ContentsControls;
}

const METALS_BY_COLOR: ReadonlyMap<number, PlaqueMetal> = new Map([
  [2, 'silver'],
  [3, 'bronze'],
]);

export const TrophyPanel = (props: TrophyPanelProps) => {
  const typeId = createMemo(() => props.trophy.typeId);
  const describer = createMemo(() => props.building.loadDescriber());
  const colorNumber = createMemo(() => props.controls.loadColorNumber(typeId()));
  return (
    <Plaque
      metal={METALS_BY_COLOR.get(colorNumber()) ?? 'gold'}
      title={describer()({ kind: 'floor', typeId: typeId() }).title}
      text={props.trophy.text}
      date={props.trophy.date}
      name={props.trophy.winnerName}
      onClose={props.controls.contents.close}
    />
  );
};
