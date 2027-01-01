import type { NewGroup } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { GROUP_FORM_PAGES } from '../group-form/group-form-page.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { createFoundingPurchase } from './create-founding-purchase.ts';
import type { FoundingPanelProps } from './founding-panel-props.ts';
import styles from './founding-commands.module.css';
import { FoundingPurchase } from './founding-purchase.tsx';
import { IdentityProblemCard } from './identity-problem-card.tsx';
import { findIdentityProblem, type IdentityProblem } from './identity-problem.ts';

interface FoundingCommandsProps extends FoundingPanelProps {
  readonly draft: NewGroup;
  readonly stepIndex: number;
  readonly onChangeStep: (stepIndex: number) => void;
}

export const FoundingCommands = (props: FoundingCommandsProps) => {
  const readText = useWindowTexts();
  const [problem, setProblem] = createSignal<IdentityProblem | undefined>();
  const purchase = createFoundingPurchase(props.controls.groups.groups);
  let warnedRoomId = 0;
  const isLastStep = () => props.stepIndex === GROUP_FORM_PAGES.length - 1;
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
            <LinkButton onPress={props.controls.groups.windows.closeFounding}>{readText('generic.cancel')}</LinkButton>
          }
        >
          <LinkButton onPress={() => props.onChangeStep(props.stepIndex - 1)}>
            {readText('group.create.previousstep')}
          </LinkButton>
        </Show>
      </span>
      <Show
        when={isLastStep()}
        fallback={
          <span class={styles['next']}>
            <PushButton onPress={goOn}>{readText('group.create.nextstep')}</PushButton>
          </span>
        }
      >
        <FoundingPurchase {...props} purchase={purchase} />
      </Show>
      <Show when={problem()}>
        {(shown) => <IdentityProblemCard problem={shown()} onClose={() => setProblem(undefined)} />}
      </Show>
    </div>
  );
};
