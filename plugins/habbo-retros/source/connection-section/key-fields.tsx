import { HintedField } from '../hinted-field/hinted-field.tsx';
import type { ConnectionSectionProps } from './connection-section.tsx';
import { SavedHint } from './saved-hint.tsx';

const LONGEST_SLUG = 64;
const LONGEST_KEY = 190;

export const KeyFields = (props: ConnectionSectionProps) => {
  const { text } = props.hotel;
  return (
    <>
      <HintedField
        title={text('setup.slug')}
        hint={text('setup.slug_hint')}
        example="my-hotel"
        text={props.draft.slug}
        longestText={LONGEST_SLUG}
        onInput={(slug) => props.form.change({ slug: slug.toLowerCase() })}
      />
      <HintedField
        title={text('setup.api_key')}
        hint={<SavedHint value={props.saved.apiKey} hotel={props.hotel} />}
        example="hrk_..."
        text={props.draft.apiKey}
        longestText={LONGEST_KEY}
        onInput={(apiKey) => props.form.change({ apiKey })}
      />
      <HintedField
        title={text('setup.secret')}
        hint={<SavedHint value={props.saved.secret} hotel={props.hotel} />}
        example="hrus_..."
        text={props.draft.secret}
        longestText={LONGEST_KEY}
        onInput={(secret) => props.form.change({ secret })}
      />
    </>
  );
};
