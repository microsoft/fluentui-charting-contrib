import { test, expect } from '@playwright/test';
import { expectStoryDirection, expectStoryScreenshot, performStorybookAction, waitForStorybookReady } from './storybookSnapshot';
import { openVegaStorybookPreview } from './vegaStorybookSnapshot';

const chartTypes = [
  'AdCtrScatter',
  'AgeDistributionBar',
  'AirQualityHeatmap',
  'ApiResponseLine',
  'AreaMultiSeriesNoStack',
  'AreaSingleTozeroy',
  'AreaStackedTonexty',
  'Areachart',
  'AttendanceBar',
  'AttendanceHeatmap',
  'BandwidthStackedArea',
  'Barchart',
  'BiodiversityGrouped',
  'BmiScatter',
  'BudgetActualGrouped',
  'BugPriorityDonut',
  'CampaignPerformanceCombo',
  'CashflowCombo',
  'CategorySalesStacked',
  'ChannelDistributionDonut',
  'ClimateZonesScatter',
  'Co2EmissionsArea',
  'CodeCommitsCombo',
  'ConversionFunnel',
  'CourseEnrollmentDonut',
];

const storyId = 'charts-vegadeclarativechart--docs';
const storySelector = '#story--charts-vegadeclarativechart--default--primary-inner';

for (const theme of ['Web Light', 'Web Dark'] as const) {
  for (const mode of ['LTR', 'RTL'] as const) {
    test.describe(`Vega declarative charts - ${theme} - ${mode}`, () => {
      test.setTimeout(90000);

      test.beforeEach(async ({ page }) => {
        const baseUrl = process.env.BASE_URL;
        if (!baseUrl) {
          throw new Error('Set BASE_URL to the Storybook URL before running Vega snapshot tests.');
        }
        const url = new URL(baseUrl);
        url.searchParams.set('path', url.searchParams.get('path') || `/docs/${storyId}`);
        await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 60000 });
        await openVegaStorybookPreview(page, storyId, theme, mode);

        const example = page.locator(storySelector);
        await waitForStorybookReady(page, example);
        await expect(page.getByRole('button', { name: theme, exact: true })).toBeVisible();
        await expect(page.locator('[id^="dir-switch_r_"]')).toBeChecked({ checked: mode === 'RTL' });
        await expect(example.locator('.fui-FluentProvider').first()).toHaveCSS(
          'background-color', theme === 'Web Dark' ? 'rgb(41, 41, 41)' : 'rgb(255, 255, 255)'
        );
        await expectStoryDirection(example, mode);
        await expect(example.getByRole('switch', { name: 'Show few', exact: true })).not.toBeChecked();
        await expect(example.getByRole('combobox', { name: 'Category', exact: true })).toHaveText('All');
        await page.evaluate(() => document.fonts.ready);
      });

      for (const chartType of chartTypes) {
        test(`${chartType} snapshot`, async ({ page }) => {
          const example = page.locator(storySelector);
          const dropdown = example.getByRole('combobox', { name: 'Chart Type', exact: true });
          await performStorybookAction(example, async () => {
            await dropdown.click();
            const options = page.getByRole('listbox', { name: 'Chart Type', exact: true });
            await expect(options.getByRole('option')).toHaveText(chartTypes);
            await options.getByRole('option', { name: chartType, exact: true }).click();
          });
          await expect(dropdown).toHaveText(chartType);

          const chart = example.locator('.fui-Field').filter({
            has: page.getByText('Chart Preview', { exact: true }),
          }).locator(':scope > div');
          await expect(chart.locator('svg').first()).toBeVisible();
          await page.evaluate(() => document.fonts.ready);
          await expectStoryDirection(example, mode);
          await page.mouse.move(0, 0);
          await expectStoryScreenshot(chart, `vega-${chartType}-${theme}-${mode}.png`.replace(/\s+/g, '-').toLowerCase());
        });
      }
    });
  }
}
