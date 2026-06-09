// ============================================================
// ADM LOGIN
// ============================================================
const ADM_CREDS = { user: 'admin', pass: 'petshop123' };
let admLoggedIn = false;

function loginAdm() {
  const u = document.getElementById('adm-user').value;
  const p = document.getElementById('adm-pass').value;
  if (u === ADM_CREDS.user && p === ADM_CREDS.pass) {
    admLoggedIn = true;
    showPage('adm');
    admTab('dash');
  } else {
    document.getElementById('login-error').textContent = 'Usuário ou senha incorretos.';
  }
}

function logoutAdm() {
  admLoggedIn = false;
  showPage('home');
}

// ============================================================
// ADM TABS - MAIN CONTROLLER
// ============================================================
function admTab(tab) {
  state.admTab = tab;
  document.querySelectorAll('.adm-nav a').forEach((a, i) => {
    const tabs = ['dash','agendamentos','servicos','horarios','config'];
    a.classList.toggle('active', tabs[i] === tab);
  });
  const c = document.getElementById('adm-content');
  if (tab === 'dash') c.innerHTML = renderDash();
  else if (tab === 'agendamentos') c.innerHTML = renderAdmBookings();
  else if (tab === 'servicos') c.innerHTML = renderAdmServices();
  else if (tab === 'horarios') c.innerHTML = renderAdmHorarios();
  else if (tab === 'config') c.innerHTML = renderAdmConfig();
}

// ============================================================
// ADM DASHBOARD
// ============================================================
function renderDash() {
  const total = state.bookings.length;
  const pending = state.bookings.filter(b => b.status==='pending').length;
  const confirmed = state.bookings.filter(b => b.status==='confirmed').length;
  const today = new Date().toISOString().split('T')[0];
  const todayCount = state.bookings.filter(b => b.date === today).length;
  const recent = [...state.bookings].reverse().slice(0,5);
  
  return `
    <div class="adm-header">
      <h2>Dashboard</h2>
      <p>Visão geral do petshop</p>
    </div>
    <div class="stats-row">
      <div class="stat-card">
        <div class="stat-num">${total}</div>
        <div class="stat-label">Total de Agendamentos</div>
      </div>
      <div class="stat-card">
        <div class="stat-num">${pending}</div>
        <div class="stat-label">Pendentes</div>
      </div>
      <div class="stat-card">
        <div class="stat-num">${confirmed}</div>
        <div class="stat-label">Confirmados</div>
      </div>
      <div class="stat-card">
        <div class="stat-num">${todayCount}</div>
        <div class="stat-label">Hoje</div>
      </div>
      <div class="stat-card">
        <div class="stat-num">${state.services.filter(s=>s.active).length}</div>
        <div class="stat-label">Serviços Ativos</div>
      </div>
    </div>
    <div class="section-title" style="font-size:1.1rem;margin-bottom:1rem">Últimos Agendamentos</div>
    ${recent.map(b => bookingCardAdm(b)).join('') || '<p style="color:var(--text-soft)">Nenhum agendamento ainda.</p>'}
  `;
}

// ============================================================
// ADM BOOKINGS
// ============================================================
function renderAdmBookings() {
  const sorted = [...state.bookings].sort((a,b) => a.date > b.date ? -1 : 1);
  return `
    <div class="adm-header">
      <h2>Agendamentos</h2>
      <p>Gerencie todos os agendamentos</p>
    </div>
    <div class="flex-gap mb1">
      <select id="filter-status" onchange="admTab('agendamentos')" style="padding:.5rem .8rem;border:1.5px solid var(--border);border-radius:8px;font-family:Inter,sans-serif;font-size:.88rem">
        <option value="">Todos os status</option>
        <option value="pending">Pendentes</option>
        <option value="confirmed">Confirmados</option>
        <option value="done">Concluídos</option>
        <option value="cancelled">Cancelados</option>
      </select>
    </div>
    ${sorted.map(b => bookingCardAdm(b, true)).join('') || '<p style="color:var(--text-soft)">Nenhum agendamento.</p>'}
  `;
}

