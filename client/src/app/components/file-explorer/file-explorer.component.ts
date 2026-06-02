import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ScrollingModule, CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { FilesystemService } from '../../services/filesystem.service';
import { FileEntry } from '../../models/file-entry.model';

interface Breadcrumb { label: string; path: string; }

@Component({
  selector: 'app-file-explorer',
  standalone: true,
  imports: [CommonModule, FormsModule, ScrollingModule],
  templateUrl: './file-explorer.component.html',
  styleUrls: ['./file-explorer.component.scss'],
})
export class FileExplorerComponent implements OnInit {
  @ViewChild(CdkVirtualScrollViewport) viewport?: CdkVirtualScrollViewport;

  readonly PAGE_SIZE = 500;

  // Accumulated entries for the current directory (grows as you scroll).
  entries: FileEntry[] = [];
  breadcrumbs: Breadcrumb[] = [];

  currentPath = 'C:\\Users';
  manualPath = 'C:\\Users';
  totalCount = 0;
  error: string | null = null;
  loading = false;

  private nextPage = 1;
  private allLoaded = false;

  constructor(private fs: FilesystemService) {}

  ngOnInit(): void {
    this.openDirectory('C:\\Users');
  }

  /** Reset state and load the first chunk of a new directory. */
  openDirectory(path: string): void {
    this.currentPath = path;
    this.manualPath = path;
    this.entries = [];
    this.totalCount = 0;
    this.error = null;
    this.nextPage = 1;
    this.allLoaded = false;
    this.breadcrumbs = this.buildBreadcrumbs(path);
    this.viewport?.scrollToIndex(0);
    this.loadMore();
  }

  /** Fetch the next chunk and append it. Called on init and while scrolling. */
  loadMore(): void {
    if (this.loading || this.allLoaded) return;
    this.loading = true;

    const pathAtRequest = this.currentPath;

    this.fs.listDirectory(pathAtRequest, this.nextPage, this.PAGE_SIZE).subscribe({
      next: (result) => {
        // Ignore stale responses if the user navigated away mid-request.
        if (pathAtRequest !== this.currentPath) return;

        this.entries = [...this.entries, ...result.entries];
        this.totalCount = result.totalCount;
        this.nextPage++;
        this.allLoaded = this.entries.length >= result.totalCount;
        this.loading = false;
      },
      error: (err) => {
        if (pathAtRequest !== this.currentPath) return;
        this.error = String(err?.message ?? err);
        this.loading = false;
      },
    });
  }

  /** Triggered by the virtual viewport as the user scrolls. */
  onScrolledIndexChange(_index: number): void {
    const end = this.viewport?.getRenderedRange().end ?? 0;
    const total = this.viewport?.getDataLength() ?? 0;
    // When we're within 50 rows of the end, prefetch the next chunk.
    if (total > 0 && end >= total - 50) {
      this.loadMore();
    }
  }

  private buildBreadcrumbs(p: string): Breadcrumb[] {
    const sep = p.includes('\\') ? '\\' : '/';
    const parts = p.split(sep).filter(Boolean);
    return parts.map((segment, i) => ({
      label: segment,
      path: parts.slice(0, i + 1).join(sep) + (sep === '\\' && i === 0 ? '\\' : ''),
    }));
  }

  navigate(entry: FileEntry): void {
    if (entry.type === 'DIRECTORY') this.openDirectory(entry.fullPath);
  }

  navigateTo(path: string): void {
    this.openDirectory(path);
  }

  goUp(): void {
    const sep = this.currentPath.includes('\\') ? '\\' : '/';
    const parts = this.currentPath.split(sep).filter(Boolean);
    if (parts.length <= 1) return;
    this.openDirectory(parts.slice(0, -1).join(sep) + (sep === '\\' ? '\\' : ''));
  }

  submitManualPath(): void {
    if (this.manualPath.trim()) this.openDirectory(this.manualPath.trim());
  }

  canGoUp(): boolean {
    const sep = this.currentPath.includes('\\') ? '\\' : '/';
    return this.currentPath.split(sep).filter(Boolean).length > 1;
  }

  formatSize(bytes: number): string {
    if (bytes === 0) return '—';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
  }

  trackByPath(_: number, entry: FileEntry): string {
    return entry.fullPath;
  }
}
