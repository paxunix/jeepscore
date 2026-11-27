import { expect, test } from '@playwright/test';

const gameFile = new URL('../dist/jeepscore.html', import.meta.url);

test('Start locks the rule for play, reload, and the finished game', async ({ page }) => {
    await page.goto(gameFile.href);
    const selector = page.getByRole('combobox', { name: 'Scoring' });
    await expect(selector).toHaveValue('SPREAD_SPLIT');
    await selector.selectOption({ label: 'Price Is Right' });
    await page.getByRole('button', { name: 'Add Player' }).click();
    await page.getByPlaceholder('Player name').fill('Alex');
    await page.getByPlaceholder('Bid').fill('0');
    await page.getByRole('button', { name: 'Bid!' }).click();
    await page.getByRole('button', { name: 'Start' }).click();

    const current = page.locator('#currentGameSlot');
    await expect(selector).toHaveValue('SPREAD_SPLIT');
    await expect(current.getByRole('combobox')).toHaveCount(0);
    await expect(current.locator('.ruleName')).toHaveText('Price Is Right');
    await page.reload();
    await expect(current.locator('.ruleName')).toHaveText('Price Is Right');
    page.on('dialog', dialog => dialog.accept());
    await current.getByRole('button', { name: 'End' }).click();
    await page.reload();
    await expect(current.getByRole('button', { name: 'End' })).toBeDisabled();
    await expect(current.getByRole('combobox')).toHaveCount(0);
    await expect(current.locator('.ruleName')).toHaveText('Price Is Right');
});
