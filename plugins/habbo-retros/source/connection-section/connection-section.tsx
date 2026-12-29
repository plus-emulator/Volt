import type { PluginApi } from '@volt/plugin-api';
import type { SaveRequest, SetupView } from '../generated/messages.ts';
import { HintedField } from '../hinted-field/hinted-field.tsx';
import type { SetupForm } from '../setup-form.ts';
import { ConnectionTest } from './connection-test.tsx';
import { HotelAddresses } from './hotel-addresses.tsx';

interface ConnectionSectionProps {
  readonly saved: SetupView;
  readonly draft: SaveRequest;
  readonly form: SetupForm;
  readonly hotel: PluginApi;
}

const LONGEST_SLUG = 64;
const LONGEST_KEY = 190;

export const ConnectionSection = (props: ConnectionSectionProps) => {
  const { text } = props.hotel;
  const describeSaved = (value: string) => (value === '' ? text('setup.not_saved') : text('setup.saved_as', { value }));
  return (
    <>
      <HintedField
        title={text('setup.slug')}
        hint={text('setup.slug_hint')}
        text={props.draft.slug}
        longestText={LONGEST_SLUG}
        onInput={(slug) => props.form.change({ slug: slug.toLowerCase() })}
      />
      <HintedField
        title={text('setup.api_key')}
        hint={describeSaved(props.saved.apiKey)}
        text={props.draft.apiKey}
        longestText={LONGEST_KEY}
        onInput={(apiKey) => props.form.change({ apiKey })}
      />
      <HintedField
        title={text('setup.secret')}
        hint={describeSaved(props.saved.secret)}
        text={props.draft.secret}
        longestText={LONGEST_KEY}
        onInput={(secret) => props.form.change({ secret })}
      />
      <ConnectionTest draft={props.draft} hotel={props.hotel} />
      <HotelAddresses hotel={props.hotel} />
    </>
  );
};
