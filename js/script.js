// ============================================================
// STATE
// ============================================================
let state = {
  services: [
    { id: 1, name: 'Banho', price: 'R$ 50', duration: '1h', icon: '🛁', category: 'grooming', active: true },
    { id: 2, name: 'Tosa', price: 'R$ 70', duration: '1h30', icon: '✂️', category: 'grooming', active: true },
    { id: 3, name: 'Vacina V10', price: 'R$ 90', duration: '30min', icon: '💉', category: 'vaccine', active: true, badge: 'Vacina' },
    { id: 4, name: 'Consulta Vet', price: 'R$ 120', duration: '45min', icon: '🩺', category: 'vet', active: true },
    { id: 5, name: 'Banho + Tosa', price: 'R$ 110', duration: '2h', icon: '🐩', category: 'grooming', active: true },
    { id: 6, name: 'Antipulgas', price: 'R$ 45', duration: '20min', icon: '🦟', category: 'treatment', active: true, badge: 'Trat.' },
  ],
  timeSlots: ['08:00','08:30','09:00','09:30','10:00','10:30','11:00','14:00','14:30','15:00','15:30','16:00','16:30','17:00'],
  bookings: [
    { id: 'AG001', owner: 'Maria Silva', phone: '(88) 99811-2233', pet: 'Mel', species: 'Cachorro, SRD', serviceId: 1, date: '2026-06-12', time: '09:00', notes: '', status: 'confirmed', createdAt: '2026-06-09' },
    { id: 'AG002', owner: 'João Costa', phone: '(88) 98876-5544', pet: 'Thor', species: 'Gato, Persa', serviceId: 4, date: '2026-06-12', time: '10:30', notes: 'Gato nervoso', status: 'pending', createdAt: '2026-06-09' },
  ],
  config: { shopName: 'PataFeliz', phone: '(88) 99999-0000', address: 'Rua das Flores, 123 – Juazeiro do Norte, CE' },
  selectedService: null,
  selectedTime: null,
  admTab: 'dash',
};

function saveState() {
  try {
    localStorage.setItem('petshop_state', JSON.stringify(state));
  } catch(e) {}
}

function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem('petshop_state'));
    if (s) {
      if (s.services) state.services = s.services;
      if (s.timeSlots) state.timeSlots = s.timeSlots;
      if (s.bookings) state.bookings = s.bookings;
      if (s.config) state.config = s.config;
    }
  } catch(e) {}
}

// ============================================================
// NAVIGATION
// ============================================================
function showPage(p) {
  document.querySelectorAll('.page').forEach(el => el.classList.remove('active'));
  document.getElementById('page-' + p).classList.add('active');
  if (p === 'home') renderPublic();
}

function scrollTo(id) {
  setTimeout(() => {
    const el = document.getElementById(id);
    if(el) {
      try {
        el.scrollIntoView({behavior:'smooth'});
      } catch(e) {
        el.scrollIntoView();
      }
    }
  }, 100);
}

// ============================================================
// PUBLIC SIDE - SERVICES
// ============================================================
function renderPublic() {
  renderServiceCards();
  populateServiceSelect();
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('b-date').min = today;
  document.getElementById('b-date').addEventListener('change', renderTimeSlots);
}

function renderServiceCards() {
  const grid = document.getElementById('public-services-grid');
  const active = state.services.filter(s => s.active);
  if (!active.length) {
    grid.innerHTML = '<div class="no-services">Nenhum serviço disponível no momento.</div>';
    return;
  }
  grid.innerHTML = active.map(s => `
    <div class="service-card ${state.selectedService === s.id ? 'selected' : ''}" onclick="selectService(${s.id})" id="sc-${s.id}">
      ${s.badge ? `<span class="badge">${s.badge}</span>` : ''}
      <div class="icon">${s.icon}</div>
      <div class="name">${s.name}</div>
      <div class="price">${s.price}</div>
      <div class="duration">⏱ ${s.duration}</div>
    </div>
  `).join('');
}

function selectService(id) {
  state.selectedService = id;
  renderServiceCards();
  populateServiceSelect();
  const sel = document.getElementById('b-service');
  sel.value = id;
  const svc = state.services.find(s => s.id === id);
  document.getElementById('b-selected-service').textContent = svc ? `✓ ${svc.name} selecionado` : '';
  scrollTo('agendar');
}

function populateServiceSelect() {
  const sel = document.getElementById('b-service');
  const active = state.services.filter(s => s.active);
  sel.innerHTML = '<option value="">— Selecione um serviço —</option>' +
    active.map(s => `<option value="${s.id}" ${state.selectedService == s.id ? 'selected' : ''}>${s.icon} ${s.name} — ${s.price}</option>`).join('');
  sel.onchange = () => {
    state.selectedService = parseInt(sel.value) || null;
    renderServiceCards();
    const svc = state.services.find(s => s.id == sel.value);
    document.getElementById('b-selected-service').textContent = svc ? `✓ ${svc.name} selecionado` : '';
  };
}

