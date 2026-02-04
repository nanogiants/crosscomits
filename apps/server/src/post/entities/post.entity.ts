import { Column, Entity, JoinTable, ManyToMany, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

import { CollectionPost } from '../../collection/entities/collectionPost.entity';
import { BaseEntity } from '../../shared/entities/BaseEntity.entity';
import { Tag } from '../../tag/entities/tag.entity';
import { User } from '../../user/entities/user.entity';

export interface HymnContent {
  type: 'hymn';
  value: {
    hymn: string;
  };
}

export interface H5PContent {
  type: 'h5p';
  value: {
    h5p: {
      contentId: string;
    };
  };
}

interface ArticleTextContent {
  type: 'text';
  value: {
    text: unknown[];
  };
}

interface ArticleLinkContent {
  type: 'link';
  value: {
    prefix: string;
    link: string;
  };
}
export type ArticleContent = ArticleTextContent | ArticleLinkContent;

@Entity()
export class Post extends BaseEntity {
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

  @Column()
  type: 'article' | 'h5p' | 'hymn';

  @Column({ type: 'simple-json' })
  content: HymnContent[] | H5PContent[] | ArticleContent[];

  @ManyToOne(() => User, mediator => mediator.posts)
  user: User;

  @OneToMany(() => CollectionPost, collectionPost => collectionPost.post)
  collectionPosts: CollectionPost[];

  @ManyToMany(() => Tag, {
    eager: true,
    cascade: ['insert'],
  })
  @JoinTable()
  tags: Tag[];

  @Column({
    type: 'enum',
    enum: ['draft', 'pending_moderation', 'published', 'rejected'],
    default: 'draft',
  })
  status: 'draft' | 'pending_moderation' | 'published' | 'rejected';
}
