import { Column, Entity, JoinTable, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

import { AccessRole } from '../../auth/types';
import { Collection } from '../../collection/entities/collection.entity';
import { Post } from '../../post/entities/post.entity';
import { BaseEntity } from '../../shared/entities/BaseEntity.entity';

@Entity()
export class User extends BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  email: string;

  @Column()
  password: string;

  @Column()
  firstname: string;

  @Column()
  lastname: string;

  @Column({ type: 'mediumtext' })
  description: string;

  @Column({ type: 'varchar' })
  phone: string;

  @Column()
  emailPublic: boolean;

  @Column({ type: 'varchar' })
  job: string;

  @Column({ type: 'mediumtext', nullable: true })
  img: string | null;

  @Column({ type: 'simple-array' })
  roles: AccessRole[];

  @Column({ type: 'simple-array', default: '' })
  h5pIds: string[];

  @OneToMany(() => Collection, collection => collection.user)
  @JoinTable({ name: 'user__collections' })
  collections: Collection[];

  @OneToMany(() => Post, post => post.user)
  @JoinTable({ name: 'user__posts' })
  posts: Post[];

  // needed for h5p user entity

  type = 'local';
  name = '';
}
