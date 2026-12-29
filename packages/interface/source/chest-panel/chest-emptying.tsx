import { createSignal, Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';

interface ChestEmptyingProps {
  readonly onEmpty: () => void;
}

export const ChestEmptying = (props: ChestEmptyingProps) => {
  const [isAsking, setIsAsking] = createSignal(false);
  const empty = (): void => {
    setIsAsking(false);
    props.onEmpty();
  };
  return (
    <Show when={isAsking()} fallback={<PushButton onPress={() => setIsAsking(true)}>Take everything</PushButton>}>
      <PushButton onPress={() => setIsAsking(false)}>Cancel</PushButton>
      <PushButton onPress={empty}>Yes, take everything</PushButton>
    </Show>
  );
};
