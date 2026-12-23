// Strategy note: pass when no valid bid exists (order larger than the
// capacity left, or ceiling at or below the 3-points-per-unit cost).
// Otherwise bid above cost, taking a share of the room up to the ceiling:
// a larger share when capacity is scarce relative to the orders left
// (capacity is worth protecting), a smaller share late in the duel or
// with capacity to spare (use it or lose it). Seat 2 shades one point
// lower because seat 1 wins ties. Pure integer arithmetic on the line
// itself, so the same input always gives the same bytes.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inDir: string = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir: string = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const file: string = readdirSync(inDir).filter((f: string) => f.endsWith(".in")).sort()[0];
const id: string = file.slice(0, -3);
const lines: string[] = readFileSync(join(inDir, file), "utf8").split("\n");
const n: number = parseInt(lines[0], 10);

const answers: string[] = [];
for (let i = 0; i < n; i++) {
  const parts: number[] = lines[i + 1].trim().split(/\s+/).map(Number);
  const order: number = parts[0];
  const size: number = parts[1];
  const ceiling: number = parts[2];
  const capacity: number = parts[3];
  const seat: number = parts[4];

  const cost: number = 3 * size;
  // Early on, a big order with almost no margin is not worth tying up
  // 4-5 of the 24 capacity units; keep them for better orders.
  const thinEarly: boolean = order <= 8 && size >= 4 && ceiling - cost <= 2;
  if (size > capacity || ceiling <= cost || thinEarly) {
    answers.push("pass");
    continue;
  }
  const low: number = cost + 1;
  const room: number = ceiling - low;
  // Scarcity: capacity units per remaining order (including this one),
  // scaled by 10. Plenty (>=30, i.e. 3+/order) -> take 1/4 of the room;
  // scarce -> take up to 3/4.
  const ordersLeft: number = 31 - order;
  const perOrder10: number = Math.floor((capacity * 10) / ordersLeft);
  let num: number;
  if (perOrder10 >= 30) num = 1;
  else if (perOrder10 >= 20) num = 2;
  else num = 3;
  // Endgame: leftover capacity is worthless after order 30, so shade
  // down to actually win the last orders instead of protecting units.
  if (order >= 26 && num > 1) num -= 1;
  // A fat ceiling over a small order is worth contesting harder.
  if (size <= 2 && ceiling - cost >= 14 && num > 1) num -= 1;
  let bid: number = low + Math.floor((room * num) / 4);
  if (seat === 2 && bid > low) bid -= 1;
  if (bid < low) bid = low;
  if (bid > ceiling) bid = ceiling;
  answers.push(String(bid));
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, id + ".out"), answers.join("\n") + "\n");
