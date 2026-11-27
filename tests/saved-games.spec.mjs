import { expect, test } from '@playwright/test';

const gameFile = new URL('../dist/jeepscore.html', import.meta.url).href;

async function startGame(page, name) {
    await page.getByRole('button', { name: 'Add Player' }).click();
    await page.getByPlaceholder('Player name').fill(name);
    await page.getByPlaceholder('Bid').fill('1');
    await page.getByRole('button', { name: 'Bid!' }).click();
    await page.getByRole('button', { name: 'Start' }).click();
    return page.url();
}

test.beforeEach(async ({ page }) => {
    await page.goto(gameFile);
    page.on('dialog', dialog => dialog.accept());
});

for (const loaded of [true, false]) {
    test('delete two games in one write with a loaded game: ' + loaded, async ({ page }) => {
        await startGame(page, 'Alex');
        await startGame(page, 'Sam');
        if (!loaded) {
            await page.goto(gameFile);
            await page.reload();
            await expect(page.locator("#currentGameSlot")).toBeEmpty();
        }
        const boxes = page.getByRole('checkbox');
        await boxes.first().check();
        await boxes.last().check();
        await page.evaluate(() => {
            window.writes = 0;
            const write = Storage.prototype.setItem;
            Storage.prototype.setItem = function (...args) {
                window.writes++;
                return write.apply(this, args);
            };
        });
        await page.getByRole('button', { name: 'Delete', exact: true }).click();
        await expect(boxes).toHaveCount(0);
        await expect(page.locator('#currentGameSlot')).toBeEmpty();
        expect(await page.evaluate(() => window.writes)).toBe(1);
        await page.reload();
        await expect(boxes).toHaveCount(0);
    });
}

test('deleting another game keeps the current game playable', async ({ page }) => {
    await startGame(page, 'Alex');
    const current = await startGame(page, 'Sam');
    await page.locator('.notcurrent input').check();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(page).toHaveURL(current);
    await expect(page.getByRole('checkbox')).toHaveCount(1);
    await page.locator('.counter').click();
    await expect(page.locator('.counter')).toHaveText('1');
});
