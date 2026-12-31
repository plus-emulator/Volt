import type { GateGender } from '@volt/world';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './gender-question.module.css';

const QUESTION_RULES: WindowRules = { size: [308, 151], place: 'center', dragArea: 'window' };

interface GenderQuestionProps {
  readonly onChoose: (gender: GateGender) => void;
  readonly onClose: () => void;
}

export const GenderQuestion = (props: GenderQuestionProps) => {
  loadPanelArt('plain-buttons');
  const readText = useWindowTexts();
  return (
    <Panel
      title={readText('widget.furni.clothingchange.gender.title')}
      frame="black"
      rules={QUESTION_RULES}
      onClose={props.onClose}
    >
      <div class={styles['question']}>
        <p class={styles['text']}>{readText('widget.furni.clothingchange.gender.info')}</p>
        <PushButton onPress={() => props.onChoose('M')}>
          {readText('widget.furni.clothingchange.gender.male')}
        </PushButton>
        <PushButton onPress={() => props.onChoose('F')}>
          {readText('widget.furni.clothingchange.gender.female')}
        </PushButton>
      </div>
    </Panel>
  );
};
