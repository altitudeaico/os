# The Yes No Game on the Family TV

Opened from its Home card or feature slide (`hub/yesno/home-card.js`, editable in Home control). Phones scan the QR code, which opens `/hub/yesno/pad.html`.

- Say yes or no and you lose a life. Anyone who hears it taps the word beside that person's name.
- The TV is the referee. Only the first tap counts for 3 seconds, and the person who tapped (or whoever is in charge) can undo it for 12 seconds.
- Ends when one player is left or time runs out. Most lives wins; catches break a tie.
- 2 to 16 players. People with no phone can be added by name from any phone. The first phone to join is in charge; the remote can start too.
- Uses `hub/cubiverse/link.js` (a live channel named after the code). First names and game state travel on it. No table is used; the TV keeps the game in its own local storage for 3 hours in case it restarts.
- Questions are in `hub/yesno/questions.js`.
