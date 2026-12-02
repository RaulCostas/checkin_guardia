import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

@Injectable()
export class AdminTokenGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const expectedToken = this.configService.get<string>('ADMIN_TOKEN');

    if (!expectedToken) {
      throw new UnauthorizedException(
        'ADMIN_TOKEN no está configurado en el servidor.',
      );
    }

    const headerToken = request.headers['x-admin-token'];
    const authHeader = request.headers['authorization'];

    let providedToken = '';
    if (typeof headerToken === 'string' && headerToken.trim()) {
      providedToken = headerToken.trim();
    } else if (
      typeof authHeader === 'string' &&
      authHeader.toLowerCase().startsWith('bearer ')
    ) {
      providedToken = authHeader.slice(7).trim();
    }

    if (!providedToken || providedToken !== expectedToken) {
      throw new UnauthorizedException('Clave de administrador inválida.');
    }

    return true;
  }
}
