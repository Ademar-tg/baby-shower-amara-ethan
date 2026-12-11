const API_URL = "https://script.google.com/macros/s/AKfycbwkA3xt33QOxB1E4pzlI33V1WXdrgh-ZX95gD-yHNg9yWzkGLvcCG3fbm2nV0ARxccO/exec";
// Hora local del visitante. Ajustar a la zona horaria del lugar cuando se confirme.
const eventDate = new Date(2027, 0, 23, 15, 30, 0).getTime();
const $ = id => document.getElementById(id);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let equipoSeleccionado = '';
const form = $('rsvpForm');
const boton = form.querySelector('.confirm-btn');
const asistencia = $('attendance');
const invitados = $('guests');
const respuesta = $('responseMsg');
const music = $('music');
const musicButton = $('musicButton');
const welcome = $('welcome');
const page = $('page');
function actualizarContador(){
  const restante = Math.max(0, eventDate - Date.now());
  const valores = [Math.floor(restante/86400000), Math.floor(restante/3600000)%24, Math.floor(restante/60000)%60, Math.floor(restante/1000)%60];
  ['days','hours','minutes','seconds'].forEach((id,i)=>$(id).textContent=String(valores[i]).padStart(2,'0'));
  if(!restante) $('countTitle').textContent='¡Llegó el gran día!';
}
actualizarContador(); setInterval(actualizarContador,1000);
music.volume = .35;
function updateMusic(){ const playing = !music.paused; musicButton.setAttribute('aria-pressed',String(playing)); musicButton.setAttribute('aria-label',playing?'Pausar música':'Activar música'); musicButton.querySelector('span').textContent=playing?'Pausar':'Música'; }
async function playMusic(){try{await music.play();}catch(e){console.info('La música puede activarse manualmente.',e);}updateMusic();}
musicButton.addEventListener('click',()=>{if(music.paused)playMusic();else music.pause();});
music.addEventListener('play',updateMusic);music.addEventListener('pause',updateMusic);
function showWelcome(){ welcome.hidden=false;page.inert=true;document.body.classList.add('locked');$('openInvite').focus(); }
function openInvitation(){ const b=$('openInvite');if(b.disabled)return;b.disabled=true;playMusic();welcome.classList.add('opening');setTimeout(()=>{welcome.classList.add('fade');setTimeout(()=>{welcome.hidden=true;page.inert=false;document.body.classList.remove('locked');$('heroTitle').setAttribute('tabindex','-1');$('heroTitle').focus({preventScroll:true});},reducedMotion?0:500);},reducedMotion?0:800); }
$('openInvite').addEventListener('click',openInvitation);
showWelcome();
if('IntersectionObserver' in window && !reducedMotion){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(el=>{el.classList.add('pending');observer.observe(el);});}
function confeti(team){if(reducedMotion)return;const area=$('confetti');area.replaceChildren();const colors=team==='Amara'?['#d89591','#efd0c9','#c8a16a','#f5e4d6']:['#89b6c6','#d0e7ea','#c8a16a','#e1ead9'];for(let i=0;i<45;i++){const piece=document.createElement('i');piece.style.setProperty('--x',Math.random()*100+'%');piece.style.setProperty('--size',5+Math.random()*6+'px');piece.style.setProperty('--color',colors[i%colors.length]);piece.style.setProperty('--duration',1.5+Math.random()*1.8+'s');piece.style.setProperty('--delay',Math.random()*.5+'s');piece.style.setProperty('--drift',Math.random()*180-90+'px');area.appendChild(piece);}setTimeout(()=>area.replaceChildren(),3900);}
function selectTeam(team){if(!['Amara','Ethan'].includes(team))return;equipoSeleccionado=team;document.querySelectorAll('.team-btn').forEach(b=>{const active=b.dataset.team===team;b.setAttribute('aria-pressed',String(active));b.querySelector('.team-mark').textContent=active?'✓':'♡';});$('team-result').textContent='¡Elegiste Team '+team+'! Tu voto se enviará con tu respuesta.';$('chosenTeam').textContent='Equipo elegido: Team '+team;respuesta.textContent='';confeti(team);}
document.querySelectorAll('.team-btn').forEach(b=>b.addEventListener('click',()=>selectTeam(b.dataset.team)));
function syncGuests(){invitados.disabled=asistencia.value==='No podré asistir';if(invitados.disabled)invitados.value='0';}
asistencia.addEventListener('change',syncGuests);syncGuests();
form.addEventListener('submit',e=>{
  e.preventDefault();if(boton.disabled)return;
  const nombre=$('name').value.trim();const estado=asistencia.value;const cantidad=estado==='Sí asistiré'?Number(invitados.value||0):0;const mensaje=$('message').value.trim();
  if(!nombre||nombre.length>150){respuesta.textContent='Escribe un nombre válido.';$('name').focus();return;}
  if(!['Sí asistiré','No podré asistir'].includes(estado)){respuesta.textContent='Selecciona si podrás asistir.';asistencia.focus();return;}
  if(!equipoSeleccionado){respuesta.textContent='Primero elige Team Amara o Team Ethan.';$('team-result').textContent='Elige tu equipo antes de enviar tu respuesta.';document.querySelector('.team-btn').focus({preventScroll:true});$('prediccion').scrollIntoView({behavior:reducedMotion?'auto':'smooth'});return;}
  if(!Number.isInteger(cantidad)||cantidad<0||cantidad>10){respuesta.textContent='Ingresa entre 0 y 10 acompañantes.';invitados.focus();return;}
  const datos={nombre,asistencia:estado,acompanantes:cantidad,equipo:equipoSeleccionado,mensaje};
  boton.disabled=true;boton.textContent='Enviando tu respuesta…';respuesta.textContent='Te llevaremos a la pantalla de confirmación.';
  // Envío nativo a la implementación 3.0. Conserva la respuesta HTML del servidor y evita el bloqueo de fetch/CORS.
  const envio=document.createElement('form');envio.method='POST';envio.action=API_URL;envio.target='_self';envio.hidden=true;const campo=document.createElement('input');campo.type='hidden';campo.name='payload';campo.value=JSON.stringify(datos);envio.append(campo);document.body.append(envio);envio.submit();
});
window.addEventListener('pageshow',()=>{boton.disabled=false;boton.innerHTML='Enviar mi respuesta <span>♡</span>';respuesta.textContent='';syncGuests();});
