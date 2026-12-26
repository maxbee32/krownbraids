"use client";

import { useEffect, useRef, useState } from "react";
import DashboardLayout from "../../components/DashboardLayout";
import { ArrowPathIcon, MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";

type Booking = {
  id: string; salonId: string; salon: string | null; customer: string; service: string;
  date: string; time: string; minutes: number; status: string; payment: string | null;
  price: number; paid: number | null; created: string;
};
type Result = { key: string; items: Booking[]; matches: number; error?: string };
const money = new Intl.NumberFormat("en-GB", {style:"currency", currency:"GBP"});
const date = (v: string) => new Date(v + "T00:00:00").toLocaleDateString("en-GB", {day:"numeric",month:"short",year:"numeric"});
const name = (b: Booking) => b.salon || "Salon #" + b.salonId;
const button = "rounded-xl border border-[#E3DDD5] bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-indigo-50 disabled:opacity-50";
function Badge({value}:{value:string|null}) {
  const tone = value === "SUCCESS" || value === "CONFIRMED" || value === "COMPLETED" ? "bg-emerald-50 text-emerald-800"
    : value === "PENDING" ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-slate-700";
  return <span className={"inline-block rounded-full px-2.5 py-1 text-xs font-semibold capitalize " + tone}>{value?.toLowerCase().replaceAll("_"," ") || "Unrecorded"}</span>;
}

export default function BookingsPage() {
  const [query,setQuery] = useState("");
  const [status,setStatus] = useState("ALL");
  const [page,setPage] = useState(0);
  const [version,refresh] = useState(0);
  const [result,setResult] = useState<Result|null>(null);
  const [selected,select] = useState<Booking|null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const key = JSON.stringify([query,status,page,version]);
  const current = result?.key === key ? result : null;

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const token = localStorage.getItem("adminToken");
        if (!token) { window.location.replace("/"); return; }
        const res = await fetch("/api/auth/admin-bookings/search", {
          method:"POST", cache:"no-store", signal:controller.signal,
          headers:{"Content-Type":"application/json", Authorization:token.startsWith("Bearer ") ? token : "Bearer " + token},
          body:JSON.stringify({query,status,page}),
        });
        if (!res.ok) throw Error(res.status === 403 ? "Super admin access required." :
          res.status === 401 ? "Please sign in again." : "Could not load bookings. Try Refresh.");
        const {items,matches} = await res.json();
        if (controller.signal.aborted) return;
        if (page && !items.length) {setPage(0);return;}
        setResult({items,matches,key});
      } catch (err) {
        if (!controller.signal.aborted) setResult({key,items:[],matches:0,error:err instanceof Error ? err.message : "Could not load bookings."});
      }
    },250);
    return () => {controller.abort();window.clearTimeout(timer);};
  },[key,query,status,page]);

  return <DashboardLayout title="Bookings" description="Review appointments and payment status across all salons."
    action={<button className={button+" inline-flex items-center gap-2"} onClick={()=>refresh(v=>v+1)} disabled={!current}>
      <ArrowPathIcon className="h-4 w-4"/>Refresh</button>}>
    <section className="overflow-hidden rounded-2xl border border-[#E3DDD5] bg-white text-sm text-slate-700 shadow-sm">
      <div className="flex flex-wrap items-center gap-3 p-5">
        <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
          <MagnifyingGlassIcon className="h-5 w-5 shrink-0 text-slate-400"/>
          <input aria-label="Search bookings" placeholder="Booking #, customer, salon or service" className="w-full min-w-0 outline-none"
            maxLength={120} value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}}/>
        </label>
        <select aria-label="Booking status" className={button} value={status} onChange={e=>{setStatus(e.target.value);setPage(0);}}>
          {["All","Pending","Confirmed","Completed","Cancelled","Rejected"].map(s=><option key={s} value={s.toUpperCase()}>{s==="All"?"All statuses":s}</option>)}
        </select>
      </div>
      {!current ? <p role="status" className="p-8">Loading bookings…</p> : current.error ?
        <p role="alert" className="p-8 text-red-700">{current.error}</p> : !current.matches ?
        <p className="p-8">{query || status !== "ALL" ? "No bookings match these filters." : "No bookings yet."}</p> :
        <>
          <div className="hidden grid-cols-6 gap-3 bg-slate-50 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 lg:grid">
            {["Customer","Service","Appointment","Booking","Payment","Price"].map(h=><span key={h}>{h}</span>)}
          </div>
          {current.items.map(b=><button type="button" key={b.id} onClick={()=>{select(b);dialog.current?.showModal();}}
            className="grid w-full grid-cols-2 items-center gap-3 border-t border-slate-100 p-5 text-left hover:bg-indigo-50/50 lg:grid-cols-6">
            <span className="break-words font-semibold text-slate-900">{b.customer}<small className="block text-slate-500">#{b.id}</small></span>
            <span className="break-words">{b.service}<small className="block text-slate-500">{name(b)}</small></span>
            <span>{date(b.date)}<small className="block">{b.time} · {b.minutes} min</small></span>
            <span><small className="block lg:hidden">Booking</small><Badge value={b.status}/></span>
            <span><small className="block lg:hidden">Payment</small><Badge value={b.payment}/></span>
            <span className="font-semibold">{money.format(b.price)}<small className="block text-indigo-700">View details →</small></span>
          </button>)}
          <div className="flex flex-wrap items-center gap-2 border-t p-4">
            <span className="mr-auto">{page*20+1}–{page*20+current.items.length} of {current.matches}</span>
            <button className={button} disabled={!page} onClick={()=>setPage(page-1)}>Previous</button>
            <button className={button} disabled={(page+1)*20>=current.matches} onClick={()=>setPage(page+1)}>Next</button>
          </div>
        </>}
    </section>
    <dialog ref={dialog} onClose={()=>select(null)} aria-labelledby="booking-title" className="fixed inset-0 m-auto w-[94vw] max-w-md rounded-2xl bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-900/40">
      <div className="mb-4 flex items-center justify-between"><h2 id="booking-title" className="text-xl font-bold">Booking #{selected?.id}</h2>
        <button aria-label="Close details" onClick={()=>dialog.current?.close()}><XMarkIcon className="h-6 w-6"/></button></div>
      {selected && <dl className="divide-y divide-slate-100 text-sm">
        {Object.entries({Customer:selected.customer,Salon:name(selected),Service:selected.service,
          Appointment:date(selected.date)+" at "+selected.time,Duration:selected.minutes+" minutes",
          Booking:<Badge value={selected.status}/>,Payment:<Badge value={selected.payment}/>,
          "Service price":money.format(selected.price),"Amount paid":selected.paid==null?"Unrecorded":money.format(selected.paid),
          Created:selected.created}).map(([label,value])=><div key={label} className="flex justify-between gap-4 py-3">
          <dt className="text-slate-500">{label}</dt><dd className="min-w-0 break-words text-right font-medium">{value}</dd></div>)}
      </dl>}
    </dialog>
  </DashboardLayout>;
}
