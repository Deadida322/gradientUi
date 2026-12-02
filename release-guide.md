# Release guide

[Changelog](CHANGELOG.md) · [Core release notes](UPGRADE_NOTES.md) ·
[Documentation deployment](DEPLOYMENT.md)

Run **Release Package** from the repository's default branch after merging the
release PR. The workflow bumps one package, verifies it, pushes its version
commit and tag, publishes to npm, then creates the GitHub Release.

| Workflow package  | npm package                    | Git tag                  |
| ----------------- | ------------------------------ | ------------------------ |
| `core`            | `@gradient-ui/core`            | `vX.Y.Z`                 |
| `gradient-engine` | `@gradient-ui/gradient-engine` | `gradient-engine-vX.Y.Z` |
| `nuxt`            | `@gradient-ui/nuxt`            | `nuxt-vX.Y.Z`            |

## Prepare the release PR

Use Node 22 locally to match CI. The publish job uses Node 22.14.0 and
npm 11.5.1.

1. Compare the branch with the published release and update the changelog,
   upgrade notes, API docs and examples. Keep the package manifests at the
   published baseline so the workflow applies the version bump once.
2. Check npm versions and dist-tags. Update a consumer's minimum dependency
   when it uses a new API. Publish the dependency before its consumer.
3. Run the checks below. Confirm the docs build emits the new pages and that
   examples work with the package versions being released.

```bash
npm ci
npm run version:check
npm run test:release
npm exec -- playwright install --with-deps chromium
npm run release:ssr:check
npm run build:docs
```

Use `npm run version:sync` after editing manifests. It synchronizes the
lockfile metadata and leaves the manifest versions and ranges as set.

For changes to voice capture, playback, or morph, also run the focused checks.

```bash
npm exec -- vitest run --config vitest.unit.config.ts
npm exec -- vitest run --config vitest.gradient-engine.config.ts
npm run test:voice:browser
```

## Publish from GitHub Actions

1. Merge the release PR and wait for CI on the default branch.
2. Open **Actions → Release Package → Run workflow** and select the default
   branch. Set `package`, the version bump and the path to the release notes.
3. For a stable release, use `npm-tag: latest`. For a release candidate, use
   the appropriate pre-release bump with `prerelease-id: rc` and
   `npm-tag: rc`. Leave `resume-version` empty for a new version.
4. If the `npm-publish` environment requires approval, approve the publish
   job. Confirm that the expected npm version, dist-tag and GitHub Release
   exist after the run.

The workflow uses npm Trusted Publishing with GitHub OIDC. Each public npm
package needs a trusted publisher for `Deadida322/gradientUi`,
`release-package.yml`, and the `npm-publish` GitHub environment. The workflow
uses the repository token to push the version commit and tag to the default
branch. Branch protection must allow that push.

## Resume a failed release

If the workflow failed before pushing the release commit and tag, fix the
failure and dispatch it again as a new release. If the commit and tag already
exist, rerun the failed job or dispatch the workflow with the same package,
dist-tag and notes path and set `resume-version` to the tagged version. The
selected package manifest on the default branch must still match that tag.
The publisher skips a package version already in the registry.

## Planned release: core 1.4.0

The checked-in core manifest remains at the `1.3.0` baseline so the existing
workflow applies the minor version bump once. Gradient Engine remains `1.2.0`,
Nuxt remains `1.1.0` and the private Figma plugin remains `0.1.0`.
Their compatible dependency ranges are unchanged. This core release uses
existing engine APIs and needs no prerequisite package release.

1. Merge the release PR and wait for CI on the default branch.
2. Run **Release Package** with `package: core`, `version: minor`,
   `npm-tag: latest` and `upgrade-notes-path: UPGRADE_NOTES.md`.
   Leave `resume-version` empty for the first attempt.
3. Verify `v1.4.0`, the GitHub Release and `@gradient-ui/core@1.4.0` on npm.

If the release tag was already pushed before a failure, resume with
`resume-version: 1.4.0` as described above.

Nuxt reads component names from the installed core, including `GSkeleton`,
without needing a new module release. Historical release badges retain the
version in which each feature was introduced; new 1.4 features use the 1.4 badge.
