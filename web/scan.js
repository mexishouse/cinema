(async()=>{
const me=await(await fetch('/api/me')).json(),$=i=>document.getElementById(i);
if(me.role!='admin'){['bDash','bMov','newTime','addTime'].forEach(i=>$(i)&&($(i).style.display='none'))}
document.body.insertAdjacentHTML('beforeend',`<style>#scanBtn{position:fixed;left:14px;bottom:14px;z-index:90;padding:14px 20px;border-radius:30px;border:0;font-weight:700;background:linear-gradient(135deg,#f3d98b,#b8892b);color:#1b1004;box-shadow:0 8px 30px #000a}
#scanBox{display:none;position:fixed;inset:0;z-index:100;background:#000d;overflow:auto;padding:20px;color:#f6ecd2;text-align:center}#scanBox>div{max-width:420px;margin:auto}#scanBox input,#scanBox button{width:100%;margin-top:10px;padding:12px;font-size:16px;border-radius:10px}#cam{width:100%;margin-top:10px;border-radius:12px}#res{margin-top:14px;font-size:20px;padding:14px;border-radius:12px}</style>
<button id="scanBtn">Check-in and bookings</button><div id="scanBox"><div><h2>Ticket check-in</h2><input id="code" placeholder="Scan or type the ticket code"><button id="chk">Check</button><button id="camBtn">Scan with camera</button><label style="display:block;margin-top:10px">Or upload a QR photo<input type="file" id="pic" accept="image/*"></label><video id="cam" playsinline hidden></video><div id="res"></div><input id="find" placeholder="Search bookings: name, phone, seat"><div id="list" style="text-align:left"></div><button id="shut">Close</button><button id="bye">${me.user}: logout</button></div></div>`);
const reader=new ZXing.BrowserMultiFormatReader(),stop=()=>{reader.reset();$('cam').hidden=true};
async function check(c){const r=await fetch('/api/scan',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:c})}),d=await r.json(),x=$('res');
x.style.background=r.ok?'#14532d':'#7f1d1d';x.textContent=r.ok?`Entry OK: ${d.name}, seats ${d.seats.join(' ')}, Rs. ${d.total}`:d.error;$('code').value=''}
let all=[];const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const list=()=>{const q=$('find').value.toLowerCase();$('list').innerHTML=all.filter(t=>[t.name,t.phone,t.id,...t.seats].join(' ').toLowerCase().includes(q)).slice(-40).reverse().map(t=>`<p style="padding:8px 0;border-bottom:1px solid #fff3">${esc(t.name)} (${esc(t.phone)})<br><small>${esc(t.movie)}, ${t.date} ${esc(t.show)}, seats ${t.seats.join(' ')}, Rs. ${t.total}${t.entered?', checked in':''}</small><br>${t.paid?'<b>Paid</b>':`<button data-paid="${t.id}">Mark as paid</button>`}</p>`).join('')||'No bookings found'};
$('find').oninput=list;
$('list').onclick=async e=>{const id=e.target.dataset.paid;if(!id||!confirm('Payment received?'))return;const r=await fetch('/api/paid',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id})});if(r.ok){all.find(t=>t.id==id).paid=true;list()}};
$('scanBtn').onclick=async()=>{fetch('/api/tickets').then(r=>r.json()).then(d=>{all=d;list()});$('scanBox').style.display='block';$('code').focus()};
$('shut').onclick=()=>{stop();$('scanBox').style.display='none'};
$('chk').onclick=()=>check($('code').value);$('code').onkeydown=e=>{if(e.key=='Enter')check($('code').value)};
$('camBtn').onclick=()=>{$('cam').hidden=false;reader.decodeFromVideoDevice(undefined,'cam',r=>{if(r){stop();check(r.getText())}}).catch(()=>{stop();$('res').textContent='Camera unavailable. Upload a photo.'})};
$('pic').onchange=async e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f);try{check((await reader.decodeFromImageUrl(u)).getText())}catch{$('res').textContent='QR code unclear. Try another photo.'}e.target.value=''};
$('bye').onclick=async()=>{await fetch('/api/logout',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});location='/login'};
setInterval(()=>{if(!/INPUT|SELECT/.test(document.activeElement.tagName))refresh()},10000);
})();
