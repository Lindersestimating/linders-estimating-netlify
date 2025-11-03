const API_BASE = "https://script.google.com/macros/s/AKfycbzfOshiRyvtj0IVNyICFUtoY9n0rqNiUr4hd50wd2TP_jafcJlL53h7kv4unag7WP3ezQ/exec";
const $ = s => document.querySelector(s);

const screens = {
  login: $('#screen-login'),
  dash: $('#screen-dash'),
  admin: $('#screen-admin')
};
const els = {
  loginForm: $('#loginForm'),
  clientCode: $('#clientCode'),
  list: $('#list'),
  adminList: $('#adminList'),
  logoutBtn: $('#logoutBtn'),
  logoutBtn2: $('#logoutBtn2'),
  clientPill: $('#clientPill')
};

function show(n) {
  Object.entries(screens).forEach(([k, e]) => e.classList.toggle('hidden', k !== n));
}

function currency(n) {
  return (n || 0).toLocaleString(undefined, { style: 'currency', currency: 'USD' });
}

async function fetchData(params = {}) {
  const qs = new URLSearchParams({ action: 'list', ...params }).toString();
  const res = await fetch(`${API_BASE}?${qs}`);
  const data = await res.json();
  if (!data.ok) throw new Error(data.error || 'Failed to fetch');
  return data.rows;
}

function renderClient(items) {
  els.list.innerHTML = '<div class="grid">' + items.map(it => `
    <div class="card">
      <h3>${it.project || it.title || 'Untitled'}</h3>
      <div class="meta">${it.date || ''}</div>
      <div class="kv"><span>Status</span><strong>${it.status || ''}</strong></div>
      <div class="kv"><span>Total</span><strong>${currency(it.total)}</strong></div>
      ${it.proposal_link ? `<a class="btn" target="_blank" href="${it.proposal_link}">View Proposal</a>` : ''}
      ${it.invoice_link ? `<a class="btn" target="_blank" href="${it.invoice_link}">View Invoice</a>` : ''}
      ${it.stripe_link ? `<a class="btn" target="_blank" href="${it.stripe_link}">Pay Now</a>` : ''}
    </div>`).join('') + '</div>';
}

function renderAdmin(items) {
  els.adminList.innerHTML = '<div class="grid">' + items.map(it => `
    <div class="card">
      <h3>${it.client_name || it.client || '—'}</h3>
      <div class="meta">${it.project || it.title || ''}</div>
      <div class="kv"><span>Status</span><strong>${it.status || ''}</strong></div>
      <div class="kv"><span>Total</span><strong>${currency(it.total)}</strong></div>
    </div>`).join('') + '</div>';
}

els.loginForm.addEventListener('submit', async e => {
  e.preventDefault();
  const code = els.clientCode.value.trim();
  if (!code) return;

  try {
    if (code === 'LIND2025') {
      const rows = await fetchData();
      renderAdmin(rows);
      show('admin');
      return;
    }

    const rows = await fetchData({ code });
    if (!rows.length) {
      alert('No records found for that code.');
      return;
    }

    els.clientPill.textContent = 'Client: ' + code;
    renderClient(rows);
    show('dash');
  } catch (err) {
    alert('Error: ' + err.message);
  }
});

[els.logoutBtn, els.logoutBtn2].forEach(b => b.addEventListener('click', () => {
  show('login');
  els.clientCode.value = '';
}));

show('login');
