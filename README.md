# Office Screens

Phone-controlled looping displays for the office TVs.

- **Control panel (phone):** `https://dradamjoy.github.io/office-screens/`
- **TV page (each TV's browser):** `https://dradamjoy.github.io/office-screens/tv/`

## How it works

- Each TV opens the TV page in its web browser (Silk on Fire TV), picks which TV it is, and remembers that choice. No sign-in on the TV.
- A TV plays either **one video nonstop** or a **slideshow** of photos, videos and PDF slides.
- The TV saves every file it needs on the TV itself and plays from the saved copies, so it keeps playing when the internet drops. The page also works offline after a restart (service worker).
- TVs check for changes every 10 seconds and check in once a minute, so the control panel can show whether each TV is playing.
- The power switch blacks out the screen. It does not turn the TV's power off.
- Each TV can run **on a schedule** (days plus on and off times, in Michigan time). Outside those hours the screen goes black on its own and the panel shows *Sleeping until …*. The TV works this out from its own clock, so the schedule holds when the internet is down. The power switch still wins: off is off.

## Backend (Supabase project `office-screens`)

| Table | Who can read | Who can change |
| --- | --- | --- |
| `screens` | anyone (TVs) | admins |
| `media` | admins | admins |
| `checkins` | admins | TVs via `tv_checkin()` only |

Files live in the public `media` storage bucket. Only admins can upload or delete.
Original video files live in the private `originals` bucket (admins only); see `originals/README.md`.

### Admins

Admins are listed in `private.admins`. A new login becomes an admin when it is created with a one-time setup code from `private.setup_codes`. To let someone else manage the TVs, insert a new code and give it to them:

```sql
insert into private.setup_codes (code) values ('JOY-XXXX-XXXX');
```

### File size

The free Supabase plan accepts files up to 50 MB. On the Pro plan, raise the limit in Supabase (Storage > Settings) and update `maxFileMB` in `config.js`.

The on/off schedule is stored in `screens.schedule` (jsonb, null when there is no schedule):

```sql
alter table public.screens add column if not exists schedule jsonb;
```

## Live info slides

`live/` is a web page that rotates through today's date and local weather, a few
gentle local headlines, a fun fact of the day, a mental health research finding, a
moment from psychology history, and someone born on this day. Open it on its own:

    https://dradamjoy.github.io/office-screens/live/?office=ann-arbor

(`office` can be `ann-arbor`, `west-bloomfield`, `east-lansing` or `macomb`.)

Through January 31, 2027 it also shows an **insurance reminder** right after the date, in
every break. The wording switches from "2027 will be here soon" to "Welcome to 2027" on
January 1 and the card goes away on its own after the 31st. Text and dates are in
`INSURANCE` at the top of `live/live.js`.

Put it on a TV from the control panel:
- **One video, nonstop**: turn on **Live info break**. The video plays once, then the
  live slides for the time you pick (1 minute by default), then the video again.
- **Slideshow**: tap **+ Live info** to add it as a slide; move it like any other.

Weather comes from Open-Meteo, headlines from Google News (through rss2json.com), and
"born on this day" from Wikipedia. None needs a key. Headlines about crime, death,
disasters, politics and similar topics are filtered out (`SKIP_WORDS` in `live/live.js`).
If a source is down its card is skipped; when the TV is offline it skips the live
slides and keeps playing the saved video. The facts are in `live/facts.js`: one of each
list per day, the same on every TV. Edit or add to them freely.

## Files

- `index.html`, `app.js`, `app.css`: control panel
- `tv/index.html`, `tv/tv.js`: TV player
- `tv/sw.js`: keeps the TV page available offline
- `config.js`: Supabase address and public key
- `schedule.js`: on/off schedule rules, shared by the panel and the TV player
- `live/`: live info slides (`live.js` for sources and offices, `facts.js` for the daily facts)
- `originals/README.md`: where the original video files are kept (not in this repo)
