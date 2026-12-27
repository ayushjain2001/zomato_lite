"use client";
import { useEffect,useState } from "react";
import { useParams,useRouter } from "next/navigation";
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
  if(!restaurant)return <p role={error?"alert":"status"}>{error||"Loading restaurant…"}</p>;
  return <div>
    <Link href={"/restaurant/"+encodeURIComponent(restaurantId)} className="text-sm text-[#746e64] hover:text-[#a9432c]">← Back to restaurant</Link>
    <header className="mt-8 border-b border-[#e7e2db] pb-6">
      <h1 className="text-3xl font-semibold tracking-tight">{restaurant.name}</h1>
      <p className="mt-2 text-sm text-[#746e64]">{restaurant.cuisine} · {restaurant.area}</p>
    </header>
    <form onSubmit={submit} className="mt-8 space-y-7">
      <fieldset>
        <legend className="font-semibold">How was your experience?</legend>
        <div className="mt-3 flex gap-3">
          {[1,2,3,4,5].map(n=><label key={n} className="cursor-pointer">
            <input className="peer sr-only" type="radio" name="rating" value={n} checked={rating===n} onChange={()=>setRating(n)} aria-label={n+" stars"}/>
            <span className={"block rounded text-4xl leading-none peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 "+(rating>=n?"text-[#a9432c]":"text-[#c5bfb4]")} aria-hidden="true">★</span>
          </label>)}
        </div>
      </fieldset>
      <div><label className="font-semibold" htmlFor="comment">Your review</label>
        <textarea id="comment" value={comment} onChange={e=>setComment(e.target.value)} rows={5} placeholder="Tell us what you liked or what could be better." className="mt-3 w-full resize-y rounded-lg border border-[#d9d1c6] bg-white p-4 text-base placeholder:text-[#948e84]"/>
      </div>
      {error&&<p role="alert" className="rounded-lg border border-[#e5d6c8] p-3 text-sm text-[#a9432c]">{error}</p>}
      {thanks&&<p role="status" className="text-sm font-semibold text-[#526d45]">Thanks for your review!</p>}
      <button disabled={!rating||!comment.trim()||submitting} className="w-full rounded-lg bg-[#a9432c] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#8e3824]" type="submit">{submitting?"Submitting…":"Submit review"}</button>
    </form>
  </div>
}
