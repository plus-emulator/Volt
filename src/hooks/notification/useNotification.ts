import {
    AchievementNotificationMessageEvent,
    ActivityPointNotificationMessageEvent,
    BadgeReceivedEvent,
    BlockResultEvent,
    BlockResultParser,
    ChatStyleNotificationMessageEvent,
    ClaimProductResultMessageEvent,
    ClubGiftNotificationEvent,
    ClubGiftSelectedEvent,
    ConnectionErrorEvent,
    GetLocalizationManager,
    GetRoomEngine,
    GetSessionDataManager,
    GoToBreedingNestFailureEvent,
    GoToBreedingNestFailureParser,
    HabboBroadcastMessageEvent,
    HotelClosedAndOpensEvent,
    HotelClosesAndWillOpenAtEvent,
    HotelWillCloseInMinutesEvent,
    IncomeRewardNotificationEvent,
    InfoFeedEnableMessageEvent,
    MaintenanceStatusMessageEvent,
    MOTDNotificationEvent,
    ModeratorCautionEvent,
    ModeratorMessageEvent,
    NotificationDialogMessageEvent,
    PetLevelNotificationEvent,
    PetReceivedMessageEvent,
    RecyclerFinishedMessageEvent,
    RespectReceivedEvent,
    RoomEnterEffect,
    RoomEnterEvent,
    UserBannedMessageEvent,
    Vector3d,
    WiredRewardResultMessageEvent,
    WiredTradeErrorEvent,
    WiredTransactionFailEvent,
    WiredTransactionSuccessEvent
} from '@volt/renderer';
import { useCallback, useState } from 'react';
import wiredRejectedIcon from '../../assets/images/notifications/styles/chests_icon_rejected.png';
import wiredSuccessfulIcon from '../../assets/images/notifications/styles/chests_icon_successful.png';
import wiredTradingErrorIcon from '../../assets/images/notifications/styles/chests_icon_trading_error.png';
import loyaltyIcon from '../../assets/images/notifications/styles/if_icon_diamond.png';
import { registerSharedHook, useSharedHook } from '@/state/useSharedHook';
import {
    GetChatStylePreviewUrl,
    GetImageLibraryUrl,
    GetConfigurationValue,
    LocalizeBadgeName,
    LocalizeText,
    NotificationAlertItem,
    NotificationAlertType,
    NotificationBubbleItem,
    NotificationBubbleType,
    NotificationConfirmItem,
    NotificationNftOpening,
    PlaySound,
    ProductImageUtility,
    TradingNotificationType,
    WIRED_CHEST_REWARD_LINK
} from '../../api';
import { AchievementNotificationBubbleItem } from '../../api/notification/AchievementNotificationBubbleItem';
import { localizeWithFallback } from '../../api/utils/localizeWithFallback';
import { useMessageEvent } from '../events';
import { useHotelAlertToastStore } from './hotelAlertToastStore';
import { beforeNotification } from '../../plugins/pluginExtensions';
import { PLUGIN_STATUS_LINK } from '../../plugins/pluginParts';

const cleanText = (text: string) => (text && text.length ? text.replace(/\\r/g, '\r') : '');

const HOTEL_ALERT_TOAST_MAX_LENGTH = 240;

const IMAGE_LIBRARY = '${image.library.url}';

/** Habbo has no picture for these types and shows them without one. "image" in ui-config still wins. */
const TYPES_WITHOUT_IMAGE = new Set([
    'ambassador.alert.warning',
    'campaign.credit.donation',
    'campaign.product.donation',
    'casino.too_many_dice',
    'casino.too_many_dice.placement',
    'cbs2.sanction.trade_lock',
    'cfh.created',
    'figureset.redeemed.success',
    'floorplan_editor.error',
    'forums.delivered',
    'forums.forum_settings_updated',
    'friendlist.error.friend_requests_disabled',
    'mute.forbidden.time',
    'nux.popup',
    'plugin',
    'plus',
    'purchasing.room',
    'wired.error'
]);

const getTimeZeroPadded = (time: number) => {
    const text = '0' + time;

    return text.substr(text.length - 2, text.length);
};

