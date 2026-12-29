import { type BadgeKit, type GroupDraft, writeBadgeCode } from '@volt/world';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import type { GroupControls } from '../group-controls.ts';
import { findHexCode } from './group-colors.ts';
import styles from './group-form.module.css';

interface GroupBannerProps {
  readonly badgeKit: BadgeKit;
  readonly draft: GroupDraft;
  readonly loadBadgeImage: GroupControls['loadBadgeImage'];
}

export const GroupBanner = (props: GroupBannerProps) => (
  <div
    class={styles['banner']}
    style={{
      '--first-color': `#${findHexCode(props.badgeKit.firstColors, props.draft.firstColorId)}`,
      '--second-color': `#${findHexCode(props.badgeKit.secondColors, props.draft.secondColorId)}`,
    }}
  >
    <GroupBadgeImage
      code={writeBadgeCode(props.badgeKit, props.draft.badgePieces)}
      loadBadgeImage={props.loadBadgeImage}
    />
    <strong class={styles['name']}>{props.draft.name || 'Your group'}</strong>
  </div>
);
