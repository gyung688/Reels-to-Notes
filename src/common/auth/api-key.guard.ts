import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const provided = req.header('x-api-key');
    const expected = this.config.get<string>('security.apiKey');

    if (!expected) throw new UnauthorizedException('Server missing API_KEY');
    if (!provided || provided !== expected)
      throw new UnauthorizedException('Invalid API key');
    return true;
  }
}
