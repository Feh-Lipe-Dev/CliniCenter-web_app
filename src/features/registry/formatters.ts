export function formatCpf(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);

  if (digits.length <= 3) {
    return digits;
  }

  const firstGroup = digits.slice(0, 3);
  const secondGroup = digits.slice(3, 6);

  if (digits.length <= 6) {
    return `${firstGroup}.${secondGroup}`;
  }

  const thirdGroup = digits.slice(6, 9);

  if (digits.length <= 9) {
    return `${firstGroup}.${secondGroup}.${thirdGroup}`;
  }

  return `${firstGroup}.${secondGroup}.${thirdGroup}-${digits.slice(9)}`;
}
