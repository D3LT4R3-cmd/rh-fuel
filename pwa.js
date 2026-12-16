// ---------- App installée : hors ligne, mises à jour, rafraîchissement ----------
const APP_VERSION="1.4.2";

// Bandeau « nouvelle version » bien visible : la mise à jour ne s'applique que
// quand tu la valides, pour ne jamais recharger l'app pendant que tu coches
// quelque chose.
function showUpdate(worker){
  if(document.querySelector(".update"))return;
  const b=document.createElement("div");b.className="update";b.setAttribute("role","alert");
  b.innerHTML='<span class="grow">⬆️ Nouvelle version de RH Fuel disponible !</span><button type="button">Mettre à jour</button>';
  b.querySelector("button").onclick=()=>{b.querySelector("button").disabled=true;b.querySelector("button").textContent="Mise à jour…";worker.postMessage("skip")};
  document.body.appendChild(b);
}
let swReg=null;
// Bouton « Vérifier les mises à jour » (Suivi → Réglages).
window.rhfCheckUpdates=async()=>{
  if(!("serviceWorker"in navigator)||location.protocol==="file:"){toast("Mises à jour non disponibles dans ce navigateur");return}
  try{
    const reg=swReg||await navigator.serviceWorker.ready;
    await reg.update();
    if(reg.waiting&&navigator.serviceWorker.controller){showUpdate(reg.waiting);toast("Nouvelle version trouvée : touche « Mettre à jour » en haut")}
    else if(reg.installing){toast("Nouvelle version en cours de téléchargement…")}
    else toast("Tu es déjà sur la dernière version ("+APP_VERSION+")");
  }catch(err){toast("Vérification impossible : vérifie ta connexion")}
};
if("serviceWorker"in navigator&&location.protocol!=="file:"){
  let reloading=false;
  navigator.serviceWorker.addEventListener("controllerchange",()=>{if(!reloading){reloading=true;location.reload()}});
  navigator.serviceWorker.register("sw.js").then(reg=>{
    swReg=reg;
    if(reg.waiting&&navigator.serviceWorker.controller)showUpdate(reg.waiting);
    reg.addEventListener("updatefound",()=>{const w=reg.installing;
      w.addEventListener("statechange",()=>{if(w.state==="installed"&&navigator.serviceWorker.controller)showUpdate(w)})});
    // Vérification à chaque ouverture, puis à chaque retour sur l'app.
    reg.update().catch(()=>{});
    document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")reg.update().catch(()=>{})});
  }).catch(()=>{});
}

// En revenant sur l'app (le lendemain matin, par exemple), réaffiche la bonne journée.
let lastDay=today();
document.addEventListener("visibilitychange",()=>{
  if(document.visibilityState!=="visible")return;
  const a=document.activeElement;if(a&&/INPUT|SELECT|TEXTAREA/.test(a.tagName))return;
  if(today()!==lastDay){lastDay=today();closeSheet()}
  render();
});
// Les données sont déjà écrites à chaque action ; on force l'écriture si l'app passe en arrière-plan.
addEventListener("pagehide",lsSet);
