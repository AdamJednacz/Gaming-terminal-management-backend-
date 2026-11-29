import { Injectable, NotFoundException } from '@nestjs/common';
import { UserRepository } from './user.repository';
import { UserModel } from '../../shared/model/user.model';
import { selectOrThrow } from '../../shared/utils/select-or-throw';

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async findByEmail(email: string): Promise<UserModel> {
    const user = await selectOrThrow(
      this.userRepository.selectByEmail(email),
      new NotFoundException('User never exist'),
    );

    return UserModel.fromEntity(user);
  }
}
