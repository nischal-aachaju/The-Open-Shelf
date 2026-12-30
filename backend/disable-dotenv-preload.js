import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";

// App modules import dotenv/config; point it at a unique nonexistent path so test
// runs never load credentials from a developer's local .env file.
process.env.DOTENV_CONFIG_PATH = join(
  tmpdir(),
  `the-open-shelf-no-dotenv-${randomUUID()}`,
);
