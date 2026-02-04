import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import { BaseEntity } from '../../shared/entities/BaseEntity.entity';
import { User } from '../../user/entities/user.entity';

export enum NotificationType {
  POST_PENDING_MODERATION = 'post_pending_moderation',
  // Future notification types can be added here
}

@Entity()
export class Notification extends BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ default: 'notification' })
  icon: string;

  @Column({ type: 'enum', enum: NotificationType })
  type: NotificationType;

  @Column({ type: 'json', nullable: true })
  payload: Record<string, any>;

  @Column({ default: false })
  isRead: boolean;
}
