import type { Forum, OpenThread } from '@volt/world';
import type { HotelControls } from '../hotel-controls.ts';

export interface ForumsPanelProps {
  readonly controls: Pick<HotelControls, 'groups' | 'links' | 'openHelpPage' | 'profile' | 'safety'>;
}

export interface OpenForumProps extends ForumsPanelProps {
  readonly forum: Forum;
}

export interface OpenThreadProps extends OpenForumProps {
  readonly open: OpenThread;
}
