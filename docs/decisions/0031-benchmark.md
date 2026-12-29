# The benchmark runs the hotel's own room canvas

Accepted on 29 December 2026.

`@volt/benchmark` may import `@volt/hotel`. The room canvas, its draw schedule and the art cache live in the app, and they decide when a frame is drawn and how long art stays in memory. A copy of them would measure something no player runs. The app exports only the modules the benchmark needs, and nothing in the client imports the benchmark.

The page counts draw calls and script time by wrapping the browser's functions, so the client carries no measuring code.

The rooms name their furniture and garments in code, with fixed random seeds. A hotel without some of that art still gets a result, with a warning.
