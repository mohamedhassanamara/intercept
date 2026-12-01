import { Directory, File, Paths } from 'expo-file-system';

// Files are referenced by paths RELATIVE to the documents folder ("voice/x.m4a").
// The absolute container path can change on iOS after an app update.

export function resolveDocumentFile(relativePath: string): File {
  return new File(Paths.document, ...relativePath.split('/'));
}

export function documentFileExists(relativePath: string | null): boolean {
  if (!relativePath) return false;
  try {
    return resolveDocumentFile(relativePath).exists;
  } catch {
    return false;
  }
}

export function documentFileUri(relativePath: string): string {
  return resolveDocumentFile(relativePath).uri;
}

// Copies a temporary file (cache) into documents/<folder>/ and returns its relative path.
export async function importIntoDocuments(sourceUri: string, folder: string, baseName: string): Promise<string> {
  const directory = new Directory(Paths.document, folder);
  if (!directory.exists) {
    directory.create({ intermediates: true, idempotent: true });
  }
  const source = new File(sourceUri);
  const fileName = `${baseName}-${Date.now()}${source.extension}`;
  await source.copy(new File(directory, fileName));
  deleteTempFile(sourceUri);
  return `${folder}/${fileName}`;
}

export function deleteDocumentFile(relativePath: string | null): void {
  if (!relativePath) return;
  try {
    const file = resolveDocumentFile(relativePath);
    if (file.exists) file.delete();
  } catch {
    // Already gone: nothing to do.
  }
}

export function deleteTempFile(uri: string | null): void {
  if (!uri) return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // Temporary files may already have been purged by the OS.
  }
}

export function deleteDocumentFolder(folder: string): void {
  try {
    const directory = new Directory(Paths.document, folder);
    if (directory.exists) directory.delete();
  } catch {
    // Nothing to delete.
  }
}
