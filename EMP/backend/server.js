const express = require('express');
const cors = require('cors');
const Employee = require('./models/Employee');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

let employees = [
  new Employee(1, 'John Doe', 'john@example.com', 'Developer', 'IT', 75000),
  new Employee(2, 'Jane Smith', 'jane@example.com', 'Manager', 'HR', 85000)
];
let nextId = 3;

// Get all employees
app.get('/api/employees', (req, res) => {
  res.json(employees);
});

// Get employee by ID
app.get('/api/employees/:id', (req, res) => {
  const employee = employees.find(e => e.id === parseInt(req.params.id));
  if (!employee) return res.status(404).json({ message: 'Employee not found' });
  res.json(employee);
});

// Create new employee
app.post('/api/employees', (req, res) => {
  const { name, email, position, department, salary } = req.body;
  const newEmployee = new Employee(nextId++, name, email, position, department, salary);
  employees.push(newEmployee);
  res.status(201).json(newEmployee);
});

// Update employee
app.put('/api/employees/:id', (req, res) => {
  const index = employees.findIndex(e => e.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ message: 'Employee not found' });
  
  employees[index] = { ...employees[index], ...req.body, id: employees[index].id };
  res.json(employees[index]);
});

// Delete employee
app.delete('/api/employees/:id', (req, res) => {
  const index = employees.findIndex(e => e.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ message: 'Employee not found' });
  
  employees.splice(index, 1);
  res.json({ message: 'Employee deleted' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
