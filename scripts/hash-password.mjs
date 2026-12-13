import { hashPassword } from '../backend/src/auth.mjs';

const chunks = [];
for await (const chunk of process.stdin) chunks.push(chunk);
const password = Buffer.concat(chunks)
  .toString('utf8')
  .replace(/\r?\n$/, '');
if (password.length < 12 || password.length > 256) {
  console.error('Bruk et passord på mellom 12 og 256 tegn.');
  process.exitCode = 1;
} else {
  console.log(await hashPassword(password));
}
