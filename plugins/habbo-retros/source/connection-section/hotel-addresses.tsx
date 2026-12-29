import type { PluginApi } from '@volt/plugin-api';
import { createMemo, Loading } from 'solid-js';
import { CopyLine } from '../copy-line/copy-line.tsx';
import { loadOnlineCount, locateOnlineCount } from '../load-online-count.ts';

interface HotelAddressesProps {
  readonly hotel: PluginApi;
}

export const HotelAddresses = (props: HotelAddressesProps) => {
  const { state, locateFile, text } = props.hotel;
  const onlineCount = createMemo(() => loadOnlineCount());
  const describeOnline = () => {
    const count = onlineCount();
    return count === undefined ? text('setup.online_missing') : text('setup.online_ok', { count });
  };
  return (
    <>
      <CopyLine
        title={text('setup.return_url')}
        value={new URL(locateFile('return.html'), location.href).href}
        hint={text('setup.return_hint')}
        hotel={props.hotel}
      />
      <CopyLine
        title={text('setup.player_id')}
        value={String(state.player()?.id ?? '')}
        hint={text('setup.player_id_hint')}
        hotel={props.hotel}
      />
      <Loading>
        <CopyLine
          title={text('setup.online')}
          value={locateOnlineCount()}
          hint={`${describeOnline()} ${text('setup.online_hint')}`}
          hotel={props.hotel}
        />
      </Loading>
    </>
  );
};