function bookingCardAdm(b, showActions=false) {
  const svc = state.services.find(s => s.id === b.serviceId);
  const statusMap = { pending:'badge-pending', confirmed:'badge-confirmed', done:'badge-done', cancelled:'badge-cancelled' };
  const statusLabel = { pending:'Pendente', confirmed:'Confirmado', done:'Concluído', cancelled:'Cancelado' };
  return `<div class="booking-item">
    <div class="bi-icon">${svc ? svc.icon : '🐾'}</div>
    <div class="bi-info">
      <strong>${b.pet}</strong> (${b.species || '—'}) — ${svc ? svc.name : '?'}
      <div class="bi-meta">📅 ${formatDate(b.date)} às ${b.time} &nbsp;|&nbsp; 👤 ${b.owner} &nbsp;|&nbsp; 📞 ${b.phone}</div>
      ${b.notes ? `<div class="bi-meta">📝 ${b.notes}</div>` : ''}
      <div class="bi-meta">ID: <b>${b.id}</b></div>
    </div>
    <div style="display:flex;flex-direction:column;gap:.4rem;align-items:flex-end">
      <span class="badge-status ${statusMap[b.status]}">${statusLabel[b.status]}</span>
      ${showActions ? `
        <select class="btn btn-sm btn-outline" onchange="updateBookingStatus('${b.id}',this.value)" style="padding:.3rem .6rem;font-size:.78rem">
          <option value="pending" ${b.status==='pending'?'selected':''}>Pendente</option>
          <option value="confirmed" ${b.status==='confirmed'?'selected':''}>Confirmar</option>
          <option value="done" ${b.status==='done'?'selected':''}>Concluir</option>
          <option value="cancelled" ${b.status==='cancelled'?'selected':''}>Cancelar</option>
        </select>
        <button class="btn btn-sm btn-danger" onclick="deleteBooking('${b.id}')">🗑 Excluir</button>
      ` : ''}
    </div>
  </div>`;
}

function updateBookingStatus(id, status) {
  const b = state.bookings.find(b => b.id === id);
  if (b) {
    b.status = status;
    saveState();
    showToast('Status atualizado!', 'success');
    admTab('agendamentos');
  }
}

function deleteBooking(id) {
  if (!confirm('Excluir este agendamento?')) return;
  state.bookings = state.bookings.filter(b => b.id !== id);
  saveState();
  showToast('Agendamento removido.', 'success');
  admTab('agendamentos');
}

