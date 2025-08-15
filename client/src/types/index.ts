export interface Employee {
  id: number;
  employee_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  position: string;
  department: string;
  hire_date: string;
  base_salary: number;
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}

export interface PayrollRecord {
  id: number;
  employee_id: number;
  pay_period_start: string;
  pay_period_end: string;
  base_salary: number;
  overtime_hours: number;
  overtime_rate: number;
  bonus: number;
  gross_pay: number;
  tax_deduction: number;
  insurance_deduction: number;
  other_deductions: number;
  net_pay: number;
  status: 'pending' | 'approved' | 'paid';
  created_at: string;
  first_name?: string;
  last_name?: string;
  employee_id_display?: string;
  position?: string;
  department?: string;
}

export interface User {
  id: number;
  username: string;
  role: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface DashboardStats {
  totalEmployees: number;
  totalPayrollThisMonth: number;
  averageSalary: number;
  departmentDistribution: Array<{
    department: string;
    count: number;
  }>;
}

export interface CreateEmployeeData {
  employee_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  position: string;
  department: string;
  hire_date: string;
  base_salary: number;
}

export interface CreatePayrollData {
  employee_id: number;
  pay_period_start: string;
  pay_period_end: string;
  overtime_hours?: number;
  overtime_rate?: number;
  bonus?: number;
  insurance_deduction?: number;
  other_deductions?: number;
}