import { type AreaHider, readAreaHider, type TileArea } from '@volt/world';
import { createEffect, createSignal, onCleanup } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { PushButton } from '../push-button/push-button.tsx';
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
    <Panel title="Hide an area" onClose={props.onClose}>
      <PanelBody>
        <p>{describeArea()}</p>
        <ButtonRow>
          <PushButton isDisabled={hider().isOn || !hasArea()} onPress={() => changeArea(NO_AREA)}>
            Clear
          </PushButton>
          <PushButton isDisabled={hider().isOn || isPicking()} onPress={() => setIsPicking(true)}>
            Choose the area
          </PushButton>
        </ButtonRow>
        <AreaOptions hider={hider()} onChange={change} />
        <PushButton isMainAction onPress={() => switchFurniture(props.furnitureId)}>
          {hider().isOn ? 'Show the area' : 'Hide the area'}
        </PushButton>
      </PanelBody>
    </Panel>
  );
};
