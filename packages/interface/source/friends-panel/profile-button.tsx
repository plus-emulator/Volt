import { ArtButton } from '../art-button/art-button.tsx';

interface ProfileButtonProps {
  readonly accountId: number;
  readonly playerName: string;
  readonly onOpenProfile: (accountId: number) => void;
}

export const ProfileButton = (props: ProfileButtonProps) => (
  <ArtButton
    icon="friend-profile-window"
    title="▤"
    label={`Click to view profile of ${props.playerName}`}
    onPress={() => props.onOpenProfile(props.accountId)}
  />
);
