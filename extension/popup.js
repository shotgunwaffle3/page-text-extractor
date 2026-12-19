const button=document.getElementById('extract');
const status=document.getElementById('status');
function render(s={}) { button.disabled=!!s.busy; status.textContent=s.message||''; status.className=s.error?'error':''; }
browser.runtime.sendMessage({type:'status'}).then(render);
browser.runtime.onMessage.addListener(m=>{if(m.type==='progress')render(m.state);});
button.onclick=async()=>{button.disabled=true;try {const [tab]=await browser.tabs.query({active:true,currentWindow:true}); await browser.runtime.sendMessage({type:'download',tabId:tab.id});}catch(e){render({error:true,message:e.message});}};
