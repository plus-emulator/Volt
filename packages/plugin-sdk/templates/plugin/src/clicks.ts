/** What the window shows, worked out from the state alone. Pure, so it needs no hotel to reason about. */
export interface ClicksView {
    count: number;
    isMany: boolean;
}

export const viewOf = (count: number): ClicksView => ({ count, isMany: count >= 10 });
