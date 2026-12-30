import type { CataloguePage } from '@volt/world';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { LinkedText } from '../linked-text/linked-text.tsx';
import styles from './notes-page.module.css';

export const NOTES_LAYOUTS: ReadonlySet<string> = new Set(['pets2', 'pets3']);

const PLAIN_IMAGE = 'ctlg_pet_note';

interface NotesPageProps {
  readonly page: CataloguePage;
  readonly controls: CatalogueControls;
}

export const NotesPage = (props: NotesPageProps) => (
  <article class={styles['notes']} data-layout={props.page.layout}>
    <div class={styles['paper']} />
    <img
      class={styles['image']}
      src={props.controls.locateImage(`catalogue/${props.page.images[1] || PLAIN_IMAGE}.gif`)}
      alt=""
    />
    <h4 class={styles['title']}>
      <LinkedText markup={props.page.texts[1] ?? ''} links={props.controls.links} />
    </h4>
    <p class={styles['text']}>
      <LinkedText markup={props.page.texts[2] ?? ''} links={props.controls.links} />
    </p>
    <p class={styles['closing']}>
      <LinkedText markup={props.page.texts[3] ?? ''} links={props.controls.links} />
    </p>
  </article>
);
