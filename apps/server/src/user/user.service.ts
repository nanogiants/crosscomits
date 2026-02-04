import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcyrpt from 'bcrypt';
import { Repository } from 'typeorm';

import { S3Service } from '../aws/s3/s3.service';
import { CollectionService } from '../collection/collection.service';
import { CollectionPageOptionsDto } from '../collection/dtos/request/CollectionPageOptions.dto';
import { ImageService } from '../image/image.service';
import { PageOptionsDto } from '../shared/dtos/request/PageOptions.dto';
import { PageDto } from '../shared/dtos/response/Page.dto';
import { PageMetaDto } from '../shared/dtos/response/PageMeta.dto';
import { ImageFilePayload } from '../utils/image';
import { addPaginationToQueryBuilder, addSearchToQueryBuilder } from '../utils/typeormPagination';

import { CreateUserDto } from './dtos/request/CreateUser.dto';
import { UpdateUserRequestDto } from './dtos/request/UpdateUser.dto';
import { User } from './entities/user.entity';
import { UserTransformer } from './user.transformer';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly collectionService: CollectionService,
    private readonly imageService: ImageService,
    private readonly s3Service: S3Service,
    private readonly userTransformer: UserTransformer,
  ) {}

  findAll(): Promise<User[]> {
    return this.userRepository.find();
  }

  findOneById(id: User['id']): Promise<User | null> {
    return this.userRepository.findOne({
      where: {
        id,
      },
    });
  }

  findOneByEmail(email: User['email']) {
    return this.userRepository.findOne({
      where: {
        email,
      },
    });
  }

  remove(id: User['id']) {
    return this.userRepository.delete(id);
  }

  async create(payload: CreateUserDto): Promise<User> {
    const user = new User();
    user.email = payload.email;
    user.password = await bcyrpt.hash(payload.password, 10);
    user.firstname = payload.firstname;
    user.lastname = payload.lastname;
    user.emailPublic = true;
    user.description = '';
    user.phone = '';
    user.job = '';
    user.roles = payload.roles;
    user.h5pIds = [];

    return this.userRepository.save(user);
  }

  async update(id: User['id'], payload: UpdateUserRequestDto, { imagefile }: ImageFilePayload): Promise<User> {
    const user = await this.userRepository.findOneBy({ id });

    if (user === null) {
      throw new NotFoundException();
    }

    const updatedUser = {
      ...user,
      ...payload,
    };
    if (imagefile) {
      const image = await this.imageService.uploadImage(imagefile);
      updatedUser.img = image;
    }
    return this.userRepository.save(updatedUser);
  }

  async getAllMediatorsPaginated(pageOptionsDto: PageOptionsDto<User>) {
    const queryBuilder = this.userRepository.createQueryBuilder('user');
    queryBuilder.leftJoinAndSelect('user.collections', 'collections');
    queryBuilder.leftJoinAndSelect('user.posts', 'posts');
    queryBuilder.where('user.roles LIKE :role', { role: '%mediator%' });

    addPaginationToQueryBuilder(queryBuilder, pageOptionsDto);

    const itemCount = await queryBuilder.getCount();
    const items = await queryBuilder.getMany();

    return new PageDto(
      await Promise.all(items.filter(m => m !== null).map(v => this.userTransformer.transformUserEntityToUserReponseDto(v))),
      new PageMetaDto({
        page: pageOptionsDto.page,
        take: pageOptionsDto.take,
        itemCount: itemCount,
      }),
    );
  }

  async getMediatorById(userId: User['id']) {
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
      },
    });
    if (!user || !user.roles.includes('mediator')) {
      throw new NotFoundException('Mediator not found');
    }
    return this.userTransformer.transformUserEntityToUserReponseDto(user);
  }

  async getAllCollectionsByUserIdPaginated(userId: string, pageOptionsDto: CollectionPageOptionsDto) {
    return this.collectionService.getCollectionsWithPostsByUserIdPaginated(userId, pageOptionsDto);
  }

  async getAllUsersForAdministrationPaginated(user: User, pageOptionsDto: PageOptionsDto<User>) {
    if (!user.roles?.includes('admin')) {
      throw new UnauthorizedException();
    }
    const queryBuilder = this.userRepository.createQueryBuilder('user');

    addPaginationToQueryBuilder(queryBuilder, pageOptionsDto);
    addSearchToQueryBuilder(queryBuilder, pageOptionsDto, ['email', 'firstname', 'lastname']);

    const itemCount = await queryBuilder.getCount();
    const items = await queryBuilder.getMany();

    return new PageDto(
      await Promise.all(items.filter(m => m !== null).map(v => this.userTransformer.transformUserEntityToUserReponseDto(v))),
      new PageMetaDto({
        page: pageOptionsDto.page,
        take: pageOptionsDto.take,
        itemCount: itemCount,
      }),
    );
  }

  addH5PContentIdToUser(user: User, h5pContentId: string) {
    return this.userRepository.update(user.id, {
      h5pIds: [...user.h5pIds, h5pContentId],
    });
  }

  deleteH5PContentIdFromUser(user: User, h5pContentId: string) {
    const updatedH5pIds = user.h5pIds.filter(id => id !== h5pContentId);
    return this.userRepository.update(user.id, {
      h5pIds: updatedH5pIds,
    });
  }

  async findUsersByRoles(roles: string[]): Promise<User[]> {
    const queryBuilder = this.userRepository.createQueryBuilder('user');

    const conditions = roles.map((role, index) => `user.roles LIKE :role${index}`);
    queryBuilder.where(
      conditions.join(' OR '),
      roles.reduce((params, role, index) => {
        params[`role${index}`] = `%${role}%`;
        return params;
      }, {}),
    );

    return queryBuilder.getMany();
  }

  listS3Entries() {
    return this.s3Service.getAllObjects();
  }
}
