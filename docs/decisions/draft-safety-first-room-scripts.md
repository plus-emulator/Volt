# The first room may load 149 KB of scripts

Accepted on 2 January 2027.

The script budget of the first room goes from 147 KB to 149 KB. The budget of requests does not change. This adds to [0043](0043-first-room-budget.md).

## Why

The state of the hotel and the commands of its windows are made when the player enters, because a packet can arrive before its window is open. Each new feature therefore adds a little to the first download, even when its window and its packet readers are lazy. Reports, own sanctions, hidden words, campaigns and hunts together bring it to 147.7 KB.

## What we do not do

We do not make the state lazy per feature. A packet that arrives before its state is there would be lost or need a waiting list.