let modDisclaimerTimeout: ReturnType<typeof setTimeout> = null;
const recentBadgeNotifications = new Set<string>();

/**
 * Reads the "timeout" the server (or ui-config) sent with a notification: the number
 * of seconds after which the alert closes on its own. Anything that is not a positive
 * number of seconds leaves the alert open until the user dismisses it.
 */
export const getAutoCloseSeconds = (options: Map<string, string>): number => {
    const seconds = parseInt(options.get('timeout'), 10);

    return Number.isFinite(seconds) && seconds > 0 ? seconds : null;
};

/**
 * Alert types that only ever show one window: a second announcement replaces the
 * first instead of stacking on top of it. A closing announcement replaces the
 * opening one it refers to, which is why they share the group.
 */
const SINGLE_ALERT_GROUPS: string[][] = [['hotel.event', 'hotel.event.ended']];

export const prependSingleAlert = (alerts: NotificationAlertItem[], item: NotificationAlertItem): NotificationAlertItem[] => {
    const group = SINGLE_ALERT_GROUPS.find((types) => types.includes(item.alertType));

    return [item, ...(group ? alerts.filter((value) => !group.includes(value.alertType)) : alerts)];
};

export const prependSingleBubble = (alerts: NotificationBubbleItem[], item: NotificationBubbleItem): NotificationBubbleItem[] => {
    const shouldReplace = item.notificationType === NotificationBubbleType.CLUBGIFT;

    return [item, ...(shouldReplace ? alerts.filter((value) => value.notificationType !== item.notificationType) : alerts)];
};

// Hotels keep their own ui-config.json on update, so Habbo's bubble notices need a built-in default.
const DEFAULT_NOTIFICATION_CONFIG: Record<string, { display: string }> = {
    'notification.wired.error': { display: 'BUBBLE' },
    'notification.content_moderation.message_blocked': { display: 'BUBBLE' }
};

