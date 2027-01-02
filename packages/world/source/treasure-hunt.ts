export type TreasureHuntNews = { readonly huntName: string } & (
  | { readonly kind: 'advanced'; readonly foundCount: number; readonly treasureCount: number }
  | { readonly kind: 'finished' }
  | { readonly kind: 'refused'; readonly requiredLevel: number; readonly requiredMemberLevel: number }
  | { readonly kind: 'won'; readonly playerName: string; readonly figure: string }
);
