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
    await expect(current.locator(".result")).toHaveText("Winner: Alex");
    await page.reload();
    await expect(current.getByRole('button', { name: 'End' })).toBeDisabled();
    await expect(current.getByRole('combobox')).toHaveCount(0);
    await expect(current.locator('.ruleName')).toHaveText('Price Is Right');
});

async function openFinishedGame(page, rule, bids, count) {
    const id = '2025-01-01T00:00:00.000Z';
    const names = ['Alex', 'Sam', 'Jo', 'Lee'];
    const game = {
        id,
        startTime: id,
        endTime: '2025-01-01T01:00:00.000Z',
        count,
        scoreAlgorithm: rule,
        players: bids.map((bid, index) => ({
            data: { id: String(index), name: names[index], bid }
        }))
    };
    await page.addInitScript(saved => {
        localStorage.setItem('jeepscore-CurrentGames', JSON.stringify({ [saved.id]: saved }));
    }, game);
    await page.goto(gameFile.href + '#' + id);
}

test('an older finished game uses the rounded-down Spread Split ranges', async ({ page }) => {
    await openFinishedGame(page, 'SPREAD_SPLIT', [10, 13], 12);
    await expect(page.locator('.counter')).toHaveText('12');
    await expect(page.locator('.ruleName')).toHaveText('Spread Split');
    await expect(page.locator('.scoreBoard .win .name')).toContainText(['Sam']);
    const rows = page.locator('.scoreBoard tr');
    await expect(rows.nth(1).getByRole('cell')).toHaveText(['Alex', '9', '10', '11']);
    await expect(rows.nth(2).getByRole('cell')).toHaveText(['Sam', '12', '13', '14']);
});

test('Spread Split includes the upper endpoint and clamps the lower bound to zero', async ({ page }) => {
    await openFinishedGame(page, 'SPREAD_SPLIT', [0, 8], 4);
    const rows = page.locator('.scoreBoard .win');
    await expect(rows).toHaveCount(2);
    await expect(rows.first().getByRole('cell')).toHaveText(['Alex', '0', '0', '4']);
});

for (const rule of ['SPREAD_SPLIT', 'PRICE_IS_RIGHT']) {
    test(rule + ' names all winners when equal bids are exact', async ({ page }) => {
        await openFinishedGame(page, rule, [5, 5], 5);
        await expect(page.locator('.result')).toHaveText('Winners: Alex, Sam');
    });

    test(rule + ' reports no winning bid below equal bids', async ({ page }) => {
        await openFinishedGame(page, rule, [5, 5], 4);
        await expect(page.locator('.result')).toHaveText('No winning bid');
    });
}

test('Price Is Right awards only the highest eligible bids', async ({ page }) => {
    await openFinishedGame(page, 'PRICE_IS_RIGHT', [1, 5, 5, 9], 7);
    await expect(page.locator('.result')).toHaveText('Winners: Sam, Jo');
    const names = page.locator('td.name');
    await expect(names).toHaveText(['Alex', 'Jo', 'Lee', 'Sam']);
    await expect(names.first()).toHaveAccessibleName('Alex, Outbid');
});
