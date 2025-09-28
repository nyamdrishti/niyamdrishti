/* ------------------- Setup ------------------- */
const approaches = [
  {id: "north", label: "North"},
  {id: "east", label: "East"},
  {id: "south", label: "South"},
  {id: "west", label: "West"}
];

const VIOLATION_TYPES = [
  { code: "SMV", label: "SMV — See & Move Violation" },
  { code: "ZBV", label: "ZBV — Zebra Violation" },
  { code: "RSV", label: "RSV — Red Signal Violation" },
  { code: "OSV", label: "OSV — Overspeed Violation" },
  { code: "STV", label: "STV — Stunt Violation" },
  { code: "EXV", label: "EXV — Expiry Violation" },
  { code: "DRV", label: "DRV — Driving Rule Violation" },
  { code: "HRV", label: "HRV — Hit & Run Violation" }
];

const VIOLATION_FINES = {
  SMV: 100,
  ZBV: 150,
  RSV: 200,
  OSV: 300,
  STV: 500,
  EXV: 250,
  DRV: 200,
  HRV: 1000
};

let signals = {};
let alerts = [];
let capturedImage = null;
let capturedVideo = null;
let records = JSON.parse(localStorage.getItem('niyam_chalans_v1') || '[]');

function saveRecords() { localStorage.setItem('niyam_chalans_v1', JSON.stringify(records)); }

/* ------------------- Navigation ------------------- */
function showPage(page) {
  document.getElementById('home').classList.add('hidden');
  document.getElementById('rto').classList.add('hidden');
  document.getElementById('hospital').classList.add('hidden');
  document.getElementById(page).classList.remove('hidden');
  if(page==='home') renderHome();
  if(page==='rto') renderRTO();
  if(page==='hospital') renderReports();
}

/* ------------------- Alerts ------------------- */
function addAlert(text) {
  alerts.unshift({text, ts: new Date().toLocaleTimeString()});
  if(alerts.length>20) alerts.pop();
  renderAlerts();
}
function renderAlerts() {
  const container = document.getElementById('alertsLog');
  container.innerHTML = '';
  if(alerts.length===0) container.innerHTML='<div class="text-sm text-slate-500">No alerts yet.</div>';
  alerts.forEach(a=>{
    const div=document.createElement('div');
    div.className='border-b pb-1';
    div.innerHTML=`<div class="text-xs text-slate-400">${a.ts}</div>${a.text}`;
    container.appendChild(div);
  });
}

/* ------------------- Signal Setup ------------------- */
approaches.forEach((a,i)=>{
  signals[a.id]={color:i===0?'green':'red', remaining:i===0?25:40, auto:true};
});

/* ------------------- Helper ------------------- */
function colorBadge(c){
  if(c==='green') return 'bg-green-500 text-white';
  if(c==='yellow') return 'bg-yellow-400 text-black';
  return 'bg-red-500 text-white';
}

/* ------------------- Render Home ------------------- */
function renderHome(){
  const cameraSection = document.getElementById('cameraSection');
  cameraSection.innerHTML='';
  approaches.forEach(a=>{
    const div=document.createElement('div');
    div.className='bg-white rounded shadow p-3';
    div.innerHTML=`
      <div class="flex items-start justify-between mb-2">
        <h3 class="font-semibold">Camera - ${a.label}</h3>
        <div class="flex items-center gap-2">
          <span class="px-2 py-0.5 rounded text-xs ${colorBadge(signals[a.id].color)}">${signals[a.id].color.toUpperCase()}</span>
          <span class="text-xs text-slate-500">${signals[a.id].remaining}s</span>
        </div>
      </div>
      <div class="bg-slate-100 rounded overflow-hidden">
        <img src="https://via.placeholder.com/640x360?text=Camera+${a.label}" class="w-full h-48 object-cover"/>
      </div>
      <div class="mt-3 flex items-center justify-between">
        <div class="flex gap-2">
          <button onclick="setManualSignal('${a.id}','green')" class="px-2 py-1 rounded border text-sm">Set Green</button>
          <button onclick="setManualSignal('${a.id}','red')" class="px-2 py-1 rounded border text-sm">Set Red</button>
          <button onclick="simulateAccident('${a.id}')" class="px-2 py-1 rounded border text-sm text-red-600">Simulate Accident</button>
        </div>
        <button onclick="ambulancePriority('${a.id}')" class="px-3 py-1 rounded bg-emerald-600 text-white text-sm">Ambulance Priority</button>
      </div>
    `;
    cameraSection.appendChild(div);
  });

  const overview = document.getElementById('intersectionOverview');
  overview.innerHTML='';
  approaches.forEach(a=>{
    const div=document.createElement('div');
    div.className='flex items-center justify-between p-2 border rounded';
    div.innerHTML=`<div>${a.label}</div><div class="px-2 py-0.5 rounded text-xs ${colorBadge(signals[a.id].color)}">${signals[a.id].color.toUpperCase()}</div>`;
    overview.appendChild(div);
  });

  const approachSelect = document.getElementById('chalanApproach');
  approachSelect.innerHTML='';
  approaches.forEach(a=>{
    const opt=document.createElement('option');
    opt.value=a.id; opt.innerText=a.label;
    approachSelect.appendChild(opt);
  });
  const violationSelect = document.getElementById('violationType');
  violationSelect.innerHTML='';
  VIOLATION_TYPES.forEach(v=>{
    const opt=document.createElement('option');
    opt.value=v.code; opt.innerText=v.code+' — '+v.label;
    violationSelect.appendChild(opt);
  });

  renderAlerts();
}

