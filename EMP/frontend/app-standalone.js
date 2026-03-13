const form = document.getElementById('employee-form');
const tbody = document.getElementById('employee-tbody');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');

let editMode = false;
let editId = null;
let employees = [];
let nextId = 1;

// Load employees from localStorage
function loadFromStorage() {
  const stored = localStorage.getItem('employees');
  if (stored) {
    employees = JSON.parse(stored);
    nextId = Math.max(...employees.map(e => e.id), 0) + 1;
  } else {
    // Initialize with sample data
    employees = [
      { id: 1, name: 'John Doe', email: 'john@example.com', position: 'Developer', department: 'IT', salary: 75000 },
      { id: 2, name: 'Jane Smith', email: 'jane@example.com', position: 'Manager', department: 'HR', salary: 85000 }
    ];
    nextId = 3;
    saveToStorage();
  }
}

// Save employees to localStorage
function saveToStorage() {
  localStorage.setItem('employees', JSON.stringify(employees));
}

// Load employees on page load
document.addEventListener('DOMContentLoaded', () => {
  loadFromStorage();
  displayEmployees();
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const employee = {
    name: document.getElementById('name').value,
    email: document.getElementById('email').value,
    position: document.getElementById('position').value,
    department: document.getElementById('department').value,
    salary: parseFloat(document.getElementById('salary').value)
  };

  if (editMode) {
    updateEmployee(editId, employee);
  } else {
    createEmployee(employee);
  }
  
  form.reset();
  resetForm();
  displayEmployees();
});

cancelBtn.addEventListener('click', () => {
  form.reset();
  resetForm();
});

function displayEmployees() {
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

function createEmployee(employee) {
  employee.id = nextId++;
  employees.push(employee);
  saveToStorage();
}

function updateEmployee(id, updatedData) {
  const index = employees.findIndex(e => e.id === id);
  if (index !== -1) {
    employees[index] = { ...employees[index], ...updatedData };
    saveToStorage();
  }
}

function editEmployee(id) {
  const employee = employees.find(e => e.id === id);
  if (!employee) return;
  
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
}

function deleteEmployee(id) {
  if (!confirm('Are you sure you want to delete this employee?')) return;
  
  employees = employees.filter(e => e.id !== id);
  saveToStorage();
  displayEmployees();
}

function resetForm() {
  editMode = false;
  editId = null;
  formTitle.textContent = 'Add New Employee';
  submitBtn.textContent = 'Add Employee';
  cancelBtn.style.display = 'none';
}
