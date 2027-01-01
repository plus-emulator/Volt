import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import cornerStyles from '../pixel-corners/pixel-corners.module.css';
import type { SafetyControls } from '../safety-controls.ts';
import { StyledText } from '../styled-text/styled-text.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './blocked-cover.module.css';

interface BlockedCoverProps {
  readonly accountId: number;
  readonly commands: Pick<SafetyControls['commands'], 'unblock'>;
}

export const BlockedCover = (props: BlockedCoverProps) => {
  const readText = useWindowTexts();
  const [isAsking, setIsAsking] = createSignal(false);
  return (
    <div class={styles['cover']}>
      <p class={[styles['words'], cornerStyles['cut']]}>
        <StyledText name="extendedprofile.blocked" onFollow={() => setIsAsking(true)} />
      </p>
      <ArtIcon name="profile-blocked" title="" />
      <Show when={isAsking()}>
        <ConfirmationCard
          question={readText('extendedprofile.unblock_player.title')}
          consequence={readText('extendedprofile.unblock_player.desc')}
          confirmTitle={readText('generic.ok')}
          onConfirm={() => props.commands.unblock(props.accountId)}
          onClose={() => setIsAsking(false)}
        />
      </Show>
    </div>
  );
};
