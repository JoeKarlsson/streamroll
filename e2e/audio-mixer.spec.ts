import { test, expect, type Page } from "@playwright/test";
import { blockApi, doneState, gotoQuiet, seed } from "./helpers";

/** One second of a 440 Hz tone as a mono 16-bit WAV. */
function toneWav() {
  const rate = 8000;
  const wav = Buffer.alloc(44 + rate * 2);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + rate * 2, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(rate * 2, 40);
  for (let i = 0; i < rate; i++) {
    wav.writeInt16LE(Math.round(Math.sin((2 * Math.PI * 440 * i) / rate) * 12000), 44 + i * 2);
  }
  return wav;
}

async function mix(page: Page, name: string, buffer: Buffer) {
  await blockApi(page);
  await seed(page, doneState);
  await gotoQuiet(page, "/");
  await page.getByRole("button", { name: "Add audio to your video" }).click();
  await page.locator("#audio-mixer-panel input[type=file]").setInputFiles({ name, mimeType: "audio/wav", buffer });
  await page.getByRole("button", { name: "Mix audio" }).click();
  const download = page.locator("#audio-mixer-panel a[download]");
  const failure = page.locator("#audio-mixer-panel [role=alert] p");
  await expect(download.or(failure)).toBeVisible({ timeout: 60_000 });
  return { download, failure };
}

// These run the real FFmpeg build: its packages are copied by path, so only a mix shows that they still fit together.
test.describe("audio mixer", () => {
  test.describe.configure({ timeout: 90_000 });

  test("mixes an audio file into the video", async ({ page }) => {
    const { download, failure } = await mix(page, "tone.wav", toneWav());
    expect(await failure.allTextContents()).toEqual([]);
    const mp4 = await download.evaluate(async (a: HTMLAnchorElement) => {
      const text = new TextDecoder("latin1").decode(await (await fetch(a.href)).arrayBuffer());
      return { hasVideo: text.includes("avc1"), hasAudio: text.includes("mp4a") };
    });
    expect(mp4).toEqual({ hasVideo: true, hasAudio: true });
  });

  test("says the audio can't be decoded when the file is broken", async ({ page }) => {
    const { failure } = await mix(page, "broken.wav", Buffer.from("not audio"));
    await expect(failure).toContainText("Could not decode the audio file");
  });
});
