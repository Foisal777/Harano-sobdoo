"use client";
import { useEffect, useState } from "react";
export default function DistrictWeather({lat,lng}:{lat:number;lng:number}){
  const [w,setW]=useState<{labelBn:string;tempC:number|null;kind:string}|null>(null);
  useEffect(()=>{let live=true;
    fetch(`/api/weather?lat=${lat}&lng=${lng}`).then(r=>r.json())
      .then(j=>{if(live&&j.ok)setW(j);}).catch(()=>{});
    return ()=>{live=false;};},[lat,lng]);
  if(!w) return <span className="badge">🌤️ আবহাওয়া আসছে…</span>;
  const icon=w.kind==="rain"?"🌧️":w.kind==="fog"?"🌫️":w.kind==="cloud"?"☁️":"🌤️";
  return <span className="badge">{icon} {w.labelBn}{typeof w.tempC==="number"?` · ${Math.round(w.tempC).toLocaleString("bn-BD")}°C`:""}</span>;
}
