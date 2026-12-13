// Role-based guards for a clinic: SetMetadata + Reflector + a global guard.
// Guards run after middleware and before interceptors and pipes. They answer one question:
// may this request reach the handler?
import 'reflect-metadata';
import { CanActivate, Controller, ExecutionContext, Get, Injectable, Module, Post, SetMetadata, UnauthorizedException } from '@nestjs/common';
import { APP_GUARD, NestFactory, Reflector } from '@nestjs/core';

type Role = 'receptionist' | 'doctor' | 'admin';

// Custom decorators are just SetMetadata calls with a nicer name.
const ROLES_KEY = 'roles';
const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
const IS_PUBLIC = 'isPublic';
const Public = () => SetMetadata(IS_PUBLIC, true);

interface StaffRequest {
  headers: Record<string, string | undefined>;
  staff?: { name: string; role: Role };
}

// A stand-in for real token checking: the "token" is the staff member's name.
const staffDirectory: Record<string, { name: string; role: Role }> = {
  'token-leela': { name: 'Leela', role: 'receptionist' },
  'token-rao': { name: 'Dr. Rao', role: 'doctor' },
  'token-admin': { name: 'Admin', role: 'admin' },
};

@Injectable()
class AuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Look for @Public() on the handler first, then on the controller class.
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest<StaffRequest>();
    const staff = staffDirectory[req.headers['x-staff-token'] ?? ''];
    if (!staff) throw new UnauthorizedException('Missing or unknown staff token');
    req.staff = staff;
    return true;
  }
}

@Injectable()
class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Role[] | undefined>(ROLES_KEY, [context.getHandler(), context.getClass()]);
    if (!required) return true; // no @Roles(): any signed-in staff member
    const { staff } = context.switchToHttp().getRequest<StaffRequest>();
    // Returning false makes Nest answer 403 Forbidden resource.
    return !!staff && required.includes(staff.role);
  }
}

@Controller('clinic')
class ClinicController {
  @Public()
  @Get('opening-hours')
  hours() { return { weekdays: '08:00-20:00', sunday: 'emergency only' }; }

  @Get('queue')
  queue() { return ['Token 41', 'Token 42']; }

  @Roles('doctor', 'admin')
  @Post('prescriptions')
  prescribe() { return { saved: true }; }

  @Roles('admin')
  @Get('revenue')
  revenue() { return { today: 18450 }; }
}

@Module({
  controllers: [ClinicController],
  providers: [
    // Guards registered with APP_GUARD apply to every route. Order in this list is the order they run.
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
class AppModule {}

async function main(): Promise<void> {
  const app = await NestFactory.create(AppModule, { logger: false });
  await app.listen(3000);

  const attempts: Array<[string, string, string | undefined]> = [
    ['GET', '/clinic/opening-hours', undefined],
    ['GET', '/clinic/queue', undefined],
    ['GET', '/clinic/queue', 'token-leela'],
    ['POST', '/clinic/prescriptions', 'token-leela'],
    ['POST', '/clinic/prescriptions', 'token-rao'],
    ['GET', '/clinic/revenue', 'token-rao'],
    ['GET', '/clinic/revenue', 'token-admin'],
  ];
  for (const [method, path, token] of attempts) {
    const res = await fetch('http://localhost:3000' + path, { method, headers: token ? { 'x-staff-token': token } : {} });
    console.log(`${method} ${path} as ${token ?? 'nobody'} -> ${res.status}`, await res.text());
  }
  await app.close();
}

main();
