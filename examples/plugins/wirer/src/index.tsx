import { definePlugin, Text, WiredChoiceField, WiredEditorProps, WiredSection } from 'volt-plugin-sdk';

/** The client part of the `wirer` test plugin of the emulator. It draws the editor of the box `wirer_client`, whose slot 0 is 0 or 1. */
export default definePlugin({
    activate(volt) {
        const CheckEditor = ({ values, change }: WiredEditorProps) => (
            <>
                <WiredSection>
                    <Text small>{volt.text('wirer.check.title')}</Text>
                </WiredSection>
                <WiredChoiceField
                    label={volt.text('wirer.check.state')}
                    options={[volt.text('wirer.check.fails'), volt.text('wirer.check.passes')]}
                    value={values.numbers[0]}
                    onChange={(index) => change({ numbers: [index] })}
                />
            </>
        );

        volt.wired.registerEditor('wirer.check', CheckEditor);
    }
});
