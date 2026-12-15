export type YoutubePreview={topic:string;title:string;url:string};
const queries:Record<string,string[]>={
  tech:['AI tools explained','coding tips','smartphone reviews','tech news shorts','web development','cybersecurity basics','cloud computing','future gadgets','productivity apps','startup technology'],
  gaming:['gaming highlights','Minecraft shorts','game tips','esports moments','Fortnite highlights','gaming setup','speedrun clips','indie games','PlayStation games','Nintendo games'],
  sports:['sports highlights','football goals','basketball highlights','tennis points','athletics highlights','football skills','NBA moments','sports training','cycling races','swimming highlights'],
  cricket:['cricket highlights','cricket best catches','cricket sixes','bowling wickets','Pakistan cricket','cricket World Cup','cricket batting','cricket fielding','cricket analysis','cricket shorts'],
  music:['music shorts','guitar covers','piano shorts','concert moments','music production','singing covers','lofi music','drum covers','new music','music theory'],
  movies:['movie scenes','movie trivia','film reviews','behind the scenes movies','cinematography','movie trailers','film analysis','acting scenes','classic movies','movie shorts'],
  food:['easy recipes','street food','cooking tips','dessert recipes','Pakistani food','quick meals','food shorts','baking tips','healthy recipes','restaurant reviews'],
  travel:['travel shorts','beautiful places','travel tips','city tours','Pakistan travel','budget travel','hidden gems travel','beach travel','mountain travel','travel vlogs'],
  fitness:['home workouts','gym tips','yoga shorts','stretching routines','fitness motivation','bodyweight workout','running tips','healthy habits','workout shorts','mobility exercises'],
  science:['science facts','space facts','physics experiments','nature science','biology facts','chemistry experiments','NASA shorts','science news','animal science','engineering facts'],
  fashion:['fashion tips','outfit ideas','streetwear','styling hacks','modest fashion','fashion trends','capsule wardrobe','sneaker style','makeup tips','fashion shorts'],
  education:['study tips','learn English','math tricks','history facts','exam preparation','learning science','productivity for students','coding education','educational shorts','book summaries']
};
export const youtubePreviews:YoutubePreview[]=Object.entries(queries).flatMap(([topic,items])=>items.map(title=>({topic,title,url:`https://www.youtube.com/results?search_query=${encodeURIComponent(`${title} shorts`)}`})));
export const previewsFor=(topic:string)=>youtubePreviews.filter(x=>x.topic===topic);
