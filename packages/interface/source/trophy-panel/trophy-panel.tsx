import type { TrophyContent } from '@volt/world';
import { createMemo, Loading } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { Plaque } from '../plaque/plaque.tsx';

interface TrophyPanelProps {
  readonly trophy: TrophyContent;
  readonly building: BuildingControls;
  readonly onClose: () => void;
}

export const TrophyPanel = (props: TrophyPanelProps) => {
  const describer = createMemo(() => props.building.loadDescriber());
  return (
    <Panel title="Trophy" onClose={props.onClose}>
      <Plaque
        title={<Loading fallback="…">{describer()({ kind: 'floor', typeId: props.trophy.typeId }).title}</Loading>}
        text={props.trophy.text}
        date={props.trophy.date}
        name={props.trophy.winnerName}
      />
    </Panel>
  );
};
