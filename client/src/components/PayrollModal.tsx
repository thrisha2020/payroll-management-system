import React, { useState } from 'react';
import { payrollAPI } from '../services/api';
import { Employee, CreatePayrollData } from '../types';

interface PayrollModalProps {
  employees: Employee[];
  onClose: () => void;
}

const PayrollModal: React.FC<PayrollModalProps> = ({ employees, onClose }) => {
  const [formData, setFormData] = useState<CreatePayrollData>({
    employee_id: 0,
    pay_period_start: '',
    pay_period_end: '',
    overtime_hours: 0,
    overtime_rate: 1.5,
    bonus: 0,
    insurance_deduction: 0,
    other_deductions: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<any>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: ['employee_id', 'overtime_hours', 'overtime_rate', 'bonus', 'insurance_deduction', 'other_deductions'].includes(name)
        ? parseFloat(value) || 0
        : value,
    }));
  };

  const calculatePreview = () => {
    const selectedEmployee = employees.find(emp => emp.id === formData.employee_id);
    if (!selectedEmployee) return;

    const base_salary = selectedEmployee.base_salary;
    const monthly_salary = base_salary / 12;
    const overtime_pay = (base_salary / 12 / 160) * (formData.overtime_hours || 0) * (formData.overtime_rate || 1.5);
    const gross_pay = monthly_salary + overtime_pay + (formData.bonus || 0);
    const tax_deduction = gross_pay * 0.20; // 20% tax rate
    const total_deductions = tax_deduction + (formData.insurance_deduction || 0) + (formData.other_deductions || 0);
    const net_pay = gross_pay - total_deductions;

    setPreview({
      employee: selectedEmployee,
      monthly_salary,
      overtime_pay,
      gross_pay,
      tax_deduction,
      total_deductions,
      net_pay,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await payrollAPI.create(formData);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create payroll record');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  // Set default pay period (current month)
  React.useEffect(() => {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    setFormData(prev => ({
      ...prev,
      pay_period_start: firstDay.toISOString().split('T')[0],
      pay_period_end: lastDay.toISOString().split('T')[0],
    }));
  }, []);

  React.useEffect(() => {
    if (formData.employee_id > 0) {
      calculatePreview();
    }
  }, [formData, employees, calculatePreview]);

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Process Payroll</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <span className="sr-only">Close</span>
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Form */}
          <div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Employee
                </label>
                <select
                  name="employee_id"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  value={formData.employee_id}
                  onChange={handleChange}
                >
                  <option value="">Select Employee</option>
                  {employees.filter(emp => emp.status === 'active').map(employee => (
                    <option key={employee.id} value={employee.id}>
                      {employee.first_name} {employee.last_name} - {employee.employee_id}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Pay Period Start
                  </label>
                  <input
                    type="date"
                    name="pay_period_start"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.pay_period_start}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Pay Period End
                  </label>
                  <input
                    type="date"
                    name="pay_period_end"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.pay_period_end}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Overtime Hours
                  </label>
                  <input
                    type="number"
                    name="overtime_hours"
                    min="0"
                    step="0.5"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.overtime_hours}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Overtime Rate
                  </label>
                  <input
                    type="number"
                    name="overtime_rate"
                    min="1"
                    step="0.1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    value={formData.overtime_rate}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bonus
                </label>
                <input
                  type="number"
                  name="bonus"
                  min="0"
                  step="100"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  value={formData.bonus}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Insurance Deduction
                </label>
                <input
                  type="number"
                  name="insurance_deduction"
                  min="0"
                  step="50"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  value={formData.insurance_deduction}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Other Deductions
                </label>
                <input
                  type="number"
                  name="other_deductions"
                  min="0"
                  step="50"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  value={formData.other_deductions}
                  onChange={handleChange}
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm">
                  {error}
                </div>
              )}

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !formData.employee_id}
                  className="px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Processing...' : 'Process Payroll'}
                </button>
              </div>
            </form>
          </div>

          {/* Preview */}
          <div>
            {preview && (
              <div className="bg-gray-50 rounded-lg p-6">
                <h4 className="text-lg font-medium text-gray-900 mb-4">Payroll Preview</h4>
                
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Employee:</span>
                    <span className="text-sm font-medium">
                      {preview.employee.first_name} {preview.employee.last_name}
                    </span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Position:</span>
                    <span className="text-sm">{preview.employee.position}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Department:</span>
                    <span className="text-sm">{preview.employee.department}</span>
                  </div>
                  
                  <hr className="my-4" />
                  
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Base Monthly Salary:</span>
                    <span className="text-sm font-medium">{formatCurrency(preview.monthly_salary)}</span>
                  </div>
                  
                  {(formData.overtime_hours || 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Overtime Pay:</span>
                      <span className="text-sm font-medium text-green-600">
                        +{formatCurrency(preview.overtime_pay)}
                      </span>
                    </div>
                  )}
                  
                  {(formData.bonus || 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Bonus:</span>
                      <span className="text-sm font-medium text-green-600">
                        +{formatCurrency(formData.bonus || 0)}
                      </span>
                    </div>
                  )}
                  
                  <div className="flex justify-between font-medium">
                    <span className="text-sm">Gross Pay:</span>
                    <span className="text-sm">{formatCurrency(preview.gross_pay)}</span>
                  </div>
                  
                  <hr className="my-4" />
                  
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Tax Deduction (20%):</span>
                    <span className="text-sm text-red-600">-{formatCurrency(preview.tax_deduction)}</span>
                  </div>
                  
                  {(formData.insurance_deduction || 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Insurance:</span>
                      <span className="text-sm text-red-600">-{formatCurrency(formData.insurance_deduction || 0)}</span>
                    </div>
                  )}
                  
                  {(formData.other_deductions || 0) > 0 && (
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Other Deductions:</span>
                      <span className="text-sm text-red-600">-{formatCurrency(formData.other_deductions || 0)}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between font-bold text-lg pt-4 border-t">
                    <span>Net Pay:</span>
                    <span className="text-green-600">{formatCurrency(preview.net_pay)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PayrollModal;