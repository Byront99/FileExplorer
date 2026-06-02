import { listDirectory } from '../services/filesystem';

export const resolvers = {
  Query: {
    listDirectory: (
      _: unknown,
      { path, page, pageSize }: { path: string; page?: number; pageSize?: number },
    ) => listDirectory(path, page ?? 1, pageSize ?? 100),
  },
};
