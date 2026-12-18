# Install

To see one first, with nothing to set up: `pnpm install && pnpm dev` (the [README](README.md#-checkpoint-1-see-it) says what you get). What follows is a portal that is kept.

For whoever runs a portal for their people: one process, one config, one database file, on a machine you choose.

## What it needs

- Node.js 22.18 or newer, and pnpm (`corepack enable` gives the version the repository names).
- An OpenAI-compatible chat-completions endpoint for the companion (a company gateway, LM Studio, vLLM, …), if you want one.
  Without it the portal is a plain chat.

## Build

```bash
git clone https://github.com/GratiaOS/portal && cd portal
corepack enable
pnpm install
pnpm run build && pnpm --filter portal-ui build   # the server, then its page
```

## Configure

```bash
cp portal.example.json portal.local.json   # the config; gitignored, with no secrets in it
cp .env.example .env                       # the model's address and key: PORTAL_LLM_BASE_URL, PORTAL_LLM_API_KEY
```

In `portal.local.json`:

- `participants`: the people (`human`) and the companion (`companion`), by alias. A person may be given a `sign`, one emoji
  written after their name (`"sign": "🦁"`); each one can change their own in the page, and the one given shows again when they
  let theirs go.
  A sign is an emoji of Unicode Emoji 11.0 (2018) or older, a ceiling of compatibility, so that it is drawn on the phones of that time and after, not a promise for every old phone;
  a newer one is refused (`sign must be one emoji of Unicode Emoji 11.0 or older`). The list is `src/sign-vocabulary.ts`,
  generated from Unicode's `emoji-test.txt` by `node scripts/gen-sign-vocabulary.mjs`.
- `rooms`: the rooms, each an `id` (a slug) and a `title`.
- `"staticDir": "ui/dist"`, so the portal serves its page next to its API.
- `dbPath`: where the database file lives (`data/portal.db`).
- `retention`: what the portal keeps. By default each room keeps the last 14 days or its last 999 messages, whichever ends first,
  and lets go of the rest (`{ "days": 14, "messages": 999 }`). A portal that must keep more says so here, up to `"forever"`; the
  companion then tells its people.
- `nova`: the companion, the model, and `knowledgeDir`, the folder of markdown she answers from (`nova.exclude` keeps parts of it
  from her). Without `knowledgeDir` she still talks, with nothing written down for her yet: about the portal from its facts, and
  about anything else she says she does not know yet. Leave the section out for a plain chat.

A person whose name changes is renamed, not added: give them the new `alias` and `"renamedFrom": "old"` in `participants` (and move their token to the new alias in the tokens file, keeping its value, so the same key still opens). At the next start what they said, the mentions of them, their sign and their place move to the new name, with no one left behind under the old one; what they wrote is as it was written, and `@old` inside a sentence stays as it was typed. It is done once: when the old name is no longer there, `renamedFrom` does nothing, and you can take it out. Only people are renamed.

A room whose id changes is renamed the same way: give it the new `id` and `"renamedFrom": "old"` in `rooms` (and the new id in `guests.room`, if it is the guest room). At the next start what was said there, the guests who are in it and what its knowledge lacked move to the new id, and the old one is gone; `#old` inside a sentence stays as it was typed, and a link to `#old` opens the first room. It is done once too. A room that is only taken out of `rooms` is not removed: it stays, with what was said in it, after the others.

The rooms are listed in the order `rooms` gives them, and the first one is where a person lands.

Then a token for each person, kept in a file of its own (`chmod 600`):

```bash
pnpm --filter portal tokens portal.local.json new quartz   # and the same for forge, relay, pulse, local and rdm
pnpm --filter portal tokens portal.local.json show quartz | pbcopy   # hand it over in person or through a channel you trust
```

### Languages

The page and what the portal says in Nova's place come in Romanian, English and Spanish (`ro`, `en`, `es`), and Nova answers in
whatever language she is written to. A person's language is their `locale` in `participants` (`"es"`, `"ro"`, `"en-GB"`…); without it, the page follows
the browser, and what the portal says in her place follows nothing and is in English. A visitor's is the first of the three their browser asks for
(`Accept-Language`), or English, kept only as long as their name is. Any other language falls to English. Adding a fourth is a file of the page
(`ui/src/lib/strings.ts`) and one of the portal (`src/nova.ts`).

### A guest room (optional)

A portal can let visitors in without a key of their own, into one room. Declare a room of kind `guest` and name it in `guests`:

```json
"rooms": [
  { "id": "general", "title": "General" },
  { "id": "guests", "title": "Guests", "kind": "guest" }
],
"guests": { "room": "guests", "maxActive": 20, "minutes": 60, "forgetAfterMinutes": 5, "trailMinutes": 15, "perCaller": { "count": 5, "perMinutes": 10 } }
```

A visitor who leaves (`POST /api/guest/leave`, with their key) ends their own time at once: the key stops opening anything, their stream closes, and the room has a slot free. What they said stays until the room ends by absence.

`POST /api/guest` (no key) then gives a visitor a name of the hour (`owl`, `fox`…), a key and the room, for `minutes`. What a guest may do is
what that binding gives them, in that room: they read and write there, and nothing else exists for them (no other room, none of your people,
not what the knowledge lacked), and they cannot ask the companion. `maxActive` is how many guests the portal hosts at once (past it the
door answers `503`); `perCaller` is how many one address may bring in per window (`429`), and counts by the address the connection has (see `clientIpHeader`).
What a guest says has a **trail**: each message is let go `trailMinutes` (15) after it was said, one at a time (one statement at the same check, never a timer per message), and the page fades it before, from the time it carries.
The room **ends by absence**: `forgetAfterMinutes` (5) after the last guest's time is over, what was said there, the guests of it, their keys and
their bindings are let go, so the next visitors find an empty room and nothing of the last ones. A room with someone still in their time is never
touched, and the team's rooms never are. It is checked every few minutes (at most ten; on Cloudflare, at the object's alarm), so the end can come a little late.
Without `guests`, there is no door. Only the digest of a guest's key is kept.

**The page for a visitor.** When the portal has a door, its gate offers **Step through** under the field for a key. A link to `/guest` (on your own
site, in a mail) steps through by itself and asks for nothing: no key field, no name. The visitor lands in the one room, with no list of rooms and none of
your people; the page says only whether someone else is there, never how many or who. Their key lives as long as the tab, and when their time is over the gate says so.

**The companion for guests** is off until you turn it on, and it is never the team's: she has an engine of her own, a folder of her own, and a
budget she keeps.

```json
"guests": {
  "room": "guests",
  "nova": {
    "enabled": true,
    "llm": { "baseUrl": "https://engine-for-guests.example/v1", "model": "…", "apiKeyEnv": "PORTAL_GUESTS_LLM_API_KEY" },
    "knowledgeDir": "public-docs",
    "questions": 5,
    "perHour": 60
  }
}
```

- **`llm` is required to turn her on**, and is not inherited from the team's `nova.llm`: the engine that answers strangers is chosen on purpose.
- **`knowledgeDir`** is a folder written for visitors, apart from the team's. The repository gives one to start from, `guest-docs/`: five short documents about the portal as a program (what it is, what a portal keeps, who Nova is, how to run your own, what a visit is), the same for anyone who runs one. Point at it (`"knowledgeDir": "guest-docs"`, beside a config at the root), extend it with what *your* visitors should know, or replace it; a test keeps its figures equal to the program's defaults, so if you change a default, change them. It is never a filter on the team's folder: what is not in what is sent
  to the model cannot be got out of it. What she may say about the portal is made for guests too (no name of the team, no server).
- **`questions`** is how many each guest may ask in their visit (5), and **`perHour`** how many all the guests together may ask in an hour (60).
  Both are counted when the question is asked, before the model is called, so a model that fails still costs one; past either, the portal says so
  in a plain line. What a visitor asks is never put on the list of what the knowledge lacked.
- On Cloudflare she is the same, with her own secret for the engine's key (the name `guests.nova.llm.apiKeyEnv` gives; set it with `wrangler secret put`, as for the team's) and her folder bundled apart from the team's at each `pnpm cloudflare:deploy`. Without the secret she does not answer guests, and the log says so; a folder changed after the deploy waits for the next one.

