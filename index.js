import 'dotenv/config';
import app from './src/app.js';
import { getDb } from './src/config/db.js';

const port = process.env.PORT || 5000;

if (!process.env.VERCEL) {
  getDb()
    .then(() => console.log('MongoDB connected'))
    .catch((err) => console.error('MongoDB connection failed:', err.message));
  app.listen(port, () => console.log(`BookNook server running on port ${port}`));
}

export default app;
