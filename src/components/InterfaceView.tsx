import { AnimatePresence, motion } from 'framer-motion';
import { FC } from 'react';
import type { PartProps } from '../../packages/plugin-sdk';
import { InterfacePart } from '../shell/interfaceParts';

/** The interface of Volt: the root part. A theme can draw its own root, and the shell around it stays. */
export const InterfaceView: FC<PartProps['core.root']> = ({ isInRoom }) => (
    <>
        <AnimatePresence>
            {!isInRoom && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <InterfacePart id="core.hotel-view" />
                </motion.div>
            )}
        </AnimatePresence>
        <InterfacePart id="core.toolbar" isInRoom={isInRoom} />
        <InterfacePart id="core.mod-tools" />
        <InterfacePart id="core.wired-creator-tools" />
        <InterfacePart id="core.wired-transaction-logs" />
        <InterfacePart id="core.variables-explorer" />
        <InterfacePart id="core.room" />
        <InterfacePart id="core.chat-history" />
        <InterfacePart id="core.wired" />
        <InterfacePart id="core.avatar-editor" />
        <InterfacePart id="core.badge-leaderboard" />
        <InterfacePart id="core.achievements" />
        <InterfacePart id="core.habbicon-hub" />
        <InterfacePart id="core.navigator" />
        <InterfacePart id="core.navigator-windows" />
        <InterfacePart id="core.voltbubble-hidden" />
        <InterfacePart id="core.inventory" />
        <InterfacePart id="core.catalog" />
        <InterfacePart id="core.cursed-dragon-adoption" />
        <InterfacePart id="core.collectibles-hub" />
        <InterfacePart id="core.collectibles-reward-box" />
        <InterfacePart id="core.friends" />
        <InterfacePart id="core.right-side" />
        <InterfacePart id="core.user-settings" />
        <InterfacePart id="core.vault" />
        <InterfacePart id="core.quests" />
        <InterfacePart id="core.quest-completed" />
        <InterfacePart id="core.daily-tasks" />
        <InterfacePart id="core.reward-track" />
        <InterfacePart id="core.user-profile" />
        <InterfacePart id="core.groups" />
        <InterfacePart id="core.group-forum" />
        <InterfacePart id="core.camera" />
        <InterfacePart id="core.help" />
        <InterfacePart id="core.habbo-pages" />
        <InterfacePart id="core.guide-tool" />
        <InterfacePart id="core.hc-center" />
        <InterfacePart id="core.campaign" />
        <InterfacePart id="core.game-center" />
        <InterfacePart id="core.snow-war" />
        <InterfacePart id="core.floorplan-editor" />
        <InterfacePart id="core.trax-editor" />
        <InterfacePart id="core.install-prompt" />
    </>
);
