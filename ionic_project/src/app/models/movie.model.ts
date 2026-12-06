export class Movie {
  constructor(
    public id: number,
    public title: string,
    public overview: string,
    public poster_path: string,
    public release_date: string,
    public genre_ids: number[]
  ) {}
}