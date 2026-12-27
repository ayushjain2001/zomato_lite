import type { Query, Restaurant, Review } from './contracts';
export async function createReview(query:Query, value:unknown) {
  const body = value && typeof value === 'object' ? value as Record<string,unknown> : {};
  const {rating,comment,restaurantId}=body;
  if (typeof rating!=='number'||!Number.isInteger(rating)||rating<1||rating>5) return {status:400,body:{error:'Rating must be a whole number from 1 to 5.'}};
  if (typeof comment!=='string'||!comment.trim()) return {status:400,body:{error:'Please enter a non-empty comment.'}};
  if (typeof restaurantId!=='number'||!Number.isInteger(restaurantId)||restaurantId<1||restaurantId>2147483647) return {status:400,body:{error:'Restaurant does not exist.'}};
  if (!(await query('SELECT id FROM restaurants WHERE id = $1',[restaurantId])).length) return {status:400,body:{error:'Restaurant does not exist.'}};
  const [row]=await query('INSERT INTO reviews (restaurant_id, rating, comment) VALUES ($1, $2, $3) RETURNING id',[restaurantId,rating,comment.trim()]);
  return {status:201,body:{success:true,reviewId:Number(row.id)}};
}
export async function getRestaurant(query:Query,id:string):Promise<Restaurant|null> {
  if (!/^\d+$/.test(id)||Number(id)<1||Number(id)>2147483647) return null;
  // A single SQL statement gives a consistent snapshot of all facts and results.
  const [row]=await query(`SELECT r.name, r.cuisine, r.area,
    (SELECT ROUND(AVG(rating), 1) FROM reviews WHERE restaurant_id=r.id) AS "averageRating",
    (SELECT COUNT(*) FROM reviews WHERE restaurant_id=r.id) AS "totalReviews",
    COALESCE((SELECT json_agg(json_build_object('id',v.id,'rating',v.rating,'comment',v.comment,'createdAt',v.created_at) ORDER BY v.created_at DESC,v.id DESC)
      FROM reviews v WHERE v.restaurant_id=r.id), '[]'::json) AS "orderedReviews"
    FROM restaurants r WHERE r.id=$1`,[Number(id)]);
  if (!row) return null;
  const ordered=row.orderedReviews as Review[];
  return {name:String(row.name),cuisine:String(row.cuisine),area:String(row.area),averageRating:row.averageRating===null?null:Number(row.averageRating),totalReviews:Number(row.totalReviews),latestReview:ordered[0]??null,reviews:ordered.slice(1)};
}
