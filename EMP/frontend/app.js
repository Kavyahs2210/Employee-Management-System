const API_URL = 'http://localhost:3000/api/employees';

const form = document.getElementById('employee-form');
const tbody = document.getElementById('employee-tbody');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');

let editMode = false;
let editId = null;

// Load employees on page load
document.addEventListener('DOMContentLoaded', loadEmployees);

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const employee = {
    name: document.getElementById('name').value,
    email: document.getElementById('email').value,
    position: document.getElementById('position').value,
    department: document.getElementById('department').value,
    salary: parseFloat(document.getElementById('salary').value)
  };

  if (editMode) {
    await updateEmployee(editId, employee);
  } else {
    await createEmployee(employee);
  }
  
  form.reset();
  resetForm();
  loadEmployees();
});

cancelBtn.addEventListener('click', () => {
  form.reset();
  resetForm();
});

async function loadEmployees() {
  try {
    const response = await fetch(API_URL);
    const employees = await response.json();
    displayEmployees(employees);
  } catch (error) {
    console.error('Error loading employees:', error);
  }
}

function displayEmployees(employees) {
  tbody.innerHTML = '';
  employees.forEach(emp => {
    const row = `
      <tr>
        <td>${emp.id}</td>
        <td>${emp.name}</td>
        <td>${emp.email}</td>
        <td>${emp.position}</td>
        <td>${emp.department}</td>
        <td>$${emp.salary.toLocaleString()}</td>
        <td>
          <button class="action-btn edit-btn" onclick="editEmployee(${emp.id})">Edit</button>
          <button class="action-btn delete-btn" onclick="deleteEmployee(${emp.id})">Delete</button>
        </td>
      </tr>
    `;
    tbody.innerHTML += row;
  });
}

async function createEmployee(employee) {
  try {
    await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(employee)
    });
  } catch (error) {
    console.error('Error creating employee:', error);
  }
}

async function updateEmployee(id, employee) {
  try {
    await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(employee)
    });
  } catch (error) {
    console.error('Error updating employee:', error);
  }
}

async function editEmployee(id) {
  try {
    const response = await fetch(`${API_URL}/${id}`);
    const employee = await response.json();
    
    document.getElementById('name').value = employee.name;
    document.getElementById('email').value = employee.email;
    document.getElementById('position').value = employee.position;
    document.getElementById('department').value = employee.department;
    document.getElementById('salary').value = employee.salary;
    
    editMode = true;
    editId = id;
    formTitle.textContent = 'Edit Employee';
    submitBtn.textContent = 'Update Employee';
    cancelBtn.style.display = 'block';
  } catch (error) {
    console.error('Error fetching employee:', error);
  }
}

async function deleteEmployee(id) {
  if (!confirm('Are you sure you want to delete this employee?')) return;
  
  try {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    loadEmployees();
  } catch (error) {
    console.error('Error deleting employee:', error);
  }
}

function resetForm() {
  editMode = false;
  editId = null;
  formTitle.textContent = 'Add New Employee';
  submitBtn.textContent = 'Add Employee';
  cancelBtn.style.display = 'none';
}
