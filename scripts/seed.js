import 'dotenv/config';
import { getDb } from '../src/config/db.js';

const unsplash = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=80`;
const olCover = (isbn) => `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`;


const BOOKS = [
  ['Milk and Honey', 'Rupi Kaur', 'Fiction', 3, 3, 'A bestselling poetry and prose collection about love, loss, trauma and healing, told in short, honest pieces.', unsplash('photo-1544947950-fa07a98d237f'), 2],
  ['The Magic Library', 'Eleanor Whitfield', 'Kids', 2, 2, 'A gentle fantasy about a library where the books float off the shelves at night and every story wakes up.', unsplash('photo-1532012197267-da84d127e765'), 4],
  ['How Innovation Works', 'Matt Ridley', 'Science', 4, 4, 'An exploration of how new ideas are born, tested and spread, from steam engines to vaccines to the modern internet.', unsplash('photo-1589829085413-56de8ae18c73'), 6],
  ['Zero to One', 'Peter Thiel', 'Others', 1, 1, 'Notes on startups and how to build something new, with practical ideas on creating the future instead of copying the present.', unsplash('photo-1512820790803-83ca734da794'), 8],
  ['A Short History of Reading', 'Julian Hart', 'History', 1, 0, 'A friendly look at how people have read through the ages, from clay tablets and scrolls to printed books and libraries.', unsplash('photo-1495446815901-a7297e633e8d'), 11], // 0 left on purpose, to show "Not Available"
  ['101 Essays That Will Change the Way You Think', 'Brianna Wiest', 'Others', 2, 2, 'Short, thoughtful essays on habits, emotions and everyday life, written to help readers see their own thinking more clearly.', unsplash('photo-1519682337058-a94d519337bc'), 14],
  ['The Alchemist', 'Paulo Coelho', 'Fiction', 3, 3, 'A shepherd boy follows a dream across the desert in search of treasure and learns to listen to his heart.', olCover('9780062315007'), 16],
  ['Pride and Prejudice', 'Jane Austen', 'Fiction', 2, 2, 'A sharp, witty story of manners, family and love, as Elizabeth Bennet and Mr Darcy slowly overcome their first impressions.', olCover('9780141439518'), 18],
  ['Cosmos', 'Carl Sagan', 'Science', 2, 2, 'An illustrated journey across 15 billion years of cosmic evolution, from the origins of life to human curiosity about the stars.', olCover('9780345539434'), 20],
  ['A Brief History of Time', 'Stephen Hawking', 'Science', 3, 3, 'A landmark exploration of black holes, the Big Bang and quantum mechanics, written in clear language for everyday readers.', olCover('9780553380163'), 22],
  ['Sapiens', 'Yuval Noah Harari', 'History', 4, 4, 'A sweeping story of humankind, from the first hunter-gatherers to the cities, empires and technologies of today.', olCover('9780062316110'), 25],
  ['The Silk Roads', 'Peter Frankopan', 'History', 2, 2, 'World history told from the crossroads between East and West, where empires, ideas and faiths met and traded.', olCover('9781101912379'), 28],
  ['The Little Prince', 'Antoine de Saint-Exupéry', 'Kids', 1, 1, 'A poetic tale of friendship and wonder, as a young traveler visits distant planets before arriving on Earth.', olCover('9780156012195'), 31],
  ['Atomic Habits', 'James Clear', 'Others', 3, 3, 'A practical guide to building good habits and breaking bad ones through small changes that add up over time.', olCover('9780735211292'), 34],
];

const ownerEmail = (process.env.SEED_OWNER_EMAIL || 'demo@booknook.library').toLowerCase();
const ownerName = process.env.SEED_OWNER_NAME || 'BookNook Demo';
const day = 24 * 60 * 60 * 1000;

const books = (await getDb()).collection('books');
const reset = process.argv.includes('--reset');

if (!reset && (await books.countDocuments({ seeded: true })) > 0) {
  console.log('Sample books already exist. Run "npm run seed -- --reset" to replace them.');
  process.exit(0);
}
if (reset) await books.deleteMany({ seeded: true });

await books.insertMany(
  BOOKS.map(([title, author, category, totalCopies, copies, description, image, daysAgo]) => ({
    title, author, category, totalCopies, copies, description, image,
    addedByName: ownerName,
    addedByEmail: ownerEmail,
    createdAt: new Date(Date.now() - daysAgo * day),
    seeded: true,
  }))
);
console.log(`Inserted ${BOOKS.length} sample books for ${ownerEmail}`);
process.exit(0);
