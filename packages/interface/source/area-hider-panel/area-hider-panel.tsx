import { type AreaHider, readAreaHider, type TileArea } from '@volt/world';
import { createEffect, createSignal, onCleanup } from 'solid-js';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './area-hider-panel.module.css';
import { AreaOptions } from './area-options.tsx';

const NO_AREA = { x: 0, y: 0, width: 0, length: 0 };

export const AreaHiderPanel = (props: LivePanelProps) => {
  const { settings, switchFurniture } = props.controls.contents;
  const { pickArea, showArea } = props.controls.picking;
  const furniture = followFurniture(props);
  const hider = () => readAreaHider(furniture());
  const hasArea = () => hider().area.width > 0 && hider().area.length > 0;
  const [isPicking, setIsPicking] = createSignal(false);
  const describeArea = (): string => {
    if (isPicking()) return 'Drag across the tiles in the room.';
    if (!hasArea()) return 'Choose which tiles to hide.';
    return `The area is ${hider().area.width} by ${hider().area.length} tiles.`;
  };
  const change = (difference: Partial<AreaHider>): void =>
    settings.changeAreaHider(props.furnitureId, { ...hider(), ...difference });
  const changeArea = (area: Partial<AreaHider['area']>): void => change({ area: { ...hider().area, ...area } });
  const finishPicking = (area: TileArea): void => {
    setIsPicking(false);
    changeArea(area);
  };
  createEffect(isPicking, (hasStarted) => (hasStarted ? pickArea(finishPicking, 'drag') : undefined));
  createEffect(() => (hider().isOn || !hasArea() ? undefined : hider().area), showArea);
  onCleanup(() => showArea(undefined));
  return (
    <Panel title="Hide an area" frame="light" rules={{ place: 'center' }} onClose={props.onClose}>
      <div class={styles['hider']}>
        <div class={styles['box']}>
          <h3>Area</h3>
          <p>{describeArea()}</p>
          <div class={styles['choice']}>
            <PushButton isDisabled={hider().isOn || isPicking()} onPress={() => setIsPicking(true)}>
              Choose the area
            </PushButton>
            <PushButton isDisabled={hider().isOn || !hasArea()} onPress={() => changeArea(NO_AREA)}>
              Clear
            </PushButton>
          </div>
          <h3>Options</h3>
          <AreaOptions hider={hider()} onChange={change} />
        </div>
        <div class={styles['switch']}>
          <PushButton isMainAction onPress={() => switchFurniture(props.furnitureId)}>
            {hider().isOn ? 'Show the area' : 'Hide the area'}
          </PushButton>
        </div>
      </div>
    </Panel>
  );
};
