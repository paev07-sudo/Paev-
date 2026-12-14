import { unzipSync, strFromU8 } from 'fflate'

/** Lit des fichiers choisis par l'utilisateur : CSV directement, ou ZIP contenant des CSV. */
export async function readImportFiles(list: FileList | File[]): Promise<{ name: string; text: string }[]> {
  const out: { name: string; text: string }[] = []
  for (const f of Array.from(list)) {
    if (f.name.toLowerCase().endsWith('.zip')) {
      const entries = unzipSync(new Uint8Array(await f.arrayBuffer()))
      for (const [name, data] of Object.entries(entries)) {
        if (name.toLowerCase().endsWith('.csv') && !name.startsWith('__MACOSX')) {
          out.push({ name: name.split('/').pop()!, text: strFromU8(data) })
        }
      }
    } else {
      out.push({ name: f.name, text: await f.text() })
    }
  }
  return out
}
