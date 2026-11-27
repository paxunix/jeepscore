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

test('count changes update only the active label and stop at End', async ({ page }) => {
    await startGame(page, 'Alex');
    await startGame(page, 'Sam');
    const other = page.locator('.notcurrent input');
    const label = page.locator('.current .labelText');
    await other.check();
    await page.locator('.inccount').click();
    await expect(label).toContainText('1#');
    await expect(other).toBeChecked();
    await expect(page.locator('.notcurrent .labelText')).toContainText('0#');
    await page.locator('.deccount').click();
    await page.locator('.deccount').click();
    await expect(label).toContainText('0#');
    await expect(other).toBeChecked();
    await page.getByRole('button', { name: 'End' }).click();
    await page.locator('.counter').click();
    await expect(page.locator('.counter')).toHaveText('0');
    await expect(label).toContainText('0#');
});

test('history restores each game and clears the board for list and deleted links', async ({ page }) => {
    const first = await startGame(page, 'Alex');
    await page.locator('.counter').click();
    const second = await startGame(page, 'Sam');
    await page.locator('.notcurrent input').check();
    await page.getByRole('button', { name: 'Load' }).click();
    await expect(page).toHaveURL(first);
    await page.reload();
    await expect(page.locator('.counter')).toHaveText('1');
    await page.goBack();
    await expect(page).toHaveURL(second);
    await expect(page.locator('.scoreBoard .name').last()).toHaveText('Sam');
    await page.goBack();
    await expect(page.locator('.counter')).toHaveText('1');
    await page.goBack();
    await expect(page.locator('#currentGameSlot')).toBeEmpty();
    await expect(page.locator('.current')).toHaveCount(0);
    await page.goForward();
    await expect(page.locator('.counter')).toHaveText('1');
    await page.locator('.notcurrent input').check();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await page.goForward();
    await expect(page).toHaveURL(gameFile);
    await expect(page.locator('#currentGameSlot')).toBeEmpty();
    await expect(page.getByRole('checkbox')).toHaveCount(1);
});
