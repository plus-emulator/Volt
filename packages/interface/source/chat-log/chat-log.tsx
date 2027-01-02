import type { Preferences, Speech } from '@volt/world';
import type { ChatRewordings } from '../chat-rewordings.ts';
import { clickSpeaker, type SpeakerClicks } from '../click-speaker.ts';
import type { RoomView } from '../room-view.ts';
import { BubbleLog } from './bubble-log.tsx';

interface ChatLogProps extends SpeakerClicks {
  readonly isHidden: boolean;
  readonly preferences: Preferences;
  readonly rewordings: ChatRewordings;
  readonly view: RoomView;
}

export const ChatLog = (props: ChatLogProps) => (
  <BubbleLog<Speech>
    isHidden={props.isHidden}
    preferences={props.preferences}
    readShift={() => props.view.roomShift().x}
    listen={(add) =>
      props.room.subscribe((change) => {
        if (change.kind === 'speech') add(change.speech, props.view.locateSpeaker(change.speech.speaker.roomIndex));
      })
    }
    followSpeaker={({ speaker }, onMove) =>
      props.view.followAvatar(speaker, (head) => onMove(head && props.view.locateSpeaker(speaker.roomIndex)))
    }
    findRewording={({ id }) => props.rewordings.find(id)}
    onPress={({ speaker }) => clickSpeaker(props, speaker)}
  />
);
