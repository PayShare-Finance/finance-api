export type CreateTeamInputDTO = {
  name: string;
  slug: string;
  description?: string;
  code: string;
  creatorId: number;
};
