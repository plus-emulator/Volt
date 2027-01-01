import type { WiredFault } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import { createPause } from '../create-pause.ts';
import { FaultTable } from './fault-table.tsx';
import { hasTrouble } from './load-lines.ts';
import { LoadStatistics } from './load-statistics.tsx';
import styles from './monitor-page.module.css';
import { repeatRequest } from './repeat-request.ts';
import type { WiredPageProps } from './wired-page-props.ts';
import parts from './wired-parts.module.css';

const CLEARING_PAUSE = 4000;
const NO_FAULTS: readonly WiredFault[] = [];

export const MonitorPage = (props: WiredPageProps) => {
  const text = useWiredTexts();
  const { commands, menu, wired } = props.controls;
  const load = followSource(menu, ({ content }) => content.load);
  const faults = followSource(menu, ({ content }) => content.faults ?? NO_FAULTS);
  const canChange = followSource(wired, (source) => source.canChange);
  const canRead = followSource(wired, (source) => source.canRead);
  const { isPausing, start } = createPause(CLEARING_PAUSE);
  repeatRequest(() => undefined, commands.measureLoad);
  const clear = (): void => {
    commands.clearFaults();
    start();
  };
  return (
    <div class={styles['page']}>
      <section>
        <h4 class={parts['heading']}>{text('wiredmenu.monitor.statistics')}</h4>
        <LoadStatistics load={load()} />
      </section>
      <div class={styles['picture']}>
        <ArtIcon name={hasTrouble(load(), faults()) ? 'wired-trouble' : 'wired-calm'} title="" />
      </div>
      <h4 class={[parts['heading'], styles['wide']]}>{text('wiredmenu.monitor.log')}</h4>
      <div class={styles['wide']}>
        <FaultTable faults={faults()} onOpen={(fault) => props.onOpenWindow({ fault })} />
      </div>
      <div class={[styles['commands'], styles['wide']]}>
        <span class={parts['danger']}>
          <PushButton isDisabled={!canChange() || isPausing()} onPress={clear}>
            {text('wiredmenu.monitor.clear_all')}
          </PushButton>
        </span>
        <PushButton isDisabled={!canRead()} onPress={() => props.onOpenWindow({ hasRoomLog: true })}>
          {text('wiredmenu.monitor.log_overview')}
        </PushButton>
      </div>
    </div>
  );
};
