import { apiClient } from '../../lib/api/client';

export interface PaginationMetadata {
  totalRecords: number;
  currentPage: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: PaginationMetadata;
}

export interface Specialty {
  id: string;
  name: string;
  description: string | null;
}

export interface Doctor {
  id: string;
  name: string;
  crm: string;
  email: string;
  phone: string | null;
  specialtyId: string;
  specialty?: Specialty;
}

export interface Patient {
  id: string;
  name: string;
  cpf: string;
  birthDate: string;
  email: string;
  phone: string | null;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PatientListParams extends PaginationParams {
  name?: string;
}

export interface DoctorListParams extends PaginationParams {
  name?: string;
  specialtyId?: string;
}

export async function listPatients(
  params: PatientListParams,
): Promise<PaginatedResult<Patient>> {
  const response = await apiClient.get<PaginatedResult<Patient>>('/pacientes', {
    params,
  });
  return response.data;
}

export async function getPatient(id: string): Promise<Patient> {
  const response = await apiClient.get<Patient>(`/pacientes/${id}`);
  return response.data;
}

export async function createPatient(payload: Omit<Patient, 'id'>): Promise<Patient> {
  const response = await apiClient.post<Patient>('/pacientes', payload);
  return response.data;
}

export async function updatePatient(
  id: string,
  payload: Omit<Patient, 'id'>,
): Promise<Patient> {
  const response = await apiClient.put<Patient>(`/pacientes/${id}`, payload);
  return response.data;
}

export async function deletePatient(id: string): Promise<void> {
  await apiClient.delete(`/pacientes/${id}`);
}

export async function listDoctors(
  params: DoctorListParams,
): Promise<PaginatedResult<Doctor>> {
  const response = await apiClient.get<PaginatedResult<Doctor>>('/medicos', {
    params,
  });
  return response.data;
}

export async function getDoctor(id: string): Promise<Doctor> {
  const response = await apiClient.get<Doctor>(`/medicos/${id}`);
  return response.data;
}

export async function createDoctor(
  payload: Omit<Doctor, 'id' | 'specialty'>,
): Promise<Doctor> {
  const response = await apiClient.post<Doctor>('/medicos', payload);
  return response.data;
}

export async function updateDoctor(
  id: string,
  payload: Omit<Doctor, 'id' | 'specialty'>,
): Promise<Doctor> {
  const response = await apiClient.put<Doctor>(`/medicos/${id}`, payload);
  return response.data;
}

export async function deleteDoctor(id: string): Promise<void> {
  await apiClient.delete(`/medicos/${id}`);
}

export async function listSpecialties(
  params: PaginationParams,
): Promise<PaginatedResult<Specialty>> {
  const response = await apiClient.get<PaginatedResult<Specialty>>('/especialidades', {
    params,
  });
  return response.data;
}

export async function getSpecialty(id: string): Promise<Specialty> {
  const response = await apiClient.get<Specialty>(`/especialidades/${id}`);
  return response.data;
}

export async function createSpecialty(
  payload: Omit<Specialty, 'id'>,
): Promise<Specialty> {
  const response = await apiClient.post<Specialty>('/especialidades', payload);
  return response.data;
}

export async function updateSpecialty(
  id: string,
  payload: Omit<Specialty, 'id'>,
): Promise<Specialty> {
  const response = await apiClient.put<Specialty>(`/especialidades/${id}`, payload);
  return response.data;
}

export async function deleteSpecialty(id: string): Promise<void> {
  await apiClient.delete(`/especialidades/${id}`);
}
