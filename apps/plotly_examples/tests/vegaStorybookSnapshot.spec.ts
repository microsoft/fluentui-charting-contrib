import { test, expect } from '@playwright/test';
import { openVegaStorybookPreview } from './vegaStorybookSnapshot';

for (const source of [
  'iframe.html?id=stale&viewMode=story&version=10.6.0&globals=locale:en;storybook_fluentui-react-addon_theme:teams-dark;storybook_fluentui-react-addon_dir:rtl',
  'http://charts.test/charts/iframe.html?id=stale&viewMode=story&refId=charts&globals=locale:en;storybook_fluentui-react-addon_theme:teams-dark;storybook_fluentui-react-addon_dir:rtl',
]) {
  for (const theme of ['Web Light', 'Web Dark'] as const) {
    for (const mode of ['LTR', 'RTL'] as const) {
      test(`opens the Vega preview in ${theme} ${mode}: ${source}`, async ({ page }) => {
        await page.route('**/*', async route => {
          const url = new URL(route.request().url());
          if (url.pathname === '/manager') {
            await route.fulfill({
              contentType: 'text/html',
              body: `
                ${source.startsWith('http') ? '<iframe id="storybook-preview-iframe" src="/unused/iframe.html" style="display: none"></iframe>' : ''}
                <iframe ${source.startsWith('http') ? 'title="storybook-ref-charts"' : 'id="storybook-preview-iframe"'}
                  src="${source}" style="width: 806px; height: 600px; border: 0"></iframe>
                <div id="preview-loader" style="position: fixed; inset: 0; background: white">Loading forever</div>
              `,
            });
          } else {
            const globals = url.searchParams.get('globals') ?? '';
            const dark = globals.includes('storybook_fluentui-react-addon_theme:web-dark');
            const rtl = globals.includes('storybook_fluentui-react-addon_dir:rtl');
            await route.fulfill({
              contentType: 'text/html',
              body: `
                <div id="story--charts-vegadeclarativechart--default--primary-inner">
                  <div class="fui-FluentProvider" dir="${rtl ? 'rtl' : 'ltr'}"
                    style="background: ${dark ? '#292929' : '#ffffff'}"><svg width="600" height="400"></svg></div>
                </div>
              `,
            });
          }
        });
        await page.goto('http://storybook.test/manager');
        await expect(page.locator('#preview-loader')).toBeVisible();

        await openVegaStorybookPreview(page, 'charts-VegaDeclarativeChart--docs', theme, mode);

        const previewUrl = new URL(page.url());
        const originalUrl = new URL(source, 'http://storybook.test/manager');
        expect(previewUrl.origin).toBe(originalUrl.origin);
        expect(previewUrl.pathname).toBe(originalUrl.pathname);
        expect(previewUrl.searchParams.get('id')).toBe('charts-vegadeclarativechart--docs');
        expect(previewUrl.searchParams.get('viewMode')).toBe('docs');
        expect(previewUrl.searchParams.get('version')).toBe(originalUrl.searchParams.get('version'));
        expect(previewUrl.searchParams.get('refId')).toBe(originalUrl.searchParams.get('refId'));
        expect(previewUrl.searchParams.get('globals')).toBe(
          `locale:en;storybook_fluentui-react-addon_theme:${theme === 'Web Dark' ? 'web-dark' : 'web-light'};storybook_fluentui-react-addon_dir:${mode.toLowerCase()}`
        );
        expect(page.viewportSize()).toEqual({ width: 806, height: 600 });
        await expect(page.locator('iframe')).toHaveCount(0);
        await expect(page.locator('#preview-loader')).toHaveCount(0);
        const provider = page.locator('.fui-FluentProvider');
        await expect(provider).toHaveAttribute('dir', mode.toLowerCase());
        await expect(provider).toHaveCSS('direction', mode.toLowerCase());
        await expect(provider).toHaveCSS(
          'background-color', theme === 'Web Dark' ? 'rgb(41, 41, 41)' : 'rgb(255, 255, 255)'
        );
      });
    }
  }
}
