import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { TeamEntity } from './team.entity';
import { PurchaseEntity } from './purchase.entity';
import { WishlistStatusEnum } from 'libs/shared/src/enums';

@Entity({ name: 'wishlist' })
@Index('idx_wishlist_team_id', ['teamId'])
@Index('idx_wishlist_status', ['status'])
export class WishListEntity {
  @PrimaryGeneratedColumn('identity', { type: 'integer' })
  id: number;

  @Column({ name: 'team_id', type: 'integer' })
  teamId: number;

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'description', type: 'varchar', length: 320, nullable: true })
  description: string | null;

  @Column({
    name: 'approval_message',
    type: 'varchar',
    length: 320,
    nullable: true,
  })
  approvalMessage: string | null;

  @Column({
    name: 'status',
    type: 'integer',
    default: WishlistStatusEnum.IN_ANALYSIS,
  })
  status: WishlistStatusEnum;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  updatedAt: Date;

  @ManyToOne(() => TeamEntity, (team) => team.wishlists, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'team_id' })
  team: TeamEntity;

  @OneToMany(() => PurchaseEntity, (purchase) => purchase.wishlist)
  purchases: PurchaseEntity[];
}
