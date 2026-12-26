import { readBody, route } from '@/lib/api';
import { addMemberSchema } from '@/schemas/project';
import { addMember, listMembers } from '@/services/members';

type Params = { id: string };

export const GET = route<Params>(({ user, params }) => listMembers(user, params.id));

export const POST = route<Params>(async ({ user, params, request }) => {
  const { email } = await readBody(request, addMemberSchema);
  return Response.json(await addMember(user, params.id, email), { status: 201 });
});
