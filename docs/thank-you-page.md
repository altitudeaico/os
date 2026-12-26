# Thank you page

`/louder/` is a card for Funmi: her song (the Louder film from `hub/louder`), a short note, and a wall where family and friends add their thank you.

- **Storage:** table `thank_yous` in the family Supabase project, set up by `supabase/migrations/20261226_thank_you_wall.sql`. The page can only use three functions (list, add, remove). It cannot read or change the table directly.
- **Rules:** name up to 40 characters, message up to 400, no links, at most 20 an hour from one connection and 400 a day overall. Messages show straight away.
- **Removing:** people can remove their own from the phone they used. The family's private manage link (`/louder/#manage-...`) can remove any. Only a fingerprint of its key is stored. Removed messages are hidden, not deleted.
- **Names:** `/louder/#Auntie-Bisi` greets that person and fills in their name.
- **Public:** anyone with the link can watch, read and write. Search engines are asked not to list it.
- If the storage is unavailable, the film and note still work and the wall stays hidden.
- **Address:** the page lives at `/louder/`. The first address, `/thankyou/`, forwards there and keeps any name on the end.
