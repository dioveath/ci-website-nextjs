export interface UserData {
  id: string;
  first_name: string;
  last_name: string;
  profile_URL: string;
  roles: Partial<Record<string, boolean>>;
  joined_at: number;
}

export interface UserContact {
  email: string | null;
  phone_number: string;
  address: string;
}

export interface NewUserInput {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  photoURL?: string | null;
  email?: string | null;
  phoneNumber?: string | null;
}

export type * from './courses';
