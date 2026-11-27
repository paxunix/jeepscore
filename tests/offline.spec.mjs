import { expect, test } from '@playwright/test';

test('a local game can count and resume offline', async ({ context, page }) => {
    await context.setOffline(true);
    const gameFile = new URL('../dist/jeepscore.html', import.meta.url);
    await page.goto(gameFile.href);
    await page.getByRole('button', { name: 'Add Player' }).click();
    await page.getByPlaceholder('Player name').fill('Alex');
    await page.getByPlaceholder('Bid').fill('3');
    await page.getByRole('button', { name: 'Bid!' }).click();
    await page.getByRole('button', { name: 'Start' }).click();

    const count = page.locator('.counter');
    await count.click();
    await expect(count).toHaveText('1');

    page.on('dialog', dialog => dialog.accept());
    await page.reload();
    await expect(count).toHaveText('1');
    await count.click();
    await expect(count).toHaveText('2');
});
