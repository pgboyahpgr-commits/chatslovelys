# 💬 Lovely — Push Relay Server

The small piece of infrastructure behind **Lovely**, a peer-to-peer messenger.
Messages go device-to-device; this server only helps devices *find* each other.

## Why it exists

A pure P2P app still needs a meeting point. Without one, two phones behind
carrier NAT can never open a connection on their own. This relay handles exactly
that and nothing else — it never sees your message contents.

## What it does

| Responsibility | How |
|---|---|
| **Device registry** | Keeps a short-lived map of which peer ID is reachable on which socket |
| **Signalling** | Forwards connection offers/answers over Socket.IO so two peers can negotiate directly |
| **Presence** | Tells a client when the peer it wants to message comes online |

Everything that matters — message encryption, delivery, storage of chat history —
happens on the devices.

## Stack

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-010101?style=flat-square&logo=socket.io&logoColor=white)

## Run it locally

```bash
npm install
cp .env.example .env    # then set your values
npm run dev             # watches for changes
```

```bash
npm start               # production
```

Default port comes from `PORT` in your `.env`.

## Project layout

```
src/
├── index.js            # Express + Socket.IO bootstrap
├── socket-handler.js   # signalling events between peers
└── device-registry.js  # who is online, and where to reach them
```

## Notes

- The registry is intentionally **in-memory**. Restart the relay and peers simply
  re-announce themselves — there is no state worth persisting.
- Presence entries expire; stale devices don't linger as "online".
- Deploy this anywhere that allows WebSockets (Render, Fly, a VPS). It's stateless,
  so you can run several instances behind a sticky-session load balancer.

---

<sub>Part of the [Lovely](https://github.com/pgboyahpgr-commits) family of privacy-first apps.</sub>
