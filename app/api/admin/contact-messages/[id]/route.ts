import { z } from 'zod';
import { apiUser, handle, idParam, notFound, parseBody } from '@/lib/api';
import { markContactHandled } from '@/lib/contact';

export const dynamic = 'force-dynamic';

export const PATCH = handle<{ params: { id: string } }>(async (req, { params }) => {
  const user = await apiUser(['admin']);
  await parseBody(req, z.object({ status: z.literal('handled') }));
  if (!markContactHandled(user.id, idParam(params.id))) throw notFound('Message not found or already handled.');
  return { ok: true };
});
