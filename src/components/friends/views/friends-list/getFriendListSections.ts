import { FriendCategoryData } from '@volt/renderer';
import { LocalizeText, MessengerFriend } from '../../../../api';

export interface FriendListSection {
    id: number;
    name: string;
    friends: MessengerFriend[];
}

// Online friends go to their category, or to section 0 when the category is unknown. Offline friends all go to section -1.
export const getFriendListSections = (
    onlineFriends: MessengerFriend[],
    offlineFriends: MessengerFriend[],
    categories: FriendCategoryData[] = []
): FriendListSection[] => {
    const customCategories = categories.filter((category) => category.id > 0);
    const customIds = new Set(customCategories.map((category) => category.id));
    const nameOf = (id: number, fallbackKey: string) => categories.find((category) => category.id === id)?.name ?? LocalizeText(fallbackKey);

    return [
        { id: 0, name: nameOf(0, 'friendlist.friends'), friends: onlineFriends.filter((friend) => !customIds.has(friend.categoryId)) },
        ...customCategories.map((category) => ({
            id: category.id,
            name: category.name,
            friends: onlineFriends.filter((friend) => friend.categoryId === category.id)
        })),
        { id: -1, name: nameOf(-1, 'friendlist.friends.offlinecaption'), friends: offlineFriends }
    ];
};
