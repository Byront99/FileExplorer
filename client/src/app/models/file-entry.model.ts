export type EntryType = 'FILE' | 'DIRECTORY';

export interface FileEntry {
  name: string;
  fullPath: string;
  size: number;
  extension: string;
  type: EntryType;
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
