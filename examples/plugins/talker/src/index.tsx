import { useState } from 'react';
import { Button, Column, defineMessages, definePlugin, Flex, fromClient, Input, request, Text, toClient, Window } from 'volt-plugin-sdk';

/**
 * The client part of the `talker` test plugin of the emulator. Its `messages` number is 2, as on the server. The server part has
 * wrong names on purpose and writes no `messages.json`, so these typed names are written by hand. `foreign` belongs to another
 * plugin, and Volt must refuse it.
 */
interface Greeting {
    readonly player: number;
    readonly name: string;
    readonly text: string;
    readonly mood: 'Calm' | 'Happy';
    readonly room: number | null;
    readonly numbers: readonly number[];
}

interface Sum {
    readonly total: number;
}

const messages = defineMessages({
    greeting: toClient<Greeting>('talker.greeting'),
    hello: fromClient<{ text: string }>('talker.hello'),
    big: fromClient<{ text: string }>('talker.big'),
    foreign: fromClient<{ text: string }>('echo.hello'),
    ask: request<{ a: number; b: number }, Sum>('talker.ask'),
    failAsk: request<{ a: number }, Sum>('talker.failask')
});

const LOG_LINES = 8;

const describe = (error: unknown) => (error instanceof Error ? error.message : String(error));

export default definePlugin({
    activate(volt) {
        const greeting = volt.store<Greeting | null>(null);
        const log = volt.store<string[]>([]);
        const note = (line: string) => {
            console.info(`[talker] ${line}`);
            log.set((lines) => [`${new Date().toLocaleTimeString()} ${line}`, ...lines].slice(0, LOG_LINES));
        };
        const tryTo = (action: () => void) => {
            try {
                action();
            } catch (error) {
                note(`refused: ${describe(error)}`);
            }
        };

        volt.messages.on(messages.greeting, (body) => {
            greeting.set(body);
            note(`in: talker.greeting "${body.text}"`);
        });

        volt.toolbar.add({
            id: 'talker.button',
            icon: volt.asset('icon.png'),
            label: 'talker.title',
            onClick: () => volt.windows.toggle('talker.main')
        });

        volt.windows.register('talker.main', () => {
            const [text, setText] = useState('hi from the client');
            const current = greeting.use();
            const lines = log.use();

            const sayHello = () =>
                tryTo(() => {
                    volt.messages.send(messages.hello, { text });
                    note(`out: talker.hello "${text}"`);
                });

            const ask = async (name: string, send: () => Promise<Sum>) => {
                note(`out: ${name}`);

                try {
                    const answer = await send();

                    note(`answer: total ${answer.total}`);
                } catch (error) {
                    note(`no answer: ${describe(error)}`);
                }
            };

            return (
                <Window title={volt.text('talker.title')} width={340}>
                    <Column gap={2}>
                        <Text bold>
                            {current
                                ? volt.text('talker.greeting', { text: current.text, name: current.name, mood: current.mood, numbers: current.numbers.join(', ') || '-' })
                                : volt.text('talker.no_greeting')}
                        </Text>
                        <Flex gap={1}>
                            <Input value={text} maxLength={100} onChange={setText} />
                            <Button onClick={sayHello}>{volt.text('talker.hello')}</Button>
                        </Flex>
                        <Flex gap={1} wrap>
                            <Button onClick={() => ask('talker.ask', () => volt.messages.request(messages.ask, { a: 2, b: 3 }))}>{volt.text('talker.ask')}</Button>
                            <Button onClick={() => ask('talker.failask', () => volt.messages.request(messages.failAsk, { a: 1 }))}>{volt.text('talker.fail_ask')}</Button>
                        </Flex>
                        <Flex gap={1} wrap>
                            <Button onClick={() => tryTo(() => volt.messages.send(messages.big, { text: 'x'.repeat(9 * 1024) }))}>{volt.text('talker.too_large')}</Button>
                            <Button onClick={() => tryTo(() => volt.messages.send(messages.foreign, { text: 'hi' }))}>{volt.text('talker.foreign')}</Button>
                            <Button
                                variant="danger"
                                onClick={() => {
                                    throw new Error('a click handler of talker failed on purpose');
                                }}
                            >
                                {volt.text('talker.throw')}
                            </Button>
                        </Flex>
                        <Column gap={0}>
                            {lines.map((line, index) => (
                                <Text key={index} small>
                                    {line}
                                </Text>
                            ))}
                        </Column>
                    </Column>
                </Window>
            );
        });
    }
});
