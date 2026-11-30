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

## Planned release: core 1.3.0

The published baselines are core `1.2.0`, gradient-engine `1.1.0` and Nuxt
`1.1.0`. Core 1.3.0 uses `createGradientMorphController` from the next engine
release.

1. On the default branch, run **Release Package** with
   `package: gradient-engine`, `version: minor`, `npm-tag: latest` and
   `upgrade-notes-path: packages/gradient-engine/RELEASE_NOTES.md`.
   Verify `gradient-engine-v1.2.0` and its npm version.
2. In a follow-up PR, set the root `@gradient-ui/gradient-engine` dependency
   to `^1.2.0`, run `npm run version:sync` and `npm run version:check`,
   and merge after CI. The checked-out engine workspace is now `1.2.0`.
3. Run **Release Package** with `package: core`, `version: minor`,
   `npm-tag: latest` and `upgrade-notes-path: UPGRADE_NOTES.md`.
   Verify `v1.3.0` and its npm version.

Nuxt 1.1.0 reads component names from the installed core, so the voice
components are available without a Nuxt release. The Figma plugin is private
and follows its own packaging process.
