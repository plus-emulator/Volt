import type { QuizCode } from '@volt/world';
import { createEffect, createSignal, type Element as SolidElement, For, Show, untrack } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { BookletMarks } from './booklet-marks.tsx';
import { BookletTurns } from './booklet-turns.tsx';
import styles from './booklet.module.css';

export interface BookletWindowProps {
  readonly controls: Pick<HotelControls, 'locateImage' | 'safety'>;
  readonly onClose: () => void;
}

interface LastPage {
  readonly title: string;
  readonly text: string;
  readonly picturePath: string;
}

interface BookletProps<Page extends number> extends BookletWindowProps {
  readonly title: string;
  readonly subtitle: string;
  readonly rules: WindowRules;
  readonly pages: readonly Page[];
  readonly lastPage: LastPage;
  readonly quizCode: QuizCode;
  readonly mark: (isAtEnd: boolean) => SolidElement;
  readonly note?: SolidElement;
  readonly children: (page: Page) => SolidElement;
}

export const Booklet = <Page extends number>(props: BookletProps<Page>) => {
  const { locateImage } = props.controls;
  const { commands, quizzes } = props.controls.safety;
  const [position, setPosition] = createSignal(0);
  const isAtEnd = () => position() === props.pages.length;
  const quiz = followSource(quizzes, ({ started }) => started);
  const earlierQuiz = untrack(quiz);
  createEffect(quiz, (started) => {
    if (started && started !== earlierQuiz) props.onClose();
  });
  loadPanelArt('help');
  return (
    <Panel title={props.title} subtitle={props.subtitle} frame="modal" rules={props.rules} onClose={props.onClose}>
      <div class={styles['booklet']}>
        <BookletMarks pages={props.pages} position={position()}>
          {props.mark(isAtEnd())}
        </BookletMarks>
        {props.note}
        <div class={styles['page']}>
          <Show
            when={isAtEnd()}
            fallback={<For each={props.pages.slice(position(), position() + 1)}>{props.children}</For>}
          >
            <div class={styles['end']}>
              <h3>{props.lastPage.title}</h3>
              <div class={styles['endPicture']}>
                <HotelPicture url={locateImage(props.lastPage.picturePath)} />
              </div>
              <p>{props.lastPage.text}</p>
            </div>
          </Show>
        </div>
        <BookletTurns
          position={position()}
          isAtEnd={isAtEnd()}
          onTurn={setPosition}
          onStartQuiz={() => commands.startQuiz(props.quizCode)}
        />
      </div>
    </Panel>
  );
};
