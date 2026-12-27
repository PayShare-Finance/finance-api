export interface IAuthenticatedRequest extends Request {
  user: {
    id: number;
    name: string;
    slug: string;
    mail: string;
  };
}
