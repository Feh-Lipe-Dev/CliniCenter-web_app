import { expect, test } from '@playwright/test';

test('exibe o formulário de acesso e a opção de cadastro', async ({ page }) => {
  await page.goto('/login');

  await expect(page.getByRole('heading', { name: 'Acessar sua conta' })).toBeVisible();
  await expect(page.getByLabel('E-mail')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Senha' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Mostrar senha' })).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Criar conta de atendente' }),
  ).toBeVisible();
});
