import fs from 'fs';
import path from 'path';
import { Dirent } from 'fs';

export interface FileEntry {
  name: string;
  fullPath: string;
  size: number;
  extension: string;
  type: 'FILE' | 'DIRECTORY';
  createdAt: string;
  permissions: string;
}

export interface DirectoryResult {
  path: string;
  entries: FileEntry[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

function formatPermissions(mode: number): string {
  const kinds = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'];
  return (
    (mode & 0o40000 ? 'd' : '-') +
    kinds[(mode >> 6) & 7] +
    kinds[(mode >> 3) & 7] +
    kinds[mode & 7]
  );
}

/**
 * Stat a single dirent into a full FileEntry. Falls back gracefully if the
 * entry cannot be stat'd (broken symlink / permission denied) so one bad
 * file never breaks the whole listing.
 */
async function direntToEntry(dirPath: string, dirent: Dirent): Promise<FileEntry> {
  const fullPath = path.join(dirPath, dirent.name);
  const isDir = dirent.isDirectory();
  const base: FileEntry = {
    name: dirent.name,
    fullPath,
    size: 0,
    extension: isDir ? '' : path.extname(dirent.name).slice(1),
    type: isDir ? 'DIRECTORY' : 'FILE',
    createdAt: '',
    permissions: isDir ? 'd---------' : '----------',
  };

  try {
    const stat = await fs.promises.stat(fullPath);
    base.size = stat.size;
    base.createdAt = stat.birthtime.toISOString();
    base.permissions = formatPermissions(stat.mode);
  } catch {
    // keep the fallback values
  }

  return base;
}

/**
 * Stat an array of dirents with bounded concurrency so we don't open tens of
 * thousands of file handles at once (which would exhaust the OS limit).
 */
async function statBatch(
  dirPath: string,
  dirents: Dirent[],
  concurrency = 200,
): Promise<FileEntry[]> {
  const results: FileEntry[] = new Array(dirents.length);
  let cursor = 0;

  async function worker(): Promise<void> {
    while (cursor < dirents.length) {
      const index = cursor++;
      results[index] = await direntToEntry(dirPath, dirents[index]);
    }
  }

  const workers = Array.from(
    { length: Math.min(concurrency, dirents.length) },
    () => worker(),
  );
  await Promise.all(workers);
  return results;
}

export async function listDirectory(
  requestedPath: string,
  page = 1,
  pageSize = 100,
): Promise<DirectoryResult> {
  const hostRoot = process.env.HOST_ROOT ?? '';
  const resolvedPath = hostRoot ? path.join(hostRoot, requestedPath) : requestedPath;

  // ONE fast syscall — names + dir/file flag for every entry, no per-file stat.
  // Handles 100k+ entries in milliseconds.
  const allDirents = await fs.promises.readdir(resolvedPath, { withFileTypes: true });
  const totalCount = allDirents.length;

  // Only stat the slice we are actually returning.
  const skip = (page - 1) * pageSize;
  const pageDirents = allDirents.slice(skip, skip + pageSize);
  const entries = await statBatch(resolvedPath, pageDirents);

  return {
    path: requestedPath,
    entries,
    totalCount,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
  };
}
