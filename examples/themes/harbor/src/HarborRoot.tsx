import { type PartProps, Place, VoltPart } from 'volt-plugin-sdk';
import { CreateLinkEvent, useFriends, useSessionInfo, VisitDesktop } from 'volt-plugin-sdk/volt';

const HarborBar = ({ isInRoom }: { isInRoom: boolean }) => {
    const { onlineFriends = [] } = useFriends();

    return (
        <div className="harbor-bar">
            {isInRoom ? (
                <button type="button" data-harbor="hotel" onClick={() => VisitDesktop()}>
                    Leave
                </button>
            ) : (
                <button type="button" data-harbor="enter" onClick={() => CreateLinkEvent('navigator/goto/home')}>
                    Home room
                </button>
            )}
            <button type="button" data-harbor="rooms" onClick={() => CreateLinkEvent('navigator/toggle')}>
                Rooms
            </button>
            <button type="button" className="icon-inventory" data-harbor="inventory" onClick={() => CreateLinkEvent('inventory/toggle')}>
                Bag
            </button>
            <span className="harbor-bar__friends" data-harbor="friends-online">
                {onlineFriends.length} friends online
            </span>
            {isInRoom && <Place name="toolbar.chat-field" className="harbor-bar__chat" />}
            <Place name="toolbar.friend-bar" className="tb-right-friend-bar harbor-bar__friend-bar" />
        </div>
    );
};

const HarborLanding = () => {
    const { userInfo } = useSessionInfo();

    return (
        <div className="harbor-landing" data-harbor="landing">
            <h1>Harbor</h1>
            <p>Welcome back, {userInfo?.username}.</p>
        </div>
    );
};

/** The root of the harbor theme: its own bar and landing page, with the room, the navigator, the inventory and the friends of Volt. */
export const HarborRoot = ({ isInRoom }: PartProps['core.root']) => (
    <>
        {!isInRoom && <HarborLanding />}
        <VoltPart id="core.room" />
        <HarborBar isInRoom={isInRoom} />
        <VoltPart id="core.navigator" />
        <VoltPart id="core.navigator-windows" />
        <VoltPart id="core.inventory" />
        <VoltPart id="core.friends" />
    </>
);
