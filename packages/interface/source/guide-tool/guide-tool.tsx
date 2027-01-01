import type { Duty } from '@volt/world';
import { createSignal, For, onSettled, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { CheckField } from '../check-field/check-field.tsx';
import { followSource } from '../follow-source.ts';
import type { ChosenDuties } from '../guide-controls.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { StyledText } from '../styled-text/styled-text.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './guide-tool.module.css';

interface GuideToolProps {
  readonly controls: Pick<HotelControls, 'guides' | 'player'>;
  readonly onOpenTalents: () => void;
  readonly onClose: () => void;
}

const TOOL_RULES: WindowRules = {
  size: [242, 'auto'],
  place: [120, 80],
  margins: [35, 9, 18],
  dragArea: 'title',
  isRefitted: true,
};

const NO_DUTIES: ChosenDuties = { canShowAround: false, canAnswer: false, canReviewChats: false };

const COUNTS: readonly { readonly name: WindowTextKey; readonly count: Exclude<keyof Duty, 'isOnDuty'> }[] = [
  { name: 'guide.help.guide.tool.guidesonduty', count: 'tourGuideCount' },
  { name: 'guide.help.guide.tool.helpersonduty', count: 'questionGuideCount' },
  { name: 'guide.help.guide.tool.guardiansonduty', count: 'guardianCount' },
];

const DutyChoices = (props: {
  readonly duties: ChosenDuties;
  readonly isOnDuty: boolean;
  readonly canReviewChats: boolean;
  readonly onChoose: (duties: ChosenDuties) => void;
}) => {
  const readText = useWindowTexts();
  return (
    <fieldset class={styles['duties']} disabled={props.isOnDuty}>
      <legend>{readText('guide.help.guide.tool.tickettypeselection.caption')}</legend>
      <CheckField
        title={readText('guide.help.guide.tool.tickettypeselection.guiderequests')}
        isChecked={props.duties.canShowAround}
        onChange={(canShowAround) => props.onChoose({ ...props.duties, canShowAround })}
      />
      <CheckField
        title={readText('guide.help.guide.tool.tickettypeselection.onlyhelprequests')}
        isChecked={props.duties.canAnswer}
        onChange={(canAnswer) => props.onChoose({ ...props.duties, canAnswer })}
      />
      <Show when={props.canReviewChats}>
        <CheckField
          title={readText('guide.help.guide.tool.tickettypeselection.bullyreports')}
          isChecked={props.duties.canReviewChats}
          onChange={(canReviewChats) => props.onChoose({ ...props.duties, canReviewChats })}
        />
      </Show>
    </fieldset>
  );
};

const DutySwitch = (props: { readonly duty: Duty | undefined; readonly onSwitch: (canWork: boolean) => void }) => {
  const readText = useWindowTexts();
  const isOnDuty = () => props.duty?.isOnDuty === true;
  return (
    <div class={styles['status']}>
      <small>{readText('guide.help.guide.tool.yourstatus')}</small>
      <CheckField
        title={readText(isOnDuty() ? 'guide.help.guide.tool.duty.on' : 'guide.help.guide.tool.duty.off')}
        isChecked={isOnDuty()}
        isDisabled={!props.duty}
        onChange={props.onSwitch}
      />
    </div>
  );
};

const DutyCounts = (props: { readonly duty: Duty | undefined }) => (
  <div class={styles['counts']}>
    <ArtIcon name="help-information" title="" />
    <ul>
      <For each={COUNTS}>
        {({ count, name }) => (
          <li>
            <StyledText name={name} values={{ amount: props.duty?.[count] ?? 0 }} />
          </li>
        )}
      </For>
    </ul>
  </div>
);

export const GuideTool = (props: GuideToolProps) => {
  loadPanelArt('help');
  const readText = useWindowTexts();
  const { commands, helpDesk, windows } = props.controls.guides;
  const duty = followSource(helpDesk, (desk) => desk.duty);
  const canReviewChats = followSource(props.controls.player, (player) => player.canReviewChats);
  const [hasNoDuty, setHasNoDuty] = createSignal(false);
  const chosenDuties = (): ChosenDuties => {
    const duties = windows.duties();
    return { ...duties, canReviewChats: duties.canReviewChats && canReviewChats() };
  };
  const switchDuty = (canWork: boolean): void => {
    const duties = chosenDuties();
    if (!canWork) commands.changeDuty(false, NO_DUTIES);
    else if (Object.values(duties).some(Boolean)) commands.changeDuty(true, duties);
    else setHasNoDuty(true);
  };
  onSettled(() => commands.changeDuty(helpDesk.duty?.isOnDuty === true, chosenDuties()));
  return (
    <>
      <Panel
        title={readText('guide.help.guide.tool.title')}
        frame="illumina"
        rules={TOOL_RULES}
        onClose={props.onClose}
      >
        <div class={styles['tool']}>
          <DutySwitch duty={duty()} onSwitch={switchDuty} />
          <DutyChoices
            duties={windows.duties()}
            isOnDuty={duty()?.isOnDuty === true}
            canReviewChats={canReviewChats()}
            onChoose={windows.chooseDuties}
          />
          <DutyCounts duty={duty()} />
          <LinkButton onPress={props.onOpenTalents}>{readText('guide.help.guide.tool.skill.link')}</LinkButton>
        </div>
      </Panel>
      <Show when={hasNoDuty()}>
        <PlainAlert
          title={readText('guide.help.guide.tool.noqueueselected.caption')}
          text={readText('guide.help.guide.tool.noqueueselected.message')}
          onClose={() => setHasNoDuty(false)}
        />
      </Show>
    </>
  );
};
