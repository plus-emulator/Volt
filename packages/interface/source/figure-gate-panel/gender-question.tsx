import type { GateGender } from '@volt/world';
import { LookButton } from '../look-button/look-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './gender-question.module.css';

const QUESTION_RULES: WindowRules = { size: [308, 151], place: 'center', dragArea: 'window' };

interface GenderQuestionProps {
  readonly onChoose: (gender: GateGender) => void;
  readonly onClose: () => void;
}

export const GenderQuestion = (props: GenderQuestionProps) => {
  const readText = useWindowTexts();
  return (
    <Panel
      title={readText('widget.furni.clothingchange.gender.title')}
      frame="charcoal"
      rules={QUESTION_RULES}
      onClose={props.onClose}
    >
      <div class={styles['question']}>
        <p class={styles['text']}>{readText('widget.furni.clothingchange.gender.info')}</p>
        <LookButton look="plain" onPress={() => props.onChoose('M')}>
          {readText('widget.furni.clothingchange.gender.male')}
        </LookButton>
        <LookButton look="plain" onPress={() => props.onChoose('F')}>
          {readText('widget.furni.clothingchange.gender.female')}
        </LookButton>
      </div>
    </Panel>
  );
};
