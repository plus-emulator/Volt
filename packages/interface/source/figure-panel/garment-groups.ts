interface GarmentGroup {
  readonly title: string;
  readonly types: readonly { readonly type: string; readonly title: string }[];
}

export const GARMENT_GROUPS: readonly GarmentGroup[] = [
  { title: 'Body', types: [{ type: 'hd', title: 'Face and body' }] },
  {
    title: 'Head',
    types: [
      { type: 'hr', title: 'Hair' },
      { type: 'ha', title: 'Hats' },
      { type: 'he', title: 'Extras' },
      { type: 'ea', title: 'Glasses' },
      { type: 'fa', title: 'Masks' },
    ],
  },
  {
    title: 'Top',
    types: [
      { type: 'ch', title: 'Shirts' },
      { type: 'cp', title: 'Prints' },
      { type: 'cc', title: 'Jackets' },
      { type: 'ca', title: 'Extras' },
    ],
  },
  {
    title: 'Bottom',
    types: [
      { type: 'lg', title: 'Trousers' },
      { type: 'sh', title: 'Shoes' },
      { type: 'wa', title: 'Belts' },
    ],
  },
  {
    title: 'More',
    types: [
      { type: 'pt', title: 'Companions' },
      { type: 'mc', title: 'Other' },
    ],
  },
];
