import {
  Entity,
  PrimaryColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';

import { UserEntity } from './user.entity';
import { PurchaseEntity } from './purchase.entity';
import { PurchasePaymentStatusEnum } from 'libs/shared/src/enums';

@Entity('purchase_payments')
@Index('idx_purchase_payments_purchase_id', ['purchaseId'])
@Index('idx_purchase_payments_status', ['status'])
export class PurchasePaymentEntity {
  @PrimaryColumn({ name: 'user_id', type: 'integer' })
  userId: number;

  @PrimaryColumn({ name: 'purchase_id', type: 'integer' })
  purchaseId: number;

  @Column({
    name: 'paid_at',
    type: 'timestamptz',
    nullable: true,
  })
  paidAt: Date | null;

  @Column({ name: 'receipt_url', type: 'text', nullable: true })
  receiptUrl: string | null;

  @Column({
    type: 'integer',
    default: PurchasePaymentStatusEnum.PENDING,
  })
  status: PurchasePaymentStatusEnum;

  @Column({
    type: 'numeric',
    precision: 12,
    scale: 2,
  })
  value: string;

  @Column({
    name: 'is_owner',
    type: 'boolean',
    default: false,
  })
  isOwner: boolean;

  @ManyToOne(() => UserEntity, (user) => user.payments, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @ManyToOne(() => PurchaseEntity, (purchase) => purchase.payments, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'purchase_id' })
  purchase: PurchaseEntity;
}
