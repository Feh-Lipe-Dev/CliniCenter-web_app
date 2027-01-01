import { describe, expect, it } from 'vitest';
import { formatCpf } from './formatters';

describe('formatação do CPF', () => {
  it('aplica a máscara progressivamente conforme os dígitos são digitados', () => {
    expect(formatCpf('123')).toBe('123');
    expect(formatCpf('1234')).toBe('123.4');
    expect(formatCpf('1234567')).toBe('123.456.7');
    expect(formatCpf('1234567890')).toBe('123.456.789-0');
    expect(formatCpf('12345678901')).toBe('123.456.789-01');
  });

  it('normaliza entrada já pontuada, caracteres não numéricos e limita a 11 dígitos', () => {
    expect(formatCpf('529.982.247-25')).toBe('529.982.247-25');
    expect(formatCpf('529a98224725-999')).toBe('529.982.247-25');
  });
});
