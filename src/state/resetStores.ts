import { StoreApi } from 'zustand';

/**
 * Puts each store back to its first state. A job calls it when it stops: the state of a window began fresh with each start of the
 * interface, so a new start must not see the windows and data of the last one.
 */
export const resetStores = (...stores: Pick<StoreApi<any>, 'getInitialState' | 'setState'>[]) =>
{
    for (const store of stores) store.setState(store.getInitialState(), true);
};
