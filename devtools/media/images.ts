// Images: one authored file per image goes in; each is written in AVIF, WebP and a fallback
// at a few widths; a manifest says which files belong to which name. A lock file records the
// content hash of every source and every output, so freshness is checked without the encoder.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { type } from "arktype";
import type { Encoder } from "./encode.ts";
import {
  type Config,
  EXTENSION,
  type Finding,
  type Format,
  MediaError,
  MIME,
  MODERN,
  NAME,
} from "./schema.ts";

/** Source files the tool reads. A vector source is drawn at each width. */
export const SOURCE_TYPES = [".png", ".jpg", ".jpeg", ".webp", ".svg"] as const;

const Output = type({
  file: "string > 0",
  format: "'avif' | 'webp' | 'jpeg' | 'png'",
  width: "number.integer > 0",
  height: "number.integer > 0",
  sha256: "string > 0",
});
const Entry = type({
  source: "string > 0",
  sha256: "string > 0",
  outputs: Output.array().atLeastLength(1),
});
export const Lock = type({ settings: "string > 0", images: { "[string]": Entry } });
export type Lock = typeof Lock.infer;
type Entry = typeof Entry.infer;

export const sha256 = (data: Uint8Array | string) =>
  createHash("sha256").update(data).digest("hex");

/** What the outputs depend on besides the source: a change here makes every image stale. */
export const settingsOf = (config: Config) =>
  sha256(JSON.stringify([config.images.widths, config.images.quality]));

export interface Sources {
  /** Image name to its file name in the source folder. */
  files: Map<string, string>;
  findings: Finding[];
}

/** Lists the authored images. A badly named file, an unknown type or a second file is a finding. */
export function listSources(cwd: string, config: Config): Sources {
  const { source } = config.images;
  const files = new Map<string, string>();
  const findings: Finding[] = [];
  const folder = join(cwd, source);
  for (const file of existsSync(folder) ? readdirSync(folder).sort() : []) {
    if (file.endsWith(".md")) continue;
    const extension = extname(file);
    const name = file.slice(0, file.length - extension.length);
    const fail = (message: string) =>
      findings.push({ ruleId: "media/image-source", file: `${source}/${file}`, line: 1, message });
    if (!(SOURCE_TYPES as readonly string[]).includes(extension))
      fail(`Image "${file}" is not one of ${SOURCE_TYPES.join(", ")}.`);
    else if (!NAME.test(name))
      fail(`Image "${name}" is not named in lowercase words joined by hyphens.`);
    else if (files.has(name))
      fail(`Image "${name}" has two sources: ${files.get(name)} and ${file}.`);
    else files.set(name, file);
  }
  return { files, findings };
}

export function readLock(cwd: string, config: Config): Lock | undefined {
  const path = join(cwd, config.images.lock);
  if (!existsSync(path)) return undefined;
  try {
    const lock = Lock(JSON.parse(readFileSync(path, "utf8")));
    return lock instanceof type.errors ? undefined : lock;
  } catch {
    return undefined;
  }
}

export const lockText = (lock: Lock) => `${JSON.stringify(lock, null, 2)}\n`;

const srcSet = (base: string, outputs: Entry["outputs"], format: Format) =>
  outputs
    .filter((output) => output.format === format)
    .map((output) => `${base}/${output.file} ${output.width}w`)
    .join(", ");

/** The manifest the app reads, worked out from the lock alone. */
export function manifestText(config: Config, lock: Lock): string {
  const { base } = config.images;
  const table: Record<string, unknown> = {};
  for (const [name, entry] of Object.entries(lock.images)) {
    const fallbacks = entry.outputs.filter(
      (output) => !(MODERN as readonly string[]).includes(output.format),
    );
    const largest = fallbacks[fallbacks.length - 1];
    if (!largest) throw new MediaError(`Image "${name}" has no fallback file in the lock.`);
    table[name] = {
      width: largest.width,
      height: largest.height,
      sources: MODERN.map((format) => ({
        type: MIME[format],
        srcSet: srcSet(base, entry.outputs, format),
      })),
      fallback: {
        type: MIME[largest.format],
        src: `${base}/${largest.file}`,
        srcSet: srcSet(base, entry.outputs, largest.format),
      },
    };
  }
  return [
    `// ${config.header}`,
    "/** Every built image by name: its largest size, its modern sources best first, its fallback. */",
    `export const IMAGES = ${JSON.stringify(table, null, 2)} as const;`,
    "",
    "export type ImageName = keyof typeof IMAGES;",
    "",
    "export const IMAGE_NAMES = Object.keys(IMAGES) as ImageName[];",
    "",
  ].join("\n");
}

const intact = (cwd: string, config: Config, entry: Entry) =>
  entry.outputs.every((output) => {
    const path = join(cwd, config.images.output, output.file);
    return existsSync(path) && sha256(readFileSync(path)) === output.sha256;
  });

