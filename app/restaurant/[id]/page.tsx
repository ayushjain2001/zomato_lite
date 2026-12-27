"use client";
import { useEffect,useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import type { Restaurant,Review } from "@/lib/contracts";

function ReviewCard({review,featured=false}:{review:Review;featured?:boolean}) {
  return <article className={featured?"rounded-xl border border-[#e5d6c8] bg-[#f5eee6] p-5":"border-b border-[#e7e2db] py-5"}>
    <div className="flex items-center justify-between gap-3">
      <span className="font-semibold text-[#9b402d]" aria-label={review.rating+" out of five stars"}>{review.rating} / 5 <span aria-hidden="true">★</span></span>
      <time className="text-xs text-[#746e64]" dateTime={review.createdAt}>{new Intl.DateTimeFormat("en-IN",{dateStyle:"medium"}).format(new Date(review.createdAt))}</time>
    </div>
    <p className="mt-3 break-words text-[16px] leading-relaxed">{review.comment}</p>
  </article>;
}
export default function RestaurantPage(){
  const {id}=useParams<{id:string}>();
  const [restaurant,setRestaurant]=useState<Restaurant|null>(null);
  const [error,setError]=useState("");
  useEffect(()=>{
    let active=true;
    fetch("/api/restaurants/"+encodeURIComponent(id),{cache:"no-store"}).then(async res=>{
      const data=await res.json();if(!res.ok)throw new Error(data.error);
      if(active)setRestaurant(data);
    }).catch(e=>{if(active)setError(e.message||"Something went wrong.");});
    return ()=>{active=false};
  },[id]);
  if(error)return <p role="alert" className="rounded-lg border border-[#e5d6c8] p-4">{error}</p>;
  if(!restaurant)return <p role="status" className="text-[#746e64]">Loading restaurant…</p>;
  return <div>
    <header className="border-b border-[#e7e2db] pb-7">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{restaurant.name}</h1>
      <p className="mt-2 text-sm text-[#746e64]">{restaurant.cuisine} · {restaurant.area}</p>
    </header>
    <section className="flex items-baseline gap-3 py-8" aria-label="Restaurant rating">
      <span className="text-[66px] font-semibold leading-none tracking-tight">{restaurant.averageRating??"—"}</span>
      {restaurant.averageRating!==null&&<span className="text-3xl text-[#ad492f]" aria-hidden="true">★</span>}
      <span className="text-sm text-[#746e64]">{restaurant.totalReviews} {restaurant.totalReviews===1?"review":"reviews"}</span>
    </section>
    {restaurant.latestReview ? <section>
      <h2 className="mb-3 text-sm font-semibold">Latest review</h2>
      <ReviewCard featured review={restaurant.latestReview}/>
    </section>:<p className="rounded-lg border border-[#e5d6c8] p-5 leading-relaxed text-[#746e64]">No reviews yet. Be the first to share your experience.</p>}
    {restaurant.reviews.length>0&&<section className="mt-8">
      <h2 className="text-sm font-semibold">Older reviews</h2>
      {restaurant.reviews.map(review=><ReviewCard key={review.id} review={review}/>)}
    </section>}
    <Link href={"/review/"+encodeURIComponent(id)} className="mt-8 inline-flex w-full items-center justify-center rounded-lg bg-[#a9432c] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#8e3824]">Write a review</Link>
  </div>
}
