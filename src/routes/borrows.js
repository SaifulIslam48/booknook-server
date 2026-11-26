import { Router } from 'express';
import { getDb } from '../config/db.js';
import { verifyJWT } from '../middleware/verifyJWT.js';
import { HttpError, asyncHandler, parseId } from '../utils/http.js';

const router = Router();
const BORROW_DAYS = 7;

router.use(verifyJWT);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const bookId = parseId(req.body?.bookId);
    const db = await getDb();
    const books = db.collection('books');
    const borrows = db.collection('borrows');

    const book = await books.findOne({ _id: bookId });
    if (!book) throw new HttpError(404, 'Book not found');
    if (book.copies < 1) throw new HttpError(409, 'This book is not available right now');

    const now = new Date();
    const borrow = {
      bookId: bookId.toString(),
      bookTitle: book.title,
      bookImage: book.image,
      userEmail: req.user.email,
      userName: req.user.name,
      borrowDate: now,
      returnDate: new Date(now.getTime() + BORROW_DAYS * 24 * 60 * 60 * 1000),
    };

    try {
      await borrows.insertOne(borrow);
    } catch (err) {
      if (err.code === 11000) {
        throw new HttpError(409, 'You have already borrowed this book. Return it before borrowing again.');
      }
      throw err;
    }

    const taken = await books.updateOne({ _id: bookId, copies: { $gt: 0 } }, { $inc: { copies: -1 } });
    if (!taken.modifiedCount) {
      await borrows.deleteOne({ _id: borrow._id });
      throw new HttpError(409, 'This book is not available right now');
    }

    res.status(201).json(borrow);
  })
);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const borrows = (await getDb()).collection('borrows');
    res.json(await borrows.find({ userEmail: req.user.email }).sort({ borrowDate: -1 }).toArray());
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const db = await getDb();
    const borrow = await db
      .collection('borrows')
      .findOneAndDelete({ _id: parseId(req.params.id), userEmail: req.user.email });
    if (!borrow) throw new HttpError(404, 'Borrow record not found');

    await db.collection('books').updateOne(
      { _id: parseId(borrow.bookId), $expr: { $lt: ['$copies', '$totalCopies'] } },
      { $inc: { copies: 1 } }
    );
    res.json({ returned: true, _id: borrow._id });
  })
);

export default router;
