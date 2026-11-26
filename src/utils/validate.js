export const CATEGORIES = ['Fiction', 'Science', 'History', 'Kids', 'Others'];

const text = (v) => (typeof v === 'string' ? v.trim() : '');

function isHttpUrl(v) {
  try {
    const u = new URL(v);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

const rules = {
  title: {
    msg: 'Title must be 2 to 150 characters',
    parse: (v) => (text(v).length >= 2 && text(v).length <= 150 ? text(v) : null),
  },
  author: {
    msg: 'Author name must be 2 to 100 characters',
    parse: (v) => (text(v).length >= 2 && text(v).length <= 100 ? text(v) : null),
  },
  category: {
    msg: `Category must be one of: ${CATEGORIES.join(', ')}`,
    parse: (v) => (CATEGORIES.includes(v) ? v : null),
  },
  description: {
    msg: 'Description must be 10 to 2000 characters',
    parse: (v) => (text(v).length >= 10 && text(v).length <= 2000 ? text(v) : null),
  },
  image: {
    msg: 'Image must be a valid http(s) URL',
    parse: (v) => (text(v).length <= 2000 && isHttpUrl(text(v)) ? text(v) : null),
  },
  totalCopies: {
    msg: 'Total copies must be a whole number from 1 to 1000',
    parse: (v) => {
      if (typeof v !== 'number' && typeof v !== 'string') return null;
      const n = Number(v);
      return Number.isInteger(n) && n >= 1 && n <= 1000 ? n : null;
    },
  },
};

export function validateBook(body, { partial = false } = {}) {
  const data = {};
  const errors = [];
  for (const [key, { msg, parse }] of Object.entries(rules)) {
    if (body[key] === undefined) {
      if (!partial) errors.push(msg);
      continue;
    }
    const value = parse(body[key]);
    if (value === null) errors.push(msg);
    else data[key] = value;
  }
  return { data, errors };
}
