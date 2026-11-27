# BookNook Server

Express + MongoDB API for **BookNook**, a small online library: add a book, borrow a book, return a book.

Client repository: add your [booknook-client](https://booknook-client-tawny.vercel.app/) link here.
Live API: [BookNook server](https://booknook-server-lznd.onrender.com)

## Features

- 8 REST endpoints for books and borrows
- JWT protection with `verifyJWT` (tokens issued by BetterAuth, checked against its public JWKS)
- Owner-only edit and delete for books (the owner comes from the token, not the request body)
- Available copies tracked with MongoDB `$inc`
- Double-borrow blocked by a unique database index (one active borrow per user per book)
- Search, category filter, sort and limit on `GET /books`

## Setup

```bash
npm install express cors dotenv mongodb jose
cp .env.example .env     # then fill in your values
npm run dev              # http://localhost:5000
```

Requires Node.js 20 or newer. Optional: `npm run seed` adds the sample books from the UI design.

## Environment variables

| Name | Purpose |
|---|---|
| `PORT` | Port to listen on (default 5000) |
| `MONGODB_URI` / `DB_NAME` | MongoDB connection string and database name |
| `CLIENT_URL` | Allowed browser origins for CORS, comma separated |
| `AUTH_JWKS_URL` | BetterAuth JWKS endpoint, usually `<client-url>/api/auth/jwks` |
| `AUTH_ISSUER` | BetterAuth base URL (token issuer and audience) |
| `JWT_SECRET` | Local testing only. Leave empty in production |

## API

Send `Authorization: Bearer <token>` on every route except `GET /books`.

| Method | Route | Access | Description |
|---|---|---|---|
| GET | `/books` | Public | All books. Query: `search`, `category`, `sort` (newest/oldest), `limit` |
| GET | `/books/:id` | Logged in | One book |
| POST | `/books` | Logged in | Add a book |
| PATCH | `/books/:id` | Owner | Update a book |
| DELETE | `/books/:id` | Owner | Delete a book |
| POST | `/borrows` | Logged in | Borrow a book. Body: `{ "bookId": "..." }` |
| GET | `/borrows` | Logged in | The current user's borrows |
| DELETE | `/borrows/:id` | Borrower | Return a book |

`GET /` is only a health check for the hosting platform.

### Book

`title`, `author`, `category` (Fiction, Science, History, Kids, Others), `description`, `image` (http/https URL), `totalCopies` are sent by the client.
The server adds `copies` (available now), `addedByName`, `addedByEmail` and `createdAt`.

### Borrow

`bookId`, `bookTitle`, `bookImage`, `userEmail`, `userName`, `borrowDate` and `returnDate` (borrow date + 7 days) are set by the server.

### Errors

Errors are JSON like `{ "message": "..." }`, with `errors: [...]` for validation problems.
`400` bad input, `401` missing or invalid token, `403` not the owner, `404` not found, `409` not available / already borrowed.

## Testing the routes locally

1. Put any long random text in `JWT_SECRET` in `.env`.
2. Get a token: `npm run token -- reader@example.com "Test Reader"`
3. Try the routes:

```bash
TOKEN=<paste the token>
curl http://localhost:5000/books?sort=newest\&limit=6
curl -X POST http://localhost:5000/books -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"title":"Dune","author":"Frank Herbert","category":"Fiction","description":"A desert planet and a war for spice.","image":"https://example.com/dune.jpg","totalCopies":2}'
curl -X POST http://localhost:5000/borrows -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"bookId":"<book _id>"}'
curl http://localhost:5000/borrows -H "Authorization: Bearer $TOKEN"
```

Things to confirm: a second identical borrow returns `409`; a book with 0 copies returns `409`; another user cannot PATCH or DELETE your book (`403`); returning a book raises `copies` by 1.
Before deploying, remove `JWT_SECRET` so only BetterAuth tokens are accepted.

## Deploy (Render)

Build command `npm install`, start command `npm start`, and add the same environment variables in the dashboard.
In MongoDB Atlas, allow the host's IP address (or 0.0.0.0/0 while testing).
