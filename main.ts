import { readdirSync, readFileSync, writeFileSync } from "node:fs";

// The input directory holds exactly one file, named <id>.in, and the
// answer goes to /output/<id>.out. Work on the raw bytes: only the
// comma (44), the double-quote (34) and the line feed (10) matter,
// and none of them can appear inside a multi-byte UTF-8 sequence.
const fileName = readdirSync("/input")[0];
const data = readFileSync("/input/" + fileName);

const counts = [];
let fields = 1;
let inQuotes = false;

for (let index = 0; index < data.length; index++) {
  const byte = data[index];
  if (byte === 10) {
    // End of a line: record its field count and start the next line
    // with the quote flag off again.
    counts.push(fields);
    fields = 1;
    inQuotes = false;
  } else if (byte === 34) {
    if (inQuotes && data[index + 1] === 34) {
      // A doubled double-quote inside quotes is one literal quote:
      // consume both and leave the flag on.
      index++;
    } else {
      inQuotes = !inQuotes;
    }
  } else if (byte === 44 && !inQuotes) {
    fields++;
  }
}

// A final line with no trailing line feed still counts as a line.
if (data.length > 0 && data[data.length - 1] !== 10) {
  counts.push(fields);
}

const answer = counts.length === 0 ? "" : counts.join("\n") + "\n";
writeFileSync("/output/" + fileName.replace(/\.in$/, ".out"), answer);
