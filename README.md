# PayrollPro - Employee Payroll Management System

A complete employee payroll management system built with React TypeScript frontend and Node.js Express backend.

## Features

### 🎯 Core Functionality
- **Employee Management**: Add, edit, delete, and search employees
- **Payroll Processing**: Calculate payroll with overtime, bonuses, taxes, and deductions
- **Dashboard Analytics**: Real-time metrics and department distribution
- **Reports & Analytics**: Comprehensive reporting with CSV export
- **Authentication**: Secure login system with JWT tokens

### 📊 Dashboard Features
- Total employees count
- Monthly payroll calculations
- Average salary metrics
- Department distribution charts
- Quick action buttons

### 👥 Employee Management
- Complete employee profiles with contact information
- Department and position tracking
- Salary management
- Employee status tracking
- Search and filter capabilities

### 💰 Payroll Processing
- Automated salary calculations
- Overtime pay calculations (1.5x rate for >40 hours)
- Bonus additions
- Tax deductions (federal, state, social security, medicare)
- Health insurance and 401k deductions
- Real-time calculation preview

### 📈 Reports & Analytics
- Time period filtering (monthly, quarterly, yearly)
- Department-wise breakdowns
- CSV export functionality
- Comprehensive payroll analytics

## Technology Stack

### Frontend
- **React 18** with TypeScript
- **React Router** for navigation
- **Axios** for API communication
- **Custom CSS** with utility classes
- **Responsive Design**

### Backend
- **Node.js** with Express
- **SQLite** database
- **JWT** authentication
- **bcryptjs** for password hashing
- **CORS** enabled

## Project Structure

```
payroll-management/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── types/         # TypeScript interfaces
│   │   └── styles/        # CSS styles
│   ├── package.json
│   └── .env
├── server/                # Node.js backend
│   ├── index.js          # Main server file
│   ├── payroll.db        # SQLite database
│   └── package.json
├── README.md
└── .gitignore
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd payroll-management
```

### 2. Install Dependencies

#### Backend Setup
```bash
cd server
npm install
```

#### Frontend Setup
```bash
cd ../client
npm install
```

### 3. Environment Configuration

#### Backend (.env in server folder)
```env
PORT=5000
JWT_SECRET=your-secret-key
```

#### Frontend (.env in client folder)
```env
REACT_APP_API_URL=http://localhost:5000/api
BROWSER=none
HOST=0.0.0.0
PORT=3000
```

### 4. Start the Application

#### Start Backend Server
```bash
cd server
npm start
```
Server will run on http://localhost:5000

#### Start Frontend Development Server
```bash
cd client
npm start
```
Frontend will run on http://localhost:3000

## Default Login Credentials

- **Username**: admin
- **Password**: admin123

## Sample Data

The system comes pre-loaded with 5 sample employees:

1. **John Doe** - Software Engineer, IT Department
2. **Jane Smith** - Marketing Manager, Marketing Department  
3. **Mike Johnson** - HR Specialist, HR Department
4. **Sarah Wilson** - Accountant, Finance Department
5. **David Brown** - Sales Representative, Sales Department

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Employees
- `GET /api/employees` - Get all employees
- `POST /api/employees` - Create new employee
- `PUT /api/employees/:id` - Update employee
- `DELETE /api/employees/:id` - Delete employee

### Payroll
- `GET /api/payroll` - Get payroll records
- `POST /api/payroll` - Create payroll record
- `GET /api/payroll/employee/:id` - Get employee payroll history

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

## Database Schema

### Users Table
- id, username, password, role, created_at, updated_at

### Employees Table
- id, employee_id, first_name, last_name, email, phone, position, department, hire_date, base_salary, status, created_at, updated_at

### Payroll Table
- id, employee_id, pay_period_start, pay_period_end, base_salary, overtime_hours, overtime_pay, bonus, gross_pay, federal_tax, state_tax, social_security, medicare, health_insurance, retirement_401k, total_deductions, net_pay, created_at

## Customization

### Adding New Departments
Update the department options in:
- `client/src/components/EmployeeModal.tsx`
- `client/src/pages/Reports.tsx`

### Modifying Tax Rates
Update tax calculation logic in:
- `server/index.js` (payroll calculation endpoint)
- `client/src/pages/Payroll.tsx` (frontend preview)

### Styling Customization
- Main styles: `client/src/styles/globals.css`
- Component styles: Individual CSS modules in components

## Production Deployment

### Backend Deployment
1. Set production environment variables
2. Use a production database (PostgreSQL/MySQL)
3. Enable HTTPS
4. Set up proper CORS origins

### Frontend Deployment
1. Build the production bundle: `npm run build`
2. Serve static files with a web server
3. Update API_URL to production backend URL

## Security Features

- JWT token-based authentication
- Password hashing with bcryptjs
- Protected API routes
- Input validation and sanitization
- CORS configuration

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please create an issue in the repository.

---

**PayrollPro** - Streamlining payroll management for modern businesses.