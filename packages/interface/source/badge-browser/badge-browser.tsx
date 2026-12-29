import type { Badge } from '@volt/world';
import { createMemo, createSignal, Loading, onSettled, Show } from 'solid-js';
import type { BadgeControls } from '../badge-controls.ts';
import { followSource } from '../follow-source.ts';
import type { NewThingsControls } from '../new-things-controls.ts';
import styles from './badge-browser.module.css';
import { BadgeGrid } from './badge-grid.tsx';
import { BadgeCommands } from './badge-commands.tsx';
import { BadgeSearch } from './badge-search.tsx';
import { type BadgeQuery, findBadges } from './find-badges.ts';
import { WornBadges } from './worn-badges.tsx';

interface BadgeBrowserProps {
  readonly accountId: number;
  readonly controls: BadgeControls;
  readonly newThings: NewThingsControls;
}

export const BadgeBrowser = (props: BadgeBrowserProps) => {
  const { badges, loadDescriber, locateBadge, requestOwned } = props.controls;
  const [query, setQuery] = createSignal<BadgeQuery>({ text: '', filter: 'everything' });
  const [chosenCode, setChosenCode] = createSignal<string | undefined>();
  const owned = followSource(badges, (source) => source.owned);
  const slots = followSource(badges, (source) => source.findWorn(props.accountId));
  const describer = createMemo(() => loadDescriber());
  const isWorn = ({ code }: Badge): boolean => slots().some((badge) => badge?.code === code);
  const shownBadges = createMemo(() =>
    findBadges(owned() ?? [], query(), describer()).filter((badge) => !isWorn(badge)),
  );
  const chosenBadge = createMemo(() => owned()?.find(({ code }) => code === chosenCode()));

  onSettled(() => {
    if (!badges.owned) requestOwned();
  });

  return (
    <div class={styles['frame']}>
      <div class={styles['browser']}>
        <div class={styles['worn']}>
          <strong>You wear</strong>
          <WornBadges slots={slots()} chosenCode={chosenCode()} locateBadge={locateBadge} onChoose={setChosenCode} />
        </div>
        <BadgeSearch query={query()} onChange={setQuery} />
        <div class={styles['badges']}>
          <Loading>
            <BadgeGrid
              badges={shownBadges()}
              chosenCode={chosenCode()}
              newThings={props.newThings}
              describe={describer()}
              locateBadge={locateBadge}
              notice={owned() ? 'No badges found.' : 'Loading your badges…'}
              onChoose={setChosenCode}
            />
          </Loading>
        </div>
        <div class={styles['details']}>
          <Loading>
            <Show when={chosenBadge()}>
              {(badge) => <BadgeCommands badge={badge()} slots={slots()} controls={props.controls} />}
            </Show>
          </Loading>
        </div>
      </div>
    </div>
  );
};
