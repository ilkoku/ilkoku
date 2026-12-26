import { crc32 } from "node:zlib";

export type ZipEntry = { name: string; data: Buffer };

/** Sabit tarih (1 Ocak 1980): aynı içerik her zaman aynı dosyayı üretir. */
const fixedDate = 0x0021;
const utf8Names = 0x0800;
const version = 20;

/** Yerel ve dizin kayıtlarında ortak olan alanlar: sürüm, işaretler, tarih, özet ve boyutlar. */
function writeCommon(record: Buffer, offset: number, { name, data }: ZipEntry) {
  record.writeUInt16LE(version, offset);
  record.writeUInt16LE(utf8Names, offset + 2);
  record.writeUInt16LE(fixedDate, offset + 8);
  record.writeUInt32LE(crc32(data), offset + 10);
  record.writeUInt32LE(data.length, offset + 14);
  record.writeUInt32LE(data.length, offset + 18);
  record.writeUInt16LE(Buffer.byteLength(name), offset + 22);
}

/** Dosyaları sıkıştırmadan tek bir ZIP'te toplar. */
export function createZip(entries: ZipEntry[]): Buffer<ArrayBuffer> {
  const contents: Buffer[] = [];
  const directory: Buffer[] = [];
  let position = 0;

  for (const entry of entries) {
    const name = Buffer.from(entry.name);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    writeCommon(local, 4, entry);
    contents.push(local, name, entry.data);

    const record = Buffer.alloc(46);
    record.writeUInt32LE(0x02014b50, 0);
    record.writeUInt16LE(version, 4);
    writeCommon(record, 6, entry);
    record.writeUInt32LE(position, 42);
    directory.push(record, name);
    position += local.length + name.length + entry.data.length;
  }

  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(
    directory.reduce((sum, { length }) => sum + length, 0),
    12,
  );
  end.writeUInt32LE(position, 16);
  return Buffer.concat([...contents, ...directory, end]);
}
