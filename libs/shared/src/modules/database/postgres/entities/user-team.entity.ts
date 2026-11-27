
import {
  Entity,
  PrimaryColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';

import { UserEntity } from './user.entity';
import { TeamEntity } from './team.entity';

@Entity('user_teams')
@Index('idx_user_teams_team_id', ['teamId'])
export class UserTeamEntity {
  @PrimaryColumn({ name: 'user_id', type: 'integer' })
  userId: number;

  @PrimaryColumn({ name: 'team_id', type: 'integer' })
  teamId: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  slug: string;

  @Column({
    name: 'is_admin',
    type: 'boolean',
    default: false,
  })
  isAdmin: boolean;

  @Column({
    name: 'deactivated_at',
    type: 'timestamptz',
    nullable: true,
  })
  deactivatedAt: Date | null;

  @ManyToOne(() => UserEntity, (user) => user.teams, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @ManyToOne(() => TeamEntity, (team) => team.members, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'team_id' })
  team: TeamEntity;
}