// ============================================================
// ADM SERVICES
// ============================================================
function renderAdmServices() {
  return `
    <div class="adm-header">
      <h2>Serviços</h2>
      <p>Adicione e gerencie tratamentos, vacinas e serviços</p>
    </div>
    <button class="btn btn-primary mb1" onclick="openModalService()">+ Novo Serviço</button>
    <table class="adm-table">
      <thead>
        <tr>
          <th>Ícone</th>
          <th>Nome</th>
          <th>Preço</th>
          <th>Duração</th>
          <th>Categoria</th>
          <th>Status</th>
          <th>Ações</th>
        </tr>
      </thead>
      <tbody>
        ${state.services.map(s => `
          <tr>
            <td style="font-size:1.4rem">${s.icon}</td>
            <td><strong>${s.name}</strong>${s.badge ? ` <span class="tag">${s.badge}</span>` : ''}</td>
            <td>${s.price}</td>
            <td>${s.duration}</td>
            <td><span class="tag">${catLabel(s.category)}</span></td>
            <td><span class="badge-status ${s.active ? 'badge-confirmed' : 'badge-cancelled'}">${s.active ? 'Ativo' : 'Inativo'}</span></td>
            <td>
              <button class="btn btn-sm btn-outline" onclick="openModalService(${s.id})">✏️</button>
              <button class="btn btn-sm btn-danger" onclick="deleteService(${s.id})" style="margin-left:.3rem">🗑</button>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function catLabel(c) {
  return { grooming:'Estética', vaccine:'Vacina', vet:'Veterinário', treatment:'Tratamento', other:'Outro' }[c] || c;
}

function openModalService(id) {
  const s = id ? state.services.find(x => x.id === id) : null;
  const body = document.getElementById('modal-body');
  body.innerHTML = `
    <h3>${s ? 'Editar Serviço' : 'Novo Serviço'}</h3>
    <div class="form-row">
      <div class="form-group">
        <label>Nome *</label>
        <input id="ms-name" value="${s?.name||''}" placeholder="Ex: Banho e Tosa">
      </div>
      <div class="form-group">
        <label>Ícone (emoji)</label>
        <input id="ms-icon" value="${s?.icon||'🐾'}" style="width:80px" maxlength="2">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Preço</label>
        <input id="ms-price" value="${s?.price||''}" placeholder="R$ 50">
      </div>
      <div class="form-group">
        <label>Duração</label>
        <input id="ms-duration" value="${s?.duration||''}" placeholder="1h30">
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label>Categoria</label>
        <select id="ms-cat">
          <option value="grooming" ${s?.category==='grooming'?'selected':''}>Estética</option>
          <option value="vaccine" ${s?.category==='vaccine'?'selected':''}>Vacina</option>
          <option value="vet" ${s?.category==='vet'?'selected':''}>Veterinário</option>
          <option value="treatment" ${s?.category==='treatment'?'selected':''}>Tratamento</option>
          <option value="other" ${s?.category==='other'?'selected':''}>Outro</option>
        </select>
      </div>
      <div class="form-group">
        <label>Badge (opcional)</label>
        <input id="ms-badge" value="${s?.badge||''}" placeholder="Ex: Novo!">
      </div>
    </div>
    <div class="form-group">
      <label><input type="checkbox" id="ms-active" ${s?.active!==false?'checked':''}> Serviço ativo (visível para clientes)</label>
    </div>
    <div class="modal-actions">
      <button class="btn btn-outline" onclick="closeModal()">Cancelar</button>
      <button class="btn btn-primary" onclick="saveService(${id||'null'})">Salvar</button>
    </div>
  `;
  document.getElementById('modal').classList.add('open');
}

function saveService(id) {
  const name = document.getElementById('ms-name').value.trim();
  if (!name) {
    showToast('Nome é obrigatório.', 'error');
    return;
  }
  const obj = {
    id: id || Date.now(),
    name,
    icon: document.getElementById('ms-icon').value || '🐾',
    price: document.getElementById('ms-price').value.trim(),
    duration: document.getElementById('ms-duration').value.trim(),
    category: document.getElementById('ms-cat').value,
    badge: document.getElementById('ms-badge').value.trim() || undefined,
    active: document.getElementById('ms-active').checked,
  };
  if (id) {
    const i = state.services.findIndex(s => s.id === id);
    state.services[i] = obj;
  } else {
    state.services.push(obj);
  }
  saveState();
  closeModal();
  showToast('Serviço salvo!', 'success');
  admTab('servicos');
}

function deleteService(id) {
  if (!confirm('Excluir este serviço?')) return;
  state.services = state.services.filter(s => s.id !== id);
  saveState();
  showToast('Serviço removido.', 'success');
  admTab('servicos');
}

// ============================================================
// ADM TIME SLOTS
// ============================================================
function renderAdmHorarios() {
  return `
    <div class="adm-header">
      <h2>Horários Disponíveis</h2>
      <p>Configure os horários que aparecerão para os clientes</p>
    </div>
    <div class="flex-gap mb1">
      <input type="time" id="new-time-input" style="padding:.55rem .8rem;border:1.5px solid var(--border);border-radius:8px;font-family:Inter,sans-serif;font-size:.93rem">
      <button class="btn btn-primary" onclick="addTimeSlot()">+ Adicionar Horário</button>
    </div>
    <div style="background:var(--white);border:2px solid var(--border);border-radius:14px;padding:1.2rem;">
      <div class="time-grid">
        ${state.timeSlots.map(t => `
          <div style="display:flex;align-items:center;gap:.4rem;">
            <div class="time-slot selected" style="cursor:default">${t}</div>
            <button onclick="removeTimeSlot('${t}')" style="background:none;border:none;cursor:pointer;font-size:1rem;color:var(--red)" title="Remover">✕</button>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function addTimeSlot() {
  const t = document.getElementById('new-time-input').value;
  if (!t) {
    showToast('Selecione um horário.', 'error');
    return;
  }
  if (state.timeSlots.includes(t)) {
    showToast('Horário já existe.', 'error');
    return;
  }
  state.timeSlots.push(t);
  state.timeSlots.sort();
  saveState();
  showToast('Horário adicionado!', 'success');
  admTab('horarios');
}

function removeTimeSlot(t) {
  state.timeSlots = state.timeSlots.filter(x => x !== t);
  saveState();
  admTab('horarios');
}

// ============================================================
// ADM CONFIG
// ============================================================
function renderAdmConfig() {
  return `
    <div class="adm-header">
      <h2>Configurações</h2>
      <p>Dados do petshop</p>
    </div>
    <div class="booking-box" style="max-width:500px">
      <div class="form-group mb1">
        <label>Nome do Petshop</label>
        <input id="cfg-name" value="${state.config.shopName}">
      </div>
      <div class="form-group mb1">
        <label>Telefone de Contato</label>
        <input id="cfg-phone" value="${state.config.phone}">
      </div>
      <div class="form-group mb1">
        <label>Endereço</label>
        <input id="cfg-address" value="${state.config.address}">
      </div>
      <hr class="section-divider">
      <div class="form-group mb1">
        <label>Nova Senha ADM</label>
        <input type="password" id="cfg-pass" placeholder="Deixe em branco para não alterar">
      </div>
      <button class="btn btn-primary" onclick="saveConfig()">💾 Salvar Configurações</button>
    </div>
  `;
}

function saveConfig() {
  state.config.shopName = document.getElementById('cfg-name').value;
  state.config.phone = document.getElementById('cfg-phone').value;
  state.config.address = document.getElementById('cfg-address').value;
  const np = document.getElementById('cfg-pass').value;
  if (np) ADM_CREDS.pass = np;
  saveState();
  showToast('Configurações salvas!', 'success');
}

// ============================================================
// MOBILE SUPPORT
// ============================================================
function toggleAdmSidebar() {
  const sidebar = document.querySelector('.adm-sidebar');
  if (sidebar) {
    sidebar.classList.toggle('active');
  }
}

function closeAdmSidebar() {
  const sidebar = document.querySelector('.adm-sidebar');
  if (sidebar) {
    sidebar.classList.remove('active');
  }
}

// Close sidebar when clicking on a nav link (mobile)
document.addEventListener('DOMContentLoaded', () => {
  const admNav = document.querySelector('.adm-nav');
  if (admNav) {
    admNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeAdmSidebar);
    });
  }
});
