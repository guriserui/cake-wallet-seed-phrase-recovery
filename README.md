# cake-wallet

Cake Wallet Seed Phrase Recovery is an offline toolkit for seed phrase workflows. It provides recovery checks, BIP39 format validation, and batch scanning of local wallet backups and keys.

The release focuses on predictable local operation: clear command-line controls, a small configuration surface, and output that is easy to inspect after a run.

## Download

| Platform | Archive | Link |
| --- | --- | --- |
| Windows | zip | [Download](../../releases/latest/download/cake-wallet-win-x64.zip) |
| macOS | zip | [Download](../../releases/latest/download/cake-wallet-macos-universal.zip) |
| Linux | tar.gz | [Download](../../releases/latest/download/cake-wallet-linux-x86_64.tar.gz) |

Pick the archive that matches your operating system and unpack it into a local folder. The same feature set is available on all three platforms.

## Preview

<img src="assets/cake-wallet-windows-b9347e.jpg" width="760" alt="cake-wallet interface view">

The main workspace shows the current task, selected input, and status messages for a local run. Use it to confirm the job before inspecting detailed output.

## Features

- Check seed phrase backups for BIP39 formatting issues.
- Scan batches of local wallet backups and key files.
- Run offline recovery checks without network access.
- Produce readable summaries for each processed input.
- Plain terminal output that works in local scripts.
- Offline-safe defaults with no hidden network dependency.
- Local configuration keeps each run reproducible.
- Readable summaries support quick verification.
- The same binary is available across desktop platforms.

## Getting Started

1. Download and extract the archive for your platform.
2. Open a terminal in the extracted folder.
3. Launch `cake-wallet` with your local input or configuration path.
4. Review the status summary and saved output.
5. Consult [docs/quickstart.md](docs/quickstart.md) for a longer example.

A typical run stays inside the selected working directory. Keep inputs and outputs in separate folders so repeated runs remain easy to compare.

## Screenshots

| Runtime | Output |
| --- | --- |
| <img src="assets/cake-wallet-linux-5d31fe.webp" width="360" alt="cake-wallet execution preview"> | <img src="assets/cake-wallet-macos-4b3e5d.webp" width="360" alt="cake-wallet execution preview"> |
| <img src="assets/cake-wallet-view1-574bf3.jpg" width="360" alt="cake-wallet console log"> |  |

The gallery shows the remaining platform views and the result screen produced by a completed run.

## Limitations

- Reads only local backups and supplied text inputs.
- Format validation does not prove wallet ownership.
- Keep recovered material in protected local storage.
- Inputs and outputs stay on the local machine.
- Review generated files before sharing or archiving them.
- Released under the MIT License; see [LICENSE](LICENSE).
