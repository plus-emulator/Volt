import { type AreaHider, readAreaHider, type TileArea } from '@volt/world';
import { createEffect, createSignal, onCleanup } from 'solid-js';
import { followFurniture } from '../live-panels/follow-furniture.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { Panel } from '../panel/panel.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './area-hider-panel.module.css';
import { AreaOptions } from './area-options.tsx';

const NO_AREA = { x: 0, y: 0, width: 0, length: 0 };

export const AreaHiderPanel = (props: LivePanelProps) => {
  const readText = useWindowTexts();
  const { settings, switchFurniture } = props.controls.contents;
  const { pickArea, showArea } = props.controls.picking;
  const furniture = followFurniture(props);
  const hider = () => readAreaHider(furniture());
  const hasArea = () => hider().area.width > 0 && hider().area.length > 0;
  const [isPicking, setIsPicking] = createSignal(false);
  const change = (difference: Partial<AreaHider>): void =>
    settings.changeAreaHider(props.furnitureId, { ...hider(), ...difference });
  const changeArea = (area: Partial<AreaHider['area']>): void => change({ area: { ...hider().area, ...area } });
  const finishPicking = (area: TileArea): void => {
    setIsPicking(false);
    changeArea(area);
  };
  const clearArea = (): void => finishPicking(NO_AREA);
  createEffect(isPicking, (hasStarted) => (hasStarted ? pickArea(finishPicking, 'drag') : undefined));
  createEffect(() => (hider().isOn || !hasArea() ? undefined : hider().area), showArea);
  onCleanup(() => showArea(undefined));
  return (
    <Panel title={readText('widget.areahide.title')} frame="light" rules={{ place: 'center' }} onClose={props.onClose}>
      <div class={styles['hider']}>
        <div class={styles['box']} data-off={hider().isOn ? '' : undefined}>
          <h3>{readText('widget.areahide.area_selection')}</h3>
          <p class={styles['advice']}>{readText('widget.areahide.area_selection.info')}</p>
          <div class={styles['choice']}>
            <LookButton look="plain" isDisabled={hider().isOn || isPicking()} onPress={() => setIsPicking(true)}>
              {readText('widget.areahide.area_selection.select')}
            </LookButton>
            <LookButton look="plain" isDisabled={hider().isOn} onPress={clearArea}>
              {readText('widget.areahide.area_selection.clear')}
            </LookButton>
          </div>
          <h3>{readText('widget.areahide.options')}</h3>
          <AreaOptions hider={hider()} onChange={change} />
        </div>
        <div class={styles['switch']}>
          <LookButton look="plain" onPress={() => switchFurniture(props.furnitureId)}>
            {readText(hider().isOn ? 'widget.areahide.button.off' : 'widget.areahide.button.on')}
          </LookButton>
        </div>
      </div>
    </Panel>
  );
};