/* ------------------- Manual / Auto ------------------- */
function setManualSignal(id,color){
  signals[id].color=color; signals[id].auto=false;
  signals[id].remaining=color==='green'?30:0;
  addAlert(`Manual -> ${id.toUpperCase()} set to ${color.toUpperCase()}`);
  renderHome();
}
function ambulancePriority(id){
  Object.keys(signals).forEach(k=>{
    signals[k].color=k===id?'green':'red';
    signals[k].remaining=k===id?45:0;
    signals[k].auto=false;
  });
  addAlert(`Ambulance priority activated for ${id.toUpperCase()}`);
  renderHome();
}
function simulateAccident(id){
  addAlert(`Accident detected on ${id.toUpperCase()}. Dispatching response.`);
}

/* ------------------- Quick Actions ------------------- */
function dispatchPatrol(){ alert('Dispatching nearest patrol (demo)'); }
function requestAmbulance(){ alert('Requesting nearest ambulance via 108 (demo)'); }

/* ------------------- Chalan ------------------- */
document.getElementById('captureImageBtn').onclick=()=>{
  const approach=document.getElementById('chalanApproach').value;
  const url='https://via.placeholder.com/640x360?text=Camera+'+approach;
  fetch(url).then(r=>r.blob()).then(blob=>{
    const reader=new FileReader();
    reader.onload=()=>{ capturedImage=reader.result; document.getElementById('capturedImageContainer').classList.remove('hidden'); document.getElementById('capturedImage').src=capturedImage; };
    reader.readAsDataURL(blob);
    addAlert(`Snapshot captured for ${approach.toUpperCase()}`);
  });
};
document.getElementById('captureVideoBtn').onclick=()=>{
  alert('10s video capture simulated (demo)');
  capturedVideo='https://www.w3schools.com/html/mov_bbb.mp4';
  document.getElementById('capturedVideoContainer').classList.remove('hidden');
  document.getElementById('capturedVideo').src=capturedVideo;
};
document.getElementById('submitChalanBtn').onclick=()=>{
  const vehicle=document.getElementById('vehicleNumber').value;
  if(!vehicle){ alert('Enter vehicle number'); return; }
  const approach=document.getElementById('chalanApproach').value;
  const violation=document.getElementById('violationType').value;
  const rec={id:'CHALAN-'+Date.now(),vehicle,approach,violation,image:capturedImage,video:capturedVideo,ts:new Date().toISOString()};
  records.unshift(rec); saveRecords(); addAlert(`Chalan recorded: ${vehicle} (${violation})`);
  document.getElementById('vehicleNumber').value=''; capturedImage=null; capturedVideo=null;
  document.getElementById('capturedImageContainer').classList.add('hidden');
  document.getElementById('capturedVideoContainer').classList.add('hidden');
  renderRTO();
};

