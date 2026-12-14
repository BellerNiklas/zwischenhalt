// Der Teil nach dem # bleibt im Browser. Ohne ihn wird der Inhalt nicht geladen.
const keyText = location.hash.slice(1).split(".")[0];
const notice = document.getElementById("hinweis");
if(keyText){
  notice.textContent="Einen Moment …";
  try{
    if(!/^[a-zA-Z0-9_-]{43}$/.test(keyText))throw Error();
    const raw=Uint8Array.from(atob(keyText.replace(/-/g,"+").replace(/_/g,"/")), c=>c.charCodeAt(0));
    const key=await crypto.subtle.importKey("raw",raw,"AES-GCM",false,["decrypt"]);
    const response=await fetch("./brief.bin",{cache:"no-cache"});
    if(!response.ok)throw Error();
    const encrypted=new Uint8Array(await response.arrayBuffer());
    const bytes=await crypto.subtle.decrypt({name:"AES-GCM",iv:encrypted.slice(0,12)},key,encrypted.slice(12));
    const moduleUrl=URL.createObjectURL(new Blob([bytes],{type:"text/javascript"}));
    try{await import(moduleUrl)}finally{URL.revokeObjectURL(moduleUrl)}
  }catch{
    notice.textContent="Die Einladung konnte nicht geöffnet werden. Prüfe deine Verbindung und scanne den QR-Code noch einmal.";
  }
}else{
  window.addEventListener("hashchange",()=>{if(location.hash)location.reload()});
}
