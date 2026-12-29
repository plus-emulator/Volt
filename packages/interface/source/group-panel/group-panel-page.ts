import type { GroupDetails } from '@volt/world';

export type GroupPanelPage = 'summary' | 'members' | 'invitation' | 'settings';

export const PAGE_TITLES: Readonly<Record<GroupPanelPage, string>> = {
  summary: '',
  members: 'Members',
  invitation: 'Invite friends',
  settings: 'Modify Your Group',
};

export const canOpenPage = (page: GroupPanelPage, { canInvite, role }: GroupDetails): boolean => {
  if (page === 'invitation') return canInvite;
  return page !== 'settings' || role === 'owner';
};
