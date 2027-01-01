# A hotel can hide Quests and Daily tasks

Accepted on 30 December 2026.

- **The official settings.** `toolbar.hide.quests` hides Quests in the Progression menu. `dailytasks.enabled` shows Daily tasks there and lets links open them. Both are settings of the client. PlusEMU sends neither.
- **Ours.** `hotel-settings.json` takes `hasQuests` and `hasDailyTasks`. Both are optional, and both do what the official settings do. A quest link still works when Quests is hidden, as in the official client. A daily tasks link then does nothing and shows no message. The count on the Progression button still includes daily tasks, also as in the official client.
- **The difference.** Without `dailytasks.enabled` the official client hides Daily tasks. Without `hasDailyTasks` we show them, because PlusEMU gives every player daily tasks unless the hotel turns them off, and a player could not reach them otherwise.
