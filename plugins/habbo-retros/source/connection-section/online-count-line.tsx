import type { PluginApi } from '@volt/plugin-api';
import { createMemo, Loading } from 'solid-js';
import { CopyLine } from '../copy-line/copy-line.tsx';
import { loadOnlineCount, locateOnlineCount } from '../load-online-count.ts';
import { type Status, StatusLine } from '../status-line/status-line.tsx';

interface OnlineCountLineProps {
  readonly hotel: PluginApi;
}

export const OnlineCountLine = (props: OnlineCountLineProps) => {
  const { text } = props.hotel;
  const onlineCount = createMemo(() => loadOnlineCount());
  const describeCount = (count: string | undefined): Status =>
    count === undefined
      ? { tone: 'bad', text: text('setup.online_missing') }
      : { tone: 'good', text: text('setup.online_ok', { count }) };
  return (
    <CopyLine
      title={text('setup.online')}
      value={locateOnlineCount()}
      hint={text('setup.online_hint')}
      hotel={props.hotel}
    >
      <Loading>
        <StatusLine status={describeCount(onlineCount())} />
      </Loading>
    </CopyLine>
  );
};
