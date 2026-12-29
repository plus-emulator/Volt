export const mapInOrder = <Item, Result>(
  items: readonly Item[],
  run: (item: Item, position: number) => Promise<Result>,
): Promise<readonly Result[]> =>
  items.reduce<Promise<readonly Result[]>>(async (previousResults, item, position) => {
    const results = await previousResults;
    return [...results, await run(item, position)];
  }, Promise.resolve([]));
