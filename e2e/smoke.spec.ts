import { expect, test } from '@playwright/test';

test.describe('スモークテスト（フェーズA: 最小E2E）', () => {
  test('起動時にコンソールエラーが無い', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      // Reactの既知のDOMネスト警告（本アプリの機能とは無関係）は対象外とする。
      if (msg.type() === 'error' && !msg.text().includes('validateDOMNesting')) {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(consoleErrors, consoleErrors.join('\n')).toHaveLength(0);
  });

  test('雰囲気タグで生成→4タブ切替→ドラム/ベース/対旋律生成ができる', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '生成する' }).click();
    await expect(page.getByText('生成されたコード進行')).toBeVisible();

    // 4タブ切替
    await page.getByRole('button', { name: 'パート・フレーズ', exact: true }).click();
    await expect(page.getByText('当たり音カンペでフレーズ調整')).toBeVisible();
    await page.getByRole('button', { name: 'バランス診断', exact: true }).click();
    await expect(page.getByText('バランス診断').first()).toBeVisible();
    await page.getByRole('button', { name: 'DAW連携・用語辞典', exact: true }).click();
    await expect(page.getByText('MIDI書き出し').first()).toBeVisible();
    await page.getByRole('button', { name: '構成・土台', exact: true }).click();
    await expect(page.getByText('生成されたコード進行')).toBeVisible();

    // ドラム/ベース/対旋律生成（パート・フレーズタブで）
    await page.getByRole('button', { name: 'パート・フレーズ', exact: true }).click();
    // 生成後はボタンの文言が「再生成」に変わるので、それで生成されたことを確かめる
    await page.getByRole('button', { name: 'ドラムを生成する', exact: true }).click();
    await expect(page.getByRole('button', { name: 'ドラムを再生成する', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'ベースラインを生成', exact: true }).click();
    await expect(page.getByRole('button', { name: 'ベースラインを再生成', exact: true })).toBeVisible();
    // 対旋律はメロディを打ち込むまで押せない仕様
    await expect(page.getByRole('button', { name: '対旋律を生成', exact: true })).toBeDisabled();
  });

  test('リロード後にlocalStorageから直前の楽曲データが復元される', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '生成する' }).click();
    await expect(page.getByText('生成されたコード進行')).toBeVisible();

    // 自動保存のデバウンス(400ms)を待つ。
    await page.waitForTimeout(800);
    await page.reload();
    await page.waitForLoadState('networkidle');

    await page.getByRole('button', { name: 'パート・フレーズ', exact: true }).click();
    await expect(page.getByText('当たり音カンペでフレーズ調整')).toBeVisible();
  });

  test('MIDI書き出しボタンで.midダウンロードが発火する', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '生成する' }).click();
    await expect(page.getByText('生成されたコード進行')).toBeVisible();

    await page.getByRole('button', { name: 'DAW連携・用語辞典', exact: true }).click();
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'MIDIファイルをダウンロード' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.mid$/);
  });
});
