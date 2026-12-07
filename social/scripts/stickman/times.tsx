/** Print an episode's shot timing table:  npx tsx scripts/stickman/times.tsx Ep04 EP04 */
import path from 'node:path';
import {shotTable, endOf} from '../../src/stickman/bb';

(async () => {
  const [file, name] = process.argv.slice(2);
  const mod = await import(path.resolve(__dirname, '../../src/stickman', file));
  const ep = mod[name];
  for (const s of shotTable(ep)) console.log(s.id.padEnd(10), s.from.toFixed(2).padStart(6), (s.to - s.from).toFixed(2).padStart(5));
  console.log('END', endOf(ep).toFixed(2));
})();
