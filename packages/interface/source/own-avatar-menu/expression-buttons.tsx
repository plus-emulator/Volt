import type { Expression, Posture } from '@volt/world';
import { For, Show } from 'solid-js';
import type { AvatarControls } from '../avatar-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';

interface ExpressionButtonsProps {
  readonly posture: Posture;
  readonly controls: AvatarControls;
}

const EXPRESSIONS: readonly { readonly name: Expression['name']; readonly title: string }[] = [
  { name: 'wave', title: 'Wave' },
  { name: 'kiss', title: 'Blow a kiss' },
  { name: 'laugh', title: 'Laugh' },
];

export const ExpressionButtons = (props: ExpressionButtonsProps) => (
  <>
    <Show
      when={props.posture === 'sit'}
      fallback={<PushButton onPress={() => props.controls.changePosture(true)}>Sit</PushButton>}
    >
      <PushButton onPress={() => props.controls.changePosture(false)}>Stand</PushButton>
    </Show>
    <For each={EXPRESSIONS}>
      {({ name, title }) => (
        <PushButton onPress={() => props.controls.express({ name, signNumber: undefined })}>{title}</PushButton>
      )}
    </For>
  </>
);
