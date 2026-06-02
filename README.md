# JOBJACK Tech Assessment — File Explorer

A containerised full-stack application that browses the local filesystem of the host machine.

| Layer | Tech |
|-------|------|
| API | Node.js 20 · TypeScript · Apollo Server 4 (GraphQL) |
| Client | Angular 17 · apollo-angular · Bootstrap 5 |
| Container | Docker + Docker Compose |

---

## Quick start

```bash
# Clone the repo, then:
docker compose up --build
```

| Service | URL |
|---------|-----|
| Client  | http://localhost:8080 |
| GraphQL playground | http://localhost:4000 |

---

## Running locally (without Docker)

### API
```bash
cd api
npm install
npm run dev        # starts on :4000
```

### Client
```bash
cd client
npm install
# Point the dev server proxy at the local API
npm start          # starts on :4200
```

> When running locally set `uri` in `src/main.ts` to `http://localhost:4000/graphql`.

---

## Architecture decisions

- **GraphQL** — single flexible query replaces multiple REST endpoints; the client can request exactly the fields it needs.
- **Node.js streams** — `fs.opendir` + a `Readable` object-mode stream processes 100 k+ entries lazily without loading the full listing into memory.
- **Angular standalone components + RxJS** — declarative data flow via `BehaviorSubject` → `switchMap` keeps state management explicit and side-effect free.
- **Docker volume mount** (`/:/host:ro`) — exposes the host filesystem read-only into the API container so paths feel native to the host OS.

---

## GraphQL example

```graphql
query {
  listDirectory(path: "/home") {
    path
    totalCount
    entries {
      name
      fullPath
      size
      extension
      type
      createdAt
      permissions
    }
  }
}
```
