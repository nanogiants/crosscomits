import { Column, Entity, Generated, PrimaryGeneratedColumn } from 'typeorm';

import { AccessRole } from '../types';

@Entity()
export class InviteToken {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Generated('uuid')
  @Column()
  token: string;

  @Column({ type: 'simple-json' })
  roles: AccessRole[];
}
