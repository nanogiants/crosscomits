import { Injectable } from '@nestjs/common';

import { S3Service } from '../aws/s3/s3.service';

import { UserResponseDto } from './dtos/response/User.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UserTransformer {
  constructor(private readonly s3Service: S3Service) {}

  async transformUserEntityToUserReponseDto(user: User): Promise<UserResponseDto> {
    return UserResponseDto.builder() //
      .id(user.id) //
      .email(user.email) //
      .createdAt(user.createdAt) //
      .updatedAt(user.updatedAt) //
      .firstname(user.firstname) //
      .lastname(user.lastname) //
      .emailPublic(user.emailPublic) //
      .description(user.description) //
      .phone(user.phone) //
      .job(user.job) //
      .address({
        street: 'Musterstraße',
        streetNumber: '123',
        zip: '12345',
        city: 'Musterstadt',
      }) //
      .languages(['Deutsch (Muttersprache)', 'Englisch (verhandlungssicher)']) //
      .interests([]) //
      .postsCount((user.posts || []).length) //
      .collectionsCount((user.collections || []).length) //
      .img(user.img ? await this.s3Service.createPresignedUrl(user.img) : null) //
      .roles(user.roles) //
      .build();
  }
}
