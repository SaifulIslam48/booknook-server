import express from 'express';
import cors from 'cors';
import booksRouter from './routes/books.js';
import borrowsRouter from './routes/borrows.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:3000')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => callback(null, !origin || allowedOrigins.includes(origin)),
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => res.json({ name: 'BookNook API', status: 'ok' }));

app.use('/books', booksRouter);
app.use('/borrows', borrowsRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
