import { apiClient } from '../../lib/api/client';
import type { Doctor, PaginatedResult, Patient } from '../registry/registryApi';
import type { PaginationParams } from '../registry/registryApi';

export type AppointmentStatus = 'agendada' | 'realizada' | 'cancelada';

export interface Appointment {
  id: string;
  doctorId: string;
  doctor: Doctor;
  patientId: string;
  patient: Patient;
  dateTime: string;
  status: AppointmentStatus;
  observations: string | null;
}

export interface AppointmentListParams extends PaginationParams {
  from?: string;
  to?: string;
  status?: AppointmentStatus;
  doctorId?: string;
  patientId?: string;
}

export interface AppointmentReport<T> {
  data: T[];
}

export interface AppointmentsByStatusRow {
  status: AppointmentStatus;
  count: number;
}

export interface AppointmentsByDoctorRow {
  doctorId: string;
  doctorName: string;
  crm: string;
  appointmentCount: number;
}

export interface DoctorsBySpecialtyRow {
  specialtyId: string;
  specialtyName: string;
  doctorCount: number;
}

export interface PatientsWithScheduledAppointmentsRow {
  patientId: string;
  patientName: string;
  scheduledAppointmentCount: number;
}

export async function listAppointments(
  params: AppointmentListParams,
): Promise<PaginatedResult<Appointment>> {
  const response = await apiClient.get<PaginatedResult<Appointment>>('/consultas', {
    params,
  });
  return response.data;
}

export async function createAppointment(payload: {
  doctorId: string;
  patientId: string;
  dateTime: string;
}): Promise<Appointment> {
  const response = await apiClient.post<Appointment>('/consultas', payload);
  return response.data;
}

export async function completeAppointment(
  id: string,
  observations?: string,
): Promise<Appointment> {
  const response = await apiClient.patch<Appointment>(
    `/consultas/${id}/atendimento`,
    observations ? { observations } : {},
  );
  return response.data;
}

export async function cancelAppointment(id: string): Promise<Appointment> {
  const response = await apiClient.patch<Appointment>(`/consultas/${id}/cancelamento`);
  return response.data;
}

async function getReport<T>(path: string): Promise<AppointmentReport<T>> {
  const response = await apiClient.get<AppointmentReport<T>>(path);
  return response.data;
}

export function getAppointmentsByStatus() {
  return getReport<AppointmentsByStatusRow>('/relatorios/consultas-por-status');
}

export function getAppointmentsByDoctor() {
  return getReport<AppointmentsByDoctorRow>('/relatorios/consultas-por-medico');
}

export function getDoctorsBySpecialty() {
  return getReport<DoctorsBySpecialtyRow>('/relatorios/medicos-por-especialidade');
}

export function getPatientsWithScheduledAppointments() {
  return getReport<PatientsWithScheduledAppointmentsRow>(
    '/relatorios/pacientes-com-consultas-agendadas',
  );
}
