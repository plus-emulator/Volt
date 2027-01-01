import { type LinkNetwork, type LinkOperation, NO_NETWORK, type WiredLink } from '@volt/world';
import { createEffect, createSignal } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { WiredLinkControls } from '../wired-room-controls.ts';
import { useWiredTexts } from '../wired-texts.tsx';
import { describeLinkProblem } from './describe-link-problem.ts';
import styles from './link-panel.module.css';
import { LinkSummary } from './link-summary.tsx';
import { NetworkName } from './network-name.tsx';
import { NetworkTable } from './network-table.tsx';
import { OwnRoomField } from './own-room-field.tsx';

interface NetworksWindowProps {
  readonly link: WiredLink;
  readonly controls: WiredLinkControls;
  readonly shownOperations: ReadonlySet<LinkOperation>;
  readonly onManage: (network: LinkNetwork) => void;
  readonly onClose: () => void;
}

const LINK_RULES: WindowRules = {
  size: [620, 467],
  place: 'center',
  margins: [33, 0, 0],
  resize: { height: [380, 800] },
};

export const NetworksWindow = (props: NetworksWindowProps) => {
  const text = useWiredTexts();
  const [name, setName] = createSignal('');
  const chosen = () => props.link.networks.find(({ id }) => id === props.link.networkId);
  const choose = (change: Partial<Pick<WiredLink, 'isHearingOwnRoom' | 'networkId'>>): void =>
    props.controls.choose({ ...props.link, ...change });
  createEffect(
    () => props.link.answer,
    (answer) => {
      if (answer?.operation === 'create' && answer.problem === 0) setName('');
    },
  );
  return (
    <Panel title={text('wiredlink.title')} rules={LINK_RULES} onClose={props.onClose}>
      <div class={styles['window']}>
        <LinkSummary chosen={chosen()} onClear={() => choose({ networkId: NO_NETWORK })} />
        <h4 class={styles['networks']}>{text('wiredlink.networks.title')}</h4>
        <div class={styles['table']}>
          <NetworkTable
            networks={props.link.networks}
            chosenId={props.link.networkId}
            onChoose={({ id }) => choose({ networkId: id })}
            onManage={props.onManage}
          />
        </div>
        <div class={styles['creation']}>
          <NetworkName
            title={text('wiredlink.new_name')}
            buttonTitle={text('wiredlink.create')}
            name={name()}
            onInput={setName}
            onSave={() => props.controls.createNetwork(props.link.furnitureId, name())}
          />
        </div>
        <OwnRoomField
          isHearingOwnRoom={props.link.isHearingOwnRoom}
          hasNetwork={chosen() !== undefined}
          onChange={(isHearingOwnRoom) => choose({ isHearingOwnRoom })}
        />
        <output class={styles['status']}>{describeLinkProblem(props.link, props.shownOperations, text)}</output>
      </div>
    </Panel>
  );
};
