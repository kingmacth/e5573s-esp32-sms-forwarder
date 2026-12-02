const fs = require("node:fs");
const loadOcct = require("occt-import-js");
async function main() {
  const result = (await loadOcct()).ReadStepFile(fs.readFileSync("hardware/design/board.step"), {
    linearUnit: "millimeter", linearDeflectionType: "absolute_value", linearDeflection: 0.08, angularDeflection: 0.35
  });
  if (!result.success || !result.meshes.length) throw new Error("STEP tessellation failed");
  const root = { children: [], rotation: [-Math.SQRT1_2, 0, 0, Math.SQRT1_2] };
  const gltf = {
    asset: { version: "2.0", generator: "EasyEDA STEP tessellation" },
    scene: 0, scenes: [{ nodes: [0] }], nodes: [root], meshes: [], materials: [],
    accessors: [], bufferViews: [], buffers: [{ byteLength: 0 }]
  };
  const chunks = [];
  let offset = 0;
  function accessor(array, type, componentType, numComponents, min, max) {
    const buffer = Buffer.from(array.buffer);
    const view = gltf.bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: buffer.length }) - 1;
    chunks.push(buffer);
    const padding = (4 - buffer.length % 4) % 4;
    if (padding) chunks.push(Buffer.alloc(padding));
    offset += buffer.length + padding;
    return gltf.accessors.push({ bufferView: view, type, componentType, count: array.length / numComponents, min, max }) - 1;
  }
  for (const mesh of result.meshes) {
    const positions = Float32Array.from(mesh.attributes.position.array);
    if (!positions.length || !mesh.index.array.length) continue;
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < positions.length; i++) {
      const axis = i % 3;
      min[axis] = Math.min(min[axis], positions[i]);
      max[axis] = Math.max(max[axis], positions[i]);
    }
    const attributes = { POSITION: accessor(positions, "VEC3", 5126, 3, min, max) };
    if (mesh.attributes.normal) attributes.NORMAL = accessor(Float32Array.from(mesh.attributes.normal.array), "VEC3", 5126, 3);
    const indices = accessor(Uint32Array.from(mesh.index.array), "SCALAR", 5125, 1);
    const rgb = mesh.color || mesh.brep_faces.find(face => face.color)?.color || [0.48, 0.49, 0.46];
    const material = gltf.materials.push({
      pbrMetallicRoughness: { baseColorFactor: [...rgb.map(c => c ** 2.2), 1], metallicFactor: 0.05, roughnessFactor: 0.68 },
      doubleSided: true
    }) - 1;
    const meshIndex = gltf.meshes.push({ primitives: [{ attributes, indices, material }] }) - 1;
    root.children.push(gltf.nodes.push({ mesh: meshIndex }) - 1);
  }
  gltf.buffers[0].byteLength = offset;
  const json = Buffer.from(JSON.stringify(gltf));
  const padding = Buffer.alloc((4 - json.length % 4) % 4, 32);
  const header = Buffer.alloc(12);
  header.write("glTF");
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(28 + json.length + padding.length + offset, 8);
  const jsonHeader = Buffer.alloc(8);
  jsonHeader.writeUInt32LE(json.length + padding.length);
  jsonHeader.write("JSON", 4);
  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(offset);
  binHeader.write("BIN", 4);
  fs.writeFileSync("docs/assets/board.glb", Buffer.concat([header, jsonHeader, json, padding, binHeader, ...chunks]));
  console.log("Converted STEP meshes:", gltf.meshes.length);
}
main().catch(error => { console.error(error); process.exitCode = 1; });
