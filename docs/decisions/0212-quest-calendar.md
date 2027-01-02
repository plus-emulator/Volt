# The quest calendar takes the place of the quest list

Accepted on 1 January 2027.

A hotel with a `seasonalCalendar` in its settings shows the calendar where Quests opens. The ordinary list stays at the link `quests/list`, and it leaves out the quests of the calendar.

The hotel sends a completed quest without its id. So a day without an id is done, a day without a quest is missed, and a day after the last quest is still closed. Volt shows two closed days and no more, because the hotel does not send the quests of later days.

At midnight the calendar asks for the quests again, so the new day opens without closing the window.
