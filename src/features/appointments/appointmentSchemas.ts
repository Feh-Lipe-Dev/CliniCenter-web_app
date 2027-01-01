import { z } from 'zod';

export const appointmentSchema = z.object({
  doctorId: z.uuid('Selecione um médico.'),
  patientId: z.uuid('Selecione um paciente.'),
  dateTime: z
    .string()
    .min(1, 'Informe a data e o horário da consulta.')
    .refine((value) => {
      const dateTime = new Date(value);
      return !Number.isNaN(dateTime.getTime()) && dateTime.getTime() > Date.now();
    }, 'A data e o horário devem ser futuros.'),
});

export type AppointmentFormValues = z.infer<typeof appointmentSchema>;