/* ------------------- RTO ------------------- */
function renderRTO(){
  const container=document.getElementById('rtoRecords');
  container.innerHTML='';
  if(records.length===0){ container.innerHTML='<div class="text-sm text-slate-500">No chalan records yet.</div>'; return; }
  records.forEach(r=>{
    const div=document.createElement('div');
    div.className='border rounded p-3 flex gap-3 mb-2';
    div.innerHTML=`
      <div class="w-40">
        ${r.image?`<img src="${r.image}" class="w-full h-28 object-cover rounded"/>`:`<div class="w-full h-28 bg-slate-100 flex items-center justify-center">No Image</div>`}
        <div class="text-xs text-slate-400 mt-1">${new Date(r.ts).toLocaleString()}</div>
      </div>
      <div class="flex-1">
        <div class="flex items-center justify-between">
          <div>
            <div class="text-sm font-medium">${r.vehicle}</div>
            <div class="text-xs text-slate-500">${r.violation} — ${VIOLATION_TYPES.find(v=>v.code===r.violation)?.label}</div>
            <div class="text-xs text-slate-500">Approach: ${r.approach}</div>
          </div>
          <div class="flex items-center gap-2">
            ${r.video?`<button onclick="window.open('${r.video}','_blank')" class="px-3 py-1 rounded border text-sm">Open Video</button>`:''}
            <button onclick="generateBill('${r.id}')" class="px-3 py-1 rounded border text-sm bg-indigo-500 text-white">Generate Bill</button>
          </div>
        </div>
        <div class="mt-2 text-sm">Brief: Violation recorded automatically via camera detection.</div>
      </div>
    `;
    container.appendChild(div);
  });
}
function clearAllRecords(){ if(confirm('Clear all records?')){ records=[]; saveRecords(); renderRTO(); } }

/* ------------------- Generate Chalan Bill ------------------- */
function generateBill(chalanId){
  const rec = records.find(r => r.id === chalanId);
  if(!rec) return alert('Record not found!');
  const fine = VIOLATION_FINES[rec.violation] || 0;
  const html = `
    <html>
    <head>
      <title>Chalan Bill - ${rec.vehicle}</title>
      <style>
        body { font-family: sans-serif; padding: 20px; }
        h2 { text-align:center; }
        table { width:100%; border-collapse: collapse; margin-top:20px;}
        td,th { border:1px solid #333; padding:8px; text-align:left; }
      </style>
    </head>
    <body>
      <h2>NIYAM DRISHTI — Traffic Violation Bill</h2>
      <table>
        <tr><th>Vehicle Number</th><td>${rec.vehicle}</td></tr>
        <tr><th>Violation</th><td>${rec.violation} — ${VIOLATION_TYPES.find(v=>v.code===rec.violation)?.label}</td></tr>
        <tr><th>Approach</th><td>${rec.approach}</td></tr>
        <tr><th>Date/Time</th><td>${new Date(rec.ts).toLocaleString()}</td></tr>
        <tr><th>Fine Amount (₹)</th><td>${fine}</td></tr>
      </table>
      <p style="margin-top:20px;">This is a computer generated chalan bill.</p>
      <script>window.print();</script>
    </body>
    </html>
  `;
  const w = window.open('','_blank');
  w.document.write(html);
  w.document.close();
}

/* ------------------- Interval for Signals ------------------- */
setInterval(()=>{
  Object.keys(signals).forEach(k=>{
    if(signals[k].color==='green' && signals[k].remaining>0) signals[k].remaining-=1;
    else if(signals[k].color==='green' && signals[k].remaining<=0){
      signals[k].color='red'; signals[k].remaining=0;
      const idx=approaches.findIndex(a=>a.id===k);
      const next=approaches[(idx+1)%approaches.length].id;
      signals[next].color='green'; signals[next].remaining=30;
    }
  });
  renderHome();
},1000);

/* ------------------- Hospital & Reports ------------------- */
const hospitals = [
  { id: 'HSP-001', name: "City Hospital", distance: 2, phone: "+91-9800000001", ambulances: [{id:'AMB-101', driver:'Rahul', phone:'+91-9000000001'}] },
  { id: 'HSP-002', name: "General Medical Center", distance: 5, phone: "+91-9800000002", ambulances: [{id:'AMB-102', driver:'Sonia', phone:'+91-9000000002'}] },
  { id: 'HSP-003', name: "Trauma Care Unit", distance: 7, phone: "+91-9800000003", ambulances: [{id:'AMB-103', driver:'Amit', phone:'+91-9000000003'}] }
];

let reports = JSON.parse(localStorage.getItem('niyam_reports_v1') || '[]');

/* ------------------- Patient Form ------------------- */
const imageInput = document.getElementById('imageInput');
const previewImg = document.getElementById('previewImg');
imageInput.addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return previewImg.classList.add('hidden');
  const reader = new FileReader();
  reader.onload = () => { previewImg.src = reader.result; previewImg.classList.remove('hidden'); };
  reader.readAsDataURL(file);
});

