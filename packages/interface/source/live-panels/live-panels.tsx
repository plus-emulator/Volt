import type { LiveContent, LiveTopic } from '@volt/world';
import type { Component } from 'solid-js';
import { dynamic } from '@solidjs/web';
import { AreaHiderPanel } from '../area-hider-panel/area-hider-panel.tsx';
import { BackdropPanel } from '../backdrop-panel/backdrop-panel.tsx';
import { BadgeDisplayPanel } from '../badge-display-panel/badge-display-panel.tsx';
import { createEngravingPanel } from '../engraving-panel/engraving-panel.tsx';
import { FigureGatePanel } from '../figure-gate-panel/figure-gate-panel.tsx';
import { MannequinPanel } from '../mannequin-panel/mannequin-panel.tsx';
import { MusicPanel } from '../music-panel/music-panel.tsx';
import { OneTimeUsePanel } from '../one-time-use-panel/one-time-use-panel.tsx';
import { PhotoPanel } from '../photo-panel/photo-panel.tsx';
import { RecolorPanel } from '../recolor-panel/recolor-panel.tsx';
import { RecyclerBoxPanel } from '../recycler-box-panel/recycler-box-panel.tsx';
import { SeedPanel } from '../seed-panel/seed-panel.tsx';
import { StackHeightPanel } from '../stack-height-panel/stack-height-panel.tsx';
import { WalkHeightPanel } from '../stack-height-panel/walk-height-panel.tsx';
import { createTreatmentPanel } from '../treatment-panel/treatment-panel.tsx';
import type { LivePanelProps } from './live-panel-props.ts';

const PANELS: Readonly<Record<LiveTopic, Component<LivePanelProps>>> = {
  areaHider: AreaHiderPanel,
  backdrop: BackdropPanel,
  badgeDisplay: BadgeDisplayPanel,
  figureGate: FigureGatePanel,
  mannequin: MannequinPanel,
  musicPlayer: MusicPanel,
  oneTimeUse: OneTimeUsePanel,
  photo: PhotoPanel,
  recolorable: RecolorPanel,
  recyclerBox: RecyclerBoxPanel,
  seed: SeedPanel,
  stackHeight: StackHeightPanel,
  walkHeight: WalkHeightPanel,
  engraving: createEngravingPanel('love'),
  skullEngraving: createEngravingPanel('skull'),
  wantedEngraving: createEngravingPanel('wanted'),
  coat: createTreatmentPanel('coat'),
  hairstyle: createTreatmentPanel('hairstyle'),
  hairDye: createTreatmentPanel('hairDye'),
  saddle: createTreatmentPanel('saddle'),
  revived: createTreatmentPanel('revived'),
  rebred: createTreatmentPanel('rebred'),
  fertilised: createTreatmentPanel('fertilised'),
};

interface LivePanelsProps extends Omit<LivePanelProps, 'furnitureId' | 'topic'> {
  readonly content: LiveContent;
}

export const LivePanels = (props: LivePanelsProps) => {
  const LivePanel = dynamic(() => PANELS[props.content.topic]);
  return (
    <LivePanel
      topic={props.content.topic}
      furnitureId={props.content.furnitureId}
      controls={props.controls}
      canBuild={props.canBuild}
      onClose={props.onClose}
    />
  );
};
