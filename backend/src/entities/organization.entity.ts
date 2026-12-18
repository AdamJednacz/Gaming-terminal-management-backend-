import {
  Column,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { _BaseEntity } from './base.entity';
import { UserEntity } from './user.entity';
import { OrganizationMemberEntity } from './organization-member.entity';

@Entity('organizations')
export class OrganizationEntity extends _BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 10, unique: true })
  nip: string;

  @OneToOne(() => UserEntity, (user) => user.ownedOrganization, {
    nullable: false,
  })
  @JoinColumn({ name: 'admin_uuid' })
  admin: UserEntity;

  @Column({ name: 'admin_uuid', type: 'uuid' })
  adminId: string;

  @OneToMany(() => OrganizationMemberEntity, (member) => member.organization)
  members: OrganizationMemberEntity[];

  @Column({ name: 'organization_code', length: 9, unique: true, select: false })
  organizationCode: string;

  @Column({
    name: 'organization_code_expires_at',
    type: 'timestamptz',
    select: false,
  })
  organizationCodeExpiresAt: Date;
}
