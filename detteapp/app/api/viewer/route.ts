import { viewerBody } from '../../../server/viewer.js';

export async function GET(request: Request) {
  const body = await viewerBody(request);
  return Response.json(body, {
    headers: { 'cache-control': 'private, no-store' },
  });
}
