# VisuAlg IDE on macOS

This folder contains the local macOS build output. The app uses the same source,
interpreter and tests as the Windows and Linux builds in the parent folder; it
does not duplicate the application.

## Build and run

On macOS, install Node.js and npm using a version supported by the locked
dependencies (Node.js 20.19+ or 22.12+). From the parent folder:

```sh
npm ci
npm test
npm run dist:mac
```

With Node.js 25, run the tests using
`NODE_OPTIONS=--no-webstorage npm test` to avoid its experimental Web Storage
conflicting with jsdom. The build produces a DMG and an app in `macos/release/`
for the build machine's architecture. Open the DMG and drag the app to
Applications. The local build is unsigned and not notarized; macOS Gatekeeper
may block it. For a trusted distribution, sign and notarize the app with your
own Apple Developer credentials using electron-builder.

The standard macOS shortcuts use Command instead of Ctrl. On keyboards where
the function keys control system features, hold Fn when using F5, F9 or F10.

## Verification and limitations

The shared automated tests exercise the interpreter and renderer, not the
original Windows-only VisuAlg product. They cannot establish feature parity
with that separate product, and tests run on macOS do not validate Windows
packaging or Windows-specific integration. For release validation, also run
the suite and build on Windows, and manually check opening and saving `.alg`
files, editing, running, debugging, workspaces and keyboard shortcuts on both
platforms. The original Windows application's source or a complete feature
specification is needed for a direct parity comparison.
