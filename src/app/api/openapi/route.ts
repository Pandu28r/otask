import { route } from '@/lib/api';
import { buildOpenApi } from '@/lib/openapi';

export const GET = route(async () => buildOpenApi());
