const API_BASE = window.API_BASE || 'http://localhost:5000';
const apiUrl = `${API_BASE}/api/users`;

const tableBody = document.getElementById('user-table');
const form = document.getElementById('user-form');
const userIdInput = document.getElementById('user-id');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const roleInput = document.getElementById('role');
const cancelBtn = document.getElementById('cancel-btn');

async function fetchUsers() {
  const resp = await fetch(apiUrl);
  const users = await resp.json();
  renderUsers(users);
}

function renderUsers(users) {
  tableBody.innerHTML = '';
  users.forEach((user) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${user.name}</td>
      <td>${user.email}</td>
      <td>${user.role}</td>
      <td>
        <button class="action edit" data-id="${user.id}">Sửa</button>
        <button class="action delete" data-id="${user.id}">Xóa</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

function resetForm() {
  userIdInput.value = '';
  nameInput.value = '';
  emailInput.value = '';
  roleInput.value = 'user';
}

async function saveUser(event) {
  event.preventDefault();
  const id = userIdInput.value;
  const payload = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    role: roleInput.value
  };

  if (!payload.name || !payload.email) {
    alert('Vui lòng nhập tên và email.');
    return;
  }

  if (id) {
    await fetch(`${apiUrl}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } else {
    await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  }
  resetForm();
  fetchUsers();
}

async function deleteUser(id) {
  if (!confirm('Bạn có chắc muốn xóa người dùng này?')) return;
  await fetch(`${apiUrl}/${id}`, { method: 'DELETE' });
  fetchUsers();
}

function editUser(id, users) {
  const user = users.find((item) => item.id === id);
  if (!user) return;
  userIdInput.value = user.id;
  nameInput.value = user.name;
  emailInput.value = user.email;
  roleInput.value = user.role;
}

form.addEventListener('submit', saveUser);
cancelBtn.addEventListener('click', resetForm);

document.addEventListener('click', async (event) => {
  if (event.target.matches('.edit')) {
    const id = event.target.dataset.id;
    const resp = await fetch(apiUrl);
    const users = await resp.json();
    editUser(id, users);
  }
  if (event.target.matches('.delete')) {
    const id = event.target.dataset.id;
    deleteUser(id);
  }
});

fetchUsers();
