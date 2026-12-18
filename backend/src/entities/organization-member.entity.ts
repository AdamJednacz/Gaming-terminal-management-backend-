import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { _BaseEntity } from './base.entity';
import { OrganizationEntity } from './organization.entity';
import { UserEntity } from './user.entity';

@Entity('organization_members')
export class OrganizationMemberEntity extends _BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => OrganizationEntity, (organization) => organization.members, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'organization_id' })
  organization: OrganizationEntity;

  @Column({ name: 'organization_id' })
  organizationId: number;

  @OneToOne(() => UserEntity, (user) => user.membership, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_uuid' })
  user: UserEntity;

  @Column({ name: 'user_uuid', type: 'uuid', unique: true })
  userUuid: string;
}