document.getElementById('clearBtn').addEventListener('click', () => {
  document.getElementById('locationInput').value = '';
  imageInput.value = '';
  previewImg.classList.add('hidden');
});

const formatDate = iso => new Date(iso).toLocaleString();

const patientFormContainer = document.getElementById('patientFormContainer');
const patientForm = document.getElementById('patientForm');

function showPatientForm(report) {
  if(report.hospitalAccepted){
    patientFormContainer.classList.remove('hidden');
    if(report.patientInfo){
      document.getElementById('patientName').value = report.patientInfo.name;
      document.getElementById('patientCondition').value = report.patientInfo.condition;
      document.getElementById('patientStatus').value = report.patientInfo.status;
    } else {
      patientForm.reset();
    }
  } else {
    patientFormContainer.classList.add('hidden');
  }
}

patientForm.addEventListener('submit', e=>{
  e.preventDefault();
  const name = document.getElementById('patientName').value;
  const condition = document.getElementById('patientCondition').value;
  const status = document.getElementById('patientStatus').value;
  if(!name || !condition){ alert('Please fill patient name and condition'); return; }
  reports[0].patientInfo = { name, condition, status };
  localStorage.setItem('niyam_reports_v1', JSON.stringify(reports));
  renderReports();
  alert('Patient information saved!');
});

/* ------------------- Render Reports ------------------- */
function renderReports() {
  const latestEl = document.getElementById('latestReport');
  const allEl = document.getElementById('allReports');
  if(reports.length===0){ allEl.innerHTML='No reports yet.'; latestEl.innerHTML=''; patientFormContainer.classList.add('hidden'); return; }

  const latest = reports[0];

  latestEl.innerHTML = `
    <h3 class="text-lg font-semibold">Latest Report Status</h3>
    <div class="bg-white p-3 rounded shadow mt-2">
      <div class="flex items-center justify-between">
        <div>
          <div class="text-sm text-slate-500">Report ID: ${latest.id} — ${formatDate(latest.ts)}</div>
          <div class="mt-1 font-medium">Location: ${latest.location}</div>
        </div>
        <div>
          ${latest.status==='Notified'?'<span class="px-2 py-1 rounded bg-amber-200 text-amber-800">Notified — informing hospitals...</span>':'<span class="px-2 py-1 rounded bg-green-200 text-green-800">Accepted by '+latest.hospitalAccepted.name+'</span>'}
        </div>
      </div>
      <div class="mt-3 text-sm">
        <div>Nearest Hospital: <strong>${latest.nearestHospital.name}</strong> — ${latest.nearestHospital.distance} km away</div>
        <div class="mt-2">Information sent via:</div>
        <ul class="list-disc list-inside">
          ${latest.infoChannels.map(c=>`<li>${c.channel} — ${c.sent?'Sent':'Pending'}</li>`).join('')}
        </ul>
        ${latest.hospitalAccepted?`
          <div class="mt-2 text-sm text-green-700">
            Accepted at ${formatDate(latest.hospitalAccepted.acceptedAt)}. Contact: ${latest.hospitalAccepted.phone}
            <div class="mt-2 font-semibold">Ambulance Assigned: ${latest.ambulance.id} — Driver: ${latest.ambulance.driver} (${latest.ambulance.phone})</div>
            <div>Status: <span id="ambulanceStatus">${latest.ambulance.status}</span></div>
            <div>ETA: <span id="ambulanceETA">${latest.ambulance.eta} min</span></div>
          </div>
        `:'<div class="mt-2 text-sm text-slate-500">Waiting for hospital acceptance...</div>'}
        ${latest.patientInfo?`
          <div class="mt-3 bg-slate-100 p-2 rounded">
            <div><strong>Patient:</strong> ${latest.patientInfo.name}</div>
            <div><strong>Condition:</strong> ${latest.patientInfo.condition}</div>
            <div><strong>Status:</strong> ${latest.patientInfo.status}</div>
          </div>`:''}
      </div>
    </div>
  `;

  allEl.innerHTML = reports.map(rep=>`
    <div class="border rounded p-3 flex gap-3 items-start">
      <div style="width:140px;">
        ${rep.image?`<img src="${rep.image}" class="w-full h-28 object-cover rounded">`:`<div class="w-full h-28 bg-slate-100 flex items-center justify-center">No Image</div>`}
        <div class="text-xs text-slate-400 mt-1">${formatDate(rep.ts)}</div>
      </div>
      <div class="flex-1">
        <div class="flex items-center justify-between">
          <div>
            <div class="font-medium">${rep.id}</div>
            <div class="text-sm text-slate-600">Location: ${rep.location}</div>
            <div class="text-sm text-slate-600">Nearest: ${rep.nearestHospital.name} (${rep.nearestHospital.distance} km)</div>
          </div>
          <div>
            ${rep.status==='Notified'?'<span class="px-2 py-1 rounded bg-amber-200 text-amber-800 text-sm">Notified</span>':'<span class="px-2 py-1 rounded bg-green-200 text-green-800 text-sm">Accepted</span>'}
          </div>
        </div>
        <div class="mt-2 text-sm">
          <div>Channels:</div>
          <ul class="list-disc list-inside">
            ${rep.infoChannels.map(c=>`<li>${c.channel} — ${c.sent?'Sent':'Pending'}</li>`).join('')}
          </ul>
          ${rep.hospitalAccepted?`<div class="mt-2 text-sm text-green-700">
            Accepted by ${rep.hospitalAccepted.name} at ${formatDate(rep.hospitalAccepted.acceptedAt)} — ${rep.hospitalAccepted.phone}
          </div>`:'<div class="mt-2 text-sm text-slate-500">Waiting for hospital acceptance...</div>'}
          ${rep.patientInfo?`
            <div class="mt-2 bg-slate-100 p-2 rounded text-sm">
              <div><strong>Patient:</strong> ${rep.patientInfo.name}</div>
              <div><strong>Condition:</strong> ${rep.patientInfo.condition}</div>
              <div><strong>Status:</strong> ${rep.patientInfo.status}</div>
            </div>`:''}
        </div>
      </div>
    </div>
  `).join('');

  showPatientForm(reports[0]);
}

