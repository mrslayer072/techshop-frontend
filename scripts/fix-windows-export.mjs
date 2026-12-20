import { readdirSync, renameSync } from "node:fs";
import { join } from "node:path";

// Next's Windows export uses backslashes inside route segment filenames.
// The browser requests the same files with dots, as in __next.about.__PAGE__.txt.
if (process.platform === "win32") {
  for (const file of readdirSync("out", { recursive: true })) {
    const flat = file.replace(
      /(^|\\)(__next\.[^\\]+\\.*\.txt)$/,
      (_, separator, name) => separator + name.replaceAll("\\", "."),
    );
    if (flat !== file) renameSync(join("out", file), join("out", flat));
  }
}
