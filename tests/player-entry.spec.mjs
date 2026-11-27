import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
    await page.goto(new URL('../dist/jeepscore.html', import.meta.url).href);
});

test('confirming a bid validates the row and keeps the bid private', async ({ page }) => {
    await page.getByRole('button', { name: 'Add Player' }).click();
    const name = page.getByPlaceholder('Player name');
    const bid = page.getByPlaceholder('Bid');
    const confirm = page.getByRole('button', { name: 'Bid!' });
    const error = page.getByRole('alert');

    await name.fill('   ');
    await confirm.click();
    await expect(error).toHaveText('Enter a player name.');
    await name.fill(' Alex ');
    for (const invalid of ['', '-1', '2.9', '1e2', '9007199254740993']) {
        await bid.fill(invalid);
        await confirm.click();
        await expect(error).toContainText('bid');
        await expect(bid).toBeEditable();
        await expect(name).toBeEditable();
    }

    await bid.fill('0');
    await bid.press('Enter');
    await expect(name).toHaveValue('Alex');
    await expect(bid).toHaveAttribute('type', 'password');
    await expect(bid).toBeDisabled();
    await expect(error).toBeEmpty();
    await page.getByRole('button', { name: 'Start' }).click();
    const row = page.getByRole('row').filter({ hasText: 'Alex' });
    await expect(row.locator('.bid')).toHaveText('0');
});
