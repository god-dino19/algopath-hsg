export interface ZipEntryInput {
  name: string;
  content: string | Uint8Array;
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function writeU16(view: DataView, offset: number, value: number): void {
  view.setUint16(offset, value & 0xffff, true);
}

function writeU32(view: DataView, offset: number, value: number): void {
  view.setUint32(offset, value >>> 0, true);
}

/**
 * Pure TypeScript uncompressed (STORE) ZIP archive builder with zero external dependencies.
 * Suitable for packaging batch `.inp` test suites and C++17 stress-test kits in the browser.
 */
export function buildZipBytes(entries: ZipEntryInput[]): Uint8Array {
  const encoder = new TextEncoder();
  const prepared = entries.map((entry) => {
    const cleanName = String(entry.name || 'file.txt').replace(/^\/+/, '');
    const nameBytes = encoder.encode(cleanName);
    const dataBytes =
      entry.content instanceof Uint8Array
        ? entry.content
        : encoder.encode(String(entry.content ?? ''));
    return {
      nameBytes,
      dataBytes,
      crc: crc32(dataBytes),
      localOffset: 0,
    };
  });

  let localTotalSize = 0;
  for (const item of prepared) {
    item.localOffset = localTotalSize;
    localTotalSize += 30 + item.nameBytes.length + item.dataBytes.length;
  }

  let centralDirSize = 0;
  for (const item of prepared) {
    centralDirSize += 46 + item.nameBytes.length;
  }

  const totalSize = localTotalSize + centralDirSize + 22;
  const output = new Uint8Array(totalSize);
  const view = new DataView(output.buffer);

  // DOS time/date (constant valid timestamp 2026-01-01 00:00:00)
  const dosTime = 0x0000;
  const dosDate = ((2026 - 1980) << 9) | (1 << 5) | 1;
  const utf8Flag = 0x0800;

  let cursor = 0;
  for (const item of prepared) {
    // Local file header signature: 0x04034b50 ("PK\x03\x04")
    writeU32(view, cursor, 0x04034b50);
    writeU16(view, cursor + 4, 20); // version needed
    writeU16(view, cursor + 6, utf8Flag);
    writeU16(view, cursor + 8, 0); // compression method: STORE
    writeU16(view, cursor + 10, dosTime);
    writeU16(view, cursor + 12, dosDate);
    writeU32(view, cursor + 14, item.crc);
    writeU32(view, cursor + 18, item.dataBytes.length);
    writeU32(view, cursor + 22, item.dataBytes.length);
    writeU16(view, cursor + 26, item.nameBytes.length);
    writeU16(view, cursor + 28, 0); // extra field len
    cursor += 30;
    output.set(item.nameBytes, cursor);
    cursor += item.nameBytes.length;
    output.set(item.dataBytes, cursor);
    cursor += item.dataBytes.length;
  }

  const centralDirOffset = cursor;
  for (const item of prepared) {
    // Central directory header signature: 0x02014b50 ("PK\x01\x02")
    writeU32(view, cursor, 0x02014b50);
    writeU16(view, cursor + 4, 20); // version made by
    writeU16(view, cursor + 6, 20); // version needed
    writeU16(view, cursor + 8, utf8Flag);
    writeU16(view, cursor + 10, 0); // STORE
    writeU16(view, cursor + 12, dosTime);
    writeU16(view, cursor + 14, dosDate);
    writeU32(view, cursor + 16, item.crc);
    writeU32(view, cursor + 20, item.dataBytes.length);
    writeU32(view, cursor + 24, item.dataBytes.length);
    writeU16(view, cursor + 28, item.nameBytes.length);
    writeU16(view, cursor + 30, 0); // extra len
    writeU16(view, cursor + 32, 0); // comment len
    writeU16(view, cursor + 34, 0); // disk start
    writeU16(view, cursor + 36, 0); // internal attr
    writeU32(view, cursor + 38, 0); // external attr
    writeU32(view, cursor + 42, item.localOffset);
    cursor += 46;
    output.set(item.nameBytes, cursor);
    cursor += item.nameBytes.length;
  }

  // End of central directory record: 0x06054b50 ("PK\x05\x06")
  writeU32(view, cursor, 0x06054b50);
  writeU16(view, cursor + 4, 0);
  writeU16(view, cursor + 6, 0);
  writeU16(view, cursor + 8, prepared.length);
  writeU16(view, cursor + 10, prepared.length);
  writeU32(view, cursor + 12, centralDirSize);
  writeU32(view, cursor + 16, centralDirOffset);
  writeU16(view, cursor + 20, 0);

  return output;
}

export function downloadZipFile(filename: string, entries: ZipEntryInput[]): void {
  const bytes = buildZipBytes(entries);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/zip' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.zip') ? filename : `${filename}.zip`;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
