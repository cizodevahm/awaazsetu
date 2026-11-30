import { NextResponse } from 'next/server';
import { demoEnabled, trackDemo } from '@/lib/demo-store';
export async function GET(request, { params }) {
  const id = (await params).id.trim().toUpperCase();
  if (demoEnabled()) {
    const data = await trackDemo(id);
    return NextResponse.json(data ? {success:true,data} : {success:false,error:'Request not found. Enter the reference from your submission.'},{status:data?200:404});
  }
  try {
    const base = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_BASE_URL;
    const response = await fetch(`${base}/api/complaints/track/${encodeURIComponent(id)}`,{cache:'no-store'});
    return NextResponse.json(await response.json(),{status:response.status});
  } catch { return NextResponse.json({success:false,error:'Tracking service unavailable.'},{status:502}); }
}
