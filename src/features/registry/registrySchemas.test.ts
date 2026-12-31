import { describe, expect, it } from 'vitest';
import { doctorSchema, patientSchema, specialtySchema } from './registrySchemas';

describe('validação dos cadastros clínicos', () => {
  it('aceita CPF válido com e sem pontuação e rejeita dígitos inválidos', () => {
    const patient = {
      name: 'Joana Exemplo',
      cpf: '529.982.247-25',
      birthDate: '1990-04-12',
      email: 'joana@example.com',
      phone: '',
    };

    expect(patientSchema.safeParse(patient).success).toBe(true);
    expect(patientSchema.safeParse({ ...patient, cpf: '11111111111' }).success).toBe(
      false,
    );
    expect(patientSchema.safeParse({ ...patient, cpf: '52998224724' }).success).toBe(
      false,
    );
    expect(patientSchema.safeParse({ ...patient, cpf: '529-982-247-25' }).success).toBe(
      false,
    );
  });

  it('rejeita data de nascimento futura', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const futureDate = [
      tomorrow.getFullYear(),
      String(tomorrow.getMonth() + 1).padStart(2, '0'),
      String(tomorrow.getDate()).padStart(2, '0'),
    ].join('-');

    expect(
      patientSchema.safeParse({
        name: 'Joana Exemplo',
        cpf: '52998224725',
        birthDate: futureDate,
        email: 'joana@example.com',
        phone: '',
      }).success,
    ).toBe(false);
  });

  it('exige CRM e especialidade para cadastrar médico', () => {
    expect(
      doctorSchema.safeParse({
        name: 'Dra. Exemplo',
        crm: '',
        email: 'medica@example.com',
        phone: '',
        specialtyId: '',
      }).success,
    ).toBe(false);
  });

  it('exige nome da especialidade e aceita descrição vazia', () => {
    expect(
      specialtySchema.safeParse({ name: 'Cardiologia', description: '' }).success,
    ).toBe(true);
    expect(specialtySchema.safeParse({ name: '', description: '' }).success).toBe(
      false,
    );
  });
});