/** Encodes what changed, removes what nothing produces any more, and returns the new lock. */
export async function buildImages(
  cwd: string,
  config: Config,
  loadEncoder: () => Promise<Encoder>,
): Promise<{ lock: Lock; encoded: string[]; removed: string[] }> {
  const { files, findings } = listSources(cwd, config);
  const first = findings[0];
  if (first) throw new MediaError(`${first.message} (${first.file})`);
  const settings = settingsOf(config);
  const previous = readLock(cwd, config);
  const reusable = previous?.settings === settings ? previous.images : {};
  const out = join(cwd, config.images.output);
  const lock: Lock = { settings, images: {} };
  const encoded: string[] = [];
  let encoder: Encoder | undefined;

  for (const [name, file] of files) {
    const source = new Uint8Array(readFileSync(join(cwd, config.images.source, file)));
    const hash = sha256(source);
    const kept = reusable[name];
    if (kept && kept.source === file && kept.sha256 === hash && intact(cwd, config, kept)) {
      lock.images[name] = kept;
      continue;
    }
    // The encoder is loaded only when something has to be encoded.
    encoder ??= await loadEncoder();
    const vector = file.endsWith(".svg");
    const described = await encoder.describe(source);
    const fitting = config.images.widths.filter((width) => vector || width <= described.width);
    const widths = (fitting.length > 0 ? fitting : [described.width]).sort((a, b) => a - b);
    const formats: Format[] = [...MODERN, described.alpha ? "png" : "jpeg"];
    const outputs: Entry["outputs"] = [];
    for (const format of formats) {
      for (const width of widths) {
        const quality = format === "png" ? 100 : config.images.quality[format];
        const result = await encoder.encode(source, { width, format, quality, vector });
        const written = `${name}-${width}.${EXTENSION[format]}`;
        mkdirSync(out, { recursive: true });
        writeFileSync(join(out, written), result.data);
        encoded.push(`${config.images.output}/${written}`);
        outputs.push({
          file: written,
          format,
          width: result.width,
          height: result.height,
          sha256: sha256(result.data),
        });
      }
    }
    lock.images[name] = { source: file, sha256: hash, outputs };
  }

  const removed = orphans(cwd, config, lock);
  for (const file of removed) rmSync(join(cwd, file));
  for (const [path, text] of [
    [config.images.lock, lockText(lock)],
    [config.images.manifest, manifestText(config, lock)],
  ] as const) {
    mkdirSync(dirname(join(cwd, path)), { recursive: true });
    writeFileSync(join(cwd, path), text);
  }
  return { lock, encoded, removed };
}

/** Files in the output folder that the lock does not list. */
function orphans(cwd: string, config: Config, lock: Lock): string[] {
  const out = join(cwd, config.images.output);
  const listed = new Set(
    Object.values(lock.images).flatMap((entry) => entry.outputs.map((output) => output.file)),
  );
  return (existsSync(out) ? readdirSync(out).sort() : [])
    .filter((file) => !listed.has(file))
    .map((file) => `${config.images.output}/${file}`);
}

/** Compares the sources, the lock, the encoded files and the manifest. Encodes nothing. */
export function checkImages(cwd: string, config: Config): { findings: Finding[]; checked: number } {
  const { files, findings } = listSources(cwd, config);
  if (findings.length > 0) return { findings, checked: 0 };
  const stale = (file: string, message: string) =>
    findings.push({ ruleId: "media/generated-fresh", file, line: 1, message });
  const { images } = config;
  const lock = readLock(cwd, config);
  if (!lock) {
    if (files.size > 0 || existsSync(join(cwd, images.lock)))
      stale(images.lock, `${images.lock} is missing or is not what the image build writes.`);
    return { findings, checked: 0 };
  }
  let checked = 2;
  if (lock.settings !== settingsOf(config))
    stale(images.lock, "The image widths or qualities changed since the images were built.");
  for (const [name, file] of files) {
    const path = `${images.source}/${file}`;
    const entry = lock.images[name];
    if (!entry) stale(path, `Image "${name}" has not been built.`);
    else if (entry.source !== file || entry.sha256 !== sha256(readFileSync(join(cwd, path))))
      stale(path, `Image "${name}" changed since it was built.`);
  }
  for (const [name, entry] of Object.entries(lock.images)) {
    if (!files.has(name))
      stale(images.lock, `Image "${name}" was built from a source that no longer exists.`);
    for (const output of entry.outputs) {
      const path = `${images.output}/${output.file}`;
      checked += 1;
      if (!existsSync(join(cwd, path))) stale(path, `${path} is listed as built and is missing.`);
      else if (sha256(readFileSync(join(cwd, path))) !== output.sha256)
        stale(path, `${path} differs from what the image build wrote.`);
    }
  }
  for (const path of orphans(cwd, config, lock))
    stale(path, `${path} is in the generated folder and no image produces it.`);
  const manifest = join(cwd, images.manifest);
  if (!existsSync(manifest) || readFileSync(manifest, "utf8") !== manifestText(config, lock))
    stale(images.manifest, `${images.manifest} differs from what the image build writes.`);
  if (readFileSync(join(cwd, images.lock), "utf8") !== lockText(lock))
    stale(images.lock, `${images.lock} differs from what the image build writes.`);
  return { findings, checked };
}
