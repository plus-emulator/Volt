import { LookButton, type PluginApi } from '@volt/plugin-api';
import { MessageCard } from '../message-card/message-card.tsx';
import type { VoteFlow } from '../vote-flow.ts';

interface OpenTabCardProps {
  readonly flow: VoteFlow;
  readonly hotel: PluginApi;
}

export const OpenTabCard = (props: OpenTabCardProps) => {
  const { locateFile, text } = props.hotel;
  return (
    <MessageCard pictureUrl={locateFile('tab.png')} title={text('tab.title')} text={text('tab.text')}>
      <LookButton look="plain" onPress={() => void props.flow.voteInTab()}>
        {text('tab.again')}
      </LookButton>
      <LookButton look="plain" onPress={props.flow.goBack}>
        {text('back')}
      </LookButton>
    </MessageCard>
  );
};
