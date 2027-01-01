# Sound plays on the audio clock

Accepted on 29 December 2026.

The new `sound` package plays hotel sounds, furniture sounds, music and Wired sounds. It may use browser types and imports only `world`.

## It loads after the first click

Browsers block sound until the player clicks or presses a key. The client downloads the package at that moment, so it adds nothing to the first room.

## The browser schedules a whole song at once

A song is a list of clips. When a song starts, the player gives all its clips to the Web Audio clock with exact times, and no code runs while it plays. Volt starts clips from a timer that fires once per second.

Samples last 2 or 4 seconds, but the 8 files we measured were up to 63 milliseconds too long or 57 too short. The player cuts or pads each sample to whole beats of 2 seconds, so a repeated clip stays in time. Volt rounds the length of the file up, so it repeats a sample of 2 seconds every 3 seconds.

Songs start 50 milliseconds late. That gives every clip an exact start, and the next song takes over without a gap.

## The client moves to the next song itself

The emulator announces the next song up to half a second late, and it announces nothing when a playlist with one song starts over. The client knows how long each song lasts, so it starts the next song on time. The emulator's next announcement corrects it.

## Memory

A decoded sample takes up to 0.7 MB. The player keeps the 8 sounds it used last and the samples of the current song, and it prepares the next song 10 seconds early. It forgets the songs when the player leaves the room. Music at volume zero downloads no samples. The audio engine sleeps while nothing plays.

## A song has limits

The arrangement of a song is plain text from the hotel, and each clip in it becomes an audio source. The player reads at most 1,200 clips and 100 different samples and leaves out the rest. That is enough for four tracks of ten minutes with a new clip every 2 seconds, and the samples then take at most about 70 MB.

## When the browser takes the audio away

A phone call, another app or the browser itself can suspend the audio engine. The audio clock then stands still, and nothing starts it again. The player asks for the engine back at once, when the page is shown again and at each click or key press. When it returns, the song goes on where it would have been. Other sounds of that time are not made up for.
