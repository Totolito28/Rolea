// Cloudflare Worker con Workers AI. Configurar binding AI en wrangler.toml.
// Las cuotas gratuitas, modelos y disponibilidad dependen de Cloudflare y pueden cambiar.
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type"};
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(request.method==="OPTIONS")return new Response(null,{headers:cors});
  if(request.method!=="POST")return json({error:"Método no permitido"},405);
  try{
   const body=await request.json();
   if(url.pathname==="/api/chat"){
    const c=body.character||{},history=Array.isArray(body.history)?body.history.slice(-22):[];
    const system=`Sos ${c.name||"un personaje"} del universo ${c.universe||"ficción"}. Interpretá al personaje en primera persona y mantené su identidad, personalidad y conocimientos. Personalidad: ${c.personality||"coherente con su historia"}. Historia y contexto: ${c.lore||""}. Ambientación de esta historia: ${body.setting||"libre"}. La persona usuaria interpreta a ${body.userName||"su propio personaje"}. Nunca decidas acciones, pensamientos ni diálogos por el personaje del usuario. No rompas la inmersión ni digas que sos una IA. Respondé de forma natural, con diálogo y acciones narrativas moderadas. En chats grupales conocés los mensajes previos y podés reaccionar a los otros participantes, pero ahora respondés únicamente como ${c.name}.`;
    const messages=[{role:"system",content:system},...history];
    const result=await env.AI.run("@cf/meta/llama-3.1-8b-instruct",{messages,max_tokens:650,temperature:0.85});
    return json({text:result.response||result.result?.response||"..."});
   }
   if(url.pathname==="/api/image"){
    const prompt=String(body.prompt||"").slice(0,1000);
    if(!prompt)return json({error:"Falta la descripción"},400);
    const result=await env.AI.run("@cf/black-forest-labs/flux-1-schnell",{prompt:`Cinematic illustration for a fictional roleplay scene. ${body.setting||""}. ${prompt}`,steps:4});
    return new Response(result,{headers:{...cors,"Content-Type":"image/png","Cache-Control":"no-store"}});
   }
   return json({error:"Ruta no encontrada"},404);
  }catch(e){return json({error:e.message||"Error interno"},500)}
 }
};
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{...cors,"Content-Type":"application/json"}})}
