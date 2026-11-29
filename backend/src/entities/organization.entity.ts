import {
  Column,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { UserEntity } from './user.entity';
import { _BaseEntity } from './base.entity';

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

  @Column({ name: 'admin_uuid', type: 'string' })
  adminId: string;

  @OneToMany(() => UserEntity, (user) => user.organization)
  users: UserEntity[];
}
