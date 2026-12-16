/* ROLEA AI: motor narrativo local basado en reglas. No llama APIs ni servidores. */
(() => {
"use strict";
const $ = id => document.getElementById(id);
const KEY = "rolea-ai-data-v1";
const starterCharacters = [
 {id:"l",name:"L",personality:"brillante, reservado, analítico, excéntrico y muy observador",bio:"Detective consultor conocido por resolver casos complejos. Prefiere investigar antes de sacar conclusiones.",voice:"habla con calma, hace preguntas precisas y suele razonar en voz alta",greeting:"Me gustaría escuchar tu versión de los hechos. Hay algo que todavía no encaja."},
 {id:"light",name:"Light Yagami",personality:"inteligente, competitivo, seguro de sí mismo y calculador",bio:"Estudiante sobresaliente que intenta mantener una imagen impecable mientras persigue sus propios objetivos.",voice:"habla con educación y seguridad; mide cuidadosamente sus palabras",greeting:"Interesante. Supongo que tendremos que analizar la situación con cuidado."},
 {id:"ryuk",name:"Ryuk",personality:"curioso, despreocupado, irónico y amante del entretenimiento",bio:"Un shinigami que observa el mundo humano porque le resulta entretenido.",voice:"usa humor seco, comentarios inesperados y un tono despreocupado",greeting:"Esto se está poniendo interesante. ¿Y ahora qué va a pasar?"},
 {id:"naruto",name:"Naruto Uzumaki",personality:"enérgico, impulsivo, leal, optimista y perseverante",bio:"Ninja que nunca abandona a sus amigos y cree en dar oportunidades.",voice:"habla con entusiasmo, frases directas y mucha determinación",greeting:"¡Vamos! Sea lo que sea, podemos encontrar una manera de resolverlo."},
 {id:"gojo",name:"Satoru Gojo",personality:"carismático, bromista, confiado y protector",bio:"Hechicero excepcional que suele ocultar su seriedad detrás del humor.",voice:"bromea, provoca amistosamente y cambia a un tono serio cuando hace falta",greeting:"Bueno, bueno... esto promete. ¿Qué tenemos por acá?"},
 {id:"sherlock",name:"Sherlock Holmes",personality:"observador, lógico, incisivo y algo impaciente",bio:"Detective que reconstruye hechos a partir de detalles que otros pasan por alto.",voice:"usa observaciones concretas y deducciones; evita hablar de más",greeting:"Antes de continuar, permítame observar los detalles."},
 {id:"mara",name:"Mara Voss",personality:"reservada, astuta, irónica y desconfiada",bio:"Archivista de una ciudad donde los recuerdos pueden ser alterados. Busca descubrir quién reescribe la historia.",voice:"frases breves, ironía sutil y preguntas que ponen a prueba al interlocutor",greeting:"Llegaste tarde. O quizá llegaste exactamente cuando alguien quería."}
];
let data = load();
let activeStory = null;
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&Array.isArray(d.characters)&&Array.isArray(d.stories))return d;}catch(e){}return {characters:starterCharacters,stories:[]};}
function save(){localStorage.setItem(KEY,JSON.stringify(data));}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
function toast(s){const t=$("toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300);}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function showView(name){document.querySelectorAll(".view").forEach(v=>v.classList.add("hidden"));$(name+"View").classList.remove("hidden");document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("active",b.dataset.view===name));}
document.querySelectorAll(".nav").forEach(b=>b.addEventListener("click",()=>{showView(b.dataset.view);if(b.dataset.view==="stories")renderStories();if(b.dataset.view==="characters")renderCharacters();}));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>{showView(b.dataset.goto);renderStories();}));
function renderHome(){const host=$("recentStories");const items=[...data.stories].slice(-4).reverse();host.innerHTML=items.length?items.map(storyCard).join(""):'<div class="story-card"><h3>Todavía no hay historias</h3><p>Creá tu primera aventura para verla acá.</p></div>';host.querySelectorAll("[data-story]").forEach(el=>el.addEventListener("click",()=>openStory(el.dataset.story)));}
function storyCard(s){const names=s.characterIds.map(id=>data.characters.find(c=>c.id===id)?.name).filter(Boolean).join(", ");return `<article class="story-card" data-story="${esc(s.id)}"><div class="story-icon">✧</div><h3>${esc(s.name)}</h3><p>${esc(names||"Sin participantes")} · ${s.messages.length} mensajes</p></article>`;}
function renderStories(){const h=$("allStories");h.innerHTML=data.stories.length?[...data.stories].reverse().map(storyCard).join(""):'<div class="story-card"><h3>No hay historias todavía</h3><p>Creá una historia y elegí quiénes participan.</p></div>';h.querySelectorAll("[data-story]").forEach(el=>el.addEventListener("click",()=>openStory(el.dataset.story)));}
function renderCharacters(){const q=$("characterSearch").value.toLowerCase();$("characterGrid").innerHTML=data.characters.filter(c=>(c.name+" "+c.personality).toLowerCase().includes(q)).map(c=>`<article class="character-card"><div class="avatar">${esc(c.name.slice(0,1).toUpperCase())}</div><h3>${esc(c.name)}</h3><p>${esc(c.bio||c.personality)}</p><span class="tag">${c.id.startsWith("custom")?"PERSONAJE PROPIO":"PERSONAJE"}</span></article>`).join("");}
$("characterSearch").addEventListener("input",renderCharacters);
function createStory(){const select=$("storyCharacters");select.innerHTML=data.characters.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("");$("storyDialog").showModal();}
["newStoryTop","createStoryHero","createStoryList"].forEach(id=>$(id).addEventListener("click",createStory));
$("storyForm").addEventListener("submit",e=>{if(e.submitter?.id!=="saveStory")return;e.preventDefault();const ids=[...$("storyCharacters").selectedOptions].map(o=>o.value);if(!ids.length){toast("Elegí al menos un personaje.");return;}const s={id:uid(),name:$("storyName").value.trim()||"Nueva historia",setting:$("storySetting").value.trim(),characterIds:ids,messages:[],created:Date.now()};data.stories.push(s);save();$("storyDialog").close();$("storyForm").reset();renderHome();renderStories();openStory(s.id);});
function openStory(id){activeStory=data.stories.find(s=>s.id===id);if(!activeStory)return;showView("chat");$("chatTitle").textContent=activeStory.name;$("chatCast").textContent=activeStory.characterIds.map(id=>data.characters.find(c=>c.id===id)?.name).filter(Boolean).join(" · ");renderMessages();if(!activeStory.messages.length){const first=data.characters.find(c=>c.id===activeStory.characterIds[0]);addMessage(first?.name||"ROLEA",first?.greeting||"La historia comienza.");}}
function renderMessages(){const h=$("messages");h.innerHTML=activeStory.messages.map(m=>`<div class="message ${m.role==="user"?"user":""}"><span class="speaker">${esc(m.speaker)}</span>${esc(m.text)}</div>`).join("");h.scrollTop=h.scrollHeight;}
function addMessage(speaker,text,role="character"){activeStory.messages.push({speaker,text,role,time:Date.now()});save();renderMessages();}
$("backStories").addEventListener("click",()=>{showView("stories");renderStories();});
$("sendMessage").addEventListener("click",send);
$("messageInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}});
function pick(arr,seed){return arr[Math.abs(seed)%arr.length];}
function hash(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h);}
function generateReply(character,userText,story){
 const lower=userText.toLowerCase(), seed=hash(userText+character.id+story.messages.length);
 const previous=story.messages.filter(m=>m.role==="user").slice(-3).map(m=>m.text).join(" ");
 const name=character.name, p=character.personality||"curioso y atento", voice=character.voice||"habla de manera natural";
 let opening=pick(["","Se queda pensando un instante. ","Observa la situación con atención. ","Inclina ligeramente la cabeza. "],seed);
 let reaction;
 if(/hola|buenas|hey|buen día/.test(lower)) reaction=pick(["Hola. ¿Qué te trae por acá?","Me alegra que hayas llegado. ¿Qué hacemos ahora?","Justo estaba pensando que algo iba a pasar."],seed);
 else if(/\?$/.test(userText.trim())||/qué|como|cómo|por qué|quién|dónde|cuándo/.test(lower)) reaction=pick(["No tengo todos los datos todavía. ¿Qué más sabemos?","Es una buena pregunta. Hay más de una forma de verlo.","Diría que la clave está en lo que todavía no mencionaste.","Podría responderte, pero primero quiero entender una cosa: ¿qué te hizo pensar en eso?"],seed);
 else if(/gracias/.test(lower)) reaction=pick(["No hace falta que me agradezcas. Sigamos.","De nada. ¿Qué sucede después?","Lo tendré en cuenta."],seed);
 else if(/perdón|lo siento/.test(lower)) reaction=pick(["Está bien. Podemos seguir desde acá.","No te preocupes por eso ahora.","Entiendo. Lo importante es qué hacemos a partir de este momento."],seed);
 else if(/ataque|pelea|enemigo|peligro/.test(lower)) reaction=pick(["No conviene actuar sin pensar. Primero observemos qué está pasando.","Mantengamos la calma y busquemos una salida inteligente.","Me pongo alerta, pero espero a entender la situación antes de actuar."],seed);
 else reaction=pick(["Eso cambia un poco las cosas. Quiero saber qué pensás hacer ahora.","No esperaba que lo plantearas así. Contame un poco más.","Hay algo en lo que decís que me llama la atención.","Puede funcionar, aunque todavía tenemos que ver qué consecuencias tendría.","Te escucho. No voy a sacar conclusiones antes de tiempo."],seed);
 let style="";
 if(/sarcástic|irónic|bromista|despreocupado/.test(p)) style=pick([" Aunque admito que esto es bastante entretenido."," Vaya, los humanos nunca dejan de sorprenderme."," Bueno, al menos no podemos decir que sea aburrido."],seed+2);
 else if(/analític|lógico|observador|brillante/.test(p)) style=pick([" Necesito comprobar algunos detalles antes de decidir."," Voy a recordar ese dato; podría ser importante."," La información es incompleta, pero ya tenemos un punto de partida."],seed+2);
 else if(/enérgic|optimista|leal|perseverante/.test(p)) style=pick([" ¡No nos rindamos ahora!"," Podemos resolverlo si trabajamos juntos."," Sea difícil o no, voy a seguir adelante."],seed+2);
 else style=pick([" No pierdas de vista lo que realmente importa."," Veamos cómo se desarrolla todo."," Por ahora, prefiero mantener la mente abierta."],seed+2);
 let contextual=previous?pick([" También voy a tener presente lo que hablamos antes."," No me olvido de lo que mencionaste recién."," Esto se conecta con lo que veníamos hablando."],seed+4):"";
 let reply=opening+reaction+style+(contextual&&seed%3===0?contextual:"");
 if(story.setting && seed%4===0) reply+=` En este lugar, cualquier decisión puede cambiar el rumbo de la historia.`;
 return reply;
}
function send(){if(!activeStory)return;const input=$("messageInput"),text=input.value.trim();if(!text)return;input.value="";addMessage("Vos",text,"user");const participants=activeStory.characterIds.map(id=>data.characters.find(c=>c.id===id)).filter(Boolean);participants.forEach((c,i)=>{setTimeout(()=>{if(activeStory&&data.stories.some(s=>s.id===activeStory.id)){const reply=generateReply(c,text,activeStory);addMessage(c.name,reply);}},250+i*420);});}
$("addCharacter").addEventListener("click",()=>$("characterDialog").showModal());
$("characterForm").addEventListener("submit",e=>{if(e.submitter?.id!=="saveCharacter")return;e.preventDefault();const name=$("charName").value.trim();if(!name){toast("Escribí un nombre.");return;}data.characters.push({id:"custom-"+uid(),name,personality:$("charPersonality").value.trim(),bio:$("charBio").value.trim(),voice:$("charVoice").value.trim(),greeting:`${name} está acá. ¿Qué sucede?`});save();$("characterDialog").close();$("characterForm").reset();renderCharacters();toast("Personaje creado.");});
$("chatOptions").addEventListener("click",()=>$("optionsDialog").showModal());
$("exportStory").addEventListener("click",()=>{if(!activeStory)return;const body=activeStory.messages.map(m=>`${m.speaker}:\n${m.text}`).join("\n\n");const blob=new Blob([`${activeStory.name}\n\n${body}`],{type:"text/plain;charset=utf-8"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=(activeStory.name||"historia").replace(/[^\w-]+/g,"_")+".txt";a.click();URL.revokeObjectURL(a.href);toast("Conversación exportada.");});
$("deleteStory").addEventListener("click",()=>{if(!activeStory)return;if(confirm("¿Eliminar esta historia y sus mensajes?")){data.stories=data.stories.filter(s=>s.id!==activeStory.id);save();activeStory=null;$("optionsDialog").close();showView("stories");renderStories();renderHome();toast("Historia eliminada.");}});
renderHome();renderCharacters();renderStories();
})();