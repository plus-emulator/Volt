import { GroupInvitationActionResultEvent, GroupInvitationChangedEvent } from '@volt/renderer';
import { FC, useRef, useState } from 'react';
import { LocalizeText, NotificationBubbleType } from '../../../api';
import { LayoutBadgeImageView, VoltCardHeaderView, VoltCardView } from '../../../common';
import { AirSkinButton } from '../../../common/air/AirSkinButton';
import { HabboDropMenuView } from '../../../common/dropmenu/HabboDropMenuView';
import { useMessageEvent, useNotification, usePhoneWidth } from '../../../hooks';
import { GroupInvitation, isInvitationAnswerPending, useGroupsWindowStore } from '../../../state';
import { answerGroupInvitation } from './GroupInvitationJobs';
import { GroupCheck, GroupText, GroupWindowTitle } from './GroupNativeLayout';

const SCOPE_ROOM = 0;
const SCOPE_ALL = 1;
const HEADER_COLOR = 0xd4e2e7;

/** AIR 44 group_invitation: one popup at a time for the invitations sent in a room; the others only notify. */
export const GroupInvitationView: FC<{}> = () => {
    const invitation = useGroupsWindowStore((state) => state.shownInvitation);
    const pending = useGroupsWindowStore((state) => isInvitationAnswerPending(state, invitation?.invitationId));
    const [isSuppressed, setIsSuppressed] = useState(false);
    const [scope, setScope] = useState(SCOPE_ROOM);
    const [errorCode, setErrorCode] = useState(0);
    const queue = useRef<GroupInvitation[]>([]);
    // "Do not show again during this session" lasts until the next login.
    const suppressedRooms = useRef(new Set<number>());
    const suppressedEverywhere = useRef(false);
    const { showSingleBubble } = useNotification();
    const contentWidth = usePhoneWidth(422, 44);
    const headingWidth = usePhoneWidth(320, 146);

    const isRoomSuppressed = (roomId: number) => suppressedEverywhere.current || suppressedRooms.current.has(roomId);
    const notify = () => showSingleBubble(LocalizeText('groups.invitation.notification'), NotificationBubbleType.INFO, null, 'groups/invites');

    /** Shows the next waiting invitation as a new popup; the suppressed ones before it only notify. */
    const showNext = () => {
        let next = queue.current.shift() ?? null;

        while (next && isRoomSuppressed(next.roomId)) {
            notify();
            next = queue.current.shift() ?? null;
        }

        setIsSuppressed(false);
        setScope(SCOPE_ROOM);
        setErrorCode(0);
        useGroupsWindowStore.getState().setShownInvitation(next);
    };

    const removeInvitation = (invitationId: number) => {
        queue.current = queue.current.filter((entry) => entry.invitationId !== invitationId);

        if (useGroupsWindowStore.getState().shownInvitation?.invitationId === invitationId) showNext();
    };

    const applySuppression = (checked: boolean, nextScope: number) => {
        setIsSuppressed(checked);
        setScope(nextScope);

        suppressedEverywhere.current = checked && nextScope === SCOPE_ALL;

        if (checked && nextScope === SCOPE_ROOM) suppressedRooms.current.add(invitation.roomId);
        else suppressedRooms.current.delete(invitation.roomId);
    };

    useMessageEvent<GroupInvitationChangedEvent>(GroupInvitationChangedEvent, (event) => {
        const { change, invitationId, roomId, group } = event.getParser();
        const shown = useGroupsWindowStore.getState().shownInvitation;

        if (change === 1) {
            removeInvitation(invitationId);

            return;
        }

        if (shown?.invitationId === invitationId || queue.current.some((entry) => entry.invitationId === invitationId)) return;

        if (!roomId || isRoomSuppressed(roomId)) {
            notify();

            return;
        }

        queue.current.push({ invitationId, roomId, group });

        if (!shown) showNext();
    });

    useMessageEvent<GroupInvitationActionResultEvent>(GroupInvitationActionResultEvent, (event) => {
        const { action, resultCode, keepInvitation, invitationId } = event.getParser();

        if (action === 3) {
            if (resultCode !== 0) return;

            queue.current = [];
            showNext();
        } else if (!keepInvitation) removeInvitation(invitationId);
        else if (resultCode !== 0 && useGroupsWindowStore.getState().shownInvitation?.invitationId === invitationId) setErrorCode(resultCode);
    });

    if (!invitation) return null;

    const answer = (accept: boolean) => answerGroupInvitation(invitation.invitationId, accept);

    return (
        <VoltCardView
            aria-label={LocalizeText('groups.invitation.title')}
            className="volt-group-invitation"
            frameStyle={3}
            isResizable={false}
            role="dialog"
            uniqueKey="group-invitation"
            activation={invitation}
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
                            width={headingWidth}
                            wrap
                            x={0}
                            y={0}
                        />
                        <GroupText
                            background={HEADER_COLOR}
                            className="is-static"
                            overrides={{ size: 16, bold: true, color: 0x173f50 }}
                            text={invitation.group.name}
                            width={headingWidth}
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
                                width={Math.min(303, headingWidth)}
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
                        width={contentWidth}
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
                        onClick={() => answer(true)}
                    />
                    <AirSkinButton
                        caption={LocalizeText('groups.invitation.reject')}
                        disabled={pending}
                        height={30}
                        kind="shiny"
                        style={{ width: 100 }}
                        onClick={() => answer(false)}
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
                    <GroupCheck
                        checked={isSuppressed}
                        kind="checkbox"
                        label={LocalizeText('groups.invitation.suppress.session')}
                        x={0}
                        y={13}
                        onSelect={() => applySuppression(!isSuppressed, scope)}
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
                        popupClassName="volt-group-native__dropmenu-popup"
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
