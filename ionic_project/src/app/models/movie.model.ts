
export class Movie {
  constructor(
    public id: number,
    public title: string,
    public description: string,
    public poster: string,
    public year: number,
    public genres: string[]
  ) {}
}
