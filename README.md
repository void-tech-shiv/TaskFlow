# TaskFlow — Task Management Dashboard

![TaskFlow concept cover](assets/cover.svg)

A personal task management dashboard developed for Web Experiment 10. It combines browser-local CRUD operations with a read-only Node.js HTTP API for sample task retrieval.

**Status:** Academic project / implemented local full-stack prototype. Browser and HTTP integration tests have not been executed here; no verified public deployment.

## Features

- Create, edit, complete, reopen and delete tasks.
- Edit in place: preserve ID, creation date and completion state; cancel without losing data.
- Priority and completion filters, text search and live task statistics.
- Preserve the original `tasks` LocalStorage key; normalize legacy numeric IDs and safely handle invalid stored data.
- Safe text-based DOM rendering rather than interpolated HTML.
- Same-origin API request with timeout, error handling and explicit sample import.
- Responsive dark dashboard and accessible controls.

## Run

Requires Node.js 18 or newer. No npm packages are required.

```bash
npm start
```

Open http://127.0.0.1:3000. The server binds to loopback for local development. The optional PORT environment variable overrides port 3000.

## Architecture

- `index.html`, `styles.css`, `script.js`: browser interface.
- `model.js`: validation, normalization, filtering, edit and statistics logic.
- `server.js`: dependency-free Node.js HTTP server, allowlisted static routes and read-only GET/HEAD API.
- `tasks.json`: original sample dataset (five records).
- `tests/`: model and HTTP integration tests.
- `assets/cover.svg`: original concept artwork.

### API

GET /api/tasks returns the original sample task array. HEAD is supported; writes return 405. Unknown paths return 404. Personal tasks are not sent to the API; importing creates a new pending local task.

## Test

```bash
npm test
```

Manually verify edits, cancellation, reload, API loading, import, mobile layout and keyboard navigation.

## Security and limitations

No authentication, database, server-side task mutations or multi-user synchronization. LocalStorage is not suitable for sensitive information. The server restricts routes, removes unnecessary permissive CORS and sets security headers. This is not a production multi-user system. No live URL is listed until verified.