### Drops: a one-way box on a frequency (optional)

A portal can have boxes that anyone may leave a short packet in, without saying who they are and without a key, and that only one person opens. It is [RFC 002](docs/rfc-002-drop.md). Without a `drops` block there is nothing of it: the routes answer `404` and nothing else changes.

```json
"drops": {
  "frequencies": [{ "freq": "99.6", "title": "🎁 CTT", "holder": "rdm" }],
  "allowOrigins": ["https://amigo.sh"]
}
```

- `frequencies`: each a `freq` (one to three digits, a dot, one digit), an optional `title` (one line, up to 40 characters; the frequency itself when left out) and a `holder`, the alias of a person (`human`). One holder to a frequency and one frequency to a person, in this version. The holder opens the box in the page, as one more entry after the rooms, and is the only one who can.
- `allowOrigins`: the exact origins whose pages may leave a packet from a browser (`"https://amigo.sh"`, no path, no `*`). **Empty by default**: the route then sends no CORS header at all, and only something that is not a browser can reach it. A portal that does not list the origin of a page cannot be written to from that page.
- The limits of the door, which has no key (the numbers are what guards it, and they are starting values, not measured ones): `maxBytes` 8192 (the body, in UTF-8), `perAddress` `{ "perMinute": 15, "burst": 3 }` (for one address on one frequency), `perFrequency` `{ "perMinute": 60 }`, `capacity` 50 (packets alive on a frequency; past it the oldest is let go), and `fade` `{ "default": "7d", "max": "30d" }` (a longer one is cut to the longest, which can be at most `90d`).
- A packet to a frequency nobody holds is taken and kept nowhere, and the answer is the same `204`, so the answer says nothing of which frequencies exist. Packets are not kept by `retention`: each lives for its own fade and is gone from the file at it (on Node a timer lets go of what has faded at least once a minute; on Cloudflare the object's alarm is set to the nearest fade).
- **The address** the limits count by is the one the home says: the socket's, or the header `clientIpHeader` names behind a proxy, and `cf-connecting-ip` on Cloudflare. Behind a proxy that is not named there, everyone has the proxy's address and shares one bucket, so name it (see "Run").
- On Cloudflare the block goes up with the rest of `PORTAL_CONFIG` (`wrangler secret put`), and the object adopts it when it goes idle or within five minutes.

What a person with a frequency needs from outside is a way to leave a packet: Amigo (amigo.sh) sends one from its page, tuned on the frequency, to the portal named by its build (`https://firegate.space` unless told another).

### The tree on the gate

Nothing to set. The olive tree on the gate breathes by itself, eight breaths a minute counted from the same instant for everyone, on the page and from the clock, so two people who open the gate together see the same pulse; nothing is sent, nothing is kept, and nothing is pressed. With less motion asked for by the system, the tree stands still.

## Run

```bash
pnpm --filter portal start                 # reads .env and portal.local.json; logs "portal 0.1.0: listening on …"
curl -s http://127.0.0.1:3100/api/health   # { "ok": true, "version": "0.1.0", "contracts": { "skins": 1 } }
```

Keep it running under whatever keeps a process alive on that machine (systemd, launchd, a container).

The portal listens on `127.0.0.1`. To let people in from elsewhere, put it behind a TLS proxy, since the token travels in a header,
and turn buffering off for `/api/stream` (server-sent events), so that messages arrive as they are written.

Wrong keys are counted for each caller, and a caller who tries ten in a minute is asked to wait (`429`, with `Retry-After`).
The caller is the address of the connection. Behind a proxy that is the proxy's, so everyone would count as one: name the header
your proxy sets with the real address in the config, `"clientIpHeader": "x-forwarded-for"` (the last entry is used, the one your
nearest proxy added). Name it only for a proxy that sets it, since otherwise a caller could choose its own address.

## With a container

The same portal as an image, for whoever keeps their machines with containers: `ghcr.io/gratiaos/portal` (a tag per release, `latest` the last one; `linux/amd64`). The image has the server and its page and nothing else: the config comes in from outside, read only, and `/data` is the one place it writes (the database, and the tokens file). It runs as `node`, not as root.

```bash
mkdir portal && cd portal
curl -O https://raw.githubusercontent.com/GratiaOS/portal/main/container/portal.container.example.json
cp portal.container.example.json portal.json      # edit it: the people, the rooms (the config is described above)
docker volume create portal-data
MOUNTS="-v portal-data:/data -v $PWD/portal.json:/config/portal.json:ro"

# a token for each person of the config (the file lives in the volume); the portal does not start with one missing
docker run --rm $MOUNTS ghcr.io/gratiaos/portal node dist/tokens.js /config/portal.json new quartz
docker run --rm $MOUNTS ghcr.io/gratiaos/portal node dist/tokens.js /config/portal.json new forge
docker run --rm $MOUNTS ghcr.io/gratiaos/portal node dist/tokens.js /config/portal.json new rdm
docker run --rm $MOUNTS ghcr.io/gratiaos/portal node dist/tokens.js /config/portal.json show quartz   # hand it over

docker run -d --name portal --restart unless-stopped -p 127.0.0.1:3100:3100 $MOUNTS ghcr.io/gratiaos/portal
curl -s http://127.0.0.1:3100/api/health
```

In the config of a container the `host` is `0.0.0.0` (the container's own address; what the host lets in is the `-p`), the paths are the ones above (`/data/portal.db`, `/data/portal.tokens.json`, `staticDir` `/app/ui/dist`), and a companion needs her key as an environment variable (`-e PORTAL_LLM_API_KEY`, the name the config gives) and the folder of her knowledge mounted where `knowledgeDir` says. Put a TLS proxy in front, as [above](#run). `container/compose.example.yaml` is the same as a compose file.

**Back up** the volume, not the container: `docker run --rm -v portal-data:/data -v $PWD:/out alpine tar czf /out/portal-data.tgz -C /data .` (stop the portal first, or use SQLite's `.backup` on the file, as above). **Update** by pulling the new tag and running the container again on the same volume; `/api/health` says the version. To build the image yourself: `docker build -t portal .` in a clone.

## Back up

The database is one SQLite file with its write-ahead log beside it. While the portal runs, back it up with SQLite itself:

```bash
sqlite3 data/portal.db ".backup 'portal-backup.db'"
```

or stop the portal and copy `data/portal.db` with its `-wal` and `-shm` files. The config, the tokens file and `.env` are yours to
keep too; none of them is in git. A backup keeps what the portal later forgets: keep backups no longer than the portal keeps
messages, unless you must.

## Update

```bash
git pull && pnpm install && pnpm run build && pnpm --filter portal-ui build
```

Restart the portal, and check the version in `/api/health`. Updates are pulled by you; nothing phones home. What changes from one
version to the next, for whoever runs a portal, is in [CHANGELOG.md](CHANGELOG.md).


### As an app on a phone

The page can be installed from a browser as an app of its own (a window with no address bar, an icon on the home screen). `name` in the config
(up to 40 characters, one line) is what the portal is called there and on its tab; without it, `Portal`. The manifest
(`/manifest.webmanifest`) is made from the config when asked, so two portals on one phone are two apps. The icons (`ui/public/icons/`, one brush stroke
that goes round and curls inward, in the manner of the Gratia mark but not it: that logo is the family's own, see `TRADEMARK.md`) are drawn by
`scripts/make-icons.mjs` and kept in the repository; a portal that is yours should draw its own.

- **Android and desktop Chrome:** ⚙ shows *Install the app* when the browser offers it. **iOS:** Safari has no such button; ⚙ says
  *Share → Add to Home Screen*.
- **What the app keeps:** only the shell of the page (`sw.js`), so that it opens with no network. Nothing under `/api` (what is said,
  the stream), `/skins` or the manifest is ever kept by it: the portal is the one place that holds the room, and it forgets.
- **Staying signed in:** a closed app has no tab to outlive, so a person of the team who signs in *in the installed app* is kept on that
  device until they leave the portal (`localStorage`). In a browser tab nothing changes (the key lives as long as the tab), and a visitor's key is
  never kept past the tab, installed or not.

## On Cloudflare

A portal can also live on Cloudflare: one Worker in front, and one Durable Object that is the whole portal, its database
included. The Workers Free plan is enough for a small team. It is the same portal (the same handler, the same store and the same
page), with these differences, for now:

- **Nova's knowledge is a bundle, not a folder.** It is read from `nova.knowledgeDir` with the same rules as in Node (what
  `nova.exclude` names left out), and goes up with the Worker to your Cloudflare account; a change to the folder needs a new
  deploy. The folder of the companion for guests is a bundle of its own, made the same way, and goes up beside it: nothing of the team's is in it.
- **No skins from a folder**: the looks built into the page only.
- **Forgetting overwrites less.** A forgotten message is deleted, but whether its old bytes are overwritten in Cloudflare's
  storage is Cloudflare's to say: `secure_delete` is refused there.
- **No backup command.** What the object keeps stays on Cloudflare.

The config and the tokens are two secrets, never files in the repository: `PORTAL_CONFIG`, the config as in
`portal.example.json` without `tokensFile`, `dbPath`, `staticDir` and `skinsDir`; and `PORTAL_TOKENS`, `{ "<alias>": "<token>" }`,
as `pnpm tokens` writes its tokens file. With `wrangler` signed in to your account (`npx wrangler@4.136.2 login`; the version is pinned on purpose, the same one the scripts in `package.json` run, so that what was checked is what you use):

```bash
npx wrangler@4.136.2 secret put PORTAL_CONFIG -c cloudflare/wrangler.jsonc < portal.cloudflare.local.json
npx wrangler@4.136.2 secret put PORTAL_TOKENS -c cloudflare/wrangler.jsonc < portal.tokens.local.json
npx wrangler@4.136.2 secret put PORTAL_LLM_API_KEY -c cloudflare/wrangler.jsonc
pnpm cloudflare:deploy
```

The third is the model's key, under the name the config gives in `nova.llm.apiKeyEnv`, typed when asked; without a `nova`
section it is not needed. `pnpm cloudflare:deploy` (and `:dev`) first bundles Nova's knowledge from the config in
`portal.cloudflare.local.json`, or the file `PORTAL_CONFIG_FILE` names, into `cloudflare/knowledge.json` (kept out of git).

After a deploy, or after a secret changes, the object that is the portal keeps running what it was started with while it is busy: by Cloudflare's default (deferred code updates) an active object adopts the new code when it goes idle, or after at most 300 seconds, so the previous code or config can answer for up to five minutes. Look again, after those minutes, before concluding that a change did not arrive. A newer `wrangler` can apply a code update at once (`--durable-objects-code-update-mode immediate`); the version pinned here does not have that flag.

Give it a domain of your own in the Cloudflare dashboard (the Worker, Settings, Domains). To try it on this machine first, put
both secrets in `cloudflare/.dev.vars` (`PORTAL_CONFIG='…'` and `PORTAL_TOKENS='…'`, kept out of git) and run
`pnpm cloudflare:dev`; `pnpm cloudflare:check` checks it all on this machine, with its own people. Nothing is deployed by either.
