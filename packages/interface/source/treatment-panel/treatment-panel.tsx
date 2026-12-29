import { type Avatar, findPetSpecies } from '@volt/world';
import { ConfirmedChoice } from '../confirmed-choice/confirmed-choice.tsx';
import { followSource } from '../follow-source.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';

export const TreatmentPanel = (props: LivePanelProps) => {
  const { companions, player, room } = props.controls;
  const isPatient = (avatar: Avatar): boolean =>
    avatar.kind === 'pet' &&
    avatar.owner?.id === player.details?.id &&
    findPetSpecies(avatar) === (props.topic === 'horseTreatment' ? 'horse' : 'plant');
  const patients = followSource(room, ({ avatars }) =>
    [...avatars.values()].filter(isPatient).map(({ accountId, name }) => ({ id: accountId, title: name })),
  );
  return (
    <Panel title="Use on a pet" onClose={props.onClose}>
      <PanelBody>
        <ConfirmedChoice
          choices={patients()}
          prompt="Choose the pet to use this on."
          emptyNotice="None of your pets in this room can use this."
          question={({ title }) => `Use this on ${title}? It is used up.`}
          onConfirm={(petId) => companions.commands.care.treat(petId, props.furnitureId)}
        />
      </PanelBody>
    </Panel>
  );
};
