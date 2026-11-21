/* ------------------------------------------------------------------ users -- */

/**
 * A document in the `ci_users` Firestore collection: the PUBLIC profile. Anyone
 * can fetch it by uid (profile pages), so it holds nothing private. Contact
 * details live in `ci_users/{uid}/private/contact`.
 *
 * Profiles created before the dashboard rebuild may still carry fields from
 * the old social design (hearts, exp_points, profile_visits, medias, cover_URL,
 * on_board). Nothing reads them; `npm run admin -- migrate-users` removes them.
 */
export interface UserData {
  id: string;
  first_name: string;
  last_name: string;
  profile_URL: string;
  /**
   * Read-only copy of the user's custom claims, written by the server so
   * profiles can show badges. Access decisions use the token, never this.
   */
  roles: Partial<Record<string, boolean>>;
  joined_at: number;
}

/** `ci_users/{uid}/private/contact`: readable by the user and admins only. */
export interface UserContact {
  email: string | null;
  phone_number: string;
  address: string;
}

/** What the auth layer hands to createUser (lib/users.ts). */
export interface NewUserInput {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  photoURL?: string | null;
  email?: string | null;
  phoneNumber?: string | null;
}

/* ---------------------------------------------------------------- courses -- */

export type * from './courses';
