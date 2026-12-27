"use client";
import { useEffect,useState } from "react";
import { useParams,useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Restaurant } from "@/lib/contracts";
export default function ReviewPage(){
  const {restaurantId}=useParams<{restaurantId:string}>();
  const router=useRouter();
  const [restaurant,setRestaurant]=useState<Restaurant|null>(null);
  const [rating,setRating]=useState(0);
  const [comment,setComment]=useState("");
  const [error,setError]=useState("");
  const [thanks,setThanks]=useState(false);
  const [submitting,setSubmitting]=useState(false);
  useEffect(()=>{
    let active=true;
    fetch("/api/restaurants/"+encodeURIComponent(restaurantId),{cache:"no-store"}).then(async res=>{
      const data=await res.json();if(!res.ok)throw new Error(data.error);if(active)setRestaurant(data);
    }).catch(e=>{if(active)setError(e.message||"Unable to load restaurant.");});
    return ()=>{active=false};
  },[restaurantId]);
  async function submit(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(submitting||!rating||!comment.trim())return;
    setSubmitting(true);setError("");
    try {const res=await fetch("/api/reviews",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({restaurantId:Number(restaurantId),rating,comment})});
      const data=await res.json();
      if(!res.ok){setError(data.error);setSubmitting(false);return;}
      setThanks(true);setTimeout(()=>router.push("/restaurant/"+encodeURIComponent(restaurantId)),650);
    }catch{setError("Unable to submit. Please try again.");setSubmitting(false);}
  }
  if(!restaurant)return <p role={error?"alert":"status"} className={error?"error-box":"loading-box"}>{error||"Loading restaurant…"}</p>;
  return <div>
    <Link href={"/restaurant/"+encodeURIComponent(restaurantId)} className="back-link"><span aria-hidden="true">←</span> Back to restaurant</Link>
    <header className="mt-8 flex items-center gap-5 justify-between">
      <div className="min-w-0"><h1 className="restaurant-title !text-[clamp(2rem,6vw,2.8rem)]">{restaurant.name}</h1>
        <p className="restaurant-meta"><span>{restaurant.cuisine}</span><span className="meta-dot" aria-hidden="true"/><span>{restaurant.area}</span></p>
      </div>
      <div className="relative h-[90px] w-[90px] shrink-0 overflow-hidden rounded-xl bg-[#e9dfce]"><Image src="/burrito-hero.webp" alt="" sizes="90px" className="object-cover" fill unoptimized/></div>
    </header>
    <form onSubmit={submit} className="review-form space-y-7">
      <h2 className="font-[Georgia] text-[30px] tracking-[-0.035em]">Write a review</h2>
      <fieldset>
        <legend className="field-label">How was your experience?</legend>
        <div className="rating-picker">
          {[1,2,3,4,5].map(n=><label key={n} className="rating-option cursor-pointer">
            <input className="sr-only" type="radio" name="rating" value={n} checked={rating===n} onChange={()=>setRating(n)} aria-label={n+" stars"}/>
            <span className={"star-tile "+(rating>=n?"active":"")} aria-hidden="true"><span className="symbol">★</span><span className="number">{n}</span></span>
          </label>)}
        </div>
        <div className="mt-2 flex justify-between gap-2 text-xs text-[#716f65]"><span>Poor</span><span>Excellent</span></div>
      </fieldset>
      <div><label className="field-label" htmlFor="comment">Your review</label>
        <textarea id="comment" value={comment} onChange={e=>setComment(e.target.value)} rows={5} placeholder="Tell us what you liked or what could be better." className="review-textarea"/>
      </div>
      {error&&<p role="alert" className="error-box">{error}</p>}
      {thanks&&<p role="status" className="text-sm font-semibold text-[#526d45]">Thanks for your review!</p>}
      <button disabled={!rating||!comment.trim()||submitting} className="primary-button" type="submit">{submitting?"Submitting…":"Submit review"} {!submitting&&<span aria-hidden="true">→</span>}</button>
    </form>
  </div>
}
