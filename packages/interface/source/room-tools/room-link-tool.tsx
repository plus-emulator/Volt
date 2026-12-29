import { createSignal } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { RoomTool } from './room-tool.tsx';

export const RoomLinkTool = (props: { readonly roomId: number }) => {
  const [isCopied, setIsCopied] = createSignal(false);
  const copyLink = async (): Promise<void> => {
    await navigator.clipboard.writeText(`${location.origin}${location.pathname}?room=${props.roomId}`);
    setIsCopied(true);
  };
  return (
    <RoomTool
      icon={<ArtIcon name="room-link" title="»" />}
      title={isCopied() ? 'Link copied' : 'Link to this room'}
      onPress={() => void copyLink()}
    />
  );
};
