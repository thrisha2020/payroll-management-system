const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Middleware
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json());

// Database setup
const db = new sqlite3.Database('./payroll.db', (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Initialize database tables
function initializeDatabase() {
  // Users table for authentication
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'admin',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Error creating users table:', err);
      return;
    }
    
    // Create default admin user
    const defaultPassword = bcrypt.hashSync('admin123', 10);
    db.run(`
      INSERT OR IGNORE INTO users (username, password, role) 
      VALUES ('admin', ?, 'admin')
    `, [defaultPassword], (err) => {
      if (err) {
        console.error('Error creating admin user:', err);
      } else {
        console.log('Admin user created/verified');
      }
    });
  });

  // Employees table
  db.run(`
    CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employee_id TEXT UNIQUE NOT NULL,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT,
      position TEXT NOT NULL,
      department TEXT NOT NULL,
      hire_date DATE NOT NULL,
      base_salary REAL NOT NULL,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Error creating employees table:', err);
      return;
    }
    
    // Insert sample employees
    const sampleEmployees = [
      ['EMP001', 'John', 'Doe', 'john.doe@company.com', '555-0101', 'Software Engineer', 'IT', '2023-01-15', 75000],
      ['EMP002', 'Jane', 'Smith', 'jane.smith@company.com', '555-0102', 'Marketing Manager', 'Marketing', '2023-02-01', 65000],
      ['EMP003', 'Mike', 'Johnson', 'mike.johnson@company.com', '555-0103', 'HR Specialist', 'HR', '2023-03-10', 55000],
      ['EMP004', 'Sarah', 'Wilson', 'sarah.wilson@company.com', '555-0104', 'Accountant', 'Finance', '2023-01-20', 60000],
      ['EMP005', 'David', 'Brown', 'david.brown@company.com', '555-0105', 'Sales Representative', 'Sales', '2023-04-05', 50000]
    ];

    sampleEmployees.forEach(emp => {
      db.run(`
        INSERT OR IGNORE INTO employees 
        (employee_id, first_name, last_name, email, phone, position, department, hire_date, base_salary) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, emp, (err) => {
        if (err) {
          console.error('Error inserting sample employee:', err);
        }
      });
    });
    
    console.log('Sample employees created/verified');
  });

  // Payroll table
  db.run(`
    CREATE TABLE IF NOT EXISTS payroll (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employee_id INTEGER NOT NULL,
      pay_period_start DATE NOT NULL,
      pay_period_end DATE NOT NULL,
      base_salary REAL NOT NULL,
      overtime_hours REAL DEFAULT 0,
      overtime_rate REAL DEFAULT 1.5,
      bonus REAL DEFAULT 0,
      gross_pay REAL NOT NULL,
      tax_deduction REAL NOT NULL,
      insurance_deduction REAL DEFAULT 0,
      other_deductions REAL DEFAULT 0,
      net_pay REAL NOT NULL,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (employee_id) REFERENCES employees (id)
    )
  `, (err) => {
    if (err) {
      console.error('Error creating payroll table:', err);
    } else {
      console.log('Payroll table created/verified');
    }
  });
}

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Auth routes
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      }
    });
  });
});

// Employee routes
app.get('/api/employees', authenticateToken, (req, res) => {
  db.all('SELECT * FROM employees ORDER BY created_at DESC', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

app.get('/api/employees/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM employees WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!row) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    res.json(row);
  });
});

