import assert from 'node:assert/strict';
import console from 'node:console';
import process from 'node:process';
import { makeVoiceTestAudio } from './fixtures/voice-audio.mjs';
import { Buffer } from 'node:buffer';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { chromium } from 'playwright';
// Serve the built browser modules directly, without a dev-server optimizer.
const root = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const server = createServer(async (request, response) => {
	try {
		const pathname = decodeURIComponent(
			new URL(request.url, 'http://localhost').pathname
		);
		if (pathname === '/voice-test.wav') {
			const audio = Buffer.from(makeVoiceTestAudio());
			const range = /bytes=(\d+)-(\d*)/.exec(request.headers.range ?? '');
			const from = range ? Number(range[1]) : 0;
			const to = range?.[2]
				? Math.min(audio.length - 1, Number(range[2]))
				: audio.length - 1;
			const body = audio.subarray(from, to + 1);
			response.writeHead(range ? 206 : 200, {
				'Content-Type': 'audio/wav',
				'Content-Length': body.length,
				'Accept-Ranges': 'bytes',
				...(range
					? { 'Content-Range': `bytes ${from}-${to}/${audio.length}` }
					: {})
			});
			response.end(body);
			return;
		}

		const path = resolve(root, '.' + pathname);
		if (
			!path.startsWith(root + sep) ||
			![
				'/dist/',
				'/node_modules/',
				'/packages/gradient-engine/dist/',
				'/tests/browser/fixtures/'
			].some((prefix) => pathname.startsWith(prefix))
		) {
			response.writeHead(404).end();
			return;
		}
		const body = await readFile(path);
		const type =
			{
				'.html': 'text/html',
				'.js': 'text/javascript',
				'.mjs': 'text/javascript',
				'.css': 'text/css',
				'.woff2': 'font/woff2',
				'.woff': 'font/woff',
				'.ttf': 'font/ttf'
			}[extname(path)] ?? 'application/octet-stream';
		response.writeHead(200, { 'Content-Type': type });
		response.end(body);
	} catch {
		response.writeHead(404).end();
	}
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}/`;
let browser;
try {
	browser = await chromium.launch({
		args: [
			'--mute-audio',
			'--use-fake-ui-for-media-stream',
			'--use-fake-device-for-media-stream'
		]
	});
	const page = await browser.newPage({
		viewport: { width: 390, height: 800 }
	});
	const failures = [];
	page.on('pageerror', (error) => {
		failures.push(error.message);
		console.error(error.message);
	});

	await page.goto(new URL('tests/browser/fixtures/voice.html', origin).href);
	const composer = page.locator('.g-voice-composer');
	const sample = page.locator('#sample');
	await composer
		.getByRole('button', { name: 'Record voice message', exact: true })
		.waitFor();
	const initial = await composer.boundingBox();
	await composer
		.getByRole('button', { name: 'Record voice message', exact: true })
		.click();
	await page.mouse.move(380, 790);
	await composer
		.getByRole('button', { name: 'Stop recording', exact: true })
		.waitFor();
	await composer
		.locator('.g-voice-waveform line')
		.first()
		.waitFor({ state: 'attached' });
	const track = await composer.locator('.g-voice-waveform').boundingBox();
	assert.equal(
		await composer
			.locator('.g-voice-recorder__time')
			.evaluate((n) => getComputedStyle(n).fontSize),
		'12px'
	);
	await composer
		.getByRole('button', { name: 'Stop recording', exact: true })
		.click();
	const play = composer.getByRole('button', {
		name: 'Play voice message',
		exact: true
	});
	await play.waitFor();
	await page.waitForFunction(() =>
		window.voiceTest.tracks.every((track) => track.readyState === 'ended')
	);
	assert.equal(
		await play.evaluate((n) => document.activeElement === n),
		true
	);
	const preview = await composer.boundingBox(),
		previewTrack = await composer
			.locator('.g-voice-waveform')
			.boundingBox();
	assert.ok(
		Math.abs(initial.width - preview.width) < 1 &&
			Math.abs(initial.height - preview.height) < 1,
		`Stable row dimensions: ${JSON.stringify({ initial, preview, track, previewTrack })}`
	);
	assert.ok(
		Math.abs(track.width - previewTrack.width) < 1,
		`Stable waveform width: ${JSON.stringify({ track, previewTrack })}`
	);
	await page.evaluate(() => window.voiceTest.lock(true));
	assert.equal(await play.isDisabled(), true);
	await page.evaluate(() => window.voiceTest.lock(false));
	await composer
		.getByRole('button', { name: 'Delete recording', exact: true })
		.click();
	assert.equal(
		await composer
			.getByRole('button', { name: 'Record voice message', exact: true })
			.evaluate((n) => document.activeElement === n),
		true
	);
	await page.evaluate(() => window.voiceTest.deny(true));
	await composer
		.getByRole('button', { name: 'Record voice message', exact: true })
		.click();
	await composer.getByRole('alert').waitFor();
	assert.ok(
		await page.evaluate(() =>
			window.voiceTest.errors.includes('permission-denied')
		)
	);
	await page.evaluate(() => window.voiceTest.deny(false));
	await composer
		.getByRole('button', { name: 'Record voice message', exact: true })
		.click();
	await composer
		.getByRole('button', { name: 'Stop recording', exact: true })
		.waitFor();
	await composer
		.getByRole('button', { name: 'Cancel recording', exact: true })
		.click();
	await page.waitForFunction(() =>
		window.voiceTest.tracks.every((track) => track.readyState === 'ended')
	);
	await composer
		.getByRole('button', { name: 'Record voice message', exact: true })
		.click();
	await composer
		.getByRole('button', { name: 'Stop recording', exact: true })
		.waitFor();
	await composer
		.locator('.g-voice-waveform line')
		.first()
		.waitFor({ state: 'attached' });
	await composer
		.getByRole('button', { name: 'Stop recording', exact: true })
		.click();
	await page.evaluate(() => window.voiceTest.retain(true));
	await composer
		.getByRole('button', { name: 'Send voice message', exact: true })
		.click();
	assert.equal(await page.evaluate(() => window.voiceTest.sent.length), 1);
	assert.equal(
		await composer
			.getByRole('button', { name: 'Play voice message', exact: true })
			.count(),
		1,
		'Send preserves the draft until the application accepts it'
	);
	await page.evaluate(() => window.voiceTest.lock(true));
	assert.equal(
		await composer
			.getByRole('button', { name: 'Send voice message', exact: true })
			.isDisabled(),
		true
	);
	await page.evaluate(() => {
		window.voiceTest.lock(false);
		window.voiceTest.clear();
	});

	await composer
		.getByRole('button', { name: 'Record voice message', exact: true })
		.waitFor();

	await page.waitForFunction(() => window.voiceTest.waveforms.length === 1);
	assert.ok(
		await page.evaluate(
			() =>
				window.voiceTest.waveforms[0].length === 90 &&
				window.voiceTest.waveforms[0].some((value) => value > 0.1)
		),
		'Automatic waveform from a server URL'
	);
	assert.equal(
		await page.evaluate(() => window.voiceTest.waveformFetches),
		1
	);
	await page.evaluate(() => window.voiceTest.duplicate());
	await page.waitForFunction(() => window.voiceTest.waveforms.length === 2);
	assert.equal(
		await page.evaluate(() => window.voiceTest.waveformFetches),
		1,
		'Repeated URLs reuse derived data'
	);
	const audio = sample.locator('audio');
	await page.waitForFunction(
		() => document.querySelector('#sample audio').duration === 8
	);
	await sample
		.getByRole('button', { name: 'Play voice message', exact: true })
		.click();
	await page.waitForFunction(
		() => document.querySelector('#sample audio').currentTime > 0
	);
	await sample
		.getByRole('button', { name: 'Pause voice message', exact: true })
		.click();
	const paused = await audio.evaluate((n) => n.currentTime);
	await page.waitForTimeout(150);
	assert.ok(
		Math.abs((await audio.evaluate((n) => n.currentTime)) - paused) < 0.03
	);
	await sample
		.getByRole('button', { name: 'Play voice message', exact: true })
		.click();
	await page.waitForFunction(
		(time) =>
			document.querySelector('#sample audio').currentTime > time + 0.1,
		paused
	);
	await sample
		.getByRole('button', { name: 'Pause voice message', exact: true })
		.click();
	const slider = sample.getByRole('slider');
	await slider.focus();
	await slider.press('Home');
	await slider.press('ArrowRight');
	assert.ok((await audio.evaluate((n) => n.currentTime)) >= 5);
	await page.evaluate(() => window.voiceTest.replace());
	await page.waitForFunction(
		() => document.querySelector('#sample audio').duration === 4
	);
	assert.equal(await audio.evaluate((n) => n.currentTime), 0);
	await page.evaluate(() => window.voiceTest.player.value.seek(3.9));
	await sample
		.getByRole('button', { name: 'Play voice message', exact: true })
		.click();
	await page.waitForFunction(
		() =>
			document.querySelector('#sample .g-voice-message').dataset.state ===
			'ended'
	);

	await page.waitForFunction(() => window.voiceTest.waveforms.length >= 3);
	const waveformErrorCount = await page.evaluate(
		() => window.voiceTest.waveformErrors.length
	);
	await page.evaluate(() => window.voiceTest.cors());
	await page.waitForFunction(
		(count) => window.voiceTest.waveformErrors.length > count,
		waveformErrorCount
	);
	await page.waitForFunction(
		() => document.querySelector('#sample audio').duration === 8
	);
	assert.equal(
		await sample.getByRole('alert').count(),
		0,
		'CORS failure in waveform generation does not become a playback error'
	);
	await sample
		.getByRole('button', { name: 'Play voice message', exact: true })
		.click();
	await page.waitForFunction(
		() => document.querySelector('#sample audio').currentTime > 0
	);
	await sample
		.getByRole('button', { name: 'Pause voice message', exact: true })
		.click();
	await page.evaluate(() => window.voiceTest.bad());
	await sample.getByRole('alert').waitFor();
	assert.ok(
		await page.evaluate(() =>
			window.voiceTest.errors.includes('playback-failed')
		)
	);
	assert.ok(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth
		)
	);

	await page.setViewportSize({ width: 320, height: 800 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await composer
		.getByRole('button', { name: 'Record voice message', exact: true })
		.click();
	await composer
		.getByRole('button', { name: 'Stop recording', exact: true })
		.waitFor();
	await composer
		.locator('.g-voice-waveform line')
		.first()
		.waitFor({ state: 'attached' });
	assert.equal(
		await composer
			.locator('.g-voice-waveform line')
			.first()
			.evaluate((n) => getComputedStyle(n).animationName),
		'none'
	);
	assert.ok(
		await page.evaluate(
			() => document.documentElement.scrollWidth <= innerWidth
		)
	);
	if (process.env.VOICE_SCREENSHOT)
		await composer.screenshot({ path: process.env.VOICE_SCREENSHOT });
	await page.evaluate(() => window.voiceTest.unmount());
	assert.ok(
		await page.evaluate(() =>
			window.voiceTest.created.every((url) =>
				window.voiceTest.revoked.includes(url)
			)
		)
	);
	assert.ok(
		await page.evaluate(() =>
			window.voiceTest.tracks.every(
				(track) => track.readyState === 'ended'
			)
		)
	);
	assert.deepEqual(failures, []);
	console.log(
		'Voice browser checks passed: composer, focus, geometry, permissions, capture cleanup, playback, seeking, automatic waveform, shared cache, CORS fallback, errors and URL cleanup'
	);
} finally {
	await browser?.close();
	await new Promise((resolve) => server.close(resolve));
}
