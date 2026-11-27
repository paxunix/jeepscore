import { expect, test } from '@playwright/test';

test.use({ isMobile: true, hasTouch: true });

async function checkPageWidth(page) {
    const overflow = await page.evaluate(() =>
        document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
}

for (const viewport of [{ width: 360, height: 800 }, { width: 800, height: 360 }]) {
    for (const scale of [100, 200]) {
        test(`mobile game at ${viewport.width}px with ${scale}% text`, async ({ page }) => {
            await page.setViewportSize(viewport);
            await page.goto(new URL('../dist/jeepscore.html', import.meta.url).href);
            await page.addStyleTag({ content: `html { font-size: ${scale}% }` });
            for (const [name, bid] of [['AlexandriaSmith', '1'], ['Sam', '7'], ['Jo', '3']]) {
                await page.getByRole('button', { name: 'Add Player' }).tap();
                const row = page.locator('.playerEntry').last();
                await row.getByPlaceholder('Player name').fill(name);
                await row.getByPlaceholder('Bid').fill(bid);
                await checkPageWidth(page);
                await row.getByRole('button', { name: 'Bid!' }).tap();
            }

            await page.getByRole('button', { name: 'Start' }).tap();
            const title = 'WeekendWranglerCount'.repeat(5);
            page.once('dialog', dialog => dialog.accept(title));
            await page.getByRole('button', { name: 'Rename' }).tap();
            await expect(page.locator('.labelText')).toContainText(title);
            await checkPageWidth(page);
            const table = await page.locator('.scoreBoard').boundingBox();
            const rule = await page.locator('.scoreBoard + .scoreMethod').boundingBox();
            expect(rule.x).toBeCloseTo(table.x, 0);
            expect(rule.y).toBeGreaterThanOrEqual(table.y + table.height);
            const help = page.getByRole('button', { name: 'Help' });
            await expect(help).toHaveCount(1);
            const helpBox = await help.boundingBox();
            const headerBox = await page.getByRole('banner').boundingBox();
            expect(helpBox.x + helpBox.width).toBeCloseTo(headerBox.x + headerBox.width, 0);
            expect(helpBox.y + helpBox.height).toBeLessThanOrEqual(headerBox.y + headerBox.height);
            expect(helpBox.height).toBeGreaterThanOrEqual(48);
            const add = page.getByRole('button', { name: /Increase count/ });
            const subtract = page.getByRole('button', { name: 'Decrease count' });
            const plus = add.getByText('+', { exact: true });
            await expect(subtract).toHaveText('−');
            const plusBox = await plus.boundingBox();
            const countBox = await page.locator('.counter').boundingBox();
            expect(plusBox.y + plusBox.height).toBeLessThanOrEqual(countBox.y);
            const addBox = await add.boundingBox();
            const subtractBox = await subtract.boundingBox();
            expect(plusBox.width).toBeCloseTo(subtractBox.width, 0);
            expect(plusBox.height).toBeCloseTo(subtractBox.height, 0);
            expect(plusBox.x).toBeCloseTo(subtractBox.x, 0);
            expect(addBox.height).toBeGreaterThanOrEqual(48);
            expect(subtractBox.height).toBeGreaterThanOrEqual(48);
            expect(subtractBox.y - addBox.y - addBox.height).toBeGreaterThanOrEqual(12);
            await page.locator('.counter').tap();
            await expect(page.locator('.counter')).toHaveText('1');
            await plus.tap();
            await expect(page.locator('.counter')).toHaveText('2');
            await subtract.tap();
            await expect(page.locator('.counter')).toHaveText('1');
            await expect(page.locator('td.name')).toHaveText(['AlexandriaSmith', 'Jo', 'Sam']);

            page.once('dialog', dialog => dialog.accept());
            await page.getByRole('button', { name: 'End' }).tap();
            await expect(page.locator('.result')).toContainText('AlexandriaSmith');
            await checkPageWidth(page);
        });
    }
}
