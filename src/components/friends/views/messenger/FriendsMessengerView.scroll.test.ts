import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('FriendsMessengerView routing and scroll behavior', () => {

    it('routes Staff Chat and direct chats through the same persistent window', () => {
        const source = readFileSync(join(process.cwd(), 'src/components/friends/views/messenger/FriendsMessengerView.tsx'), 'utf8');
        // The links of the messenger are handled by a job outside the window, so they also work while a theme draws the window.
        const jobs = readFileSync(join(process.cwd(), 'src/components/friends/FriendsJobs.tsx'), 'utf8');

        for (const text of [source, jobs]) {
            expect(text).not.toContain('isLegacyStaffChat');
            expect(text).not.toContain('shouldUseLegacyStaffChat');

            // Staff Chat must not get its own branch: both it and direct chats resolve a
            // thread and open the same window, so there is a single routing path.
            expect(text).not.toMatch(/if\s*\(participantId === -1\)/);
        }

        expect(jobs).toContain('const thread = getMessageThread(participantId);');
        expect(jobs.match(/messenger\.showMessenger\(thread\.threadId\);/g)).toHaveLength(1);
        expect(source.match(/setActiveThreadId\(thread\.threadId\);/g)).toHaveLength(1);
    });

    it('uses final component names instead of implementation-origin prefixes', () => {
        const files = [
            'src/components/friends/views/friends-list/FriendsListView.tsx',
            'src/components/friends/views/messenger/FriendsMessengerView.tsx',
            'src/components/friends/views/messenger/FriendsMessengerHabbiconPickerView.tsx',
            'src/components/friends/views/messenger/messenger-thread/FriendsMessengerThreadGroup.tsx'
        ];

        for (const file of files) {
            const source = readFileSync(join(process.cwd(), file), 'utf8');

            expect(source).not.toMatch(/\b(?:swf|air)-/);
        }
    });
});
