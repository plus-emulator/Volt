import type { PluginApi } from '@volt/plugin-api';
import { CopyLine } from '../copy-line/copy-line.tsx';
import type { SaveRequest, SetupView } from '../generated/messages.ts';
import type { SetupForm } from '../setup-form.ts';
import { ConnectionTest } from './connection-test.tsx';
import { KeyFields } from './key-fields.tsx';
import { OnlineCountLine } from './online-count-line.tsx';

export interface ConnectionSectionProps {
  readonly saved: SetupView;
  readonly draft: SaveRequest;
  readonly form: SetupForm;
  readonly hotel: PluginApi;
}

export const ConnectionSection = (props: ConnectionSectionProps) => {
  const { locateFile, state, text } = props.hotel;
  return (
    <>
      <KeyFields {...props} />
      <CopyLine
        title={text('setup.return_url')}
        value={new URL(locateFile('return.html'), location.href).href}
        hint={text('setup.return_hint')}
        hotel={props.hotel}
      />
      <ConnectionTest draft={props.draft} hotel={props.hotel} />
      <CopyLine
        title={text('setup.player_id')}
        value={String(state.player()?.id ?? '')}
        hint={text('setup.player_id_hint')}
        hotel={props.hotel}
      />
      <OnlineCountLine hotel={props.hotel} />
    </>
  );
};
