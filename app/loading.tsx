import { SkeletonCards } from "@/components/ui";
export default function Loading(){
  return <div className="flex flex-col gap-6" aria-busy="true">
    <div className="skeleton" style={{height:220}}/>
    <SkeletonCards n={6}/>
    <p className="text-center opacity-75">🏮 হারিকেন জ্বালানো হচ্ছে…</p>
  </div>;
}
