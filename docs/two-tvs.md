# More than one TV

Every TV running Family OS makes its own id and keeps it, with its name, on that TV (`hub/fos-tv-name.js`).

- Control (`control/`) and Reels show a **Which TV?** picker (`hub/tv-picker.js`): all TVs, or one. The choice is shared by both pages on that phone.
- The picker asks "who is there?" on the Realtime broadcast channel `fos-tvs`; TVs answer with id, name and what is showing. Nothing is stored in the database.
- A command for one TV carries that id in `hub_commands.payload.tv`. Other TVs ignore it. No id means every TV, as before.
- Home cards and slides are shared, so Update TV always goes to every TV.
- Like `hub_commands`, the channel uses the public browser key: household trust, not a login.
- The older Display 1 and Display 2 buttons use `hub_state` and the old display pages, not the TV app.
