import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

export async function openVegaStorybookPreview(
  page: Page,
  storyId: string,
  theme: 'Web Light' | 'Web Dark',
  mode: 'LTR' | 'RTL'
) {
  const iframe = page.locator('iframe[title="storybook-ref-charts"]:visible, iframe#storybook-preview-iframe:visible');
  await expect(iframe).toBeVisible({ timeout: 30000 });
  await expect(iframe).toHaveAttribute('src', /(?:^|\/)iframe\.html(?:[?#]|$)/, { timeout: 30000 });
  const source = await iframe.getAttribute('src');
  if (!source) {
    throw new Error('The Vega Storybook iframe has no preview URL');
  }
  const previewUrl = new URL(source, page.url());
  previewUrl.searchParams.set('id', storyId.toLowerCase());
  previewUrl.searchParams.set('viewMode', 'docs');
  const themeKey = 'storybook_fluentui-react-addon_theme';
  const directionKey = 'storybook_fluentui-react-addon_dir';
  const globals = (previewUrl.searchParams.get('globals')?.split(';') ?? [])
    .filter(value => value && !value.startsWith(`${themeKey}:`) && !value.startsWith(`${directionKey}:`));
  globals.push(`${themeKey}:${theme === 'Web Dark' ? 'web-dark' : 'web-light'}`);
  globals.push(`${directionKey}:${mode.toLowerCase()}`);
  previewUrl.searchParams.set('globals', globals.join(';'));
  const viewport = await iframe.evaluate(element => ({
    width: element.clientWidth,
    height: element.clientHeight,
  }));
  await page.setViewportSize(viewport);
  await page.goto(previewUrl.href, { waitUntil: 'domcontentloaded' });
}
