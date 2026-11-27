import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';

test('download the original game and finish a trip offline', async ({ page, context }, testInfo) => {
    const html = await readFile(new URL('../dist/jeepscore.html', import.meta.url));
    const path = '/jeepscore/jeepscore.html';
    const server = createServer((request, response) => {
        if (request.url !== path) {
            response.writeHead(404).end();
            return;
        }
        response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html);
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const file = testInfo.outputPath('jeepscore.html');
    try {
        await page.goto(`http://127.0.0.1:${server.address().port}${path}`);
        const downloading = page.waitForEvent('download');
        await page.getByRole('link', { name: 'Download playable copy' }).click();
        const download = await downloading;
        expect(download.suggestedFilename()).toBe('jeepscore.html');
        await download.saveAs(file);
        expect((await readFile(file)).equals(html)).toBe(true);
    } finally {
        server.closeAllConnections();
        await new Promise(resolve => server.close(resolve));
    }

    await context.setOffline(true);
    const fileUrl = pathToFileURL(file).href;
    await page.goto(fileUrl);
    await expect(page.getByRole('link', { name: 'Download playable copy' })).toHaveCount(0);
    for (const [name, bid] of [['Alex', '0'], ['Sam', '2']]) {
        await page.getByRole('button', { name: 'Add Player' }).click();
        const row = page.locator('.playerEntry').last();
        await row.getByPlaceholder('Player name').fill(name);
        await row.getByPlaceholder('Bid').fill(bid);
        await row.getByRole('button', { name: 'Bid!' }).click();
    }
    await page.getByRole('button', { name: 'Start' }).click();
    await page.locator('.counter').click();
    await page.close();

    const reopened = await context.newPage();
    await reopened.goto(fileUrl);
    await reopened.getByRole('checkbox').check();
    await reopened.getByRole('button', { name: 'Load' }).click();
    await expect(reopened.locator('.counter')).toHaveText('1');
    await reopened.locator('.counter').click();
    reopened.on('dialog', dialog => dialog.accept());
    await reopened.getByRole('button', { name: 'End' }).click();
    await reopened.reload();
    await expect(reopened.locator('.counter')).toHaveText('2');
    await expect(reopened.locator('.result')).toHaveText('Winner: Sam');
    await reopened.locator('#currentGameSlot').getByRole('button', { name: 'Help' }).click();
    const help = reopened.getByRole('dialog', { name: 'How to play' });
    await expect(help).toContainText('Spread Split');
    await expect(help).toContainText('Price Is Right');
    await help.getByRole('button', { name: 'Close' }).click();
    await expect(help).toBeHidden();
    await expect(reopened.locator('.result')).toHaveText('Winner: Sam');
});
