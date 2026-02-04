import { StrictBuilder } from 'builder-pattern';

import { User } from '../../entities/user.entity';

export class UserResponseDto {
  id: User['id'];
  createdAt: User['createdAt'];
  updatedAt: User['updatedAt'];
  firstname: User['firstname'];
  lastname: User['lastname'];
  description: User['description'];
  phone: User['phone'];
  email: User['email'];
  emailPublic: User['emailPublic'];
  job: User['job'];
  address: {
    street: string;
    streetNumber: string;
    zip: string;
    city: string;
  };
  languages: string[];
  interests: string[];
  postsCount: number;
  collectionsCount: number;
  img: string | null;
  roles: User['roles'];

  static builder() {
    return StrictBuilder<UserResponseDto>();
  }
}
