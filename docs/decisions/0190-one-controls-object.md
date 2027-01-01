# Components get one controls object and name what they read

Accepted on 1 January 2027.

The app hands the interface one object, `HotelControls`, with a bundle for each feature. Many bundles also held copies of other members: twelve had their own `locateImage`, seven had `links` and seven had `purse`. A component could read the same service on several paths, and each new window needed more lines that only passed something on.

- **One place for each service.** What more than one feature uses stands once at the top of `HotelControls`: `links`, `locateImage`, `purse`, `player`, `room`, `openPanel`, `openHelpPage` and the painters. A bundle holds only what belongs to its feature.
- **One object goes down.** A window gives its parts the same object as `controls={props.controls}`. It does not build another object, because a new object would change while the component reads it once, see [0042](0042-fixed-props.md). The one exception is the warehouse window. It shows the pages of the shop, which read `catalogue`, so it builds one object with the warehouse in that place. It does this once each time it opens.
- **A component names what it reads.** Its prop is `Pick<HotelControls, 'links' | 'purse'>`, with the members that it reads or hands on. A component that reads only one feature may take its bundle instead, such as `FriendsControls`. A prop type that several components share takes the names as a parameter, such as `FurniturePanelProps<'contents' | 'room'>`. A component that needs more than ten members is a window or a mount, and it takes the whole `HotelControls`.
- **A new small component gets values.** A new button or row gets the value or the function that it uses, not a bundle and not `{...props}` of its parent. Older ones, such as `SocialButtons` and `MuteButtons`, still take one or the other.
- **One bag of commands.** The commands that `session` gives for a window are `commands` of its bundle, whole and with the same names. A second bag has a name of its own, such as `members` or `trading`. `avatar` and `moderation` are only commands, so the bag is the bundle.
- **A file in the app adds something.** A `*-controls.ts` file in `apps/hotel` exists when it adds a loader, an address or a rule that needs the room stage. A bundle that only names sources is written in `hotel-controls.ts`.
- **State of the interface is made in the interface.** What only windows read, such as the open label or the gift order, is made by a function in `packages/interface` that the app calls. The chosen SnowStorm throw stays in the app, because a click in the arena uses it up. The offer that the player carries stays with the room stage, because leaving the room ends it.

We did not use a context or a registry. Either would hide what a component needs, and the props already reach every window.
