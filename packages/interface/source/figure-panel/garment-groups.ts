import type { Wording } from '../window-texts.tsx';

interface GarmentGroup {
  readonly title: Wording;
  readonly icon: string;
  readonly types: readonly { readonly type: string; readonly title: Wording }[];
}

export const GARMENT_GROUPS: readonly GarmentGroup[] = [
  {
    title: { key: 'avatareditor.category.hd' },
    icon: 'generic',
    types: [{ type: 'hd', title: { key: 'avatareditor.category.hd' } }],
  },
  {
    title: { key: 'avatareditor.category.head' },
    icon: 'head',
    types: [
      { type: 'hr', title: { key: 'avatareditor.category.hr' } },
      { type: 'ha', title: { key: 'avatareditor.category.ha' } },
      { type: 'he', title: { key: 'avatareditor.category.he' } },
      { type: 'ea', title: { key: 'avatareditor.category.ea' } },
      { type: 'fa', title: { key: 'avatareditor.category.fa' } },
    ],
  },
  {
    title: { key: 'avatareditor.category.torso' },
    icon: 'torso',
    types: [
      { type: 'ch', title: { key: 'avatareditor.category.ch' } },
      { type: 'cp', title: { key: 'avatareditor.category.cp' } },
      { type: 'cc', title: { key: 'avatareditor.category.cc' } },
      { type: 'ca', title: { key: 'avatareditor.category.ca' } },
    ],
  },
  {
    title: { key: 'avatareditor.category.legs' },
    icon: 'legs',
    types: [
      { type: 'lg', title: { key: 'avatareditor.category.lg' } },
      { type: 'sh', title: { key: 'avatareditor.category.sh' } },
      { type: 'wa', title: { key: 'avatareditor.category.wa' } },
    ],
  },
  {
    title: { key: 'generic.more' },
    icon: 'misc',
    types: [
      { type: 'pt', title: 'Companions' },
      { type: 'mc', title: { key: 'generic.other' } },
    ],
  },
];
