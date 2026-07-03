// src/auth/roles.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const Roles = (...roles: ('CUSTOMER' | 'ADMIN')[]) => SetMetadata('roles', roles);