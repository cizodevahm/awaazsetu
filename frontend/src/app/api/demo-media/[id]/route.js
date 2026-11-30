import { demoEnabled, readMedia } from '@/lib/demo-store';
export async function GET(request, { params }) {
  if (!demoEnabled()) return new Response(null,{status:404});
  const media = await readMedia((await params).id);
  if (!media) return new Response(null,{status:404});
  return new Response(Buffer.from(media.data,'base64'),{headers:{'Content-Type':media.type,'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'}});
}
