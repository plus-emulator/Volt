import { type BadgeKit, type GroupDraft, writeBadgeCode } from '@volt/world';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import { findHexCode } from './group-colors.ts';
import styles from './group-window.module.css';

export const BadgeBox = (props: { readonly code: string }) => (
  <span class={styles['slot']}>
    <span class={styles['badge']}>
      <GroupBadgeImage code={props.code} />
    </span>
  </span>
);

export const DraftBadgeBox = (props: { readonly badgeKit: BadgeKit; readonly draft: GroupDraft }) => (
  <BadgeBox code={writeBadgeCode(props.badgeKit, props.draft.badgePieces)} />
);

export const ColorBox = (props: { readonly badgeKit: BadgeKit; readonly draft: GroupDraft }) => (
  <span class={styles['slot']} data-edged>
    <span class={styles['colors']}>
      <span
        class={styles['color']}
        style={{ '--chosen-color': `#${findHexCode(props.badgeKit.firstColors, props.draft.firstColorId)}` }}
      />
      <span
        class={styles['color']}
        style={{ '--chosen-color': `#${findHexCode(props.badgeKit.secondColors, props.draft.secondColorId)}` }}
      />
    </span>
  </span>
);
