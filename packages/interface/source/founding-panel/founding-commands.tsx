import type { NewGroup } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import type { TextReader } from '../window-texts.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { FoundingPanelProps } from './founding-panel-props.ts';
import styles from './founding-commands.module.css';
import { FoundingPurchase } from './founding-purchase.tsx';
import { FOUNDING_PAGES } from './founding-steps.ts';
import { findIdentityProblem, type IdentityProblem } from './identity-problem.ts';

interface FoundingCommandsProps extends FoundingPanelProps {
  readonly draft: NewGroup;
  readonly stepIndex: number;
  readonly word: TextReader;
  readonly onChangeStep: (stepIndex: number) => void;
}

export const FoundingCommands = (props: FoundingCommandsProps) => {
  const [problem, setProblem] = createSignal<IdentityProblem | undefined>();
  let warnedRoomId = 0;
  const isLastStep = () => props.stepIndex === FOUNDING_PAGES.length - 1;
  const goOn = (): void => {
    const found =
      props.stepIndex === 0 ? findIdentityProblem(props.draft, props.options.rooms, warnedRoomId) : undefined;
    if (found?.kind === 'controllers') warnedRoomId = props.draft.roomId;
    if (found) setProblem(found);
    else props.onChangeStep(props.stepIndex + 1);
  };
  return (
    <div class={styles['footer']}>
      <span class={styles['back']}>
        <Show
          when={props.stepIndex > 0}
          fallback={
            <LinkButton onPress={props.controls.groups.stopFounding}>{props.word('generic.cancel')}</LinkButton>
          }
        >
          <LinkButton onPress={() => props.onChangeStep(props.stepIndex - 1)}>
            {props.word('group.create.previousstep')}
          </LinkButton>
        </Show>
      </span>
      <Show
        when={isLastStep()}
        fallback={
          <span class={styles['next']}>
            <PushButton onPress={goOn}>{props.word('group.create.nextstep')}</PushButton>
          </span>
        }
      >
        <FoundingPurchase {...props} />
      </Show>
      <Show when={problem()}>
        {(shown) => (
          <ModalCard
            look="alert"
            title={props.word(shown().titleKey)}
            text={props.word(shown().textKey)}
            onClose={() => setProblem(undefined)}
          >
            {(close) => <PushButton onPress={close}>{props.word('generic.ok')}</PushButton>}
          </ModalCard>
        )}
      </Show>
    </div>
  );
};
