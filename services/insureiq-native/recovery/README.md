# Original InsureIQ source recovery

`insureiq-original-a770a49.zip` preserves the 433 source files recovered through the authorized read-only source interface for user-owned application `6ae799f05cb5944c6a12fce7`.

- Pinned source commit: `a770a49f23c78a3105f6a779a68809f7fdd20ceb`
- Source bytes: 2,415,736
- Archive bytes: 826,253
- Archive SHA-256: `f9edae2c5674344af4d83660ebb2d0b1b8450bfd935fef76cda0fcc52c07fe4c`
- Every file was verified against its per-file SHA-256 in `source-recovery-manifest.json` before removal of the legacy backend and tests from the native working tree.

The archive contains the original frontend, backend functions, shared source, package lock, documentation, tests and original project instructions. It is a recovery reference, not executable native deployment code. Do not build, import or deploy its retired runtime adapters into the native application.

No customer records, environment files, credential values, private recovery keys or dependency directories were exported. Secret-pattern screening ran on the allowed source files before export. This source archive is not a copy of the separately encrypted historical disaster-recovery data package and does not imply that historical records or encrypted vault contents were restored.

The native UI's original branding images were recovered separately into `public/assets`. Google Fonts used by the original stylesheet are self-hosted with their OFL licenses under `public/assets/fonts`. Those externally referenced assets are not part of the pinned Git source archive.

To verify without extracting:

```sh
sha256sum recovery/insureiq-original-a770a49.zip
```

For a restoration, compare every extracted member to the adjacent manifest and use a separate directory. Never overwrite native code or import recovered application records without the appropriate migration and tenant verification.
