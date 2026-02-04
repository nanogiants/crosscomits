import { Entity, PrimaryGeneratedColumn, ManyToOne, Column, JoinColumn } from 'typeorm';

import { Post } from '../../post/entities/post.entity';

import { Collection } from './collection.entity';

@Entity()
export class CollectionPost {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Collection, collection => collection.collectionPosts)
  @JoinColumn({ name: 'collectionId' })
  collection: Collection;

  @ManyToOne(() => Post, post => post.collectionPosts)
  @JoinColumn({ name: 'postId' })
  post: Post;

  @Column({ type: 'int' })
  order: number;
}
