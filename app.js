const KEY="shadowCoinVault_v1";
const defaults={buyRate:950,sellRate:1000,currency:"₨",appName:"Shadow Coin Vault",logo:"assets/shadow-coin-vault.png",deals:[]};
let state=load(); let conversionMode="c2p"; let dealType="buy";

function load(){try{return {...defaults,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch{return {...defaults}}}
function save(){localStorage.setItem(KEY,JSON.stringify(state)); render()}
function money(n){return `${state.currency} ${Number(n||0).toLocaleString(undefined,{maximumFractionDigits:2})}`}
function coins(n){return Number(n||0).toLocaleString(undefined,{maximumFractionDigits:2})}
function toast(t){const x=document.getElementById("toast");x.textContent=t;x.classList.add("show");setTimeout(()=>x.classList.remove("show"),1800)}
function today(d){return new Date(d).toDateString()===new Date().toDateString()}

function calcTotals(){
  let balance=0,pkr=0,buyCoins=0,sellCoins=0,buyPkr=0,sellPkr=0;
  for(const d of state.deals){
    if(d.type==="buy"){balance+=d.coins;pkr-=d.pkr;buyCoins+=d.coins;buyPkr+=d.pkr}
    else {balance-=d.coins;pkr+=d.pkr;sellCoins+=d.coins;sellPkr+=d.pkr}
  }
  const avgBuy=buyCoins?buyPkr/buyCoins:0;
  const realized=sellPkr-(sellCoins*avgBuy);
  return {balance,pkr,buyCoins,sellCoins,buyPkr,sellPkr,realized};
}

function render(){
  document.title=state.appName;
  document.getElementById("coinBalance").textContent=coins(calcTotals().balance);
  document.getElementById("pkrBalance").textContent=money(calcTotals().pkr);
  document.getElementById("profitBalance").textContent=money(calcTotals().realized);
  document.getElementById("dealCount").textContent=state.deals.length;
  document.getElementById("buyRate").value=state.buyRate;
  document.getElementById("sellRate").value=state.sellRate;
  document.getElementById("buyPreview").textContent=money(state.buyRate);
  document.getElementById("sellPreview").textContent=money(state.sellRate);
  document.getElementById("spreadPreview").textContent=money(state.sellRate-state.buyRate);
  document.getElementById("convertRate").textContent=Number(document.getElementById("convertRateType").value==="buy"?state.buyRate:state.sellRate).toLocaleString();
  document.getElementById("homeLogo").src=state.logo;
  document.getElementById("brandLogo").src=state.logo;
  const t=state.deals.filter(d=>today(d.date));
  const tb=t.filter(d=>d.type==="buy"),ts=t.filter(d=>d.type==="sell");
  document.getElementById("todayBuy").textContent=coins(tb.reduce((a,d)=>a+d.coins,0))+" coins";
  document.getElementById("todaySell").textContent=coins(ts.reduce((a,d)=>a+d.coins,0))+" coins";
  document.getElementById("todayBuyPkr").textContent=money(tb.reduce((a,d)=>a+d.pkr,0));
  document.getElementById("todaySellPkr").textContent=money(ts.reduce((a,d)=>a+d.pkr,0));
  renderLedger(); convert();
}

function renderLedger(){
  const box=document.getElementById("ledgerList");
  if(!state.deals.length){box.innerHTML='<div class="muted" style="padding:25px;text-align:center">No transactions yet.</div>';return}
  box.innerHTML=[...state.deals].reverse().map((d,i)=>`
    <div class="ledger-row">
      <div class="type ${d.type}">${d.type.toUpperCase()}</div>
      <div><b>${coins(d.coins)} coins</b><small>${new Date(d.date).toLocaleString()}</small></div>
      <div><b>${money(d.pkr)}</b><small>${escapeHtml(d.note||"No note")}</small></div>
      <button class="danger" onclick="deleteDeal(${state.deals.length-1-i})">×</button>
    </div>`).join("");
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}
window.deleteDeal=(idx)=>{if(confirm("Delete this deal?")){state.deals.splice(idx,1);save();toast("Deal deleted")}}

function convert(){
  const amount=Number(document.getElementById("convertAmount").value||0);
  const rate=Number(document.getElementById("convertRateType").value==="buy"?state.buyRate:state.sellRate);
  const result=conversionMode==="c2p"?(amount/100000)*rate:(amount/rate)*100000;
  document.getElementById("convertResult").textContent=conversionMode==="c2p"?money(result):coins(result)+" coins";
  document.getElementById("convertLabel").textContent=conversionMode==="c2p"?"Coins":"PKR";
}
function advanced(mode){
  const rate=Number(document.getElementById("calcRate").value||0)||Number(document.getElementById("calcRateType").value==="buy"?state.buyRate:state.sellRate);
  if(mode==="c2p"){const c=Number(document.getElementById("calcCoins").value||0);document.getElementById("calcResult").textContent=money(c/100000*rate)}
  else {const p=Number(document.getElementById("calcPkr").value||0);document.getElementById("calcResult").textContent=coins(p/rate*100000)+" coins"}
}

document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));document.querySelectorAll(".panel").forEach(x=>x.classList.remove("active"));b.classList.add("active");document.getElementById(b.dataset.tab).classList.add("active")});
document.querySelectorAll("#conversionMode button").forEach(b=>b.onclick=()=>{document.querySelectorAll("#conversionMode button").forEach(x=>x.classList.remove("active"));b.classList.add("active");conversionMode=b.dataset.mode;convert()});
document.querySelectorAll("#dealType button").forEach(b=>b.onclick=()=>{document.querySelectorAll("#dealType button").forEach(x=>x.classList.remove("active"));b.classList.add("active");dealType=b.dataset.type});
document.getElementById("convertAmount").oninput=convert;
document.getElementById("convertRateType").onchange=convert;
document.getElementById("saveRates").onclick=()=>{state.buyRate=Number(document.getElementById("buyRate").value||0);state.sellRate=Number(document.getElementById("sellRate").value||0);save();toast("Rates saved")};
document.getElementById("saveDeal").onclick=()=>{
  const c=Number(document.getElementById("dealCoins").value||0),p=Number(document.getElementById("dealPkr").value||0);
  if(c<=0||p<0)return toast("Coins aur PKR enter karein");
  state.deals.push({id:crypto.randomUUID?crypto.randomUUID():Date.now(),type:dealType,coins:c,pkr:p,note:document.getElementById("dealNote").value.trim(),date:new Date().toISOString()});
  document.getElementById("dealCoins").value="";document.getElementById("dealPkr").value="";document.getElementById("dealNote").value="";
  save();toast("Deal saved");
};
document.getElementById("coinsToPkrBtn").onclick=()=>advanced("c2p");
document.getElementById("pkrToCoinsBtn").onclick=()=>advanced("p2c");
["calcCoins","calcRate","calcPkr","calcRateType"].forEach(id=>document.getElementById(id).oninput=()=>{});
document.getElementById("saveSettings").onclick=()=>{state.appName=document.getElementById("appName").value.trim()||defaults.appName;state.currency=document.getElementById("currencySymbol").value||"₨";save();toast("Settings saved")};
document.getElementById("clearLedger").onclick=()=>{if(confirm("Clear ALL ledger records? This cannot be undone unless you have a backup.")){state.deals=[];save();toast("Ledger cleared")}};
document.getElementById("logoInput").onchange=e=>handleLogo(e.target.files[0]);
function handleLogo(file){if(!file)return;const r=new FileReader();r.onload=()=>{state.logo=r.result;save();toast("Home picture updated")};r.readAsDataURL(file)}

function exportBackup(){
  const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="shadow-coin-vault-backup.json";a.click();URL.revokeObjectURL(a.href);toast("Backup exported");
}
function importBackup(file){if(!file)return;const r=new FileReader();r.onload=()=>{try{const x=JSON.parse(r.result);state={...defaults,...x};save();toast("Backup imported")}catch{toast("Invalid backup file")}};r.readAsText(file)}
document.getElementById("backupBtn").onclick=exportBackup;document.getElementById("backupBtn2").onclick=exportBackup;
document.getElementById("importFile").onchange=e=>importBackup(e.target.files[0]);document.getElementById("importFile2").onchange=e=>importBackup(e.target.files[0]);
document.getElementById("appName").value=state.appName;document.getElementById("currencySymbol").value=state.currency;
render();
