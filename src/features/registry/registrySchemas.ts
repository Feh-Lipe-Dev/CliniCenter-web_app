import { z } from 'zod';

function isValidCpf(value: string): boolean {
  const hasAllowedFormat =
    /^\d{11}$/.test(value) || /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(value);

  if (!hasAllowedFormat) {
    return false;
  }

  const digits = value.replace(/\D/g, '');

  if (!/^\d{11}$/.test(digits) || /^(\d)\1{10}$/.test(digits)) {
    return false;
  }

  const calculateDigit = (length: number): number => {
    const sum = digits
      .slice(0, length)
      .split('')
      .reduce((total, digit, index) => total + Number(digit) * (length + 1 - index), 0);
    const remainder = (sum * 10) % 11;
    return remainder === 10 ? 0 : remainder;
  };

  return (
    calculateDigit(9) === Number(digits[9]) && calculateDigit(10) === Number(digits[10])
  );
}

function localDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const patientSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome do paciente.'),
  cpf: z.string().trim().refine(isValidCpf, 'Informe um CPF válido.'),
  birthDate: z.iso
    .date('Informe uma data válida.')
    .refine((value) => value <= localDateString(new Date()), {
      message: 'A data de nascimento não pode ser futura.',
    }),
  email: z.email('Informe um e-mail válido.'),
  phone: z.string(),
});

export const doctorSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome do médico.'),
  crm: z.string().trim().min(1, 'Informe o CRM.'),
  email: z.email('Informe um e-mail válido.'),
  phone: z.string(),
  specialtyId: z.string().min(1, 'Selecione uma especialidade.'),
});

export const specialtySchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome da especialidade.'),
  description: z.string(),
});

export type PatientFormValues = z.infer<typeof patientSchema>;
export type DoctorFormValues = z.infer<typeof doctorSchema>;
export type SpecialtyFormValues = z.infer<typeof specialtySchema>;
