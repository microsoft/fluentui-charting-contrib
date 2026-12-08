# React Chart Application

This project is a React application that utilizes the `@fluentui/react-charting` package to render various plotly schema datasets.

## Project Structure

```
plotly_examples
├── public
│   ├── index.html          # Main HTML file for the React application
├── src
│   ├── components
│   │   └── DeclarativeChart.tsx  # Component for rendering charts
│   ├── data
│   │   └── parsed_data.json       # JSON data for charts
│   ├── App.tsx                # Main application component
│   ├── index.tsx              # Entry point of the application
├── package.json               # npm configuration file
├── tsconfig.json              # TypeScript configuration file
└── README.md                  # Documentation for the project
```

## Setup Instructions

1. **Clone the repository**:
   ```
   git clone <repository-url>
   cd plotly_examples
   ```

2. **Install dependencies**:
   ```
   npm install
   ```

3. **Run the application**:
   ```
   npm start
   ```

4. **Open your browser** and navigate to `http://localhost:3000` to view the application.

## Usage

The application displays charts based on the data defined in `src/data/parsed_data.json`. The `DeclarativeChart` component in `src/components/DeclarativeChart.tsx` processes this data and renders it using the Fluent UI Charting library.

## V9 Storybook snapshots

Run `npx playwright test tests/FluentUIv9ChartsSnapshotTests.spec.ts --config playwright-storybook-v9.config.ts`
from this directory. The configuration expects a Fluent UI checkout at
`../../../repo1` and starts its v9 public-docsite Storybook.

Each test reads the charts reference iframe's URL from the manager, then opens
that `iframe.html` URL directly in docs mode. This avoids a stuck manager loading
overlay without removing it, forcing clicks through it, or depending on the
manager/preview initialization handshake. The configured preview origin and URL
parameters are preserved, and the browser viewport matches the original iframe
dimensions to preserve responsive chart layouts.

The same docs examples render on the standalone preview. Theme and direction are
initialized using the Fluent addon globals in the preview URL, preserving other
globals. This is important because the toolbar's change events normally require
the manager to relay global updates. Tests verify the selected theme label, the
direction switch state, and the chart's FluentProvider `dir` attribute and
computed CSS direction before interacting with charts. The outer Storybook story
wrapper can remain LTR even when the provider and chart inside it are RTL.

Each test waits for the selected example to render before querying its controls.
Readiness is checked before and after each legend,
radio, slider, or switch interaction and before capturing screenshots. Any
loading wrapper in the page being tested must still disappear; waits time out
after 30 seconds rather than hiding or bypassing genuine preview loading failures.
Captures use Playwright's stable screenshot assertion with animations disabled,
keeping the existing snapshot names and 2% pixel-difference tolerance.
Each capture includes a one-second settling delay after readiness, followed by
another readiness check in case loading restarted during the delay. This adds
at least one second per screenshot to the test runtime.
Failed runs retain page screenshots. The snapshot-update workflow
uploads failure reports and does not commit snapshots if any test fails.

Run the standalone capture regression tests without a Storybook checkout using
`npx playwright test tests/storybookSnapshot.spec.ts --config playwright.config.ts`.
They cover direct-preview navigation with a permanently stuck manager, viewport
and URL preservation, chart-provider direction inside LTR docs chrome, rejection
of incorrectly rendered RTL charts, parent-manager loading overlays (including hidden spinners and
overlays appearing after setup or interactions), lazy iframe rendering, empty
stories, HTML-only legends, and chart animations that initially render a blank
frame.

### Vega declarative chart snapshots

The Vega suite covers all 25 built-in schemas from the VegaDeclarativeChart docs
in Web Light/Web Dark themes and LTR/RTL layouts (100 snapshots). It selects each
schema by name, verifies the built-in dropdown options, and captures only the
chart preview, including legends. "Show more" stays off so tests do not depend
on remote GitHub datasets. Tests wait for fonts before selecting a schema and
capturing its preview so chart labels are measured consistently.

The suite navigates to
`http://localhost:3000/?path=/docs/charts_charts-vegadeclarativechart--docs`.
The `charts_` prefix selects the charts reference in the composed public-docsite
Storybook used by CI. The preview story ID remains unprefixed. With that
Storybook running on port 3000, run from this directory:

```sh
npx playwright test tests/VegaDeclarativeChartV9SnapshotTests.spec.ts --config playwright.config.ts --workers 1
```

Theme and LTR/RTL direction are applied using the charts preview's Fluent addon
globals and verified against the rendered provider's background color and direction.
Tests also verify the docs preview's theme label and LTR/RTL switch state,
regardless of the server's origin. The hidden manager preview is ignored when
a charts reference iframe is active.

Vega-specific iframe navigation is isolated in `tests/vegaStorybookSnapshot.ts`.
The existing shared snapshot helpers and other specs are unchanged. Run the
Vega navigation regressions without a Storybook server using
`npx playwright test tests/vegaStorybookSnapshot.spec.ts --config playwright.config.ts`.

No `BASE_URL` environment variable is needed. Add `--update-snapshots`
to generate or intentionally update baselines on the target platform. Both the
standalone Storybook preview iframe and the charts reference iframe are supported.

The V9 Storybook coverage workflow (`testCoverage_v9storybook.yml`) runs the Vega
suite alongside the existing V9 chart snapshots, using the pipeline's local
Storybook server without an explicit `BASE_URL` environment variable. The snapshot-update workflow
(`update_v9_storybook_snapshots.yml`) includes the same suite with
`--update-snapshots` to generate Windows baselines. Run the snapshot-update
workflow and merge its generated baselines before expecting the new Vega
comparisons to pass on Windows; the checked-in macOS baselines are platform-specific.

## Developing with local version of react-charting package
1. Navigate to the local setup of `fluentui\packages\charts\react-charting`
2. Run `yarn link`
3. Navigate to `fluentui-charting-contrib\apps\plotly_examples` (this repo).
4. Run `yarn link @fluentui/react-charting`
5. Navigate back to `fluentui`
6. Delete `node_modules\react` and `node_modules\react-dom`
7. Run `npm link ..\fluentui-charting-contrib\apps\plotly_examples\node_modules\react --legacy-peer-deps` as per your path.
 Ignore any EINTEGRITY errors in this step. 
8. Run `npm link ..\fluentui-charting-contrib\apps\plotly_examples\node_modules\react-dom --legacy-peer-deps` as per your path.
Ignore any EINTEGRITY errors in this step. 
The local charting version is now linked.
You can develop the charts, debug and validate using the playwright tests locally.

## Steps to run functions for generating large data and locale based data in generate_plotly_schema.py

**Large data generation**
First run the functions **generate_visualization_scenarios()** and then **generate_visualization_schemas()**.
Then run **generate_detailed_visualization_schemas()** to get large data.

**Locale based data generation**
First run the function **generate_visualization_scenarios()**. Then run **generate_locale_visualization_schemas()**.

## Data set number mapping

**253 - 277** - Large Dataset
**278 - 302** - Locale based Dataset

## Map data to the chart types

This function **get_chart_type_from_image()** generates mapping of plotly chart data to the chart types available in fluent charts. Before running this, generate screenshots by running Playwright tests by changing the **getByTestId** in DeclarativeChart.spec.ts to **plotly-plot** which will take screenshots of the plotly charts only. These are then mapped to the charts available in our fluent charting library using the above function.
