// Generated from server-part/messages.json by volt-plugin-sdk. Do not edit: build the server part, then this part.
import { defineMessages, fromClient, request, toClient } from 'volt-plugin-sdk';

export interface GiveKudos {
    readonly to: number;
}

export interface GiveKudosAnswer {
    readonly result: GiveResult;
}

export type GiveResult = 'Given' | 'Self' | 'NoneLeft' | 'NotOnline';

export interface KudosState {
    readonly received: number;
    readonly leftToday: number;
    readonly nextMilestone: number | null;
}

export interface Wave {
    readonly times?: number;
}

export const messages = defineMessages({
    state: toClient<KudosState>('kudos.state'),
    wave: fromClient<Wave>('kudos.wave'),
    give: request<GiveKudos, GiveKudosAnswer>('kudos.give')
});
