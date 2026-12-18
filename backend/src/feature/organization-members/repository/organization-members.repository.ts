import { Injectable } from '@nestjs/common';
import { Brackets, DataSource, Repository } from 'typeorm';
import { OrganizationMemberEntity } from '../../../entities/organization-member.entity';

@Injectable()
export class OrganizationMemberRepository extends Repository<OrganizationMemberEntity> {
  constructor(dataSource: DataSource) {
    super(OrganizationMemberEntity, dataSource.createEntityManager());
  }

  isMember(organizationId: number, userUuid: string): Promise<boolean> {
    return this.exists({ where: { organizationId, userUuid } });
  }

  hasMembership(userUuid: string): Promise<boolean> {
    return this.exists({ where: { userUuid } });
  }

  findById(organizationId: number, memberId: number) {
    return this.findOne({
      where: { id: memberId, organizationId },
      relations: { user: true },
    });
  }

  searchMembers(organizationId: number, search?: string) {
    const query = this.createQueryBuilder('member')
      .innerJoinAndSelect('member.user', 'user')
      .where('member.organizationId = :organizationId', { organizationId })
      .orderBy('member.createdAt', 'ASC');

    const term = search?.trim();
    if (term) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where('user.firstName ILIKE :term', { term: `%${term}%` })
            .orWhere('user.lastName ILIKE :term')
            .orWhere('user.email ILIKE :term')
            .orWhere("CONCAT(user.firstName, ' ', user.lastName) ILIKE :term");

          if (/^\d+$/.test(term)) {
            qb.orWhere('member.id = :memberId', { memberId: Number(term) });
          }
        }),
      );
    }

    return query.getManyAndCount();
  }
}
