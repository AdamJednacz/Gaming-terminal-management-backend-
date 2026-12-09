import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import UserPostSchema from '../../../shared/schema/user-post.schema';
import { UserModel } from '../../../shared/model/user.model';
import { CryptoService } from '../../../shared/service/crypto.service';
import { UserRepository } from '../../user/user.repository';
import { AuthInput } from '../../../shared/types/auth-input.type';
import { AuthResult } from '../../../shared/types/auth-result.type';
import { selectOrThrow } from '../../../shared/utils/select-or-throw';
import { JwtService } from '@nestjs/jwt';
import { SignInData } from '../../../shared/types/sign-in.type';
import { CurrentUserModel } from '../../../shared/model/current-user.model';

@Injectable()
export class AuthService {
  constructor(
    private readonly cryptoService: CryptoService,
    private readonly userRepository: UserRepository,
    private readonly jwtService: JwtService,
  ) {}
  public async signUp(payload: UserPostSchema): Promise<UserModel> {
    if (!payload.termsOfService) {
      throw new BadRequestException('Terms of service need to be accepted');
    }
    const emailTaken = await this.userRepository.exists({
      where: { email: payload.email },
    });
    if (emailTaken) {
      throw new ConflictException('Email already in use');
    }

    const hashedPassword = await this.cryptoService.hash(payload.password);

    const user = await this.userRepository.save(
      this.userRepository.create({
        firstName: payload.firstName,
        lastName: payload.lastName,
        email: payload.email,
        termsOfService: payload.termsOfService,
        passwordHash: hashedPassword,
        role: payload.role,
      }),
    );
    return UserModel.fromEntity(user);
  }

  async validateUser(input: AuthInput): Promise<UserModel> {
    const user = await selectOrThrow(
      this.userRepository.selectByEmail(input.email, true),
      new UnauthorizedException('Invalid Credentials'),
    );

    const isPasswordValid = await this.cryptoService.compare(
      input.password,
      user.passwordHash,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid Credentials');
    }

    return UserModel.fromEntity(user);
  }

  async generateAccessToken(user: UserModel): Promise<string> {
    const accessToken = await this.jwtService.signAsync({
      uuid: user.uuid,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
    });
    return accessToken;
  }
  async refreshToken(currentUser: CurrentUserModel): Promise<AuthResult> {
    const user = await selectOrThrow(
      this.userRepository.findOne({
        where: { uuid: currentUser.uuid },
      }),
      new UnauthorizedException(),
    );
    const accessToken = await this.generateAccessToken(
      UserModel.fromEntity(user),
    );
    return { accessToken };
  }
  async signIn(signInData: SignInData): Promise<AuthResult> {
    const currentUser = await this.validateUser(signInData);
    const accessToken = await this.generateAccessToken(currentUser);

    return { accessToken };
  }

  async getMe(email: string): Promise<UserModel> {
    const userEntity = await selectOrThrow(
      this.userRepository.selectByEmail(email),
      new UnauthorizedException('User no longer exists'),
    );
    return UserModel.fromEntity(userEntity);
  }
}
