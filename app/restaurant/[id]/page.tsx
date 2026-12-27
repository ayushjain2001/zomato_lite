"use client";
import { useEffect,useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Restaurant,Review } from "@/lib/contracts";

function RatingStars({rating}:{rating:number}){
  return <span className="rating-stars" aria-label={rating+" out of five stars"}>
    {[1,2,3,4,5].map(n=><span key={n} aria-hidden="true" className={n>rating?"star-empty":""}>★</span>)}
  </span>;
}
function ReviewCard({review,featured=false}:{review:Review;featured?:boolean}) {
  return <article className={featured?"featured-review":"review-row"}>
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2"><RatingStars rating={review.rating}/><span className="text-xs font-bold">{review.rating}/5</span></div>
      <time className="review-date" dateTime={review.createdAt}>{new Intl.DateTimeFormat("en-IN",{dateStyle:"medium"}).format(new Date(review.createdAt))}</time>
    </div>
    <p className={featured?"featured-copy":"review-copy"}>{review.comment}</p>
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
  if(error)return <p role="alert" className="error-box">{error}</p>;
  if(!restaurant)return <p role="status" className="loading-box">Loading restaurant…</p>;
  return <div>
    <header>
      <div className="hero-photo mb-6"><Image src="/burrito-hero.webp" alt="Illustrative paneer burrito served on an ivory plate" fill sizes="(max-width: 640px) 100vw, 592px" priority unoptimized/></div>
      <h1 className="restaurant-title">{restaurant.name}</h1>
      <p className="restaurant-meta"><span>{restaurant.cuisine}</span><span className="meta-dot" aria-hidden="true"/><span>{restaurant.area}</span></p>
    </header>
    <section className="rating-summary" aria-label="Restaurant rating">
      <div className="flex items-center gap-3">
        <span className="rating-number">{restaurant.averageRating??"—"}</span>
        {restaurant.averageRating!==null&&<span className="rating-star" aria-hidden="true">★</span>}
      </div>
      <div className="text-right">
        <p className="text-sm font-bold">Overall rating</p>
        <p className="rating-label">{restaurant.totalReviews} {restaurant.totalReviews===1?"review":"reviews"}</p>
      </div>
    </section>
    {restaurant.latestReview ? <section className="mt-7">
      <h2 className="section-title mb-3">Latest review</h2>
      <ReviewCard featured review={restaurant.latestReview}/>
    </section>:<p className="featured-review mt-7 text-sm leading-relaxed text-[#716f65]">No reviews yet. Be the first to share your experience.</p>}
    {restaurant.reviews.length>0&&<section className="mt-7">
      <h2 className="section-title">Older reviews</h2>
      {restaurant.reviews.map(review=><ReviewCard key={review.id} review={review}/>)}
    </section>}
    <Link href={"/review/"+encodeURIComponent(id)} className="primary-button mt-8">Write a review <span aria-hidden="true">→</span></Link>
  </div>
}
