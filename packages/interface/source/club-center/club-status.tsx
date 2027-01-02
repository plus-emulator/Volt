import type { Membership, Payday } from '@volt/world';
import { Show } from 'solid-js';
import type { LinkControls } from '../link-controls.ts';
import { LinkedText } from '../linked-text/linked-text.tsx';
import { StyledText } from '../styled-text/styled-text.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { MINUTES_PER_DAY, SECONDS_PER_MINUTE } from '../write-duration.ts';
import styles from './club-center.module.css';
import { describeTimeSpan } from '../measure-age.ts';

interface ClubStatusProps {
  readonly membership: Membership | undefined;
  readonly payday: Payday | undefined;
  readonly badgeUrl: string | undefined;
  readonly links: LinkControls;
}

const findStatus = (membership: Membership | undefined): 'active' | 'expired' | 'none' => {
  if (!membership) return 'none';
  if (membership.minutesLeft > 0) return 'active';
  return membership.elapsedDays > 0 ? 'expired' : 'none';
};

export const ClubStatus = (props: ClubStatusProps) => {
  const readText = useWindowTexts();
  const status = () => findStatus(props.membership);
  const describeMinutes = (minutes: number): string =>
    describeTimeSpan(readText, minutes * SECONDS_PER_MINUTE, '.short');
  return (
    <section class={styles['status']}>
      <span class={styles['badge']}>
        <Show when={props.badgeUrl}>{(badgeUrl) => <img src={badgeUrl()} alt="" />}</Show>
      </span>
      <div>
        <h3>{readText(`hccenter.status.${status()}`)}</h3>
        <p>
          <Show when={props.payday}>
            {(payday) => (
              <Show
                when={status() === 'none'}
                fallback={
                  <StyledText
                    name={`hccenter.status.${status()}.info`}
                    values={{
                      timeleft: describeMinutes(props.membership?.minutesLeft ?? 0),
                      joindate: payday().joinedOn,
                      streakduration: describeMinutes(payday().streakDays * MINUTES_PER_DAY),
                    }}
                  />
                }
              >
                <LinkedText markup={readText('hccenter.status.none.info')} links={props.links} />
              </Show>
            )}
          </Show>
        </p>
      </div>
    </section>
  );
};
