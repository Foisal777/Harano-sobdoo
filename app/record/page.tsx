import Recorder from "@/components/Recorder";
import { DemoNotice } from "@/components/Chrome";
export default function RecordPage() {
  return <div className="flex flex-col gap-5 max-w-3xl mx-auto">
    <h1 className="serifbn text-3xl">🎙️ কণ্ঠ দিন</h1>
    <p className="opacity-85">নতুন ধারণা, নিজের এলাকার রূপ, কিংবা একই শব্দে আরেকটি কণ্ঠ — লগইন লাগবে না। প্রকাশের আগে যাচাই (moderation) হবে।</p>
    <DemoNotice /><Recorder />
  </div>;
}
