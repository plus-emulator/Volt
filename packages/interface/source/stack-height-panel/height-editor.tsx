import type { Element as SolidElement } from 'solid-js';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { Panel } from '../panel/panel.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './height-editor.module.css';
import { HeightField } from './height-field.tsx';

interface HeightEditorProps extends Pick<FurniturePanelProps<'contents'>, 'controls' | 'furnitureId' | 'onClose'> {
  readonly title: string;
  readonly advice: string;
  readonly height: number;
  readonly children?: SolidElement;
  readonly onChange: (height: number) => void;
}

export const HeightEditor = (props: HeightEditorProps) => {
  const { liftAboveStack, nudgeStackHeight } = props.controls.contents.settings;
  const text = useWindowTexts();
  return (
    <Panel title={props.title} frame="illumina" rules={{ place: 'center' }} onClose={props.onClose}>
      <div class={styles['editor']}>
        <p>{props.advice}</p>
        <HeightField
          title={props.title}
          height={props.height}
          onChange={props.onChange}
          onNudge={(isDown) => nudgeStackHeight(props.furnitureId, isDown)}
        />
        <div class={styles['places']}>
          <LookButton look="etched-flat" onPress={() => liftAboveStack(props.furnitureId)}>
            {text('furniture.above.stack')}
          </LookButton>
          <LookButton look="etched-flat" onPress={() => props.onChange(0)}>
            {text('furniture.floor.level')}
          </LookButton>
        </div>
        {props.children}
      </div>
    </Panel>
  );
};
