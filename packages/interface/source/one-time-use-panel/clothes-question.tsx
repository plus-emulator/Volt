import { createMemo, Loading } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { QuestionPanel } from '../question-panel/question-panel.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './clothes-question.module.css';

interface ClothesQuestionProps {
  readonly controls: Pick<HotelControls, 'building' | 'contents'>;
  readonly typeId: number;
  readonly onRefuse: () => void;
  readonly onConsent: () => void;
}

export const ClothesQuestion = (props: ClothesQuestionProps) => {
  const text = useWindowTexts();
  const describer = createMemo(() => props.controls.building.loadDescriber());
  const figure = createMemo(() => props.controls.contents.loadDressedFigure(props.typeId));
  const title = () => describer()({ kind: 'floor', typeId: props.typeId }).title;
  return (
    <QuestionPanel
      title={text('useproduct.widget.title.bind_clothing', { name: title() })}
      look="product"
      hasWideConsent
      picture={
        <Loading>
          <span class={styles['figure']}>
            <FigureImage avatar={{ kind: 'player', figure: figure() }} />
          </span>
        </Loading>
      }
      warning={text('useproduct.widget.info.bind_clothing')}
      refusal={text('useproduct.widget.cancel')}
      consent={text('useproduct.widget.bind_clothing')}
      onRefuse={props.onRefuse}
      onConsent={props.onConsent}
    >
      {text('useproduct.widget.text.bind_clothing', { productName: title() })}
    </QuestionPanel>
  );
};
