import type { Element as SolidElement } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { PushButton } from '../push-button/push-button.tsx';

interface QuestionPanelProps {
  readonly title: string;
  readonly children: SolidElement;
  readonly refusal: string;
  readonly consent: string;
  readonly isDisabled?: boolean;
  readonly onRefuse: () => void;
  readonly onConsent: () => void;
}

export const QuestionPanel = (props: QuestionPanelProps) => (
  <Panel title={props.title} onClose={props.onRefuse}>
    <PanelBody>
      <p>{props.children}</p>
      <ButtonRow>
        <PushButton onPress={props.onRefuse}>{props.refusal}</PushButton>
        <PushButton isMainAction isDisabled={props.isDisabled ?? false} onPress={props.onConsent}>
          {props.consent}
        </PushButton>
      </ButtonRow>
    </PanelBody>
  </Panel>
);
