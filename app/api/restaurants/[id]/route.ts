import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getRestaurant } from '@/lib/reviews';
export const dynamic = 'force-dynamic';
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}) {
  try {
    const {id}=await params;
    const result=await getRestaurant(query,id);
    return result?NextResponse.json(result,{headers:{'Cache-Control':'no-store'}}):NextResponse.json({error:'Restaurant not found.'},{status:404});
  } catch { return NextResponse.json({error:'Unable to load the restaurant. Please try again.'},{status:500}); }
}
