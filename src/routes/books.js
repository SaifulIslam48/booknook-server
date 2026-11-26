import { Router } from 'express';
import { getDb } from '../config/db.js';
import { verifyJWT } from '../middleware/verifyJWT.js';
import { CATEGORIES, validateBook } from '../utils/validate.js';
import { HttpError, asyncHandler, parseId } from '../utils/http.js';

const router = Router();
const booksCollection = async () => (await getDb()).collection('books');
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { search, category, sort, limit } = req.query;
    const filter = {};

    if (typeof category === 'string' && CATEGORIES.includes(category)) {
      filter.category = category;
    }
    const q = typeof search === 'string' ? search.trim().slice(0, 100) : '';
    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ title: rx }, { author: rx }];
    }

    const direction = sort === 'oldest' ? 1 : -1;
    let cursor = (await booksCollection())
      .find(filter)
      .sort({ createdAt: direction, _id: direction });

    const n = Number.parseInt(limit, 10);
    if (n > 0) cursor = cursor.limit(Math.min(n, 100));

    res.json(await cursor.toArray());
  })
);

router.get(
  '/:id',
  verifyJWT,
  asyncHandler(async (req, res) => {
    const book = await (await booksCollection()).findOne({ _id: parseId(req.params.id) });
    if (!book) throw new HttpError(404, 'Book not found');
    res.json(book);
  })
);

router.post(
  '/',
  verifyJWT,
  asyncHandler(async (req, res) => {
    const { data, errors } = validateBook(req.body || {});
    if (errors.length) throw new HttpError(400, 'Invalid book data', errors);

    const book = {
      ...data,
      copies: data.totalCopies,
      addedByName: req.user.name,
      addedByEmail: req.user.email,
      createdAt: new Date(),
    };
    await (await booksCollection()).insertOne(book);
    res.status(201).json(book);
  })
);

router.patch(
  '/:id',
  verifyJWT,
  asyncHandler(async (req, res) => {
    const _id = parseId(req.params.id);
    const col = await booksCollection();

    const book = await col.findOne({ _id });
    if (!book) throw new HttpError(404, 'Book not found');
    if (book.addedByEmail !== req.user.email) {
      throw new HttpError(403, 'You can only edit books you added');
    }

    const { data, errors } = validateBook(req.body || {}, { partial: true });
    if (errors.length) throw new HttpError(400, 'Invalid book data', errors);
    if (!Object.keys(data).length) throw new HttpError(400, 'Nothing to update');

    const filter = { _id };
    const update = { $set: { ...data, updatedAt: new Date() } };

    if (data.totalCopies !== undefined) {
      const delta = data.totalCopies - book.totalCopies;
      if (delta !== 0) {
        update.$inc = { copies: delta };
        if (delta < 0) filter.copies = { $gte: -delta };
      }
    }

    const result = await col.updateOne(filter, update);
    if (!result.matchedCount) {
      throw new HttpError(409, 'Total copies cannot be lower than the number currently borrowed');
    }
    res.json(await col.findOne({ _id }));
  })
);

router.delete(
  '/:id',
  verifyJWT,
  asyncHandler(async (req, res) => {
    const _id = parseId(req.params.id);
    const col = await booksCollection();

    const book = await col.findOne({ _id });
    if (!book) throw new HttpError(404, 'Book not found');
    if (book.addedByEmail !== req.user.email) {
      throw new HttpError(403, 'You can only delete books you added');
    }

    await col.deleteOne({ _id });
    res.json({ deleted: true, _id });
  })
);

export default router;
