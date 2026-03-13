// Data Management
let employees = [];
let nextId = 1;
let editMode = false;
let editId = null;
let currentUser = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadFromStorage();
    checkAuth();
    setupEventListeners();
});

function loadFromStorage() {
    const stored = localStorage.getItem('employees');
    if (stored) {
        employees = JSON.parse(stored);
        nextId = Math.max(...employees.map(e => e.id), 0) + 1;
    } else {
        employees = [
            { id: 1, name: 'John Doe', email: 'john@techcorp.com', position: 'Senior Developer', department: 'IT', salary: 95000, joinDate: '2023-01-15' },
            { id: 2, name: 'Jane Smith', email: 'jane@techcorp.com', position: 'HR Manager', department: 'HR', salary: 85000, joinDate: '2023-02-20' },
            { id: 3, name: 'Mike Johnson', email: 'mike@techcorp.com', position: 'Financial Analyst', department: 'Finance', salary: 78000, joinDate: '2023-03-10' },
            { id: 4, name: 'Sarah Williams', email: 'sarah@techcorp.com', position: 'Marketing Lead', department: 'Marketing', salary: 82000, joinDate: '2023-04-05' }
        ];
        nextId = 5;
        saveToStorage();
    }
}

function saveToStorage() {
    localStorage.setItem('employees', JSON.stringify(employees));
}

function checkAuth() {
    const user = localStorage.getItem('currentUser');
    if (user) {
        currentUser = user;
        showDashboard();
    } else {
        showLogin();
    }
}

function showLogin() {
    document.getElementById('login-page').classList.add('active');
    document.getElementById('dashboard-page').classList.remove('active');
}

function showDashboard() {
    document.getElementById('login-page').classList.remove('active');
    document.getElementById('dashboard-page').classList.add('active');
    document.getElementById('user-name').textContent = currentUser;
    updateDashboard();
    displayEmployees();
}

function setupEventListeners() {
    // Login
    document.getElementById('login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        if (username === 'admin' && password === 'admin123') {
            currentUser = username;
            localStorage.setItem('currentUser', username);
            showDashboard();
        } else {
            alert('Invalid credentials');
        }
    });

    // Logout
    document.getElementById('logout-btn').addEventListener('click', () => {
        localStorage.removeItem('currentUser');
        currentUser = null;
        showLogin();
    });

    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = e.target.dataset.page;
            
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            e.target.classList.add('active');
            
            document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
            document.getElementById(`${page}-view`).classList.add('active');
            
            if (page === 'dashboard') updateDashboard();
            if (page === 'employees') displayEmployees();
            if (page === 'departments') updateDepartments();
            if (page === 'reports') updateReports();
        });
    });

    // Modal
    document.getElementById('add-employee-btn').addEventListener('click', openModal);
    document.getElementById('close-modal').addEventListener('click', closeModal);
    document.getElementById('cancel-btn').addEventListener('click', closeModal);
    
    // Form
    document.getElementById('employee-form').addEventListener('submit', handleSubmit);
    
    // Search
    document.getElementById('search-input').addEventListener('input', displayEmployees);
    document.getElementById('department-filter').addEventListener('change', displayEmployees);
}

function openModal() {
    document.getElementById('employee-modal').classList.add('active');
    document.getElementById('modal-title').textContent = editMode ? 'Edit Employee' : 'Add Employee';
    document.getElementById('submit-btn').textContent = editMode ? 'Update' : 'Save Employee';
}

function closeModal() {
    document.getElementById('employee-modal').classList.remove('active');
    document.getElementById('employee-form').reset();
    editMode = false;
    editId = null;
}

function handleSubmit(e) {
    e.preventDefault();
    
    const employee = {
        name: document.getElementById('emp-name').value,
        email: document.getElementById('emp-email').value,
        position: document.getElementById('emp-position').value,
        department: document.getElementById('emp-department').value,
        salary: parseFloat(document.getElementById('emp-salary').value),
        joinDate: document.getElementById('emp-date').value
    };

    if (editMode) {
        const index = employees.findIndex(e => e.id === editId);
        employees[index] = { ...employees[index], ...employee };
    } else {
        employee.id = nextId++;
        employees.push(employee);
    }
    
    saveToStorage();
    closeModal();
    displayEmployees();
    updateDashboard();
}