app.post('/api/employees', authenticateToken, (req, res) => {
  const {
    employee_id, first_name, last_name, email, phone,
    position, department, hire_date, base_salary
  } = req.body;

  db.run(`
    INSERT INTO employees 
    (employee_id, first_name, last_name, email, phone, position, department, hire_date, base_salary)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [employee_id, first_name, last_name, email, phone, position, department, hire_date, base_salary],
  function(err) {
    if (err) {
      return res.status(500).json({ error: 'Failed to create employee' });
    }
    res.json({ id: this.lastID, message: 'Employee created successfully' });
  });
});

app.put('/api/employees/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const {
    employee_id, first_name, last_name, email, phone,
    position, department, hire_date, base_salary, status
  } = req.body;

  db.run(`
    UPDATE employees SET 
    employee_id = ?, first_name = ?, last_name = ?, email = ?, phone = ?,
    position = ?, department = ?, hire_date = ?, base_salary = ?, status = ?,
    updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `, [employee_id, first_name, last_name, email, phone, position, department, hire_date, base_salary, status, id],
  function(err) {
    if (err) {
      return res.status(500).json({ error: 'Failed to update employee' });
    }
    res.json({ message: 'Employee updated successfully' });
  });
});

app.delete('/api/employees/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM employees WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Failed to delete employee' });
    }
    res.json({ message: 'Employee deleted successfully' });
  });
});

// Payroll routes
app.get('/api/payroll', authenticateToken, (req, res) => {
  const query = `
    SELECT p.*, e.first_name, e.last_name, e.employee_id, e.position, e.department
    FROM payroll p
    JOIN employees e ON p.employee_id = e.id
    ORDER BY p.created_at DESC
  `;
  
  db.all(query, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

app.post('/api/payroll', authenticateToken, (req, res) => {
  const {
    employee_id, pay_period_start, pay_period_end, overtime_hours = 0,
    overtime_rate = 1.5, bonus = 0, insurance_deduction = 0, other_deductions = 0
  } = req.body;

  // Get employee base salary
  db.get('SELECT base_salary FROM employees WHERE id = ?', [employee_id], (err, employee) => {
    if (err || !employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const base_salary = employee.base_salary;
    const monthly_salary = base_salary / 12;
    const overtime_pay = (base_salary / 12 / 160) * overtime_hours * overtime_rate; // Assuming 160 hours per month
    const gross_pay = monthly_salary + overtime_pay + bonus;
    
    // Calculate tax (simplified - 20% tax rate)
    const tax_deduction = gross_pay * 0.20;
    const total_deductions = tax_deduction + insurance_deduction + other_deductions;
    const net_pay = gross_pay - total_deductions;

    db.run(`
      INSERT INTO payroll 
      (employee_id, pay_period_start, pay_period_end, base_salary, overtime_hours, 
       overtime_rate, bonus, gross_pay, tax_deduction, insurance_deduction, 
       other_deductions, net_pay)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [employee_id, pay_period_start, pay_period_end, base_salary, overtime_hours,
        overtime_rate, bonus, gross_pay, tax_deduction, insurance_deduction,
        other_deductions, net_pay],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to create payroll record' });
      }
      res.json({ 
        id: this.lastID, 
        message: 'Payroll record created successfully',
        gross_pay,
        net_pay,
        tax_deduction,
        total_deductions
      });
    });
  });
});

// Dashboard stats
app.get('/api/dashboard/stats', authenticateToken, (req, res) => {
  const stats = {};
  
  // Get total employees
  db.get('SELECT COUNT(*) as total FROM employees WHERE status = "active"', (err, result) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    stats.totalEmployees = result.total;
    
    // Get total payroll this month
    db.get(`
      SELECT SUM(net_pay) as total 
      FROM payroll 
      WHERE strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now')
    `, (err, result) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      stats.totalPayrollThisMonth = result.total || 0;
      
      // Get average salary
      db.get('SELECT AVG(base_salary) as avg FROM employees WHERE status = "active"', (err, result) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        stats.averageSalary = result.avg || 0;
        
        // Get department distribution
        db.all('SELECT department, COUNT(*) as count FROM employees WHERE status = "active" GROUP BY department', (err, rows) => {
          if (err) return res.status(500).json({ error: 'Database error' });
          stats.departmentDistribution = rows;
          
          res.json(stats);
        });
      });
    });
  });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error(err.message);
    }
    console.log('Database connection closed.');
    process.exit(0);
  });
});