/* ------------------- Report Submission ------------------- */
document.getElementById('reportForm').addEventListener('submit', async e=>{
  e.preventDefault();
  const location = document.getElementById('locationInput').value;
  const file = imageInput.files[0];
  if(!location && !file){ alert('Please provide at least location or image.'); return; }

  const toDataUrl = file=>new Promise((res,rej)=>{
    const reader=new FileReader();
    reader.onload=()=>res(reader.result);
    reader.onerror=rej;
    reader.readAsDataURL(file);
  });

  const imageData = file? await toDataUrl(file):null;

  const nearest = hospitals.reduce((a,b)=>a.distance<b.distance?a:b);
  const id = 'RPT-'+Date.now();
  const now = new Date().toISOString();

  const newReport = {
    id,
    ts: now,
    location: location||'Unknown',
    image: imageData,
    status:'Notified',
    infoChannels:[{channel:'SMS',sent:true},{channel:'Phone Call',sent:true},{channel:'Dispatcher App',sent:true}],
    nearestHospital:{...nearest},
    hospitalAccepted:null,
    ambulance:null,
    patientInfo:null
  };

  reports = [newReport,...reports];
  localStorage.setItem('niyam_reports_v1',JSON.stringify(reports));
  renderReports();

  // simulate hospital acceptance after 2s
  setTimeout(()=>{
    const acceptedAt = new Date().toISOString();
    const ambulance = {...nearest.ambulances[0], status:'Dispatched', eta:5};
    reports = reports.map(r=>r.id===id?{...r,status:'Accepted',hospitalAccepted:{...nearest,acceptedAt},ambulance}:r);
    localStorage.setItem('niyam_reports_v1',JSON.stringify(reports));
    renderReports();

    let steps = ['Dispatched','On the way','Reached Site','Returning','Available'];
    let idx=0;
    const stepInterval = setInterval(()=>{
      if(idx>=steps.length) { clearInterval(stepInterval); return; }
      reports = reports.map(r=>r.id===id?{...r,ambulance:{...r.ambulance,status:steps[idx],eta:Math.max(0,r.ambulance.eta-1)}}:r);
      localStorage.setItem('niyam_reports_v1',JSON.stringify(reports));
      renderReports();
      idx++;
    },3000);
  },2000);

  document.getElementById('locationInput').value='';
  imageInput.value='';
  previewImg.classList.add('hidden');
});

/* ------------------- Init ------------------- */
showPage('home');
renderRTO();
renderReports();
