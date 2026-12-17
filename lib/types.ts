export type VoiceType = "dada" | "dadi";
export type RecordingStatus = "pending" | "approved" | "rejected" | "removed";
export type Terrain = "haor"|"tea-garden"|"hills"|"char"|"coast"|"sundarbans"|"river"|"city"|"paddy"|"barind"|"village"|"old-town";
export interface Division { id:string; nameBn:string; nameEn:string; color:string; }
export interface District { id:string; slug:string; nameBn:string; nameEn:string; divisionId:string; lat:number; lng:number; terrain:Terrain; }
export interface Upazila { id:string; nameBn:string; nameEn:string; districtId:string; }
export interface Thana { id:string; nameBn:string; nameEn:string; districtId:string; kind:"metropolitan"|"police"; }
export interface Concept { id:string; textBn:string; textEn:string; banglish:string; category:string; isDemo?:boolean; }
export interface Variant { id:string; conceptId:string; wordBn:string; roman:string; districtId:string; thanaId?:string; note?:string; endangered?:boolean; isDemo?:boolean; }
export interface Recording { id:string; variantId:string; voiceType:VoiceType; speakerName:string; ageGroup:"child"|"young"|"middle"|"elder"; gender:"male"|"female"|"other"; occupation:string; generation:"grandparent"|"parent"|"child"; audioUrl?:string; status:RecordingStatus; votes:number; isDemo?:boolean; createdAt:string; }
export interface SiteSettings { facebook:string; youtube:string; instagram:string; tiktok:string; whatsapp:string; featuredConceptIds:string[]; flags:{ar:boolean; aiDialectGuess:boolean; aiTranslator:boolean}; }
export interface Profile { id:string; email:string; display_name:string|null; avatar_url:string|null; district_slug:string|null; bio:string|null; points:number; game_best:number; role:string; }
