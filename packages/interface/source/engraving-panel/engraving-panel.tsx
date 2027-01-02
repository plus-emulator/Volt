import { type Engraving, readEngraving } from '@volt/world';
import { type Component, Loading, Show, useContext } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { followFurniture } from '../follow-furniture.ts';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import { PainterProvider } from '../painters.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import touchStyles from '../touch-area/touch-area.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './engraving-panel.module.css';

type Design = keyof typeof DESIGNS;

interface EngravedCardProps extends Pick<FurniturePanelProps<'locateImage'>, 'controls' | 'onClose'> {
  readonly engraving: Engraving;
  readonly design: Design;
}

const DESIGNS = {
  love: { caption: 'lovelock.engraving.caption', picturePath: 'furniextras/loveLock_engraving.png' },
  skull: { caption: 'habboween.engraving.caption', picturePath: 'furniextras/loveLock_hween14.png' },
  wanted: { caption: 'wildwest.engraving.caption', picturePath: 'furniextras/loveLock_wildwest.png' },
} as const;
const ENGRAVING_RULES: WindowRules = { place: 'center', dragArea: 'window' };
const RIGHTWARDS = 2;
const LEFTWARDS = 4;

const EngravedFigure = (props: { readonly figure: string; readonly direction: number }) => {
  const { loadFigureImage } = useContext(PainterProvider);
  return (
    <Loading>
      <FigureImage
        avatar={{ kind: 'player', figure: props.figure }}
        loadFigureImage={(avatar) => loadFigureImage(avatar, props.direction)}
      />
    </Loading>
  );
};

const EngravedCard = (props: EngravedCardProps) => {
  const text = useWindowTexts();
  const design = () => DESIGNS[props.design];
  const left = () => props.engraving.friends[0];
  const right = () => props.engraving.friends[1];
  return (
    <div class={styles['card']} data-design={props.design}>
      <img class={styles['picture']} src={props.controls.locateImage(design().picturePath)} alt="" />
      <div class={styles['friends']}>
        <EngravedFigure figure={left().figure} direction={RIGHTWARDS} />
        <EngravedFigure figure={right().figure} direction={LEFTWARDS} />
      </div>
      <h2 class={styles['caption']}>{text(design().caption)}</h2>
      <p class={styles['date']}>{props.engraving.date}</p>
      <div class={styles['names']}>
        <span>{left().name}</span>
        <span>{right().name}</span>
      </div>
      <button
        class={[touchStyles['wide'], styles['close']]}
        type="button"
        aria-label={text('generic.close')}
        onClick={() => props.onClose()}
      />
    </div>
  );
};

export const createEngravingPanel =
  (design: Design): Component<FurniturePanelProps<'locateImage' | 'room'>> =>
  (props) => {
    const furniture = followFurniture(props);
    const text = useWindowTexts();
    return (
      <Show when={readEngraving(furniture())}>
        {(engraving) => (
          <Panel title={text(DESIGNS[design].caption)} art="engraving" rules={ENGRAVING_RULES} onClose={props.onClose}>
            <EngravedCard engraving={engraving()} design={design} controls={props.controls} onClose={props.onClose} />
          </Panel>
        )}
      </Show>
    );
  };
