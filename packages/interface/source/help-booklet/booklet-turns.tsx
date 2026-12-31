import { Show } from 'solid-js';
import { LookButton } from '../look-button/look-button.tsx';
import { TurnButton } from '../turn-button/turn-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './booklet.module.css';

interface BookletTurnsProps {
  readonly position: number;
  readonly isAtEnd: boolean;
  readonly onTurn: (position: number) => void;
  readonly onStartQuiz: () => void;
}

export const BookletTurns = (props: BookletTurnsProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['turns']}>
      <Show when={props.position > 0} fallback={<span />}>
        <TurnButton isBack onPress={() => props.onTurn(props.position - 1)}>
          {readText(props.isAtEnd ? 'habbo.way.back.button' : 'habbo.way.previous.button')}
        </TurnButton>
      </Show>
      <Show
        when={!props.isAtEnd}
        fallback={
          <LookButton look="etched" onPress={props.onStartQuiz}>
            {readText('habbo.way.quiz.button')}
          </LookButton>
        }
      >
        <TurnButton onPress={() => props.onTurn(props.position + 1)}>{readText('habbo.way.next.button')}</TurnButton>
      </Show>
    </div>
  );
};
