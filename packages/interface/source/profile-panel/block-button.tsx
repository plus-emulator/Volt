import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { readPlainText } from '../read-plain-text.ts';
import type { SafetyControls } from '../safety-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './profile-panel.module.css';

interface BlockButtonProps {
  readonly accountId: number;
  readonly commands: Pick<SafetyControls['commands'], 'block'>;
}

export const BlockButton = (props: BlockButtonProps) => {
  const readText = useWindowTexts();
  const [isAsking, setIsAsking] = createSignal(false);
  return (
    <div class={styles['block']}>
      <PushButton label={readText('extendedprofile.block_player.tooltip')} onPress={() => setIsAsking(true)}>
        <ArtIcon name="profile-block" title="⊘" />
      </PushButton>
      <Show when={isAsking()}>
        <ConfirmationCard
          question={readText('extendedprofile.block_player.title')}
          consequence={readPlainText(readText('extendedprofile.block_player.desc'))}
          confirmTitle={readText('generic.ok')}
          onConfirm={() => props.commands.block(props.accountId)}
          onClose={() => setIsAsking(false)}
        />
      </Show>
    </div>
  );
};
