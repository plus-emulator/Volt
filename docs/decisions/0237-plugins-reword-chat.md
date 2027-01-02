# A plugin may show a chat line in other words

Accepted on 2 January 2027.

Each spoken line has a number, which `watchSpeech` gives to a plugin. `rewordSpeech` shows other words for that line, in its bubble and in the chat history.

- **The original comes first.** The bubble appears at once with what the player said, and changes when the other words are there. It keeps its place and takes the size of the new words. On a phone it moves back into view when it grows past the edge.
- **The words are plain text.** They give no link, no mark and no colour. The bubble keeps the colour that the speaker chose.
- **The player can always see the original.** With a mouse it shows when the player points at the line. On a touch screen a tap on the bubble changes between both, and the chat history shows the original below the line. A tap on such a bubble does not select the speaker, which a tap on the avatar still does.
- **Reports keep the original.** What a player sends to the staff is what was said.

The client keeps the other words for as many lines as the chat history holds. They go when the plugin stops.
