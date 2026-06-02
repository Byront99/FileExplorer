export const typeDefs = /* GraphQL */ `
  enum EntryType {
    FILE
    DIRECTORY
  }

  type FileEntry {
    name: String!
    fullPath: String!
    size: Float!
    extension: String!
    type: EntryType!
    createdAt: String!
    permissions: String!
  }

  type DirectoryResult {
    path: String!
    entries: [FileEntry!]!
    totalCount: Int!
    page: Int!
    pageSize: Int!
    totalPages: Int!
  }

  type Query {
    listDirectory(path: String!, page: Int, pageSize: Int): DirectoryResult!
  }
`;