function displayEmployees() {
    const search = document.getElementById('search-input').value.toLowerCase();
    const deptFilter = document.getElementById('department-filter').value;
    
    let filtered = employees.filter(emp => {
        const matchSearch = emp.name.toLowerCase().includes(search) || 
                          emp.email.toLowerCase().includes(search) ||
                          emp.department.toLowerCase().includes(search);
        const matchDept = !deptFilter || emp.department === deptFilter;
        return matchSearch && matchDept;
    });

    const tbody = document.getElementById('employee-tbody');
    tbody.innerHTML = filtered.map(emp => `
        <tr>
            <td>${emp.id}</td>
            <td>${emp.name}</td>
            <td>${emp.email}</td>
            <td>${emp.position}</td>
            <td><span class="badge badge-primary">${emp.department}</span></td>
            <td>$${emp.salary.toLocaleString()}</td>
            <td>${emp.joinDate}</td>
            <td>
                <button class="action-btn btn-edit" onclick="editEmployee(${emp.id})">Edit</button>
                <button class="action-btn btn-delete" onclick="deleteEmployee(${emp.id})">Delete</button>
            </td>
        </tr>
    `).join('');
    
    updateDepartmentFilter();
}

function updateDepartmentFilter() {
    const departments = [...new Set(employees.map(e => e.department))];
    const filter = document.getElementById('department-filter');
    const current = filter.value;
    filter.innerHTML = '<option value="">All Departments</option>' + 
        departments.map(d => `<option value="${d}">${d}</option>`).join('');
    filter.value = current;
}

function editEmployee(id) {
    const emp = employees.find(e => e.id === id);
    if (!emp) return;
    
    document.getElementById('emp-name').value = emp.name;
    document.getElementById('emp-email').value = emp.email;
    document.getElementById('emp-position').value = emp.position;
    document.getElementById('emp-department').value = emp.department;
    document.getElementById('emp-salary').value = emp.salary;
    document.getElementById('emp-date').value = emp.joinDate;
    
    editMode = true;
    editId = id;
    openModal();
}

function deleteEmployee(id) {
    if (!confirm('Are you sure you want to delete this employee?')) return;
    employees = employees.filter(e => e.id !== id);
    saveToStorage();
    displayEmployees();
    updateDashboard();
}

function updateDashboard() {
    document.getElementById('total-employees').textContent = employees.length;
    
    const departments = [...new Set(employees.map(e => e.department))];
    document.getElementById('total-departments').textContent = departments.length;
    
    const avgSalary = employees.reduce((sum, e) => sum + e.salary, 0) / employees.length || 0;
    document.getElementById('avg-salary').textContent = '$' + Math.round(avgSalary).toLocaleString();
    
    const thisMonth = new Date().getMonth();
    const newEmp = employees.filter(e => new Date(e.joinDate).getMonth() === thisMonth).length;
    document.getElementById('new-employees').textContent = newEmp;
}

function updateDepartments() {
    const depts = { IT: 0, HR: 0, Finance: 0, Marketing: 0 };
    employees.forEach(e => {
        if (depts.hasOwnProperty(e.department)) depts[e.department]++;
    });
    
    document.getElementById('it-count').textContent = depts.IT;
    document.getElementById('hr-count').textContent = depts.HR;
    document.getElementById('finance-count').textContent = depts.Finance;
    document.getElementById('marketing-count').textContent = depts.Marketing;
}

function updateReports() {
    const deptStats = {};
    employees.forEach(emp => {
        if (!deptStats[emp.department]) {
            deptStats[emp.department] = { count: 0, total: 0 };
        }
        deptStats[emp.department].count++;
        deptStats[emp.department].total += emp.salary;
    });

    const tbody = document.getElementById('report-tbody');
    tbody.innerHTML = Object.entries(deptStats).map(([dept, stats]) => `
        <tr>
            <td>${dept}</td>
            <td>${stats.count}</td>
            <td>$${stats.total.toLocaleString()}</td>
            <td>$${Math.round(stats.total / stats.count).toLocaleString()}</td>
        </tr>
    `).join('');
}
