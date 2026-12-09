import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { OrganizationEntity } from '../../../entities/organization.entity';

@Injectable()
export class OrganizationRepository extends Repository<OrganizationEntity> {
  constructor(dataSource: DataSource) {
    super(OrganizationEntity, dataSource.createEntityManager());
  }
  findById(id: number) {
    return this.findOne({
      where: { id },
      relations: { admin: true, users: true },
    });
  }
  isMember(organizationId: number, userUuid: string): Promise<boolean> {
    return this.exists({
      where: [
        { id: organizationId, users: { uuid: userUuid } },
        { id: organizationId, admin: { uuid: userUuid } },
      ],
    });
  }
}
