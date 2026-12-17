import Recorder from "@/components/Recorder";
import { DemoNotice } from "@/components/Chrome";
export default function RecordPage(){
  return <div className="flex flex-col gap-5 max-w-3xl mx-auto reveal">
    <div><p className="eyebrow">রেকর্ডিং স্টুডিও</p>
    <h1 className="serifbn text-3xl sm:text-4xl">🎙️ কণ্ঠ দিন</h1>
    <p className="opacity-85 mt-1">নতুন ধারণা, নিজের এলাকার রূপ, কিংবা একই শব্দে আরেকটি কণ্ঠ — লগইন লাগবে না। প্রকাশের আগে যাচাই (moderation) হবে।</p></div>
    <DemoNotice/>
    <div className="panel-light"><Recorder/></div>
  </div>;
}
