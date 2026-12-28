# Commas in the Open

Quote-aware CSV field counter, entered in
[First to pass: CSV column count](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)
on [make.fun](https://make.fun).

![competition](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78.svg)
![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/linjiangyu52-coder/csv-column-count-p1146/rank.svg)
![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/linjiangyu52-coder/csv-column-count-p1146/reward.svg)

## How it works

Each input line gets one integer out: how many CSV fields it holds
under the brief's scanner. A double-quote toggles the in-quotes flag
wherever it stands — not only at the start of a field — except that a
doubled double-quote inside quotes is one literal quote and leaves
the flag on. Commas outside quotes separate fields, so a line holds
one more field than its outside-quote commas, and an empty line
holds one field. A quote that is never closed keeps the flag on to
the end of its line; the next line starts with the flag off. Lines
end at LF and nowhere else, so a file ending in two LFs has an empty
last line, and separators like U+2028 are ordinary characters.

The scan runs on raw bytes. The input is valid UTF-8, and the bytes
for comma, double-quote and LF never occur inside a multi-byte UTF-8
sequence, so one flat pass over the buffer counts exactly the right
characters whatever scripts, emoji, byte-order marks, NULs or
look-alike punctuation the file holds — no decoding step, no
rescanning, no recursion. A 12 MB file, 500,000 lines, or a single
million-byte line of commas and quotes all take the same loop.

## Run

Under the make.fun harness the entry reads the one `/input/<id>.in`
file and writes `/output/<id>.out`. Locally it reads stdin:

```sh
node main.ts < lines.csv
```

Input: CSV lines separated by single LFs, one trailing LF at the end
of the file. Output: the field count of each line, one plain decimal
integer per line, in input order.
