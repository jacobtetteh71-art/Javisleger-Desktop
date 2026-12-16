# JavisLedger Desktop

A Windows desktop version of JavisLedger, built with **Tauri 2**:

- **Rust** for the backend (memory-safe; saves the ledger with atomic writes),
- **TypeScript + React** for the interface (three layouts, three colour palettes).

## Run it on your computer

Install Node.js 20 or later and Rust (https://rustup.rs). Then:

    npm install
    npm run dev        # browser preview (data is kept in the browser)
    npm run tauri dev  # desktop window (data is kept in the app's folder)

## Tests

    npm run build      # type-check and build the interface
    npm test           # business-rule tests

## Windows installer

Every push to `main` runs the build on GitHub Actions. The **windows-installer** job
produces an MSI and an NSIS setup file. Download the artifact `JavisLedger-windows-installer`
from the workflow run.

## Data

The ledger is saved as one JSON file in the app's private data folder. Encryption with a
PIN, and the features of the existing JavisLeger web app (sales receipts, invoices, VAT
tracking, reports) are not yet ported. See the roadmap below.

## Roadmap

1. Port sales receipts and invoices with the barcode.
2. Port VAT tracking and reports.
3. Encrypt the ledger file with a PIN (Rust `aes-gcm` and `argon2`).
4. Code signing for the Windows installer.
