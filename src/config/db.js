import { MongoClient, ServerApiVersion } from 'mongodb';

let cached;

export function getDb() {
  if (cached) return cached;

  cached = (async () => {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('MONGODB_URI is not set');

    const client = new MongoClient(uri, {
      serverApi: { version: ServerApiVersion.v1, strict: false, deprecationErrors: true },
    });
    await client.connect();
    const db = client.db(process.env.DB_NAME || 'booknook');

    await Promise.all([
      db.collection('books').createIndex({ createdAt: -1 }),
      db.collection('books').createIndex({ addedByEmail: 1 }),
      db.collection('borrows').createIndex({ bookId: 1, userEmail: 1 }, { unique: true }),
      db.collection('borrows').createIndex({ userEmail: 1, borrowDate: -1 }),
    ]);

    return db;
  })();

  cached.catch(() => {
    cached = undefined;
  });
  return cached;
}
