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
    await expect(label).toHaveCSS('white-space', 'pre-line');
    expect(await label.innerText()).toMatch(/\n1P 0#$/);
    await other.check();
    await page.locator('.inccount').click();
    expect(await label.innerText()).toMatch(/\n1P 1#$/);
    await expect(other).toBeChecked();
    await expect(page.locator('.notcurrent .labelText')).toContainText('0#');
    await page.locator('.deccount').click();
    await page.locator('.deccount').click();
    await expect(label).toContainText('0#');
    await expect(other).toBeChecked();
    await page.getByRole('button', { name: 'End' }).click();
    await expect(page.locator('.inccount')).toBeDisabled();
    await expect(page.locator('.counter')).toHaveText('0');
    await expect(label).toContainText('0#');
});

test('plus and minus keys count only while the game is active and focus is outside fields', async ({ page }) => {
    await startGame(page, 'Alex');
    await page.keyboard.press('+');
    await expect(page.locator('.counter')).toHaveText('1');
    await page.keyboard.press('-');
    await expect(page.locator('.counter')).toHaveText('0');
    await page.keyboard.press('-');
    await expect(page.locator('.counter')).toHaveText('0');

    await page.locator('#helpButton').focus();
    await page.keyboard.press('+');
    await expect(page.locator('.counter')).toHaveText('1');

    await page.getByRole('button', { name: 'End' }).click();
    await page.keyboard.press('+');
    await page.keyboard.press('-');
    await expect(page.locator('.counter')).toHaveText('1');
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
    await expect(page.locator('.scoreBoard .name').last()).toContainText('Sam');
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

async function failWrites(page) {
    await page.evaluate(() => {
        window.restoreWrites = Storage.prototype.setItem;
        Storage.prototype.setItem = () => { throw new DOMException('Full', 'QuotaExceededError'); };
    });
}

test('a failed count or End keeps the saved state and permits a retry', async ({ page }) => {
    await startGame(page, 'Alex');
    await failWrites(page);
    await page.locator('.counter').click();
    await expect(page.getByRole('alert')).toContainText('Count 1 was not saved');
    await expect(page.locator('.counter')).toHaveText('0');
    await expect(page.locator('.current .labelText')).toContainText('0#');
    await page.getByRole('button', { name: 'End' }).click();
    await expect(page.getByRole('button', { name: 'End' })).toBeEnabled();
    await page.evaluate(() => { Storage.prototype.setItem = window.restoreWrites; });
    await page.locator('.counter').click();
    await expect(page.locator('#storageMessage')).toBeHidden();
    await page.reload();
    await expect(page.locator('.counter')).toHaveText('1');
});

test('failed deletion and failed Start preserve the selection and roster', async ({ page }) => {
    const original = await startGame(page, 'Alex');
    await page.getByRole('checkbox').check();
    await failWrites(page);
    for (const name of ['Delete', 'Delete All']) {
        await page.getByRole('button', { name, exact: true }).click();
        await expect(page.getByRole('checkbox')).toBeChecked();
        await expect(page).toHaveURL(original);
    }
    await startGame(page, 'Sam');
    await expect(page.getByRole('button', { name: 'Start' })).toBeEnabled();
    await expect(page.getByPlaceholder('Player name')).toHaveValue('Sam');
    await expect(page).toHaveURL(original);
});

for (const invalid of ['{broken', '[]', '{"bad":{"players":[]}}']) {
    test('preserve unreadable storage: ' + invalid, async ({ page }) => {
        await page.evaluate(raw => localStorage.setItem('jeepscore-CurrentGames', raw), invalid);
        await page.reload();
        await expect(page.getByRole('alert')).toContainText('Cannot read saved games');
        await startGame(page, 'Alex');
        expect(await page.evaluate(() => localStorage.getItem('jeepscore-CurrentGames'))).toBe(invalid);
        await expect(page.getByRole('button', { name: 'Start' })).toBeEnabled();
    });
}

test('a blocked read preserves the game link for recovery', async ({ page }) => {
    const url = await startGame(page, 'Alex');
    await page.addInitScript(() => {
        Storage.prototype.getItem = () => { throw new DOMException('Blocked', 'SecurityError'); };
    });
    await page.reload();
    await expect(page.getByRole('alert')).toContainText('Cannot read saved games');
    await expect(page).toHaveURL(url);
});
