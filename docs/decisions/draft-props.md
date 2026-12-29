# Props that never change may be destructured

Accepted on 29 December 2026.

`const { commands } = props.controls` reads a prop once. If a parent passes another object later, the component keeps using the old one. The components had 217 such lines.

We changed seven of them to plain reads, because their prop holds state or has a name that other components use for something that changes. We followed the other 210 through every parent up to the place where the object is made. None can change while the component is mounted. The hotel makes the controls once in `hotel-controls.ts` and shows the interface once. A plugin gets its `hotel` once, when it starts. Forbidding the pattern would replace 210 lines by about 940 longer reads, such as `props.controls.commands`, without fixing a fault.

The list `FIXED_PROPS` in `no-destructured-props.ts` therefore names the props that stay the same. The rule holds both sides to it:

- Outside an event handler, memo or other inner function, a component may destructure only a prop on the list.
- A parent must give a prop on the list a plain reference. A call such as `controls={controls()}` or a choice between two objects is refused, because its result can change.

Put a prop on the list only when its object lives as long as the component and holds commands and sources, not the state itself. `room` is not on it, because a room replaces its `visit` and other state.

The rule cannot see through a spread such as `<Panel {...choose()} />`, nor `const { controls } = readSomething()`.
