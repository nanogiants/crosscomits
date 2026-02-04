import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

import { BaseEntity } from '../../shared/entities/BaseEntity.entity';
import { User } from '../../user/entities/user.entity';

import { CollectionPost } from './collectionPost.entity';

@Entity()
export class Collection extends BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'mediumtext' })
  subheader: string;

  @Column({ nullable: true })
  image: string;

  @Column({ type: 'timestamp', nullable: true })
  publishedAt: Date | null;

  @Column()
  upvotes: number;

  @Column()
  seenCount: number;

  @Column()
  downloadable: boolean;

  @ManyToOne(() => User, mediator => mediator.collections)
  user: User;

  @OneToMany(() => CollectionPost, collectionPost => collectionPost.collection)
  collectionPosts: CollectionPost[];

  constructor() {
    super();
    this.upvotes = 0;
    this.seenCount = 0;
  }
}
