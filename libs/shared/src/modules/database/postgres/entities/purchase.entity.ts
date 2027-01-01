import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';

import { TeamEntity } from './team.entity';
import { PurchasePaymentEntity } from './purchase-payment.entity';
import { WishListEntity } from './wishlist.entity';

@Entity('purchase')
@Index('idx_purchase_team_id', ['teamId'])
@Index('idx_purchase_wishlist_id', ['wishlistId'])
export class PurchaseEntity {
  @PrimaryGeneratedColumn('identity', { type: 'integer' })
  id: number;

  @Column({ name: 'team_id', type: 'integer' })
  teamId: number;

  @Column({ name: 'wishlist_id', type: 'integer', nullable: true })
  wishlistId: number | null;

  @Column({ type: 'varchar', length: 255, unique: true })
  slug: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 320, nullable: true })
  description: string | null;

  @Column({ name: 'product_name', type: 'varchar', length: 255 })
  productName: string;

  @Column({
    name: 'unitary_price',
    type: 'numeric',
    precision: 12,
    scale: 2,
  })
  unitaryPrice: string;

  @Column({
    type: 'numeric',
    precision: 12,
    scale: 3,
  })
  quantity: string;

  @Column({
    type: 'numeric',
    precision: 12,
    scale: 2,
    default: 0,
  })
  discount: string;

  @Column({
    name: 'shipping_cost',
    type: 'numeric',
    precision: 12,
    scale: 2,
    default: 0,
  })
  shippingCost: string;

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

  @ManyToOne(() => TeamEntity, (team) => team.purchases, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'team_id' })
  team: TeamEntity;

  @OneToMany(() => PurchasePaymentEntity, (payment) => payment.purchase)
  payments: PurchasePaymentEntity[];

  @ManyToOne(() => WishListEntity, (wishlist) => wishlist.purchases, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'wishlist_id' })
  wishlist: WishListEntity | null;
}
