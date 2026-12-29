import { type BadgeKit, type GroupDraft, writeBadgeCode } from '@volt/world';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import { findHexCode } from './group-colors.ts';
import styles from './group-look-preview.module.css';

interface GroupLookPreviewProps {
  readonly badgeKit: BadgeKit;
  readonly draft: GroupDraft;
}

export const GroupLookPreview = (props: GroupLookPreviewProps) => (
  <aside class={styles['preview']} aria-label="Preview">
    <b>Group Badge</b>
    <span class={styles['badge']}>
      <GroupBadgeImage code={writeBadgeCode(props.badgeKit, props.draft.badgePieces)} />
    </span>
    <b>Group Colors</b>
    <span
      class={styles['colors']}
      style={{
        '--first-color': `#${findHexCode(props.badgeKit.firstColors, props.draft.firstColorId)}`,
        '--second-color': `#${findHexCode(props.badgeKit.secondColors, props.draft.secondColorId)}`,
      }}
    />
  </aside>
);
