export type FindManyTeamsOutputDTO = {
  teams: {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    code: string;
    createdAt: Date;
    updatedAt: Date;
  }[];
  count: number;
};
