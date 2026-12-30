import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './profile-button.module.css';

interface ProfileButtonProps {
  readonly accountId: number;
  readonly playerName: string;
  readonly onOpenProfile: (accountId: number) => void;
}

export const ProfileButton = (props: ProfileButtonProps) => {
  const readText = useWindowTexts();
  return (
    <button
      class={styles['profile']}
      type="button"
      title={readText('infostand.profile.link.tooltip')}
      aria-label={`${readText('infostand.profile.link.tooltip')}: ${props.playerName}`}
      onClick={() => props.onOpenProfile(props.accountId)}
    >
      <ArtIcon name="friend-profile-window" title="▤" />
      <ArtIcon name="friend-profile-window-hovered" title="" />
    </button>
  );
};
