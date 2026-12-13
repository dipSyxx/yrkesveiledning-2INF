import { randomBytes } from 'node:crypto';
import advisors from '../../shared/advisors.json' with { type: 'json' };
import { hashPassword } from './auth.mjs';

const advisorIds = new Set(advisors.map(({ id }) => id));

function readAdvisorAccounts(env) {
  let accounts;
  try {
    accounts = JSON.parse(env.ADVISOR_ACCOUNTS_JSON || '[]');
  } catch {
    throw new Error('ADVISOR_ACCOUNTS_JSON må være gyldig JSON.');
  }

  const usernames = new Set([env.ADVISOR_USERNAME]);
  const assignedIds = new Set();
  if (!Array.isArray(accounts) || accounts.length !== advisorIds.size) {
    throw new Error('ADVISOR_ACCOUNTS_JSON må inneholde én konto per rådgiver.');
  }
  for (const account of accounts) {
    if (
      !account ||
      typeof account.username !== 'string' ||
      !/^[a-zA-Z0-9._-]{1,64}$/.test(account.username) ||
      usernames.has(account.username) ||
      !advisorIds.has(account.radgiverId) ||
      assignedIds.has(account.radgiverId)
    ) {
      throw new Error(
        'ADVISOR_ACCOUNTS_JSON må ha unike brukernavn og én konto per kjent rådgiver.',
      );
    }
    usernames.add(account.username);
    assignedIds.add(account.radgiverId);
  }
  return accounts;
}

export async function loadAccounts({ demo, env }) {
  if (!demo) {
    const admin = {
      username: env.ADVISOR_USERNAME,
      passwordHash: env.ADVISOR_PASSWORD_HASH,
      radgiverId: null,
    };
    return { accounts: [admin, ...readAdvisorAccounts(env)], demoAccounts: [] };
  }

  const demoAccounts = [
    { username: 'radgiver', radgiverId: null },
    ...advisors.map(({ id }) => ({ username: id, radgiverId: id })),
  ].map((account) => ({ ...account, password: randomBytes(12).toString('base64url') }));
  const accounts = await Promise.all(
    demoAccounts.map(async ({ username, radgiverId, password }) => ({
      username,
      radgiverId,
      passwordHash: await hashPassword(password),
    })),
  );
  return { accounts, demoAccounts };
}
