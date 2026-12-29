import fs from "node:fs";
import sharp from "sharp";
import { GIFEncoder, quantize, applyPalette } from "gifenc";
import { renderAvatarSvg, validateAvatar } from "open-bot-avatar";

const raw = JSON.parse(fs.readFileSync("assets/star.json", "utf8"));
const checked = validateAvatar(raw);
if (!checked.ok) throw new Error(checked.errors.join("\n"));
const definition = checked.value;

const width = 180;
const height = 180;
const frameCount = 36;
const delay = 80;
const frames = [];

for (let i = 0; i < frameCount; i++) {
  const time = i * delay / 1000;
  const svg = renderAvatarSvg(definition, {
    size: width,
    color: "#FFD45A",
    eyeColor: "#292929",
    state: "working",
    mood: "neutral",
    time,
    stateAge: time,
    reducedMotion: false
  });
  const { data } = await sharp(Buffer.from(svg))
    .resize(width, height)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  frames.push(new Uint8Array(data));
}

const gif = GIFEncoder();
for (let i = 0; i < frames.length; i++) {
  const palette = quantize(frames[i], 256);
  const indexed = applyPalette(frames[i], palette);
  gif.writeFrame(indexed, width, height, {
    palette,
    delay,
    repeat: 0,
    transparent: false
  });
}
gif.finish();
fs.mkdirSync("assets", { recursive: true });
fs.writeFileSync("assets/star-working.gif", gif.bytes());
console.log("Generated assets/star-working.gif");
