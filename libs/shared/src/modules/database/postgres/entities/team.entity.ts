import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

import { UserTeamEntity } from './user-team.entity';
import { PurchaseEntity } from './purchase.entity';
import { WishListEntity } from './wishlist.entity';

@Entity('team')
export class TeamEntity {
  @PrimaryGeneratedColumn('identity', { type: 'integer' })
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  slug: string;

  @Column({ type: 'varchar', length: 320, nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 50, unique: true })
  code: string;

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

  @OneToMany(() => UserTeamEntity, (userTeam) => userTeam.team)
  members: UserTeamEntity[];

  @OneToMany(() => PurchaseEntity, (purchase) => purchase.team)
  purchases: PurchaseEntity[];

  @OneToMany(() => WishListEntity, (wishlist) => wishlist.team)
  wishlists: WishListEntity[];
}
