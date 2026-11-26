import 'dotenv/config';
import { SignJWT } from 'jose';

const [email = 'reader@example.com', name = 'Test Reader'] = process.argv.slice(2);

if (!process.env.JWT_SECRET) {
  console.error('Set JWT_SECRET in your .env first (local testing only).');
  process.exit(1);
}

const token = await new SignJWT({ email, name })
  .setProtectedHeader({ alg: 'HS256' })
  .setSubject(email)
  .setIssuedAt()
  .setExpirationTime('2h')
  .sign(new TextEncoder().encode(process.env.JWT_SECRET));

console.log(token);
