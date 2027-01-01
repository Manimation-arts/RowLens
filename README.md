# RowLens

Compare two CSV exports in your browser. Match records by a unique column to see what changed, even if someone sorted the spreadsheet differently.

## Quick start

1. Download and extract this repository. Open **index.html** in a modern desktop browser. Keep app.js and compare.js beside it.
2. Click **Try sample data**. The example inventory has one added product, one removed, two changed and one unchanged. The canvas tote's stock fell from 18 to 14 and its price dropped from 12 to 10.
3. Choose your own before and after files, select a unique key such as SKU, then click **Compare files**.
4. Filter the results or download the full JSON report. Counts represent records. Each table row represents one field. Added and removed records show every field.

No installation, server, analytics or network requests. Exported reports contain the changed data, so handle them like your input files.

## Input rules and limits

- Use UTF-8 comma-separated files with identical sets of unique, nonblank column names. Column and record order may differ.
- Keys must be nonblank and unique in each file. A changed key appears as a removal and an addition.
- Values are exact strings. Spaces, case and leading zeros matter. Blank lines are skipped. Use double quotes around multiline fields or values containing commas, doubling any literal double quotes.
- The table previews up to 500 field changes per filter. An em dash represents a missing value and (empty) represents an empty string. JSON distinguishes null from empty strings.
- Both files and the entire report are held in memory. Start with small files. Excel workbooks and semicolon delimiters are unsupported.

## Contributing

Run `node --test compare.test.js` with Node.js 24. No packages are required. For interface changes, also try the example files in a browser and check the Changed filter shows three fields. Please use synthetic records in bug reports.

Useful first contributions include keyboard accessibility testing, support for tab-separated files and tests for additional CSV edge cases.

## License

MIT. See LICENSE.
