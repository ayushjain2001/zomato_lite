import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';
import { createReview,getRestaurant } from '../lib/reviews';
import type { Query } from '../lib/contracts';
const db=new PGlite();
const query:Query=async(statement,params=[]) => (await db.query(statement,params)).rows as Record<string,unknown>[];
before(async()=>{await db.exec(await readFile('db/schema.sql','utf8'));await db.exec(await readFile('db/seed.sql','utf8'));});
after(async()=>{await db.close();});
test('seeded restaurant computes 4.3 and latest appears only once',async()=>{
  const r=await getRestaurant(query,'1');assert.ok(r);assert.equal(r.averageRating,4.3);assert.equal(r.totalReviews,3);assert.equal(r.latestReview?.id,103);assert.deepEqual(r.reviews.map(x=>x.id),[102,101]);
});
test('missing restaurant returns null for HTTP 404',async()=>{assert.equal(await getRestaurant(query,'999'),null);});
test('valid review inserts exactly one row and recalculates metrics',async()=>{
  const r=await createReview(query,{restaurantId:1,rating:5,comment:' Great '});assert.equal(r.status,201);assert.deepEqual(r.body,{success:true,reviewId:104});
  const data=await getRestaurant(query,'1');assert.ok(data);assert.equal(data.averageRating,4.5);assert.equal(data.totalReviews,4);assert.equal(data.latestReview?.comment,'Great');assert.equal(data.reviews.length,3);
});
test('invalid rating, blank comment and unknown restaurant fail without inserts',async()=>{
  for(const body of [{restaurantId:1,rating:500,comment:'Great'},{restaurantId:1,rating:4,comment:'   '},{restaurantId:999,rating:4,comment:'Great'},{restaurantId:1,rating:4.5,comment:'Great'},{restaurantId:1,rating:'5',comment:'Great'}]){
    const r=await createReview(query,body);assert.equal(r.status,400);
  }
  assert.equal((await getRestaurant(query,'1'))?.totalReviews,4);
});
test('validation order is rating, comment, restaurant',async()=>{
  assert.match((await createReview(query,{rating:500,comment:'',restaurantId:999})).body.error??'',/Rating/);
  assert.match((await createReview(query,{rating:4,comment:'',restaurantId:999})).body.error??'',/comment/);
});
test('empty restaurant returns null rating, count zero and no reviews',async()=>{
  await query("INSERT INTO restaurants(name,cuisine,area) VALUES ('Empty','Indian','Sector 32')");
  assert.deepEqual(await getRestaurant(query,'2'),{name:'Empty',cuisine:'Indian',area:'Sector 32',averageRating:null,totalReviews:0,latestReview:null,reviews:[]});
});
