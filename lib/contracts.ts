export type Review = { id:number; rating:number; comment:string; createdAt:string };
export type Restaurant = { name:string; cuisine:string; area:string; averageRating:number|null; totalReviews:number; latestReview:Review|null; reviews:Review[] };
export type Query = (statement:string,params?:unknown[])=>Promise<Record<string,unknown>[]>;
