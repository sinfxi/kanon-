export default {
async fetch(req,env){
 const u=new URL(req.url);
 if(u.pathname==='/health') return Response.json({ok:true});
 if(u.pathname==='/webhook' && req.method==='POST'){
 if(!env.WEBHOOK_SECRET || req.headers.get('X-Telegram-Bot-Api-Secret-Token')!==env.WEBHOOK_SECRET) return new Response('Forbidden',{status:403});
 const update=await req.json(); const m=update.message;
 if(m?.chat?.id && env.BOT_TOKEN){
 const id=String(m.chat.id); const text=m.text||'';
 await env.DB.prepare('INSERT INTO users(id,updated) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET updated=excluded.updated').bind(id,Date.now()).run();
 const reply=text==='/start'?'سلام! به آموزینو خوش اومدی. برای شروع درس، «درس» را بفرست.':text==='درس'?'یک موضوع انتخاب کن: ریاضی، علوم، فارسی.':'موضوع را انتخاب کن: ریاضی، علوم، فارسی.';
 await fetch('https://api.telegram.org/bot'+env.BOT_TOKEN+'/sendMessage',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({chat_id:id,text:reply})});
 } return new Response('OK');
 }
 return new Response('Amoozino',{status:200});
}}