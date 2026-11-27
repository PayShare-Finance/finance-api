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

@Entity('purchase')
@Index('idx_purchase_team_id', ['teamId'])
export class PurchaseEntity {
  @PrimaryGeneratedColumn('identity', { type: 'integer' })
  id: number;

  @Column({ name: 'team_id', type: 'bigint' })
  teamId: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  slug: string;

  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'product_name', type: 'varchar', length: 150 })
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

  @OneToMany(
    () => PurchasePaymentEntity,
    (payment) => payment.purchase,
  )
  payments: PurchasePaymentEntity[];
}
