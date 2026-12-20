# Assignment 1 — Songs API (Variant 7)
- **Full name:** Medina Alish
- **Group:** SE-2538
- **Last digit of student ID:** 7
- **Variant:** 7 — Songs (`/api/songs`)

## Install and run
```bash
npm install
npm start
npm run dev
```

### Server runs on http://localhost:3000 (or PORT env var).

### Endpoints:
| Method | Path | curl example |
| :--- | :--- | :--- |
| GET | `/` | `curl http://localhost:3000/` |
| GET | `/api/songs` | `curl http://localhost:3000/api/songs` |
| GET | `/api/songs?artist=Frank Ocean` | `curl "http://localhost:3000/api/songs?artist=Frank%20Ocean"` |
| GET | `/api/songs/:id` | `curl http://localhost:3000/api/songs/b1c2d3e4-0001-4000-8000-000000000001` |
| POST | `/api/songs` | `curl -X POST http://localhost:3000/api/songs -H "Content-Type: application/json" -d '{"title":"Novacane","artist":"Frank Ocean","genre":"R&B","durationSec":302}'` |
| PUT | `/api/songs/:id` | `curl -X PUT http://localhost:3000/api/songs/<id> -H "Content-Type: application/json" -d '{"title":"New","artist":"Artist","genre":"Pop","durationSec":200}'` |
| PATCH | `/api/songs/:id` | `curl -X PATCH http://localhost:3000/api/songs/<id> -H "Content-Type: application/json" -d '{"durationSec":210}'` |
| DELETE | `/api/songs/:id` | `curl -X DELETE http://localhost:3000/api/songs/<id>` |

### AI usage statement:
AI tools were used to help understand the assignment requirements, explain Node.js concepts (the event loop, request streams, async/await with fs/promises), and review the code structure. All code was written, tested, and verified by me. I understand every part of the implementation and can explain it during the oral defense.
