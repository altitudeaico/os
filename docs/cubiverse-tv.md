# Cubiverse on the Family TV

Elsie and Emma's game, opened from its Home card, its Home feature slide, or the Cubiverse tile in Emma's World and Elsie's World. The card and slide can be renamed, moved or hidden in Home control (`hub/cubiverse/home-card.js`). From Home, saves are shared by the family.

- Remote: arrows move, OK jumps or chooses, Back goes to the game menu and then back to the World.
- Games: Rainbow Obby, Sky Race, Coin Rush, Tower Climb, Colour Rush, Red Light Green Light, Tag.
- Left out for now: Brookhaven (about 3.2 million triangles a frame, against 50,000 to 370,000 for the others measured), Lava Rising (walls hide the player without a draggable view), and the tap and drag games.
- Saves live on the TV, one set per girl (`tv-emma-`, `tv-elsie-`). Chat, calls and online play are off.
- The TV does not reload itself for an update while the game is open.

## Updating the copy

The TV runs a copy, so new games the girls add do not appear by themselves.

1. Save the current Cubiverse page as an HTML file.
2. `node scripts/cubiverse-tv/build.cjs path/to/cubiverse.html`
3. `node tests/cubiverse.cjs`
4. `scripts/tv-release.sh`

The TV layer is `scripts/cubiverse-tv/tv.js` and `tv.css`. Edit those, not the built page.
Add `?fps` to `/hub/cubiverse/index.html` to see the frame rate.

## Not yet checked

Speed, sound and memory use on the physical TV.

## Phone controller

The Cubiverse menu on the TV shows a QR code and a five-character code. The phone opens `/hub/cubiverse/pad.html`, with nothing to install.

- In a game: stick to move, Jump, and slide the upper area to look around. In menus: arrows and OK. The remote keeps working.
- Up to four phones play together. The first to join picks the games; if it leaves, the next in line does.
- `link.js` uses a Supabase Realtime broadcast channel named after the code. It carries button presses, screen names and the players' first names; nothing is stored on a server and no table is used. Anyone who has the code can move the game, and nothing else.
- If the phone goes quiet while the stick is held, the player stops after about a second.
- `pad.js` is the phone side. The TV side is in `scripts/cubiverse-tv/tv.js`.

## Multiplayer

`scripts/cubiverse-tv/mp.js` is built into the game.

- Coin Rush, Colour Rush, Red Light and Tag: phone players take over computer players.
- Sky Race, Rainbow Obby and Tower Climb: phone players run the course beside player 1, with the rules applied to each in turn. The round ends when everyone finishes, or 45 seconds after the first.
- Views: everyone, split screen, or behind one player. Any phone can press Change view; on the remote it is Play/Pause. Courses start in split screen, the others with everyone in view.

## Look

`scripts/cubiverse-tv/gfx.js` uses the train set's recipe: warm sun, soft shadows, materials that reflect light, correct colour. Small blocks are merged so there is less to draw.
The picture has five quality levels and drops one whenever play falls below 24 frames a second. `?fps` shows the level and `?hold` stops it dropping.

The menu's **Multiplayer** tile opens a joining screen with a large QR code, the four places and a switch for the TV remote to be a player of its own (otherwise it shares player 1 with the first phone).

## Soundtrack

`scripts/cubiverse-tv/music.js` plays Bolaji's Suno tracks from `hub/cubiverse/music/` in place of the built-in tunes, including at Christmas.

- The theme plays on opening, then repeats more quietly. After a game it carries on from where it stopped.
- Each game has two versions that take turns, one per round. The opening plays once, then a loop of whole bars.
- Red Light, Green Light stops the music on RED. It and Tag borrow the Colour Rush and Coin Rush tracks until they have their own.
- Music On/Off is on the menu and is remembered per girl. Sound effects stay on.
- To add a track: `python3 scripts/cubiverse-tv/loops.py tag-1=146=song.mp3`, put the printed times in `LOOP`, name the file in `SONGS`, then rebuild.

## Each phone's own view

During a game each phone shows the world from behind its own player, with the controls on top. `scripts/cubiverse-tv/net.js` runs on both ends.

- The TV plays the game. The phone opens the same page with `?mirror=1`, builds the same world from the TV's random seed, and is told about 30 times a second where players and moving things are. It draws and decides nothing.
- Phone and TV talk directly over the home network (WebRTC data channel, introduced over the `cubi-tv-CODE` channel, with public STUN servers from Cloudflare and Google). If that fails after a few seconds, the same news goes over Supabase Realtime about 6 times a second. That uses Realtime message quota, so it is only the fallback.
- A phone with its own view steers by its own camera, whatever the TV shows.
- "My view: On/Off" on the phone's waiting screen turns it off, for an older phone. A phone without 3D graphics keeps the plain controller.
- The game uses its own `Math.random`, because three.js draws on the real one and would put a phone that joins late out of step.

What the TV shows: Automatic (split screen on courses, everyone together elsewhere), Everyone, Split screen, or one player. Choose it on a phone with **TV view**, on the Multiplayer screen with **TV shows**, or with Play/Pause on the remote during a game.