const useNotificationStore = () => {
    const [alerts, setAlerts] = useState<NotificationAlertItem[]>([]);
    const [bubbleAlerts, setBubbleAlerts] = useState<NotificationBubbleItem[]>([]);
    const [confirms, setConfirms] = useState<NotificationConfirmItem[]>([]);
    const [bubblesDisabled, setBubblesDisabled] = useState(false);
    const [modDisclaimerShown, setModDisclaimerShown] = useState(false);

    const getMainNotificationConfig = () =>
        GetConfigurationValue<{ [key: string]: { delivery?: string; display?: string; title?: string; image?: string } }>('notification', {});

    const getNotificationConfig = (key: string) => getMainNotificationConfig()?.[key] ?? DEFAULT_NOTIFICATION_CONFIG[key];

    const getNotificationPart = (options: Map<string, string>, type: string, key: string, localize: boolean, isRaw: boolean = false) => {
        if (options.has(key)) return options.get(key);

        const localizeKey = ['notification', type, key].join('.');

        if (GetLocalizationManager().hasValue(localizeKey) || localize)
            return LocalizeText(localizeKey, Array.from(options.keys()), Array.from(options.values()), isRaw);

        return null;
    };

    // The text of a notification can be the key of another text. Only the hotel's own text is used as a key.
    const getNotificationText = (options: Map<string, string>, type: string, key: string, localize: boolean) => {
        const text = getNotificationPart(options, type, key, localize, true)?.replace(/\\r/g, '\r');
        const localized = text && LocalizeText(text);

        return localized === text ? getNotificationPart(options, type, key, localize)?.replace(/\\r/g, '\r') : localized;
    };

    const getNotificationImageUrl = (options: Map<string, string>, type: string) => {
        let imageUrl = options.get('image');

        if (!imageUrl) {
            if (TYPES_WITHOUT_IMAGE.has(type) || type.startsWith('mysterybox.error.')) return '';

            if (type === 'content_moderation.message_blocked') return GetImageLibraryUrl('album1584/NO2.png');

            imageUrl = GetConfigurationValue<string>('image.library.notifications.url', '')
                .replace(/^[^?#]*/, (path) => path.replace(/([^:/])\/{2,}/g, '$1/'))
                .replace('%image%', type.replace(/\./g, '_'));
        }

        if (imageUrl.startsWith(IMAGE_LIBRARY)) return GetImageLibraryUrl(LocalizeText(imageUrl.slice(IMAGE_LIBRARY.length), null, null, true));

        return LocalizeText(imageUrl, null, null, true);
    };

    const simpleAlert = useCallback(
        (
            message: string,
            type: string = null,
            clickUrl: string = null,
            clickUrlText: string = null,
            title: string = null,
            imageUrl: string = null,
            timeoutSeconds: number = null,
            data: Map<string, string> = null
        ) => {
            if (!title || !title.length) title = LocalizeText('notifications.broadcast.title');

            if (!type || !type.length) type = NotificationAlertType.DEFAULT;

            beforeNotification('alert', message, title, clickUrl, (shownMessage, shownTitle) => {
                const alertItem = new NotificationAlertItem(
                    [cleanText(shownMessage)],
                    type,
                    clickUrl,
                    clickUrlText,
                    shownTitle,
                    imageUrl,
                    timeoutSeconds,
                    data
                );

                setAlerts((prevValue) => prependSingleAlert(prevValue, alertItem));
            });
        },
        []
    );

    const showVoltAlert = useCallback(() => simpleAlert(null, NotificationAlertType.VOLT), [simpleAlert]);

    const showSingleBubble = useCallback(
        (message: string, type: string, imageUrl: string = null, internalLink: string = null, senderName: string = '', nftOpening: NotificationNftOpening = null) => {
            // The notice to staff about a failed theme or plugin always shows.
            if (bubblesDisabled && internalLink !== PLUGIN_STATUS_LINK) return;

            beforeNotification('bubble', message, '', internalLink, (shownMessage) => {
                const notificationItem = new NotificationBubbleItem(shownMessage, type, imageUrl, internalLink, senderName, nftOpening);

                setBubbleAlerts((prevValue) => prependSingleBubble(prevValue, notificationItem));
            });
        },
        [bubblesDisabled]
    );

    const showNotification = (type: string, options: Map<string, string> = null) => {
        if (!options) options = new Map();

        const configuration = getNotificationConfig('notification.' + type);

        if (configuration) for (const key in configuration) options.set(key, configuration[key]);

        if (type === 'floorplan_editor.error') options.set('message', options.get('message').replace(/[^a-zA-Z._ ]/g, ''));

        const title = getNotificationPart(options, type, 'title', true);
        const message = getNotificationText(options, type, 'message', true);
        const linkTitle = getNotificationText(options, type, 'linkTitle', false);
        const linkUrl = getNotificationPart(options, type, 'linkUrl', false, true);
        const image = getNotificationImageUrl(options, type);
        const autoCloseSeconds = getAutoCloseSeconds(options);

        if (options.get('display') === 'BUBBLE') {
            showSingleBubble(message, NotificationBubbleType.INFO, image, linkUrl);
        } else {
            simpleAlert(message, type, linkUrl, linkTitle, title, image, autoCloseSeconds, options);
        }

        if (options.get('sound')) PlaySound(options.get('sound'));
    };

    const showConfirm = useCallback(
        (
            message: string,
            onConfirm: () => void,
            onCancel: () => void,
            confirmText: string = null,
            cancelText: string = null,
            title: string = null,
            type: string = null
        ) => {
            if (!confirmText || !confirmText.length) confirmText = LocalizeText('generic.confirm');

            if (!cancelText || !cancelText.length) cancelText = LocalizeText('generic.cancel');

            if (!title || !title.length) title = LocalizeText('notifications.broadcast.title');

            const confirmItem = new NotificationConfirmItem(type, message, onConfirm, onCancel, confirmText, cancelText, title);

            setConfirms((prevValue) => [confirmItem, ...prevValue]);
        },
        []
    );

    const showModeratorMessage = (message: string, url: string = null, showHabboWay: boolean = true) => {
        simpleAlert(message, NotificationAlertType.MODERATION, url, LocalizeText('mod.alert.link'), LocalizeText('mod.alert.title'));
    };

    const showTradeAlert = useCallback(
        (type: number, otherUsername: string = '') => {
            switch (type) {
                case TradingNotificationType.ALERT_SCAM:
                    simpleAlert(
                        LocalizeText('inventory.trading.warning.other_not_offering'),
                        null,
                        null,
                        null,
                        LocalizeText('inventory.trading.notification.title')
                    );
                    return;
                case TradingNotificationType.HOTEL_TRADING_DISABLED:
                case TradingNotificationType.YOU_NOT_ALLOWED:
                case TradingNotificationType.THEY_NOT_ALLOWED:
                case TradingNotificationType.ROOM_DISABLED:
                case TradingNotificationType.YOU_OPEN:
                case TradingNotificationType.THEY_OPEN:
                    simpleAlert(
                        LocalizeText(`inventory.trading.openfail.${type}`, ['otherusername'], [otherUsername]),
                        null,
                        null,
                        null,
                        LocalizeText('inventory.trading.openfail.title')
                    );
                    return;
                case TradingNotificationType.ERROR_WHILE_COMMIT:
                    simpleAlert(
                        `${LocalizeText('inventory.trading.notification.caption')}, ${LocalizeText('inventory.trading.notification.commiterror.info')}`,
                        null,
                        null,
                        null,
                        LocalizeText('inventory.trading.notification.title')
                    );
                    return;
                case TradingNotificationType.THEY_CANCELLED:
                    simpleAlert(LocalizeText('inventory.trading.info.closed'), null, null, null, LocalizeText('inventory.trading.notification.title'));
                    return;
            }
        },
        [simpleAlert]
    );

    const closeAlert = useCallback((alert: NotificationAlertItem) => {
        setAlerts((prevValue) => {
            const newAlerts = [...prevValue];
            const index = newAlerts.findIndex((value) => alert === value);

            if (index >= 0) newAlerts.splice(index, 1);

            return newAlerts;
        });
    }, []);

    const closeBubbleAlert = useCallback((item: NotificationBubbleItem) => {
        setBubbleAlerts((prevValue) => {
            const newAlerts = [...prevValue];
            const index = newAlerts.findIndex((value) => item === value);

            if (index >= 0) newAlerts.splice(index, 1);

            return newAlerts;
        });
    }, []);

    const closeConfirm = useCallback((item: NotificationConfirmItem) => {
        setConfirms((prevValue) => {
            const newConfirms = [...prevValue];
            const index = newConfirms.findIndex((value) => item === value);

            if (index >= 0) newConfirms.splice(index, 1);

            return newConfirms;
        });
    }, []);

    // NotificationCenter.onChatStyleNotification (AIR class_1952.as:677): an info bubble with the style's selector preview.
    useMessageEvent<ChatStyleNotificationMessageEvent>(ChatStyleNotificationMessageEvent, (event) => {
        const parser = event.getParser();

        showSingleBubble(LocalizeText(parser.added ? 'notification.chatstyles.added' : 'notification.chatstyles.removed'), NotificationBubbleType.INFO, GetChatStylePreviewUrl(parser.styleId));
    });

    // New earnings wait in the vault; the bubble opens it.
    useMessageEvent<IncomeRewardNotificationEvent>(IncomeRewardNotificationEvent, () => {
        showSingleBubble(localizeWithFallback('notification.earning.new', 'You received new earnings! Click to check it out'), NotificationBubbleType.EARNING, null, 'habboUI/open/vault');
    });

    // AIR class_1952.onRecyclerFinished: a finished recycle (status 1) shows the recycler bubble.
    useMessageEvent<RecyclerFinishedMessageEvent>(RecyclerFinishedMessageEvent, (event) => {
        if (event.getParser().recyclerFinishedStatus !== RecyclerFinishedMessageEvent.FINISHED_OK) return;

        showSingleBubble(LocalizeText('notifications.text.recycle.ok'), NotificationBubbleType.RECYCLEROK);
    });

    useMessageEvent<BlockResultEvent>(BlockResultEvent, (event) => {
        const key = event.getParser().result === BlockResultParser.BLOCKED ? 'notification.blocked_player' : 'notification.unblocked_player';

        showSingleBubble(LocalizeText(key), NotificationBubbleType.INFO);
    });

    useMessageEvent<RespectReceivedEvent>(RespectReceivedEvent, (event) => {
        const parser = event.getParser();

        if (parser.userId !== GetSessionDataManager().userId) return;

        const text1 = LocalizeText('notifications.text.respect.1');
        const text2 = LocalizeText('notifications.text.respect.2', ['count'], [parser.respectsReceived.toString()]);

        showSingleBubble(text1, NotificationBubbleType.RESPECT);
        showSingleBubble(text2, NotificationBubbleType.RESPECT);
    });

    useMessageEvent<HabboBroadcastMessageEvent>(HabboBroadcastMessageEvent, (event) => {
        const parser = event.getParser();
        const raw = parser.message.replace(/\\r/g, '\r');

        const sentinel = '[NITRO_INFO_V1]';

        if (raw.startsWith(sentinel)) {
            const body = raw.substring(sentinel.length).replace(/^[\r\n]+/, '');
            simpleAlert(body, NotificationAlertType.VOLT_INFO, null, null, LocalizeText('nitro.info.title'));
            return;
        }

        if (GetConfigurationValue<boolean>('hotel_alert_animated', false) && raw.length <= HOTEL_ALERT_TOAST_MAX_LENGTH) {
            useHotelAlertToastStore.getState().pushToast(raw);
            return;
        }

        simpleAlert(raw);
    });

    useMessageEvent<AchievementNotificationMessageEvent>(AchievementNotificationMessageEvent, (event) => {
        const parser = event.getParser();

        if (bubblesDisabled) return;

        recentBadgeNotifications.add(parser.data.badgeCode);
        setTimeout(() => recentBadgeNotifications.delete(parser.data.badgeCode), 3000);

        const badgeName = LocalizeBadgeName(parser.data.badgeCode);
        const badgeImage = GetSessionDataManager().getBadgeUrl(parser.data.badgeCode);

        const notification = new AchievementNotificationBubbleItem(
            parser.data,
            localizeWithFallback('notification.new.achievement', `You advanced to ${badgeName}!`, ['achievement_name'], [badgeName]),
            badgeImage
        );

        setBubbleAlerts((previous) => [notification, ...previous.filter((item) => item instanceof AchievementNotificationBubbleItem
            ? item.badgeCode !== parser.data.badgeCode
            : item.notificationType !== NotificationBubbleType.BADGE_RECEIVED || item.linkUrl !== parser.data.badgeCode)]);
    });

    // AIR notifications onWiredTransactionFail (1360): fail text with the localized reason.
    useMessageEvent<WiredTransactionFailEvent>(WiredTransactionFailEvent, (event) => {
        const parser = event.getParser();

        showSingleBubble(
            LocalizeText(
                'wired_transactions.notification.fail',
                ['reason'],
                [LocalizeText(`wired_transactions.notification.fail.${ parser.failureReason }`)],
            ),
            NotificationBubbleType.INFO,
            wiredRejectedIcon,
        );
    });

    // AIR notifications onClaimProductResult (class_1974.as:717-723): claim_product.result.<result> with the claim's name, or its id.
    useMessageEvent<ClaimProductResultMessageEvent>(ClaimProductResultMessageEvent, (event) => {
        const parser = event.getParser();
        const nameKey = `claim_product.name.${ parser.claimId }`;
        const name = GetLocalizationManager().hasValue(nameKey) ? LocalizeText(nameKey) : parser.claimId;

        showSingleBubble(LocalizeText(`claim_product.result.${ parser.result }`, ['claim_name'], [name]), NotificationBubbleType.INFO);
    });

    // WiredTradeError (503): a refused trade action.
    useMessageEvent<WiredTradeErrorEvent>(WiredTradeErrorEvent, (event) => {
        const parser = event.getParser();

        showSingleBubble(
            LocalizeText(
                'wired_transactions.notification.trade_error',
                ['error'],
                [LocalizeText(`wired_transactions.notification.trade_error.${ parser.tradeErrorId }`)],
            ),
            NotificationBubbleType.INFO,
            wiredTradingErrorIcon,
        );
    });

    // WiredTransactionSuccess (125). Reward contents that do not open by themselves get the click-to-popup text and
    // open the reward popup (FurnitureWiredChestRewardView) when the notification is clicked.
    useMessageEvent<WiredTransactionSuccessEvent>(WiredTransactionSuccessEvent, (event) => {
        const parser = event.getParser();
        const clickToPopup = parser.hasRewardContents && !parser.openByDefault;
        const key = `wired_transactions.notification.success.${ parser.successType }`;

        showSingleBubble(
            LocalizeText(clickToPopup ? `${ key }.click_to_popup` : key),
            NotificationBubbleType.INFO,
            wiredSuccessfulIcon,
            clickToPopup ? WIRED_CHEST_REWARD_LINK : null,
        );
    });

    useMessageEvent<BadgeReceivedEvent>(BadgeReceivedEvent, (event) => {
        const parser = event.getParser();

        if (recentBadgeNotifications.has(parser.badgeCode)) return;

        recentBadgeNotifications.add(parser.badgeCode);
        setTimeout(() => recentBadgeNotifications.delete(parser.badgeCode), 3000);

        const badgeName = LocalizeBadgeName(parser.badgeCode);
        const badgeImage = GetSessionDataManager().getBadgeUrl(parser.badgeCode);
        showSingleBubble(badgeName, NotificationBubbleType.BADGE_RECEIVED, badgeImage, parser.badgeCode);
    });

    useMessageEvent<ClubGiftNotificationEvent>(ClubGiftNotificationEvent, (event) => {
        const parser = event.getParser();

        if (parser.numGifts <= 0) return;

        showSingleBubble(
            parser.numGifts.toString(),
            NotificationBubbleType.CLUBGIFT,
            null,
            'catalog/open/' + GetConfigurationValue('catalog.links')['hc.hc_gifts']
        );
    });

    useMessageEvent<ModeratorMessageEvent>(ModeratorMessageEvent, (event) => {
        const parser = event.getParser();

        if (GetConfigurationValue<boolean>('hotel_alert_animated', false) && !parser.url && parser.message.length <= HOTEL_ALERT_TOAST_MAX_LENGTH) {
            useHotelAlertToastStore.getState().pushToast(cleanText(parser.message), LocalizeText('mod.alert.title'), 'staff');
            return;
        }

        showModeratorMessage(parser.message, parser.url, false);
    });

    useMessageEvent<ActivityPointNotificationMessageEvent>(ActivityPointNotificationMessageEvent, (event) => {
        const parser = event.getParser();

        if (parser.amountChanged <= 0 || parser.type !== 5) return;

        showSingleBubble(
            LocalizeText('notifications.text.loyalty.received', ['AMOUNT'], [parser.amountChanged.toString()]),
            NotificationBubbleType.INFO,
            loyaltyIcon
        );
    });

    useMessageEvent<UserBannedMessageEvent>(UserBannedMessageEvent, (event) => {
        const parser = event.getParser();

        showModeratorMessage(parser.message);
    });

    useMessageEvent<HotelClosesAndWillOpenAtEvent>(HotelClosesAndWillOpenAtEvent, (event) => {
        const parser = event.getParser();

        simpleAlert(
            LocalizeText(
                'opening.hours.' + (parser.userThrowOutAtClose ? 'disconnected' : 'closed'),
                ['h', 'm'],
                [getTimeZeroPadded(parser.openHour), getTimeZeroPadded(parser.openMinute)]
            ),
            NotificationAlertType.DEFAULT,
            null,
            null,
            LocalizeText('opening.hours.title')
        );
    });

    useMessageEvent<GoToBreedingNestFailureEvent>(GoToBreedingNestFailureEvent, (event) => {
        const reason = event.getParser().reason;
        const needsFood = reason === GoToBreedingNestFailureParser.PET_TOO_TIRED_TO_BREED;
        const page = GetConfigurationValue<string>(`gotobreedingnestfailure.catalogpage.${needsFood ? 'food' : 'nests'}`, '');

        simpleAlert(
            LocalizeText(`gotobreedingnestfailure.message.${reason}`),
            NotificationAlertType.DEFAULT,
            page ? `catalog/open/${page}` : null,
            page ? LocalizeText(`gotobreedingnestfailure.${needsFood ? 'getfood' : 'getnest'}`) : null,
            LocalizeText('gotobreedingnestfailure.caption')
        );
    });

    useMessageEvent<PetReceivedMessageEvent>(PetReceivedMessageEvent, async (event) => {
        const parser = event.getParser();

        const text = LocalizeText('notifications.text.' + (parser.boughtAsGift ? 'petbought' : 'petreceived'));

        let imageUrl: string = null;

        const imageResult = GetRoomEngine().getRoomObjectPetImage(
            parser.pet.typeId,
            parser.pet.paletteId,
            parseInt(parser.pet.color, 16),
            new Vector3d(45 * 3),
            64,
            null,
            true
        );

        if (imageResult) imageUrl = (await imageResult.getImage())?.src;

        showSingleBubble(text, NotificationBubbleType.PETLEVEL, imageUrl);
    });

    useMessageEvent<MOTDNotificationEvent>(MOTDNotificationEvent, (event) => {
        const parser = event.getParser();

        const messages = parser.messages.map((message) => cleanText(message));

        const alertItem = new NotificationAlertItem(messages, NotificationAlertType.MOTD, null, null, LocalizeText('notifications.motd.title'));

        setAlerts((prevValue) => [alertItem, ...prevValue]);
    });

    useMessageEvent<PetLevelNotificationEvent>(PetLevelNotificationEvent, async (event) => {
        const parser = event.getParser();

        let imageUrl: string = null;

        const imageResult = GetRoomEngine().getRoomObjectPetImage(
            parser.figureData.typeId,
            parser.figureData.paletteId,
            parseInt(parser.figureData.color, 16),
            new Vector3d(45 * 3),
            64,
            null,
            true
        );

        if (imageResult) imageUrl = (await imageResult.getImage())?.src;

        showSingleBubble(
            LocalizeText('notifications.text.petlevel', ['pet_name', 'level'], [parser.petName, parser.level.toString()]),
            NotificationBubbleType.PETLEVEL,
            imageUrl
        );
    });

    useMessageEvent<InfoFeedEnableMessageEvent>(InfoFeedEnableMessageEvent, (event) => {
        const parser = event.getParser();

        setBubblesDisabled(!parser.enabled);
    });

    useMessageEvent<ClubGiftSelectedEvent>(ClubGiftSelectedEvent, (event) => {
        const parser = event.getParser();

        if (!parser.products || !parser.products.length) return;

        const productData = parser.products[0];

        if (!productData) return;

        showSingleBubble(
            LocalizeText('notifications.text.club_gift.selected'),
            NotificationBubbleType.INFO,
            ProductImageUtility.getProductImageUrl(productData.productType, productData.furniClassId, productData.extraParam)
        );
    });

    useMessageEvent<MaintenanceStatusMessageEvent>(MaintenanceStatusMessageEvent, (event) => {
        const parser = event.getParser();

        simpleAlert(
            LocalizeText('maintenance.shutdown', ['m', 'd'], [parser.minutesUntilMaintenance.toString(), parser.duration.toString()]),
            NotificationAlertType.DEFAULT,
            null,
            null,
            LocalizeText('opening.hours.title')
        );
    });

    useMessageEvent<ModeratorCautionEvent>(ModeratorCautionEvent, (event) => {
        const parser = event.getParser();

        showModeratorMessage(parser.message, parser.url);
    });

    useMessageEvent<NotificationDialogMessageEvent>(NotificationDialogMessageEvent, (event) => {
        const parser = event.getParser();

        if (parser.type === 'badge_received' || parser.type === 'badges') return;

        showNotification(parser.type, parser.parameters);
    });

    useMessageEvent<HotelWillCloseInMinutesEvent>(HotelWillCloseInMinutesEvent, (event) => {
        const parser = event.getParser();

        simpleAlert(
            LocalizeText('opening.hours.shutdown', ['m'], [parser.openMinute.toString()]),
            NotificationAlertType.DEFAULT,
            null,
            null,
            LocalizeText('opening.hours.title')
        );
    });

    useMessageEvent<HotelClosedAndOpensEvent>(HotelClosedAndOpensEvent, (event) => {
        const parser = event.getParser();

        simpleAlert(
            LocalizeText('opening.hours.disconnected', ['h', 'm'], [parser.openHour.toString(), parser.openMinute.toString()]),
            NotificationAlertType.DEFAULT,
            null,
            null,
            LocalizeText('opening.hours.title')
        );
    });

    useMessageEvent<ConnectionErrorEvent>(ConnectionErrorEvent, (event) => {
        const parser = event.getParser();

        switch (parser.errorCode) {
            default:
            case 0:
                simpleAlert(
                    LocalizeText('connection.server.error.desc', ['errorCode'], [parser.errorCode.toString()]),
                    NotificationAlertType.ALERT,
                    null,
                    null,
                    LocalizeText('connection.server.error.title')
                );
                break;
            case 1001:
            case 1002:
            case 1003:
            case 1004:
            case 1005:
            case 1006:
            case 1007:
            case 1008:
            case 1009:
            case 1010:
            case 1011:
            case 1012:
            case 1013:
            case 1014:
            case 1015:
            case 1016:
            case 1017:
            case 1018:
            case 1019:
                // TODO: fix dispose
                //event.connection.dispose();
                break;
            case 4013:
                simpleAlert(
                    LocalizeText('connection.room.maintenance.desc'),
                    NotificationAlertType.ALERT,
                    null,
                    null,
                    LocalizeText('connection.room.maintenance.title')
                );
                break;
        }
    });

    useMessageEvent<WiredRewardResultMessageEvent>(WiredRewardResultMessageEvent, (event) => {
        const parser = event.getParser();

        switch (parser.reason) {
            case WiredRewardResultMessageEvent.PRODUCT_DONATED_CODE:
            case WiredRewardResultMessageEvent.BADGE_DONATED_CODE:
                simpleAlert(
                    LocalizeText('wiredfurni.rewardsuccess.body'),
                    NotificationAlertType.DEFAULT,
                    null,
                    null,
                    LocalizeText('wiredfurni.rewardsuccess.title')
                );
                return;
            case 0:
            case 1:
            case 2:
            case 3:
            case 4:
            case 5:
            case 8:
                simpleAlert(
                    LocalizeText(`wiredfurni.rewardfailed.reason.${parser.reason}`),
                    NotificationAlertType.DEFAULT,
                    null,
                    null,
                    LocalizeText('wiredfurni.rewardfailed.title')
                );
                return;
        }
    });

    const onRoomEnterEvent = useCallback(() => {
        if (modDisclaimerShown) return;

        if (RoomEnterEffect.isRunning()) {
            if (modDisclaimerTimeout) return;

            modDisclaimerTimeout = setTimeout(() => {
                onRoomEnterEvent();
            }, RoomEnterEffect.totalRunningTime + 5000);
        } else {
            if (modDisclaimerTimeout) {
                clearTimeout(modDisclaimerTimeout);

                modDisclaimerTimeout = null;
            }

            showSingleBubble(LocalizeText('mod.chatdisclaimer'), NotificationBubbleType.INFO);

            setModDisclaimerShown(true);
        }
    }, [modDisclaimerShown, showSingleBubble]);

    useMessageEvent<RoomEnterEvent>(RoomEnterEvent, onRoomEnterEvent);

    return {
        alerts,
        bubbleAlerts,
        confirms,
        simpleAlert,
        showVoltAlert,
        showTradeAlert,
        showConfirm,
        showSingleBubble,
        closeAlert,
        closeBubbleAlert,
        closeConfirm
    };
};

export const useNotificationState = () => {
    const { alerts, bubbleAlerts, confirms } = useSharedHook(useNotificationStore);

    return { alerts, bubbleAlerts, confirms };
};

export const useNotificationActions = () => {
    const { simpleAlert, showVoltAlert, showTradeAlert, showConfirm, showSingleBubble, closeAlert, closeBubbleAlert, closeConfirm } =
        useSharedHook(useNotificationStore);

    return {
        simpleAlert,
        showVoltAlert,
        showTradeAlert,
        showConfirm,
        showSingleBubble,
        closeAlert,
        closeBubbleAlert,
        closeConfirm
    };
};

export const useNotification = () => useSharedHook(useNotificationStore);

registerSharedHook(useNotificationStore);
