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
    name: 'Tarjeta restaurante',
    provider: 'Red de restaurantes',
    description: 'Comidas en días laborables en restaurantes adheridos.',
    monthlyLimit: 200,
  },
  {
    id: 'b-transport',
    category: 'transport',
    name: 'Abono de transporte',
    provider: 'Transporte público',
    description: 'Recarga mensual para metro, autobús y tren de cercanías.',
    monthlyLimit: 120,
  },
  {
    id: 'b-childcare',
    category: 'childcare',
    name: 'Escuela infantil',
    provider: 'Guarderías concertadas',
    description: 'Pago directo de la cuota mensual de la escuela infantil.',
    monthlyLimit: 300,
  },
  {
    id: 'b-training',
    category: 'training',
    name: 'Formación',
    provider: 'Plataformas de cursos',
    description: 'Cursos relacionados con tu puesto: idiomas, tecnología, gestión.',
    monthlyLimit: 150,
  },
  {
    id: 'b-health',
    category: 'health',
    name: 'Seguro de salud',
    provider: 'Aseguradora',
    description: 'Ampliación de cobertura para ti o tu familia.',
    monthlyLimit: 100,
  },
];

/** Se genera en tiempo de ejecución para que la demo siempre tenga datos del mes actual. */
export function seedRequests(now = new Date()): AllocationRequest[] {
  const month = currentMonth(now);
  const day = (d: number) => new Date(now.getFullYear(), now.getMonth(), d).toISOString();
  return [
    { id: 'r-1', benefitId: 'b-meal', amount: 110, month, status: 'approved', createdAt: day(1) },
    { id: 'r-2', benefitId: 'b-transport', amount: 45.5, month, status: 'approved', createdAt: day(1) },
    { id: 'r-3', benefitId: 'b-training', amount: 60, month, note: 'Curso de inglés B2', status: 'pending', createdAt: day(2) },
    { id: 'r-4', benefitId: 'b-health', amount: 80, month, status: 'rejected', createdAt: day(2) },
  ];
}
