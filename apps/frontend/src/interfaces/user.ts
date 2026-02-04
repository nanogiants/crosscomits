export type AccessRole = 'mediator' | 'admin' | 'moderator';

export interface User {
  id: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  firstname: string;
  lastname: string;
  description: string;
  address: {
    street: string;
    streetNumber: string;
    city: string;
    zip: string;
  };
  emailPublic: boolean;
  phone: string;
  job: string;
  languages: string[];
  interests: string[];
  tags: string[];
  collectionsCount: number;
  postsCount: number;
  img: string | null;
  roles: AccessRole[];
}
