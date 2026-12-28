import { expect, test } from '@playwright/test';

test('flujo completo: explicación, ronda, laboratorio y panel de padres', async ({ page }) => {
  await page.goto('http://localhost:4173');

  await page.getByPlaceholder('Nombre del niño o la niña').fill('Mateo');
  await page.getByRole('button', { name: '¡Listo!' }).click();
  await expect(page.getByText('¡Hola, Mateo!')).toBeVisible();

  await page.locator('[data-c="contar"]').click();
  await expect(page.locator('#intro')).toBeVisible();
  await page.getByRole('button', { name: 'Saltar' }).click();

  for (let i = 0; i < 8; i++) {
    await page.locator('#opts button').first().click();
    const tryAgain = page.getByText('¡Casi! Mira bien, cambiamos las opciones');
    if (await tryAgain.isVisible({ timeout: 400 }).catch(() => false)) {
      await page.waitForTimeout(1000);
      await page.locator('#opts button').first().click();
    }
    await page.waitForTimeout(3100);
  }

  await expect(page.locator('#result')).toBeVisible();
  await page.getByRole('button', { name: 'Elegir otro juego' }).click();

  await page.locator('[data-c="lab"]').click();
  await page.getByRole('button', { name: 'Saltar' }).click();
  await page.getByRole('button', { name: 'rojo' }).click();
  await page.getByRole('button', { name: 'amarillo' }).click();
  await expect(page.getByText('Rojo + amarillo = naranja')).toBeVisible();
  await page.getByRole('button', { name: '← Salir' }).click();

  await page.getByRole('button', { name: 'Padres' }).click();
  const qText = await page.locator('#gateTitle').locator('..').innerText();
  const match = qText.match(/(\d+)\s*×\s*(\d+)/);
  expect(match).not.toBeNull();
  await page.getByLabel('Respuesta').fill(String(Number(match![1]) * Number(match![2])));
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByText('Avance de Mateo')).toBeVisible();
});