// ============================================================
// PUBLIC SIDE - BOOKING
// ============================================================
function renderTimeSlots() {
  const date = document.getElementById('b-date').value;
  const grid = document.getElementById('time-slots-grid');
  if (!date) {
    grid.innerHTML = '<span style="color:var(--text-soft);font-size:.88rem">Selecione uma data</span>';
    return;
  }
  const takenTimes = state.bookings
    .filter(b => b.date === date && b.status !== 'cancelled')
    .map(b => b.time);
  grid.innerHTML = state.timeSlots.map(t => {
    const taken = takenTimes.includes(t);
    return `<div class="time-slot ${taken ? 'unavailable' : ''} ${state.selectedTime === t && !taken ? 'selected' : ''}"
      onclick="${taken ? '' : `selectTime('${t}')`}">${t}</div>`;
  }).join('');
}

function selectTime(t) {
  state.selectedTime = t;
  renderTimeSlots();
}

function submitBooking() {
  const owner = document.getElementById('b-owner').value.trim();
  const phone = document.getElementById('b-phone').value.trim();
  const pet   = document.getElementById('b-pet').value.trim();
  const svcId = document.getElementById('b-service').value;
  const date  = document.getElementById('b-date').value;
  const notes = document.getElementById('b-notes').value.trim();
  
  if (!owner || !phone || !pet || !svcId || !date || !state.selectedTime) {
    showToast('Por favor, preencha todos os campos obrigatórios e selecione um horário.', 'error');
    return;
  }
  
  const id = 'AG' + String(state.bookings.length + 1).padStart(3,'0');
  state.bookings.push({
    id, owner, phone, pet,
    species: document.getElementById('b-species').value.trim(),
    serviceId: parseInt(svcId),
    date, time: state.selectedTime,
    notes, status: 'pending',
    createdAt: new Date().toISOString().split('T')[0]
  });
  saveState();
  showToast(`✅ Agendamento ${id} realizado! Aguarde confirmação.`, 'success');
  
  // Reset form
  ['b-owner','b-phone','b-pet','b-species','b-notes'].forEach(f => document.getElementById(f).value = '');
  document.getElementById('b-date').value = '';
  document.getElementById('b-service').value = '';
  state.selectedService = null;
  state.selectedTime = null;
  renderPublic();
}

function lookupBookings() {
  const phone = document.getElementById('lookup-phone').value.trim();
  const list = document.getElementById('my-bookings-list');
  if (!phone) {
    list.innerHTML = '<p style="color:var(--text-soft)">Digite seu telefone para buscar.</p>';
    return;
  }
  const found = state.bookings.filter(b => b.phone.replace(/\D/g,'').includes(phone.replace(/\D/g,'')));
  if (!found.length) {
    list.innerHTML = '<p style="color:var(--text-soft)">Nenhum agendamento encontrado para este telefone.</p>';
    return;
  }
  list.innerHTML = found.map(b => bookingCard(b)).join('');
}

function bookingCard(b) {
  const svc = state.services.find(s => s.id === b.serviceId);
  const statusMap = { pending:'badge-pending', confirmed:'badge-confirmed', done:'badge-done', cancelled:'badge-cancelled' };
  const statusLabel = { pending:'Pendente', confirmed:'Confirmado', done:'Concluído', cancelled:'Cancelado' };
  return `<div class="booking-item">
    <div class="bi-icon">${svc ? svc.icon : '🐾'}</div>
    <div class="bi-info">
      <strong>${b.pet}</strong> — ${svc ? svc.name : 'Serviço'}
      <div class="bi-meta">📅 ${formatDate(b.date)} às ${b.time} &nbsp;|&nbsp; 👤 ${b.owner} &nbsp;|&nbsp; 📞 ${b.phone}</div>
      ${b.notes ? `<div class="bi-meta">📝 ${b.notes}</div>` : ''}
      <div class="bi-meta">Código: <b>${b.id}</b></div>
    </div>
    <span class="badge-status ${statusMap[b.status]}">${statusLabel[b.status]}</span>
  </div>`;
}

function formatDate(d) {
  if (!d) return '';
  const [y,m,dd] = d.split('-');
  return `${dd}/${m}/${y}`;
}

// ============================================================
// MODAL / TOAST
// ============================================================
function closeModal() {
  document.getElementById('modal').classList.remove('open');
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('modal').addEventListener('click', e => {
    if (e.target === document.getElementById('modal')) closeModal();
  });
});

let toastTimer;
function showToast(msg, type='success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'show ' + type;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = ''; }, 3200);
}

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  renderPublic();
});
