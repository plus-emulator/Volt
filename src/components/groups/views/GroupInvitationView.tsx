import { GroupInvitationActionResultEvent, GroupInvitationChangedEvent, GroupSummary, RespondToGroupInvitationComposer } from '@volt/renderer';
import { FC, useRef, useState } from 'react';
import { LocalizeText, NotificationBubbleType, SendMessageComposer } from '../../../api';
import { LayoutBadgeImageView, VoltCardHeaderView, VoltCardView } from '../../../common';
import { AirSkinButton } from '../../../common/air/AirSkinButton';
import { AirCheckbox } from '../../../common/air/AirWindow';
import { HabboDropMenuView } from '../../../common/dropmenu/HabboDropMenuView';
import { useMessageEvent, useNotification } from '../../../hooks';
import { GroupText, GroupWindowTitle } from './GroupNativeLayout';

interface GroupInvitation {
    invitationId: number;
    roomId: number;
    group: GroupSummary;
}

const SCOPE_ROOM = 0;
const SCOPE_ALL = 1;
const HEADER_COLOR = 0xd5e3e8;

/** AIR 44 group_invitation: one popup at a time for the invitations sent in a room; the others only notify. */
export const GroupInvitationView: FC<{}> = () => {
    const [queue, setQueue] = useState<GroupInvitation[]>([]);
    const [isSuppressed, setIsSuppressed] = useState(false);
    const [scope, setScope] = useState(SCOPE_ROOM);
    const [pending, setPending] = useState(false);
    const [errorCode, setErrorCode] = useState(0);
    // "Do not show again during this session" lasts until the next login.
    const suppressedRooms = useRef(new Set<number>());
    const suppressedEverywhere = useRef(false);
    const { showSingleBubble } = useNotification();
    const invitation = queue[0] ?? null;

    const showNext = () => {
        setQueue((current) => current.slice(1));
        setIsSuppressed(false);
        setScope(SCOPE_ROOM);
        setPending(false);
        setErrorCode(0);
    };

    const removeInvitation = (invitationId: number) => {
        if (invitationId === invitation?.invitationId) showNext();
        else setQueue((current) => current.filter((entry) => entry.invitationId !== invitationId));
    };

    const applySuppression = (checked: boolean, nextScope: number) => {
        setIsSuppressed(checked);
        setScope(nextScope);

        suppressedRooms.current.delete(invitation.roomId);
        suppressedEverywhere.current = false;

        if (!checked) return;

        if (nextScope === SCOPE_ALL) suppressedEverywhere.current = true;
        else suppressedRooms.current.add(invitation.roomId);
    };

    useMessageEvent<GroupInvitationChangedEvent>(GroupInvitationChangedEvent, (event) => {
        const parser = event.getParser();

        if (parser.change !== 0) {
            removeInvitation(parser.invitationId);

            return;
        }

        if (!parser.roomId || suppressedEverywhere.current || suppressedRooms.current.has(parser.roomId)) {
            showSingleBubble(LocalizeText('groups.invitation.notification'), NotificationBubbleType.INFO, null, 'groups/invites');

            return;
        }

        setQueue((current) =>
            current.some((entry) => entry.invitationId === parser.invitationId)
                ? current
                : [...current, { invitationId: parser.invitationId, roomId: parser.roomId, group: parser.group }]
        );
    });

    useMessageEvent<GroupInvitationActionResultEvent>(GroupInvitationActionResultEvent, (event) => {
        const parser = event.getParser();

        if (parser.action === 3) {
            if (parser.resultCode === 0) setQueue([]);

            return;
        }

        const isShown = parser.invitationId === invitation?.invitationId;

        if (isShown) setPending(false);

        if (parser.keepInvitation) {
            if (isShown && parser.resultCode !== 0) setErrorCode(parser.resultCode);

            return;
        }

        removeInvitation(parser.invitationId);

        // The overview reports its own answers; an error for the shown invitation is reported here once it is gone.
        if (isShown && parser.resultCode !== 0) {
            showSingleBubble(LocalizeText(`groups.result.${parser.resultCode}`), NotificationBubbleType.INFO, null, 'groups/invites');
        }
    });

    if (!invitation) return null;

    const answer = (value: number) => {
        setPending(true);
        setErrorCode(0);
        SendMessageComposer(new RespondToGroupInvitationComposer(invitation.invitationId, value));
    };

    return (
        <VoltCardView
            aria-label={LocalizeText('groups.invitation.title')}
            className="volt-group-invitation"
            frameStyle={3}
            isResizable={false}
            role="dialog"
            uniqueKey="group-invitation"
        >
            <VoltCardHeaderView headerText="" onCloseClick={showNext} />
            <GroupWindowTitle title={LocalizeText('groups.invitation.title')} width={450} />
            <div className="volt-group-invitation__contents">
                <div className="volt-group-invitation__header">
                    <div className="volt-group-invitation__badge">
                        <LayoutBadgeImageView badgeCode={invitation.group.badgeCode} isGroup showInfo={false} />
                    </div>
                    <div className="volt-group-invitation__heading">
                        <GroupText
                            background={HEADER_COLOR}
                            className="is-static"
                            overrides={{ color: 0x335969 }}
                            text={LocalizeText('groups.invitation.question')}
                            width={320}
                            wrap
                            x={0}
                            y={0}
                        />
                        <GroupText
                            background={HEADER_COLOR}
                            className="is-static"
                            overrides={{ size: 16, bold: true, color: 0x173f50 }}
                            text={invitation.group.name}
                            width={320}
                            wrap
                            x={0}
                            y={0}
                        />
                        {!!invitation.group.description && (
                            <GroupText
                                background={HEADER_COLOR}
                                className="is-static"
                                overrides={{ color: 0x335969 }}
                                text={invitation.group.description}
                                width={303}
                                wrap
                                x={0}
                                y={0}
                            />
                        )}
                    </div>
                </div>
                {errorCode > 0 && (
                    <GroupText
                        className="is-static"
                        overrides={{ color: 0xc42f3d }}
                        text={LocalizeText(`groups.result.${errorCode}`)}
                        width={422}
                        wrap
                        x={0}
                        y={0}
                    />
                )}
                <div className="volt-group-invitation__buttons">
                    <AirSkinButton
                        caption={LocalizeText('groups.invitation.accept')}
                        disabled={pending}
                        height={30}
                        kind="shiny-thick-green"
                        style={{ width: 100 }}
                        onClick={() => answer(0)}
                    />
                    <AirSkinButton
                        caption={LocalizeText('groups.invitation.reject')}
                        disabled={pending}
                        height={30}
                        kind="shiny"
                        style={{ width: 100 }}
                        onClick={() => answer(1)}
                    />
                    <AirSkinButton
                        caption={LocalizeText('groups.invitation.later')}
                        className="volt-group-invitation__later"
                        height={30}
                        kind="shiny"
                        style={{ width: 100 }}
                        onClick={showNext}
                    />
                </div>
                <div className="volt-group-invitation__preferences">
                    <AirCheckbox
                        checked={isSuppressed}
                        className="volt-group-invitation__checkbox"
                        onChange={(event) => applySuppression(event.target.checked, scope)}
                    />
                    <div className="volt-group-invitation__suppress" onClick={() => applySuppression(!isSuppressed, scope)}>
                        <GroupText
                            className="is-static"
                            overrides={{ size: 11, color: 0x64645d }}
                            text={LocalizeText('groups.invitation.suppress.session')}
                            x={0}
                            y={0}
                        />
                    </div>
                    <HabboDropMenuView
                        className="volt-group-invitation__scope"
                        disabled={!isSuppressed}
                        label={LocalizeText('groups.invitation.suppress.session')}
                        options={[
                            { value: SCOPE_ROOM, label: LocalizeText('groups.invitation.suppress.scope.room') },
                            { value: SCOPE_ALL, label: LocalizeText('groups.invitation.suppress.scope.all') }
                        ]}
                        skinStyle={0}
                        value={scope}
                        onSelect={(value) => applySuppression(isSuppressed, Number(value))}
                    />
                </div>
            </div>
        </VoltCardView>
    );
};
