import type { RaidReport } from '@volt/world';
import { Show } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './raid-protection-window.module.css';

export const RaidStatus = (props: { readonly report: RaidReport | undefined }) => {
  const readText = useWindowTexts();
  const describeQuiet = (): string => {
    const lastRaidAt = props.report?.lastRaidAt;
    if (lastRaidAt === undefined) return readText('raid.protection.settings.status.inactive');
    const timestamp = new Date(lastRaidAt).toLocaleString();
    return readText('raid.protection.settings.status.inactive.last', { timestamp });
  };
  return (
    <Show when={props.report?.isRaidActive} fallback={<output class={styles['status']}>{describeQuiet()}</output>}>
      <output class={[styles['status'], styles['alarm']]}>{readText('raid.protection.settings.status.active')}</output>
    </Show>
  );
};
