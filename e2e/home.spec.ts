import { expect, test } from '@playwright/test';

test('홈 화면에 타이틀이 노출된다', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
