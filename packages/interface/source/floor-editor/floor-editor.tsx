import {
  type FloorPlanDraft,
  listAreaTiles,
  type Player,
  type Room,
  type TileArea,
  trimPlan,
  writeTileKey,
} from '@volt/world';
import { createMemo, createSignal, createUniqueId, onSettled } from 'solid-js';
import type { FloorPreviewOpener } from '../floor-preview.ts';
import { followSource } from '../follow-source.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { BrushBar } from './brush-bar.tsx';
import { findOccupiedKeys, type FloorBrush, paintDraft } from './floor-brush.ts';
import styles from './floor-editor.module.css';
import { FloorMapField } from './floor-map-field.tsx';
import { FloorStage } from './floor-stage.tsx';
import { PlanFields } from './plan-fields.tsx';

interface FloorEditorProps {
  readonly controls: OwnershipControls;
  readonly openFloorPreview: FloorPreviewOpener;
  readonly player: Player;
  readonly room: Room;
  readonly onClose: () => void;
}

const UNKNOWN_ENTRY_TILE = { x: 0, y: 0, rotation: 2 };

const readDraft = ({ appearance, entryTile, floorPlan }: Room): FloorPlanDraft => ({
  plan: trimPlan(floorPlan),
  entryTile: entryTile ?? UNKNOWN_ENTRY_TILE,
  wallThickness: appearance.wallThickness,
  floorThickness: appearance.floorThickness,
});

const EDITOR_RULES: WindowRules = {
  size: [662, 600],
  place: 'center',
  margins: [33, 0, 0],
  resize: { width: [662, 1380], height: [600, 900] },
};

export const FloorEditor = (props: FloorEditorProps) => {
  loadPanelArt('floor-editor');
  const hintId = createUniqueId();
  const [draft, setDraft] = createSignal(readDraft(props.room));
  const [brush, setBrush] = createSignal<FloorBrush>({ kind: 'draw', height: 0 });
  const isClubMember = followSource(props.player, (player) => player.isClubMember);
  const occupiedTiles = followSource(props.controls.ownership, (ownership) => ownership.occupiedTiles);
  const occupiedKeys = createMemo(() => findOccupiedKeys(occupiedTiles() ?? []));
  const hasDoorOnFloor = () => draft().plan.heightAt(draft().entryTile) !== undefined;
  const change = (part: Partial<FloorPlanDraft>): void => {
    setDraft((previous) => ({ ...previous, ...part }));
  };
  const paint = (area: TileArea): void => {
    const tiles = listAreaTiles(area);
    const freeTiles = brush().kind === 'door' ? tiles : tiles.filter((tile) => !occupiedKeys().has(writeTileKey(tile)));
    setDraft((previous) => paintDraft(previous, brush(), freeTiles));
  };

  onSettled(props.controls.requestOccupiedTiles);

  return (
    <Panel title="Change the floor" frame="orange" rules={EDITOR_RULES} onClose={props.onClose}>
      <div class={styles['editor']}>
        <div class={styles['fields']}>
          <div class={styles['column']}>
            <BrushBar brush={brush()} onChange={(part) => setBrush((previous) => ({ ...previous, ...part }))} />
            <FloorMapField draft={draft()} occupiedKeys={occupiedKeys()} hintId={hintId} onPaint={paint} />
          </div>
          <div class={styles['column']}>
            <PlanFields draft={draft()} isClubMember={isClubMember()} onChange={change} />
            <FloorStage draft={draft()} openFloorPreview={props.openFloorPreview} />
            <p id={hintId} class={styles['hint']}>
              Press a tile or drag over an area. With a keyboard, move with the arrow keys, hold Shift to mark an area
              and press Space. A dark bar marks furniture: those tiles keep their height.
            </p>
          </div>
        </div>
        <div class={styles['footer']}>
          <PushButton onPress={() => setDraft(readDraft(props.room))}>Start over</PushButton>
          <p class={styles['hint']}>
            {hasDoorOnFloor() ? 'Saving sends everybody out and back in.' : 'Put the door on a tile of the floor.'}
          </p>
          <PushButton isMainAction isDisabled={!hasDoorOnFloor()} onPress={() => props.controls.saveFloorPlan(draft())}>
            Save
          </PushButton>
        </div>
      </div>
    </Panel>
  );
};
