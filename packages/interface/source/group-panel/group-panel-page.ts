import type { GroupDetails } from '@volt/world';

export type GroupPanelPage = 'summary' | 'settings';

export const PAGE_TITLES: Readonly<Record<GroupPanelPage, string>> = {
  summary: '',
  settings: 'Modify Your Group',
};

export const canOpenPage = (page: GroupPanelPage, { role }: GroupDetails): boolean =>
  page !== 'settings' || role === 'owner';
