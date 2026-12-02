import { type PartProps, Place } from 'volt-plugin-sdk';
import { GetSessionDataManager } from 'volt-plugin-sdk/renderer';
import { CreateLinkEvent, useInventoryUnseenTracker, useSessionInfo, VisitDesktop } from 'volt-plugin-sdk/volt';

/** The toolbar of the lagoon theme. It says where the chat field and the friend bar go. */
export const LagoonToolbar = ({ isInRoom }: PartProps['core.toolbar']) => {
    // Open access: a hook of Volt and a call into the Renderer.
    const { getFullCount: unseen } = useInventoryUnseenTracker();
    const { userInfo } = useSessionInfo();
    const userName = userInfo?.username ?? GetSessionDataManager().userName;

    return (
        <div className="lagoon-toolbar">
            <span className="lagoon-toolbar__name" data-lagoon="user-name">
                {userName}
            </span>
            {isInRoom ? (
                <button type="button" data-lagoon="hotel" onClick={() => VisitDesktop()}>
                    Hotel
                </button>
            ) : (
                <button type="button" data-lagoon="home" onClick={() => CreateLinkEvent('navigator/goto/home')}>
                    Home
                </button>
            )}
            <button type="button" data-lagoon="rooms" onClick={() => CreateLinkEvent('navigator/toggle')}>
                Rooms
            </button>
            <button type="button" data-lagoon="shop" onClick={() => CreateLinkEvent('catalog/toggle/normal')}>
                Shop
            </button>
            <button type="button" className="icon-inventory" data-lagoon="inventory" onClick={() => CreateLinkEvent('inventory/toggle')}>
                Bag{unseen > 0 ? ` (${unseen})` : ''}
            </button>
            <button type="button" data-lagoon="settings" onClick={() => CreateLinkEvent('user-settings/toggle/audio')}>
                Sound
            </button>
            {isInRoom && <Place name="toolbar.chat-field" className="lagoon-toolbar__chat" />}
            <Place name="toolbar.friend-bar" className="tb-right-friend-bar lagoon-toolbar__friends" />
        </div>
    );
};
