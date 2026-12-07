/**
 * STEP → GLB for the 3D compositions.
 *
 *   node scripts/step-to-glb.mjs "<file.STEP>" public/models/c-uv200p.glb
 *
 * Tessellates the CAD with OpenCascade (occt-import-js, WASM — no FreeCAD/Blender needed),
 * keeps every solid as its own named mesh so a composition can animate parts separately,
 * and converts the SolidWorks inch export to metres-free "scene units" of 1 inch, so
 * dimensions in the composition read straight off the drawing.
 *
 * The CAD colour (when present) rides along as each material's base colour, and part
 * numbers as node names; the composition decides the real finishes from both.
 */
import fs from 'node:fs';
import path from 'node:path';
import occtFactory from 'occt-import-js';
import {Document, NodeIO} from '@gltf-transform/core';
import {weld, dedup, prune} from '@gltf-transform/functions';

const [, , input, output = 'public/models/c-uv200p.glb'] = process.argv;
if (!input) {
  console.error('usage: node scripts/step-to-glb.mjs <file.STEP> [out.glb]');
  process.exit(1);
}

const occt = await occtFactory();
const result = occt.ReadStepFile(new Uint8Array(fs.readFileSync(input)), {
  linearUnit: 'inch',
  linearDeflectionType: 'bounding_box_ratio',
  linearDeflection: 0.0008,
  angularDeflection: 0.25,
});
if (!result.success) throw new Error('OpenCascade could not read the STEP file');

const doc = new Document();
const buffer = doc.createBuffer();
const scene = doc.createScene('CAD');

// Leaf names from the assembly tree (e.g. "CPS-0568") — the meshes themselves come back
// unnamed from most exports. Kept on each node as "<part>#<index>" so a composition can
// finish parts by part number.
const leaf = {};
const walk = (n) => {
  for (const m of n.meshes) leaf[m] = n.name;
  n.children.forEach(walk);
};
walk(result.root);

const names = [];
for (const [i, m] of result.meshes.entries()) {
  const base = (m.name || leaf[i] || `part-${i}`).replace(/_simplified.*$/, '').replace(/-\d{1,2}$/, ''); // SolidWorks instance suffix only, never a part number
  const name = `${base}#${i}`;
  names.push(`${name}  ${m.index.array.length / 3} tris`);
  const prim = doc
    .createPrimitive()
    .setAttribute(
      'POSITION',
      doc.createAccessor().setType('VEC3').setArray(new Float32Array(m.attributes.position.array)).setBuffer(buffer),
    )
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(m.index.array)).setBuffer(buffer));
  if (m.attributes.normal) {
    prim.setAttribute(
      'NORMAL',
      doc.createAccessor().setType('VEC3').setArray(new Float32Array(m.attributes.normal.array)).setBuffer(buffer),
    );
  }
  // The CAD's own colour, when the export carries one — some models tag the blue covers.
  const mat = doc.createMaterial(name);
  // No colour in the CAD → a sentinel, so "untagged" can't be confused with "tagged white"
  // (glTF's default is white). Keep in sync with NO_CAD_COLOR in src/three/Lineup.tsx.
  mat.setBaseColorFactor(m.color ? [...m.color, 1] : [0.123, 0.456, 0.789, 1]);
  prim.setMaterial(mat);
  scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)));
}

await doc.transform(weld(), dedup(), prune());
fs.mkdirSync(path.dirname(output), {recursive: true});
await new NodeIO().write(output, doc);
console.log(`${result.meshes.length} parts → ${output} (${(fs.statSync(output).size / 1e6).toFixed(1)} MB)`);
console.log(names.join('\n'));
