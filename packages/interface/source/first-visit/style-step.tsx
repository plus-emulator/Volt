import { type Accessor, Loading, onCleanup, Show } from 'solid-js';
import { createTailor } from '../figure-panel/create-tailor.ts';
import type { Tailor } from '../figure-panel/tailor.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { ColorDots } from './color-dots.tsx';
import { createNameChoice } from './create-name-choice.ts';
import { createStyle } from './create-style.ts';
import { DressedFigure } from './dressed-figure.tsx';
import { GarmentRows } from './garment-rows.tsx';
import { GenderChoice } from './gender-choice.tsx';
import { NameBox } from './name-box.tsx';
import { ReadyButton } from './ready-button.tsx';
import styles from './style-step.module.css';

interface StyleStepProps {
  readonly controls: Pick<HotelControls, 'avatar' | 'figure' | 'firstVisit'>;
}

interface StyleChoiceProps extends StyleStepProps {
  readonly tailor: Accessor<Tailor>;
}

const StyleChoice = (props: StyleChoiceProps) => {
  const readText = useWindowTexts();
  const { avatar, figure, firstVisit } = props.controls;
  const style = createStyle(() => props.tailor());
  const choice = createNameChoice(figure.player, avatar.checkName);
  const painter = figure.openPainter();
  onCleanup(painter.releaseOldArt);
  return (
    <>
      <section class={styles['looks']}>
        <h2 class={styles['heading']}>{readText('onboarding.your.looks')}</h2>
        <GarmentRows painter={painter} style={style} tailor={props.tailor()} />
      </section>
      <section class={styles['colors']}>
        <h2 class={styles['heading']}>{readText('onboarding.your.colour')}</h2>
        <ColorDots style={style} tailor={props.tailor()} />
      </section>
      <section class={styles['player']}>
        <h2 class={styles['heading']}>{readText('onboarding.this.is.your.habbo')}</h2>
        <NameBox choice={choice} />
        <GenderChoice style={style} />
        <DressedFigure painter={painter} style={style} />
        <Show when={choice.refusal()}>
          <div class={styles['tips']}>
            <p>{readText('onboarding.characters.tip')}</p>
            <p>{readText('onboarding.creative.tip')}</p>
          </div>
        </Show>
        <p class={styles['later']}>{readText('onboarding.cant.decide')}</p>
      </section>
      <div class={styles['ready']}>
        <Show when={!choice.refusal()}>
          <ReadyButton
            isDisabled={choice.name() === ''}
            onPress={() => firstVisit.commands.finishStyle(choice.name(), style.described())}
          >
            {readText('onboarding.button.ready')}
          </ReadyButton>
        </Show>
      </div>
    </>
  );
};

export const StyleStep = (props: StyleStepProps) => {
  const { figure } = props.controls;
  const rules = figure.loadFigureRules();
  const tailor = createTailor(figure, () => rules);
  return (
    <div class={styles['step']}>
      <Loading>
        <StyleChoice controls={props.controls} tailor={tailor} />
      </Loading>
    </div>
  );
};
