import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { JwtPayloadModel } from '../model/jwt-payload.model';

export const CurrentUser = createParamDecorator(
  (_: unknown, context: ExecutionContext): JwtPayloadModel =>
    context.switchToHttp().getRequest<Request>().user as JwtPayloadModel,
);
