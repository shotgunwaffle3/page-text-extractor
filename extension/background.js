let state={busy:false,message:'',error:false};
function update(next){state=next;browser.action.setBadgeText({text:next.error?'!':next.busy?'…':''}).catch(()=>{});if(next.error)browser.action.setBadgeBackgroundColor({color:'#c62828'}).catch(()=>{});browser.runtime.sendMessage({type:'progress',state}).catch(()=>{});}
async function cachedTitle(title){
 const key='deepl-title-v1:'+title.normalize('NFC');
 const saved=(await browser.storage.local.get(key))[key];
 if(typeof saved==='string'&&saved.trim())return saved;
 const translated=await desktopTranslate(title);
 await browser.storage.local.set({[key]:translated});return translated;
}
async function run(tabId){
 if(state.busy)return state;
 update({busy:true,message:'Extracting page…'});
 try{
 const results=await browser.scripting.executeScript({target:{tabId},func:extractMainArticle});
 const raw=results?.[0]?.result;if(!raw?.text)throw new Error('No readable page text found.');
 const a=prepareTitle(raw);update({busy:true,message:'Translating title…'});
 const title=await cachedTitle(a.title);
 const text=formatDownloadText(a,title);
 const url=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'}));
 try{await browser.downloads.download({url,filename:buildFilename(title,a.chapterNumber),saveAs:false});}finally{setTimeout(()=>URL.revokeObjectURL(url),120000);}
 update({busy:false,message:a.fontWarning||'',error:!!a.fontWarning});
 }catch(e){update({busy:false,error:true,message:e.message||'Download failed.'});}
 return state;
}
browser.runtime.onMessage.addListener(m=>{if(m.type==='status')return Promise.resolve(state);if(m.type==='download')return run(m.tabId);});
browser.storage.local.remove(['googleTranslateApiKey','translationProvider']).catch(()=>{});
