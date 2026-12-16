const $ = (s) => document.querySelector(s);
let doctors = [];
const today = new Date();
$("#appointmentDate").min = today.toISOString().slice(0,10);
$("#appointmentDate").value = today.toISOString().slice(0,10);

async function api(url, options={}) {
  const response = await fetch(url, { headers: { "Content-Type":"application/json" }, ...options });
  const data = await response.json().catch(()=>({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}
function toast(message) { const el=$("#toast"); el.textContent=message; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),2800); }
function renderDoctors(list) {
  $("#doctorGrid").innerHTML = list.length ? list.map(d => `
    <article class="doctor-card"><div class="doctor-top"><div class="avatar ${d.color}">${d.initials}</div><div><h3>${d.name}</h3><span class="specialty">${d.specialty}</span></div></div>
    <div class="doctor-meta"><span>✦ ${d.rating} rating</span><span>${d.experience} experience</span></div>
    <div class="doctor-bottom"><strong>₹${d.fee} <small style="font:400 12px DM Sans;color:#8793a3">/ visit</small></strong><button class="btn btn-primary" onclick="chooseDoctor(${d.id})">Book slot</button></div></article>`).join("") : '<p>No doctors match your search. Try another specialty.</p>';
}
window.chooseDoctor = (id) => { $("#doctorSelect").value=String(id); $("#book").scrollIntoView({behavior:"smooth"}); };
async function init() {
  try {
    doctors = await api("/api/doctors");
    renderDoctors(doctors);
    $("#doctorSelect").innerHTML = '<option value="">Choose a specialist</option>' + doctors.map(d=>`<option value="${d.id}">${d.name} — ${d.department}</option>`).join("");
    const stats = await api("/api/stats");
    $("#doctorCount").textContent=stats.doctors; $("#patientCount").textContent=stats.patients.toLocaleString()+"+"; $("#waitCount").textContent="15m"; $("#ratingCount").textContent=stats.satisfaction;
  } catch(e) { toast("Could not connect to server. Please restart the project."); }
}
$("#doctorSearch").addEventListener("submit", e => { e.preventDefault(); const q=$("#searchInput").value.toLowerCase().trim(); renderDoctors(doctors.filter(d => `${d.name} ${d.specialty} ${d.department}`.toLowerCase().includes(q))); $("#doctors").scrollIntoView({behavior:"smooth"}); });
$("#trackForm").addEventListener("submit", async e => {
  e.preventDefault(); const result=$("#trackResult"); result.textContent="Checking your token...";
  try { const a=await api(`/api/track?token=${encodeURIComponent($("#tokenInput").value)}`); result.innerHTML=`<strong>${a.token}</strong> · ${a.status}<br>${a.estimatedWait} · ${a.doctor}`; }
  catch(err) { result.textContent=err.message; }
});
$("#bookingForm").addEventListener("submit", async e => {
  e.preventDefault(); const form=new FormData(e.currentTarget); const payload=Object.fromEntries(form.entries());
  const msg=$("#bookingMessage"); msg.textContent="Reserving your slot...";
  try { const a=await api("/api/appointments",{method:"POST",body:JSON.stringify(payload)}); msg.className="form-message success"; msg.innerHTML=`Appointment confirmed! Your queue token is <strong>${a.token}</strong>. Save this token to track your turn.`; $("#tokenInput").value=a.token; e.currentTarget.reset(); $("#appointmentDate").value=today.toISOString().slice(0,10); toast("Appointment booked successfully!"); }
  catch(err) { msg.className="form-message error"; msg.textContent=err.message; }
});

let authMode="login";
function openAuth(mode){authMode=mode;$("#authModal").classList.add("show");updateAuth();}
function updateAuth(){const register=authMode==="register";$("#modalTitle").textContent=register?"Create your account":"Login to your account";$("#modalSubtitle").textContent=register?"Register to book and manage appointments.":"Manage your appointments with ease.";$("#nameField").classList.toggle("hidden",!register);$("#nameField input").required=register;$("#authSubmit").textContent=register?"Create account":"Login";$("#switchAuth").textContent=register?"Already registered? Login":"New here? Create an account";$("#authMessage").textContent="";}
$("#loginBtn").addEventListener("click",()=>openAuth("login"));$("#registerBtn").addEventListener("click",()=>openAuth("register"));$("#modalClose").addEventListener("click",()=>$("#authModal").classList.remove("show"));$("#authModal").addEventListener("click",e=>{if(e.target.id==="authModal")$("#authModal").classList.remove("show")});$("#switchAuth").addEventListener("click",()=>{authMode=authMode==="login"?"register":"login";updateAuth();});
$("#authForm").addEventListener("submit",async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget).entries());try{const result=await api(`/api/${authMode}`,{method:"POST",body:JSON.stringify(data)});$("#authMessage").className="form-message success";$("#authMessage").textContent=result.message;if(authMode==="register"){authMode="login";updateAuth();$("#authMessage").textContent="Account created. Please login."; }else{toast(`Welcome, ${result.name}!`);$("#authModal").classList.remove("show");}}catch(err){$("#authMessage").className="form-message error";$("#authMessage").textContent=err.message;}});
$("#menuToggle").addEventListener("click",()=>document.querySelector(".navbar nav").classList.toggle("open"));
init();
