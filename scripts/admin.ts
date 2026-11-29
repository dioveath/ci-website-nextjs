import { existsSync } from 'node:fs';

import { findUser, listAllUsers, setAdminRole } from '../lib/server/roles';

function usage(): never {
  console.error('Usage: pnpm run admin <set-admin|remove-admin> <email|uid> | list-admins');
  process.exit(1);
}

async function setRole(target: string | undefined, grant: boolean) {
  if (!target) usage();
  const user = await findUser(target);
  if (!user) throw new Error(`No Firebase Auth user matches "${target}".`);
  await setAdminRole(user.uid, grant);
  console.log(`${grant ? 'Granted' : 'Removed'} admin for ${user.email ?? user.uid} (${user.uid}).`);
  console.log(grant
    ? 'They get admin access the next time their sign-in refreshes (sign out and in to apply now).'
    : 'Their sessions were revoked; they must sign in again.');
}

async function listAdmins() {
  const admins = (await listAllUsers()).filter((user) => user.isAdmin);
  if (admins.length === 0) console.log('No admins yet. Create one with: pnpm run admin set-admin <email>');
  for (const admin of admins) console.log(`${admin.email ?? '(no email)'}\t${admin.uid}`);
}

async function main() {
  if (existsSync('.env.local')) process.loadEnvFile('.env.local');

  const [command, ...args] = process.argv.slice(2);
  switch (command) {
    case 'set-admin': return setRole(args[0], true);
    case 'remove-admin': return setRole(args[0], false);
    case 'list-admins': return listAdmins();
    default: usage();
  }
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
);
