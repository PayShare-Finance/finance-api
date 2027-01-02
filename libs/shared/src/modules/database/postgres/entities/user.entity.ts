import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

import { UserTeamEntity } from './user-team.entity';
import { PurchasePaymentEntity } from './purchase-payment.entity';
import { PasswordHistoryEntity } from './password-history.entity';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('identity', { type: 'integer' })
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  slug: string;

  @Column({ type: 'varchar', length: 320, unique: true })
  mail: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @Column({ name: 'reset_next_login', type: 'boolean' })
  resetNextLogin: boolean;

  @Column({ name: 'pix_key', type: 'varchar', length: 255, nullable: true })
  pixKey: string | null;

  @Column({
    name: 'refresh_token_hash',
    type: 'varchar',
    length: 255,
    nullable: true,
    select: false,
  })
  refreshTokenHash: string | null;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamptz',
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamptz',
  })
  updatedAt: Date;

  @Column({
    name: 'deactivated_at',
    type: 'timestamptz',
    nullable: true,
  })
  deactivatedAt: Date | null;

  @OneToMany(() => UserTeamEntity, (userTeam) => userTeam.user)
  teams: UserTeamEntity[];

  @OneToMany(() => PurchasePaymentEntity, (payment) => payment.user)
  payments: PurchasePaymentEntity[];

  @OneToMany(() => PasswordHistoryEntity, (history) => history.user)
  passwordHistory: PasswordHistoryEntity[];
}
