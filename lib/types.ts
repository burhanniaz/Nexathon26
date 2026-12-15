export type Action='like'|'save'|'skip'|'dislike'|'read';
export type Post={id:string;title:string;description:string;author:string;category:string;tags:string[];type:'Article'|'Video'|'Thread'|'Brief';minutes:number;hoursAgo:number;engagement:number;visual:string};
export type Activity={postId:string;action:Action;at:number};
export type Profile={interests:Record<string,number>;types:string[];novelty:number;trendAffinity:number;excluded:string[];activity:Activity[]};
export type Trend={topic:string;category:string;score:number;growth:number};
export type Breakdown={interest:number;behavior:number;freshness:number;trend:number;discovery:number;preference:number};
export type RankedPost=Post & {score:number;breakdown:Breakdown;explanations:string[]};
