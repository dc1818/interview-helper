// What goes into a backup file, and how it goes back. Pure apart from the storage it is given, so it can be tested.
const ours='interview-helper-',wanikani=ours+'wanikani-';
export const lastKey=ours+'backup-v1';
/** Everything this site saved, except WaniKani: its token is a password, and its lessons and reviews live in the account. */
export const included=key=>key.startsWith(ours)&&!key.startsWith(wanikani)&&key!==lastKey;
const keysOf=storage=>Array.from({length:storage.length},(_,i)=>storage.key(i));
export function collect(storage,now=new Date()){
  return{app:'interview-helper',version:1,saved:now.toISOString(),data:Object.fromEntries(keysOf(storage).filter(included).sort().map(k=>[k,storage.getItem(k)]))};
}
/** Read a backup file. Anything that isn't one of ours is refused, and WaniKani keys are dropped even if someone put them in. */
export function parse(text){
  let file;try{file=JSON.parse(text)}catch{throw Error('This file can’t be read. Choose a file that you saved here.')}
  if(file?.app!=='interview-helper'||!file.data||typeof file.data!=='object'||Array.isArray(file.data))throw Error('This isn’t a backup from this site.');
  if(file.version!==1)throw Error('This backup comes from a newer version of the site. Reload the page and try again.');
  const data=Object.entries(file.data).filter(([k,v])=>included(k)&&typeof v==='string');
  if(!data.length)throw Error('This backup is empty.');
  for(const [,v] of data)try{JSON.parse(v)}catch{if(!/^[\w.:-]*$/.test(v))throw Error('This backup is damaged, so nothing was changed.')}
  return{saved:file.saved,data:Object.fromEntries(data)};
}
/** Replace what is here with the backup. If the browser runs out of space, everything goes back to how it was. */
export function restore(storage,data){
  const before=keysOf(storage).filter(included).map(k=>[k,storage.getItem(k)]),clear=()=>keysOf(storage).filter(included).forEach(k=>storage.removeItem(k)),put=list=>list.forEach(([k,v])=>storage.setItem(k,v));
  clear();try{put(Object.entries(data))}catch{clear();put(before);throw Error('There isn’t enough space in this browser. Nothing was changed.')}
}
/** A few numbers, so it is clear which progress a file holds. */
export function summary(data){
  const get=(k,or)=>{try{return JSON.parse(data[ours+k])??or}catch{return or}},count=o=>Object.values(o||{}).filter(Boolean).length;
  const drafts=Object.entries(get('workspaces-v1',{})),solved=p=>drafts.filter(([k,d])=>k.startsWith(p)&&(d?.solved||d?.passed)).length;
  return[[Object.values(get('web-lessons-v1',{})).filter(l=>l?.finished||l?.known).length,'lessons'],[solved('algorithm-'),'LeetCode problems'],[solved('sql-'),'SQL problems'],[Object.keys(get('srs-v1',{})).length,'cards'],[new Set(Object.entries(get('odin-blocks-v1',{})).filter(([,v])=>v).map(([k])=>k.slice(0,10))).size,'study days']].map(([n,name])=>[n,n===1?name.replace(/s$/,''):name]);
}
