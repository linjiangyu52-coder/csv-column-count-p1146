// Commas in the Open: CSV fields per line, counted on raw bytes.
//
// The brief's scanner, taken to the letter:
//   - A double-quote (U+0022) toggles the in-quotes flag wherever it
//     stands, not only at the start of a field -- except that a
//     double-quote immediately followed by another double-quote while
//     inside quotes consumes both as one literal quote and leaves the
//     flag on.
//   - A comma (U+002C) while the flag is off ends the current field,
//     so a line holds one more field than its outside-quote commas;
//     an empty line holds one field, the empty field.
//   - A quote that is never closed keeps the flag on to the end of
//     its line; the next line starts with the flag off again.
//   - A line ends at an LF and nowhere else. Every line ends with an
//     LF, the last one too, and no further line follows it, so a file
//     ending in two LFs has an empty last line. No file holds a CR;
//     every other control or separator character (vertical tab, form
//     feed, U+0085, U+2028, U+2029, NUL, a byte-order mark) is part
//     of its line and means nothing to the count.
//   - Only the comma and the double-quote mean anything: backslashes
//     escape nothing, single quotes quote nothing, and the commas and
//     quotation marks of other scripts are ordinary characters.
//
// Why bytes: the input is valid UTF-8, and the bytes 0x2C, 0x22 and
// 0x0A never occur inside a multi-byte UTF-8 sequence (lead and
// continuation bytes are all >= 0xC2 / >= 0x80), so scanning the raw
// buffer counts exactly the U+002C commas, U+0022 quotes and LF line
// ends, whatever scripts, emoji or look-alike punctuation the file
// holds -- with no decoding step and no splitlines-style surprises.
//
// One pass over the buffer, O(n) time and O(lines) output. The state
// is three numbers: the field count of the current line, the flag,
// and the output pieces. A 12 MB file of 500,000 lines, a single
// 1,000,000-byte line, and a line of 69,999 commas beside 69,999
// quotes all take the same flat loop -- nothing recurses, nothing is
// rescanned, and no per-character string is built.
//
// The answer is byte-for-byte: for each input line, in order, its
// field count as a plain decimal integer, then an LF.

const fs = require("node:fs");
const path = require("node:path");

const COMMA = 0x2c; // ,
const QUOTE = 0x22; // "
const LF = 0x0a; // \n

function solve(buf) {
  const out = [];
  let fields = 1; // the current line always holds at least one field
  let inQuotes = false;
  let sawAny = false; // any byte since the last LF (or file start)

  for (let i = 0; i < buf.length; i++) {
    const b = buf[i];
    if (b === LF) {
      out.push(fields);
      fields = 1;
      inQuotes = false; // the flag never carries into the next line
      sawAny = false;
    } else if (b === QUOTE) {
      sawAny = true;
      if (inQuotes && buf[i + 1] === QUOTE) {
        i++; // doubled quote inside quotes: one literal, flag stays on
      } else {
        inQuotes = !inQuotes;
      }
    } else {
      sawAny = true;
      if (b === COMMA && !inQuotes) fields++;
    }
  }
  // The brief ends every line with an LF, so normally nothing is left
  // over. If a file ever ended without one, its last partial line
  // still counts as a line rather than vanishing.
  if (sawAny) out.push(fields);

  return out.length === 0 ? "" : out.join("\n") + "\n";
}

function main() {
  const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  let name = null;
  try {
    // The harness puts exactly one <id>.in in /input.
    const names = fs
      .readdirSync(inDir)
      .filter((n) => n.endsWith(".in"))
      .sort();
    if (names.length > 0) name = names[0];
  } catch (e) {
    name = null;
  }

  if (name === null) {
    // Local run: read stdin, write stdout.
    process.stdout.write(solve(fs.readFileSync(0)));
    return;
  }

  const answer = solve(fs.readFileSync(path.join(inDir, name)));
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, name.slice(0, -3) + ".out"), answer);
}

main();
