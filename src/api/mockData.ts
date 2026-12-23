import type { AllocationRequest, Benefit, Employee } from '../types';
import { currentMonth } from '../lib/budget';

export const seedEmployee: Employee = {
  id: 'emp-1',
  name: 'Ane Etxeberria',
  monthlyBudget: 450,
};

export const seedBenefits: Benefit[] = [
  {
    id: 'b-meal',
    category: 'meal',
    name: 'Meal card',
    provider: 'Restaurant network',
    description: 'Weekday meals at participating restaurants.',
    monthlyLimit: 200,
  },
  {
    id: 'b-transport',
    category: 'transport',
    name: 'Transport pass',
    provider: 'Public transport',
    description: 'Monthly top-up for metro, bus and commuter rail.',
    monthlyLimit: 120,
  },
  {
    id: 'b-childcare',
    category: 'childcare',
    name: 'Nursery school',
    provider: 'Partner nurseries',
    description: 'Direct payment of the monthly nursery school fee.',
    monthlyLimit: 300,
  },
  {
    id: 'b-training',
    category: 'training',
    name: 'Training',
    provider: 'Course platforms',
    description: 'Job-related courses: languages, technology, management.',
    monthlyLimit: 150,
  },
  {
    id: 'b-health',
    category: 'health',
    name: 'Health insurance',
    provider: 'Insurer',
    description: 'Extended cover for you or your family.',
    monthlyLimit: 100,
  },
];

/** Generated at runtime so the demo always has data for the current month. */
export function seedRequests(now = new Date()): AllocationRequest[] {
  const month = currentMonth(now);
  const day = (d: number) => new Date(now.getFullYear(), now.getMonth(), d).toISOString();
  return [
    { id: 'r-1', benefitId: 'b-meal', amount: 110, month, status: 'approved', createdAt: day(1) },
    { id: 'r-2', benefitId: 'b-transport', amount: 45.5, month, status: 'approved', createdAt: day(1) },
    { id: 'r-3', benefitId: 'b-training', amount: 60, month, note: 'B2 English course', status: 'pending', createdAt: day(2) },
    { id: 'r-4', benefitId: 'b-health', amount: 80, month, status: 'rejected', createdAt: day(2) },
  ];
}
