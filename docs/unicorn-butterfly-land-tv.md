# Unicorn and Butterfly Land with Elsie and Emma

Emma and Bolaji's game for the Family TV (28 Dec 2026). Opened from its Home card or feature slide (`hub/ubland/home-card.js`, editable in Home control).

- Collect sparkles, stand on a flower to build what it shows, feed the unicorns and butterflies at their picnics, and earn more.
- Slime Kitchen: pick a colour, squish it until it is big, do another, push them together until they stick, then choose what food to make.
- Lands: the meadow, Unicorn Land, Butterfly Lounge and the Rainbow Castle. 19 things to build, plus a bag of decorations to put anywhere.
- Remote: arrows walk, OK does what the bottom of the screen says, Back is the menu. OK with nothing nearby opens the bag.
- Playing alone as one sister, the other walks with you and helps feed the guests.
- Phones: the QR code opens `/hub/ubland/pad.html`. Up to four players: Elsie, Emma, a unicorn and a butterfly. The picture splits when players walk apart. It uses `hub/cubiverse/link.js` with codes starting `ub-`; only button presses, first names and what is on screen travel on it. There is no chat and no finding strangers.
- The land is saved on that TV only (`ubland-1` in local storage).

## Models

`scripts/ubland/` makes `kit.bin` and `ground.jpg` (needs `pip install bpy scipy scikit-image pillow`).

    cd scripts/ubland && python3 ground.py && python3 kit_world.py ../../hub/ubland/kit.bin

`girls.py`, `face.py` and `lib.py` are the family's own 3D Elsie and Emma from Christmas Day; `kit_girls.py` makes them lighter and gives them joints. `kit_world.py` has everything else.

## Quality

Five picture levels; it drops one when play stays below 25 frames a second. `?fps` shows the level, `?hold` stops it changing, `?level=0` to `4` starts at one.

## Not yet checked

Speed, sound and the live phone link on the physical TV.
