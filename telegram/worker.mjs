export function validate(p){
 if(!p||typeof p!=='object'||!/^[-a-zA-Z0-9]{10,80}$/.test(p.id||''))throw Error('Risposta non valida.');
 const str=(k,max,required=false)=>{if(typeof p[k]!=='string'||p[k].length>max)throw Error('Controllate i campi del modulo.');let v=p[k].trim();if(required&&!v)throw Error('Inserite i nomi degli invitati.');return v};
 const num=(k,min,max)=>{if(!Number.isInteger(p[k])||p[k]<min||p[k]>max)throw Error('Controllate il numero di persone.');return p[k]};
 const names=str('names',2000,true),contact=str('contact',150),notes=str('notes',1500);if(p.attending!==true&&p.attending!==false)throw Error('Indicate se parteciperete.');if(p.consent!==true)throw Error('Confermate il consenso.');
 let guests=0,children=0,diet='',dietCount=0,bus='No',busSeats=0;
 if(p.attending){guests=num('guests',1,20);children=num('children',0,guests);diet=str('diet',1500);dietCount=num('dietCount',0,guests);if(diet&&!dietCount)throw Error('Indicate quante persone hanno esigenze alimentari.');if(!diet&&dietCount)throw Error('Specificate le esigenze alimentari.');bus=str('bus',50);if(!['Sì, andata e ritorno','Sì, solo andata','Sì, solo ritorno','No'].includes(bus))throw Error('Selezionate il servizio pullman.');busSeats=bus==='No'?0:num('busSeats',1,guests)}
 return {id:p.id,names,attending:p.attending?1:0,guests,children,contact,diet,dietCount,bus,busSeats,notes};
}
export async function sendTelegram(d,env){
 if(!env.TELEGRAM_BOT_TOKEN||!env.TELEGRAM_CHAT_ID)throw Error('Telegram non configurato');
 const text=['Nuova risposta — Silvia e Lorenzo','Riferimento: '+d.id,'Invitati: '+d.names,'Presenza: '+(d.attending?'Sì':'No'),'Persone: '+d.guests,'Contatto: '+(d.contact||'Non indicato'),'Esigenze alimentari: '+(d.diet||'Nessuna segnalata'),'Persone con esigenze: '+d.dietCount,'Pullman: '+d.bus,'Posti pullman: '+d.busSeats,'Note: '+(d.notes||'—')].join('\n');
 const chunks=[];for(let i=0;i<text.length;i+=3500)chunks.push(text.slice(i,i+3500));
 for(let i=0;i<chunks.length;i++){let result;try{const r=await fetch('https://api.telegram.org/bot'+env.TELEGRAM_BOT_TOKEN+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:env.TELEGRAM_CHAT_ID,text:chunks.length>1?'Parte '+(i+1)+'/'+chunks.length+' — '+d.id+'\n'+chunks[i]:chunks[i]}),signal:AbortSignal.timeout(12000)});result=r.ok&&(await r.json()).ok===true}catch{}if(!result)throw Error('Invio Telegram non confermato')}
}
export default {async fetch(request,env){
 const allowed=env.ALLOWED_ORIGIN;const origin=request.headers.get('Origin');
 const headers={'Content-Type':'application/json;charset=utf-8','Cache-Control':'no-store','Vary':'Origin'};
 if(allowed&&origin===allowed)Object.assign(headers,{'Access-Control-Allow-Origin':allowed,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'});
 const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers});
 if(!allowed||origin!==allowed)return reply({error:'Richiesta non consentita.'},403);
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(request.method!=='POST')return reply({error:'Metodo non consentito.'},405);
 if(!env.TELEGRAM_BOT_TOKEN||!env.TELEGRAM_CHAT_ID)return reply({error:'Invio temporaneamente non disponibile.'},503);
 if(Number(request.headers.get('Content-Length'))>15000)return reply({error:'Modulo troppo lungo.'},413);
 try{const raw=await request.text();if(raw.length>15000)return reply({error:'Modulo troppo lungo.'},413);let p;try{p=JSON.parse(raw)}catch{return reply({error:'Modulo non valido.'},400)}if(p.website)return reply({error:'Richiesta non valida.'},400);let d;try{d=validate(p)}catch(e){return reply({error:e.message},400)}try{await sendTelegram(d,env)}catch{return reply({error:'Invio non confermato. Attendete un momento e riprovate.'},502)}return reply({delivered:true,id:d.id});
 }catch{return reply({error:'Invio non riuscito. Riprovate.'},503)}
}};
