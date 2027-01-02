import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './guide-heading.module.css';

interface GuideHeadingProps {
  readonly name: string;
  readonly onOpenProfile: () => void;
  readonly onReport: () => void;
}

export const GuideHeading = (props: GuideHeadingProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['guide']}>
      <span class={styles['badge']}>
        <ArtIcon name="guide-badge" title="" />
      </span>
      <div class={styles['who']}>
        <button
          type="button"
          class={styles['name']}
          data-label={readText('guide.help.common.profile.tooltip')}
          onClick={() => props.onOpenProfile()}
        >
          {props.name}
        </button>
        <p>{readText('guide.help.request.user.ongoing.guide.desc')}</p>
      </div>
      <span data-label={readText('guide.help.common.report.link.tooltip')}>
        <LinkButton onPress={props.onReport}>{readText('guide.help.common.report.link')}</LinkButton>
      </span>
    </div>
  );
};
