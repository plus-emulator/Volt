import { type Component, Show } from 'solid-js';
import { AreaHiderPanel } from '../area-hider-panel/area-hider-panel.tsx';
import { BackdropPanel } from '../backdrop-panel/backdrop-panel.tsx';
import { BadgeDisplayPanel } from '../badge-display-panel/badge-display-panel.tsx';
import { createEngravingPanel } from '../engraving-panel/engraving-panel.tsx';
import { FigureGatePanel } from '../figure-gate-panel/figure-gate-panel.tsx';
import { MannequinPanel } from '../mannequin-panel/mannequin-panel.tsx';
import { MusicPanel } from '../music-panel/music-panel.tsx';
import { MysteryTrophyPanel } from '../mystery-trophy-panel/mystery-trophy-panel.tsx';
import { OneTimeUsePanel } from '../one-time-use-panel/one-time-use-panel.tsx';
import type { FurniturePanelContent, FurniturePanelTopic } from '../opened-furniture.ts';
import { PhotoPanel } from '../photo-panel/photo-panel.tsx';
import { RecolorPanel } from '../recolor-panel/recolor-panel.tsx';
import { RecyclerBoxPanel } from '../recycler-box-panel/recycler-box-panel.tsx';
import { ResolutionPlaque } from '../resolution-panel/resolution-plaque.tsx';
import { SeedPanel } from '../seed-panel/seed-panel.tsx';
import { StackHeightPanel } from '../stack-height-panel/stack-height-panel.tsx';
import { WalkHeightPanel } from '../stack-height-panel/walk-height-panel.tsx';
import { TeleporterPanel } from '../teleporter-panel/teleporter-panel.tsx';
import { TreatmentPanel } from '../treatment-panel/treatment-panel.tsx';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import type { HotelControls } from '../hotel-controls.ts';

const PANELS: Readonly<Record<FurniturePanelTopic, Component<FurniturePanelProps<keyof HotelControls>>>> = {
  areaHider: AreaHiderPanel,
  backdrop: BackdropPanel,
  badgeDisplay: BadgeDisplayPanel,
  figureGate: FigureGatePanel,
  mannequin: MannequinPanel,
  musicPlayer: MusicPanel,
  mysteryTrophy: MysteryTrophyPanel,
  oneTimeUse: OneTimeUsePanel,
  photo: PhotoPanel,
  recolorable: RecolorPanel,
  recyclerBox: RecyclerBoxPanel,
  resolution: ResolutionPlaque,
  seed: SeedPanel,
  stackHeight: StackHeightPanel,
  teleporterPair: TeleporterPanel,
  treatment: TreatmentPanel,
  walkHeight: WalkHeightPanel,
  engraving: createEngravingPanel('love'),
  skullEngraving: createEngravingPanel('skull'),
  wantedEngraving: createEngravingPanel('wanted'),
};

interface FurniturePanelsProps extends Omit<FurniturePanelProps<keyof HotelControls>, 'furnitureId' | 'topic'> {
  readonly content: FurniturePanelContent;
}

export const FurniturePanels = (props: FurniturePanelsProps) => (
  <Show when={PANELS[props.content.topic]} keyed>
    {(FurniturePanel) => (
      <FurniturePanel
        topic={props.content.topic}
        furnitureId={props.content.furnitureId}
        controls={props.controls}
        canBuild={props.canBuild}
        onClose={props.onClose}
      />
    )}
  </Show>
);
