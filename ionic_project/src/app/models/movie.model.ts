export class Actor {
  constructor(
    public id: number,
    public name: string,
    public profile_path: string | null,
  ) {}
}

export class Genre {
  constructor(
    public id: number,
    public name: string,
  ) {}
}

export class Movie {
  constructor(
    public id: number,
    public title: string,
    public overview: string,
    public poster_path: string | null,
    public release_date: string,
    public vote_average: number,
    public genre_ids?: number[],
    public genres?: Genre[],
    public cast?: Actor[],
  ) {}
}