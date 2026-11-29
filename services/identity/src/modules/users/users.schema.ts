import { z } from 'zod';
import { ROLES } from '../../common/types';

export const userIdParamSchema = z.object({ id: z.string().uuid() });
export const updateRoleSchema = z.object({ role: z.enum(ROLES) });
