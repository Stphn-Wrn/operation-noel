# Operation Christmas (Opération Noël, bordel !)

A tiny Foundry VTT (v13–v14) system for a French comedy one-shot: up to 7 players (7 illustrated pre-generated characters), 4 hours, save Christmas before midnight.

- **Test**: 1d20 + Tinker, Blather or Brawl. 8 or less: catastrophic failure; 9–14: success with a complication; 15–19: success; 20+: spectacular success.
- **Panache**: +5 to a roll, or turn a catastrophic failure into a success with a complication.
- **Hit points**: 12 HP, KO at 0 but never dead, +3 HP after the scene. Attack 1d20 + Brawl, 12+ hits for 1d6 (spectacular: 1d6 + 2). Defend: -3 on the next hit. Healing items.
- **Bosses** (tuned for 7 players): Yule log 30 HP, Grinch 40 HP (his resistance to solving the crisis), with dedicated damage buttons on their sheets.
- **GM console**: session and scene timers, hints, D20 catastrophes, gift mini-game, key fragments, Panache, scenario installer (pre-gens, NPCs with tokens, illustrated items, random tables, four illustrated battle maps with their NPCs already placed, GM handbook and player guide).
- **North Pole screen**: shared with the players. After the password, everyone explores with the mouse (places, folders, files, image viewer) and the whole table sees the same screen. The server room opens once the GM has ticked the three key fragments in the console.
- **Sleigh race**: a real-time keyboard mini-game for the garage scene, one post per player (seven posts). The pilot steers on a black screen while the co-pilot reads the radar; the mechanic manages speed and engine heat, the handler calms the reindeer, the gift keeper catches sliding gifts, the navigator holds the compass and the radio answers the tower with a code shown on another player's screen. The GM's client runs the race and streams it to everyone; the sleigh speeds up all the way; reaching the Great Fir ticks the blue key fragment.
- Works with **Dice Clocks** ("Before midnight" preset) and **Synced YouTube Player**.

The scenario content is in French. Run the tests with `npm test`.

**On The Forge**: The Forge does not serve the images of a system installed from its manifest outside the Bazaar. The system detects it and loads its images from GitHub instead, at the tag of the installed version. After installing or updating on The Forge, run the scenario installation again from the GM console so existing actors, items and scenes pick up the new addresses.
