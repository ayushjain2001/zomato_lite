import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { createReview } from '@/lib/reviews';
export async function POST(request:Request) {
  try {
    let body:unknown;
    try { body=await request.json(); } catch { return NextResponse.json({error:'Request must contain valid JSON.'},{status:400}); }
    const result=await createReview(query,body);
    return NextResponse.json(result.body,{status:result.status});
  } catch { return NextResponse.json({error:'Unable to save your review. Please try again.'},{status:500}); }
}
