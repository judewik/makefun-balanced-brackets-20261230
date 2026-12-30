import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function checkLines(data: Buffer): Buffer {
  const parts: string[] = [];
  const stack: number[] = [];
  let ok = true;
  for (let i = 0; i < data.length; i++) {
    const byte = data[i];
    if (byte === 10) {
      parts.push(ok && stack.length === 0 ? "true\n" : "false\n");
      stack.length = 0;
      ok = true;
    } else if (!ok) {
      continue;
    } else if (byte === 40 || byte === 91 || byte === 123) {
      stack.push(byte === 40 ? 41 : byte === 91 ? 93 : 125);
    } else if (byte === 41 || byte === 93 || byte === 125) {
      if (stack.pop() !== byte) ok = false;
    }
  }
  return Buffer.from(parts.join(""), "utf8");
}

const arg = process.argv[2];
if (arg) {
  process.stdout.write(checkLines(readFileSync(arg)));
} else {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const inputs = readdirSync(inputDir).filter((name) => name.endsWith(".in"));
  if (inputs.length === 0) throw new Error("no input file");
  mkdirSync(outputDir, { recursive: true });
  for (const input of inputs) {
    const id = input.slice(0, -3);
    writeFileSync(join(outputDir, `${id}.out`), checkLines(readFileSync(join(inputDir, input))));
  }
}
