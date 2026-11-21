'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { SearchField } from '@/components/ui/search-field';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDate, isoDate } from '@/lib/format/dates';
import type { AdminUserRow } from '@/types/courses';

import AdminRoleDialog from './AdminRoleDialog';

/** Every account, with a search box. The list is small enough to filter in the browser. */
export default function UsersTable({ users, currentUid }: { users: AdminUserRow[]; currentUid: string }) {
  const [query, setQuery] = useState('');

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return users;
    return users.filter(
      (user) => user.name.toLowerCase().includes(needle) || user.email?.toLowerCase().includes(needle)
    );
  }, [users, query]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3 px-2">
        <SearchField
          id="user-search"
          label="Search users by name or email"
          placeholder="Search by name or email"
          className="w-full max-w-xs"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {visible.length === users.length
            ? `${users.length} ${users.length === 1 ? 'account' : 'accounts'}`
            : `${visible.length} of ${users.length}`}
        </p>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visible.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4}>
                <p className="py-6 text-center text-muted-foreground">No account matches “{query.trim()}”.</p>
              </TableCell>
            </TableRow>
          ) : null}
          {visible.map((user) => {
            const isSelf = user.uid === currentUid;
            return (
              <TableRow key={user.uid}>
                <TableCell wrap>
                  <div className="flex items-center gap-3">
                    <Avatar className="size-8">
                      {user.photoURL ? <AvatarImage src={user.photoURL} alt="" /> : null}
                      <AvatarFallback>{user.name.slice(0, 1).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <Link href={`/profile/${user.uid}`} className="font-medium underline-offset-4 hover:underline">
                        {user.name}
                      </Link>
                      {isSelf ? <span className="text-muted-foreground"> (you)</span> : null}
                      {user.email ? <p className="text-xs text-muted-foreground">{user.email}</p> : null}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <time dateTime={isoDate(user.createdAt)}>{formatDate(user.createdAt)}</time>
                </TableCell>
                <TableCell>
                  {user.isAdmin ? <Badge>Admin</Badge> : <Badge variant="secondary">Student</Badge>}
                </TableCell>
                <TableCell>
                  {/* Nobody removes their own admin role: the last admin could lock everyone out. */}
                  {isSelf ? null : <AdminRoleDialog uid={user.uid} name={user.name} isAdmin={user.isAdmin} />}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
