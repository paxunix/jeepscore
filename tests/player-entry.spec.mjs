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

test('Start requires every remaining player to confirm', async ({ page }) => {
    const start = page.getByRole('button', { name: 'Start' });
    const add = page.getByRole('button', { name: 'Add Player' });
    const entries = page.locator('.playerEntry');
    await expect(start).toBeDisabled();

    await add.click();
    await entries.first().getByPlaceholder('Player name').fill('Alex');
    await entries.first().getByPlaceholder('Bid').fill('12');
    await entries.first().getByRole('button', { name: 'Bid!' }).click();
    await expect(start).toBeEnabled();

    await add.click();
    await expect(start).toBeDisabled();
    await entries.last().locator('.playerDelete').click();
    await expect(start).toBeEnabled();

    await add.click();
    await entries.last().getByPlaceholder('Player name').fill('Sam');
    await entries.last().getByPlaceholder('Bid').fill('345');
    await expect(start).toBeDisabled();
    await entries.last().getByRole('button', { name: 'Bid!' }).click();
    await expect(start).toBeEnabled();

    await start.click();
    await expect(page.getByRole('row').filter({hasText: 'Alex'}).locator('.bid')).toHaveText('12');
    await expect(page.getByRole('row').filter({hasText: 'Sam'}).locator('.bid')).toHaveText('345');
    await expect(start).toBeDisabled();
});
