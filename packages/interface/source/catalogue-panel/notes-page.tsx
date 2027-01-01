import type { CataloguePage } from '@volt/world';
import { PageText } from '../page-text/page-text.tsx';
import styles from './notes-page.module.css';
import type { HotelControls } from '../hotel-controls.ts';

export const NOTES_LAYOUTS: ReadonlySet<string> = new Set(['pets2', 'pets3', 'recycler_info']);

const PLAIN_IMAGE = 'ctlg_pet_note';

interface NotesPageProps {
  readonly page: CataloguePage;
  readonly controls: Pick<HotelControls, 'links' | 'locateImage'>;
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
      <PageText markup={props.page.texts[1]} links={props.controls.links} />
    </h4>
    <p class={styles['text']}>
      <PageText markup={props.page.texts[2]} links={props.controls.links} />
    </p>
    <p class={styles['closing']}>
      <PageText markup={props.page.texts[3]} links={props.controls.links} />
    </p>
  </article>
);
