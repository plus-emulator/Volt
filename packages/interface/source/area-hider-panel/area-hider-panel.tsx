import { type AreaHider, readAreaHider } from '@volt/world';
import { createAreaChoice } from '../create-area-choice.ts';
import { untrack } from 'solid-js';
import { followFurniture } from '../follow-furniture.ts';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { Panel } from '../panel/panel.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './area-hider-panel.module.css';
import { AreaOptions } from './area-options.tsx';

export const AreaHiderPanel = (props: FurniturePanelProps<'contents' | 'picking' | 'room'>) => {
  const readText = useWindowTexts();
  const { settings, switchFurniture } = props.controls.contents;
  const furniture = followFurniture(props);
  const hider = () => readAreaHider(furniture());
  const change = (difference: Partial<AreaHider>): void =>
    settings.changeAreaHider(props.furnitureId, { ...hider(), ...difference });
  const choice = createAreaChoice({
    picking: untrack(() => props.controls.picking),
    tone: 'darken',
    area: () => hider().area,
    canChoose: () => !hider().isOn,
    onChoose: (area) => change({ area: { ...hider().area, ...area } }),
  });
  return (
    <Panel title={readText('widget.areahide.title')} frame="light" rules={{ place: 'center' }} onClose={props.onClose}>
      <div class={styles['hider']}>
        <div class={styles['box']} data-off={hider().isOn ? '' : undefined}>
          <h3>{readText('widget.areahide.area_selection')}</h3>
          <p class={styles['advice']}>{readText('widget.areahide.area_selection.info')}</p>
          <div class={styles['choice']}>
            <LookButton look="plain" isDisabled={hider().isOn || choice.isChoosing()} onPress={choice.start}>
              {readText('widget.areahide.area_selection.select')}
            </LookButton>
            <LookButton look="plain" isDisabled={hider().isOn} onPress={choice.clear}>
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
