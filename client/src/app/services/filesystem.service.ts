import { Injectable } from '@angular/core';
import { Apollo, gql } from 'apollo-angular';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { DirectoryResult } from '../models/file-entry.model';

const LIST_DIRECTORY = gql`
  query ListDirectory($path: String!, $page: Int, $pageSize: Int) {
    listDirectory(path: $path, page: $page, pageSize: $pageSize) {
      path
      totalCount
      page
      pageSize
      totalPages
      entries {
        name
        fullPath
        size
        extension
        type
        createdAt
        permissions
      }
    }
  }
`;

@Injectable({ providedIn: 'root' })
export class FilesystemService {
  constructor(private apollo: Apollo) {}

  listDirectory(path: string, page = 1, pageSize = 100): Observable<DirectoryResult> {
    return this.apollo
      .watchQuery<{ listDirectory: DirectoryResult }>({
        query: LIST_DIRECTORY,
        variables: { path, page, pageSize },
        fetchPolicy: 'network-only',
      })
      .valueChanges.pipe(map(({ data }) => data.listDirectory));
  }
}
