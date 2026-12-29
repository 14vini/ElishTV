// Discografia de Billie Eilish — dados conferidos na Apple iTunes Search/Lookup API (catálogo US)
// e cruzados com a discografia em inglês da Wikipédia para singles e datas de lançamento.
// Capas oficiais em /public/images/covers (ver créditos em public/images/CREDITS.md).

import { films, getWatchTarget } from '@/lib/catalog';

export type AlbumKind = 'EP' | 'Album';
export type SingleKind = 'single' | 'feature' | 'soundtrack';
export type SongKind = 'track' | SingleKind;

export interface Track {
  title: string;
  duration?: string;
  youtubeSlug?: string;
  youtubeVideoId?: string;
  spotifyUrl: string;
  appleMusicUrl: string;
  youtubeUrl: string;
}

export interface Album {
  slug: string;
  title: string;
  kind: AlbumKind;
  releaseDate: string;
  year: number;
  eraId: string;
  cover: string;
  coverAlt: string;
  description: string;
  spotifyUrl: string;
  appleMusicUrl: string;
  tracks: Track[];
}

export interface Single {
  title: string;
  releaseDate: string;
  year: number;
  kind: SingleKind;
  /** Artista parceiro ou crédito de participação, quando houver. */
  credit?: string;
  eraId?: string;
  duration?: string;
  youtubeSlug?: string;
  youtubeVideoId?: string;
  spotifyUrl: string;
  appleMusicUrl: string;
  youtubeUrl: string;
}

export interface AllSong {
  title: string;
  releaseDate: string;
  year: number;
  releaseLabel: string;
  albumSlug?: string;
  albumTitle?: string;
  trackNumber?: number;
  eraId?: string;
  kind: SongKind;
  credit?: string;
  duration?: string;
  youtubeSlug?: string;
  youtubeVideoId?: string;
  spotifyUrl: string;
  appleMusicUrl: string;
  youtubeUrl: string;
}

export const albums: Album[] = [
{
  slug: "dont-smile-at-me",
  title: "don't smile at me",
  kind: "EP",
  releaseDate: "2017-08-11",
  year: 2017,
  eraId: "dont-smile-at-me",
  cover: "/images/covers/era-dont-smile-at-me.jpg",
  coverAlt: "Capa oficial do EP don't smile at me: Billie Eilish sentada no chão sob uma escada vermelha, sobre fundo amarelo",
  description: "EP de estreia de Billie Eilish, lançado em 11 de agosto de 2017 pela Darkroom/Interscope. Produzido por FINNEAS, reúne ocean eyes, bellyache, idontwannabeyouanymore e hostage.",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20don't%20smile%20at%20me",
  appleMusicUrl: "https://music.apple.com/us/album/dont-smile-at-me/1440898929",
  tracks: [
    {
    title: "COPYCAT",
    duration: "3:13",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20COPYCAT",
    appleMusicUrl: "https://music.apple.com/us/album/copycat/1440898929?i=1440899117",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20COPYCAT",
    },
    {
    title: "idontwannabeyouanymore",
    duration: "3:23",
    youtubeSlug: "idontwannabeyouanymore",
    youtubeVideoId: "-tn2S3kJlyU",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20idontwannabeyouanymore",
    appleMusicUrl: "https://music.apple.com/us/album/idontwannabeyouanymore/1440898929?i=1440899127",
    youtubeUrl: "https://www.youtube.com/watch?v=-tn2S3kJlyU",
    },
    {
    title: "my boy",
    duration: "2:50",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20my%20boy",
    appleMusicUrl: "https://music.apple.com/us/album/my-boy/1440898929?i=1440899130",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20my%20boy",
    },
    {
    title: "watch",
    duration: "2:57",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20watch",
    appleMusicUrl: "https://music.apple.com/us/album/watch/1440898929?i=1440899134",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20watch",
    },
    {
    title: "party favor",
    duration: "3:24",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20party%20favor",
    appleMusicUrl: "https://music.apple.com/us/album/party-favor/1440898929?i=1440899140",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20party%20favor",
    },
    {
    title: "bellyache",
    duration: "2:59",
    youtubeSlug: "bellyache",
    youtubeVideoId: "gBRi6aZJGj4",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20bellyache",
    appleMusicUrl: "https://music.apple.com/us/album/bellyache/1440898929?i=1440899447",
    youtubeUrl: "https://www.youtube.com/watch?v=gBRi6aZJGj4",
    },
    {
    title: "ocean eyes",
    duration: "3:20",
    youtubeSlug: "ocean-eyes",
    youtubeVideoId: "viimfQi_pUw",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20ocean%20eyes",
    appleMusicUrl: "https://music.apple.com/us/album/ocean-eyes/1440898929?i=1440899467",
    youtubeUrl: "https://www.youtube.com/watch?v=viimfQi_pUw",
    },
    {
    title: "hostage",
    duration: "3:49",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20hostage",
    appleMusicUrl: "https://music.apple.com/us/album/hostage/1440898929?i=1440899606",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20hostage",
    },
    {
    title: "&burn",
    duration: "2:59",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20%26burn",
    appleMusicUrl: "https://music.apple.com/us/album/burn/1440898929?i=1440899628",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20%26burn",
    },
  ],
  },
{
  slug: "when-we-all-fall-asleep",
  title: "WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?",
  kind: "Album",
  releaseDate: "2019-03-29",
  year: 2019,
  eraId: "when-we-all-fall-asleep",
  cover: "/images/covers/era-when-we-all-fall-asleep.jpg",
  coverAlt: "Capa oficial de WHEN WE ALL FALL ASLEEP, WHERE DO WE GO?: Billie Eilish sentada na beira de uma cama branca em um quarto escuro",
  description: "Álbum de estreia, lançado em 29 de março de 2019 pela Darkroom/Interscope, com produção de FINNEAS. Venceu o Grammy de Álbum do Ano em 2020 e traz bad guy, bury a friend e when the party's over.",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20WHEN%20WE%20ALL%20FALL%20ASLEEP%2C%20WHERE%20DO%20WE%20GO%3F",
  appleMusicUrl: "https://music.apple.com/us/album/when-we-all-fall-asleep-where-do-we-go/1450695723",
  tracks: [
    {
    title: "!!!!!!!",
    duration: "0:13",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20!!!!!!!",
    appleMusicUrl: "https://music.apple.com/us/album/1450695723?i=1450695729",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20!!!!!!!",
    },
    {
    title: "bad guy",
    duration: "3:14",
    youtubeSlug: "bad-guy",
    youtubeVideoId: "DyDfgMOUjCI",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20bad%20guy",
    appleMusicUrl: "https://music.apple.com/us/album/bad-guy/1450695723?i=1450695739",
    youtubeUrl: "https://www.youtube.com/watch?v=DyDfgMOUjCI",
    },
    {
    title: "xanny",
    duration: "4:03",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20xanny",
    appleMusicUrl: "https://music.apple.com/us/album/xanny/1450695723?i=1450695742",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20xanny",
    },
    {
    title: "you should see me in a crown",
    duration: "3:00",
    youtubeSlug: "you-should-see-me-in-a-crown",
    youtubeVideoId: "coLerbRvgsQ",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20you%20should%20see%20me%20in%20a%20crown",
    appleMusicUrl: "https://music.apple.com/us/album/you-should-see-me-in-a-crown/1450695723?i=1450695745",
    youtubeUrl: "https://www.youtube.com/watch?v=coLerbRvgsQ",
    },
    {
    title: "all the good girls go to hell",
    duration: "2:48",
    youtubeSlug: "all-the-good-girls-go-to-hell",
    youtubeVideoId: "-PZsSWwc9xA",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20all%20the%20good%20girls%20go%20to%20hell",
    appleMusicUrl: "https://music.apple.com/us/album/all-the-good-girls-go-to-hell/1450695723?i=1450695867",
    youtubeUrl: "https://www.youtube.com/watch?v=-PZsSWwc9xA",
    },
    {
    title: "wish you were gay",
    duration: "3:41",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20wish%20you%20were%20gay",
    appleMusicUrl: "https://music.apple.com/us/album/wish-you-were-gay/1450695723?i=1450695871",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20wish%20you%20were%20gay",
    },
    {
    title: "when the party's over",
    duration: "3:16",
    youtubeSlug: "when-the-partys-over",
    youtubeVideoId: "pbMwTqkKSps",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20when%20the%20party's%20over",
    appleMusicUrl: "https://music.apple.com/us/album/when-the-partys-over/1450695723?i=1450695872",
    youtubeUrl: "https://www.youtube.com/watch?v=pbMwTqkKSps",
    },
    {
    title: "8",
    duration: "2:53",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%208",
    appleMusicUrl: "https://music.apple.com/us/album/8/1450695723?i=1450695875",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%208",
    },
    {
    title: "my strange addiction",
    duration: "2:59",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20my%20strange%20addiction",
    appleMusicUrl: "https://music.apple.com/us/album/my-strange-addiction/1450695723?i=1450695877",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20my%20strange%20addiction",
    },
    {
    title: "bury a friend",
    duration: "3:13",
    youtubeSlug: "bury-a-friend",
    youtubeVideoId: "HUHC9tYz8ik",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20bury%20a%20friend",
    appleMusicUrl: "https://music.apple.com/us/album/bury-a-friend/1450695723?i=1450695881",
    youtubeUrl: "https://www.youtube.com/watch?v=HUHC9tYz8ik",
    },
    {
    title: "ilomilo",
    duration: "2:36",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20ilomilo",
    appleMusicUrl: "https://music.apple.com/us/album/ilomilo/1450695723?i=1450695884",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20ilomilo",
    },
    {
    title: "listen before i go",
    duration: "4:02",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20listen%20before%20i%20go",
    appleMusicUrl: "https://music.apple.com/us/album/listen-before-i-go/1450695723?i=1450695888",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20listen%20before%20i%20go",
    },
    {
    title: "i love you",
    duration: "4:51",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20i%20love%20you",
    appleMusicUrl: "https://music.apple.com/us/album/i-love-you/1450695723?i=1450695895",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20i%20love%20you",
    },
    {
    title: "goodbye",
    duration: "1:59",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20goodbye",
    appleMusicUrl: "https://music.apple.com/us/album/goodbye/1450695723?i=1450696020",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20goodbye",
    },
  ],
  },
{
  slug: "happier-than-ever",
  title: "Happier Than Ever",
  kind: "Album",
  releaseDate: "2021-07-30",
  year: 2021,
  eraId: "happier-than-ever",
  cover: "/images/covers/era-happier-than-ever.jpg",
  coverAlt: "Capa oficial de Happier Than Ever: retrato de Billie Eilish loira, de blusa branca, olhando para o lado com uma lágrima no rosto",
  description: "Segundo álbum de estúdio, lançado em 30 de julho de 2021 pela Darkroom/Interscope, com produção de FINNEAS. Inclui Your Power, Therefore I Am, Lost Cause, NDA e a faixa-título.",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Happier%20Than%20Ever",
  appleMusicUrl: "https://music.apple.com/us/album/happier-than-ever/1564530526",
  tracks: [
    {
    title: "Getting Older",
    duration: "4:04",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Getting%20Older",
    appleMusicUrl: "https://music.apple.com/us/album/getting-older/1564530526?i=1564530528",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20Getting%20Older",
    },
    {
    title: "I Didn't Change My Number",
    duration: "2:38",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20I%20Didn't%20Change%20My%20Number",
    appleMusicUrl: "https://music.apple.com/us/album/i-didnt-change-my-number/1564530526?i=1564530529",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20I%20Didn't%20Change%20My%20Number",
    },
    {
    title: "Billie Bossa Nova",
    duration: "3:16",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Billie%20Bossa%20Nova",
    appleMusicUrl: "https://music.apple.com/us/album/billie-bossa-nova/1564530526?i=1564530530",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20Billie%20Bossa%20Nova",
    },
    {
    title: "my future",
    duration: "3:30",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20my%20future",
    appleMusicUrl: "https://music.apple.com/us/album/my-future/1564530526?i=1564530531",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20my%20future",
    },
    {
    title: "Oxytocin",
    duration: "3:30",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Oxytocin",
    appleMusicUrl: "https://music.apple.com/us/album/oxytocin/1564530526?i=1564530532",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20Oxytocin",
    },
    {
    title: "GOLDWING",
    duration: "2:31",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20GOLDWING",
    appleMusicUrl: "https://music.apple.com/us/album/goldwing/1564530526?i=1564530533",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20GOLDWING",
    },
    {
    title: "Lost Cause",
    duration: "3:32",
    youtubeSlug: "lost-cause",
    youtubeVideoId: "S2dRcipMCpw",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Lost%20Cause",
    appleMusicUrl: "https://music.apple.com/us/album/lost-cause/1564530526?i=1564530535",
    youtubeUrl: "https://www.youtube.com/watch?v=S2dRcipMCpw",
    },
    {
    title: "Halley's Comet",
    duration: "3:54",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Halley's%20Comet",
    appleMusicUrl: "https://music.apple.com/us/album/halleys-comet/1564530526?i=1564530537",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20Halley's%20Comet",
    },
    {
    title: "Not My Responsibility",
    duration: "3:47",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Not%20My%20Responsibility",
    appleMusicUrl: "https://music.apple.com/us/album/not-my-responsibility/1564530526?i=1564530538",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20Not%20My%20Responsibility",
    },
    {
    title: "OverHeated",
    duration: "3:34",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20OverHeated",
    appleMusicUrl: "https://music.apple.com/us/album/overheated/1564530526?i=1564530539",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20OverHeated",
    },
    {
    title: "Everybody Dies",
    duration: "3:26",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Everybody%20Dies",
    appleMusicUrl: "https://music.apple.com/us/album/everybody-dies/1564530526?i=1564530540",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20Everybody%20Dies",
    },
    {
    title: "Your Power",
    duration: "4:05",
    youtubeSlug: "your-power",
    youtubeVideoId: "fzeWc3zh01g",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Your%20Power",
    appleMusicUrl: "https://music.apple.com/us/album/your-power/1564530526?i=1564530706",
    youtubeUrl: "https://www.youtube.com/watch?v=fzeWc3zh01g",
    },
    {
    title: "NDA",
    duration: "3:15",
    youtubeSlug: "nda",
    youtubeVideoId: "OORBa32WFcM",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20NDA",
    appleMusicUrl: "https://music.apple.com/us/album/nda/1564530526?i=1564530708",
    youtubeUrl: "https://www.youtube.com/watch?v=OORBa32WFcM",
    },
    {
    title: "Therefore I Am",
    duration: "2:53",
    youtubeSlug: "therefore-i-am",
    youtubeVideoId: "RUQl6YcMalg",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Therefore%20I%20Am",
    appleMusicUrl: "https://music.apple.com/us/album/therefore-i-am/1564530526?i=1564530709",
    youtubeUrl: "https://www.youtube.com/watch?v=RUQl6YcMalg",
    },
    {
    title: "Happier Than Ever",
    duration: "4:58",
    youtubeSlug: "happier-than-ever",
    youtubeVideoId: "5GJWxDKyk3A",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Happier%20Than%20Ever",
    appleMusicUrl: "https://music.apple.com/us/album/happier-than-ever/1564530526?i=1564530710",
    youtubeUrl: "https://www.youtube.com/watch?v=5GJWxDKyk3A",
    },
    {
    title: "Male Fantasy",
    duration: "3:14",
    youtubeSlug: "male-fantasy",
    youtubeVideoId: "G_BhUxx-cwk",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Male%20Fantasy",
    appleMusicUrl: "https://music.apple.com/us/album/male-fantasy/1564530526?i=1564530711",
    youtubeUrl: "https://www.youtube.com/watch?v=G_BhUxx-cwk",
    },
  ],
  },
{
  slug: "guitar-songs",
  title: "Guitar Songs",
  kind: "EP",
  releaseDate: "2022-07-21",
  year: 2022,
  eraId: "happier-than-ever",
  cover: "/images/covers/guitar-songs.jpg",
  coverAlt: "Capa oficial do EP Guitar Songs: imagem desfocada em tons de rosa e verde com o título e a lista de faixas escritos à mão",
  description: "EP surpresa de duas faixas, lançado em 21 de julho de 2022 pela Darkroom/Interscope. Escritas e produzidas por FINNEAS, as músicas 'TV' e 'The 30th' foram apresentadas ao vivo na turnê Happier Than Ever, The World Tour.",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Guitar%20Songs",
  appleMusicUrl: "https://music.apple.com/us/album/guitar-songs-single/1635388716",
  tracks: [
    {
    title: "TV",
    duration: "4:41",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20TV",
    appleMusicUrl: "https://music.apple.com/us/album/tv/1635388716?i=1635388718",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20TV",
    },
    {
    title: "The 30th",
    duration: "3:36",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20The%2030th",
    appleMusicUrl: "https://music.apple.com/us/album/the-30th/1635388716?i=1635388722",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20The%2030th",
    },
  ],
  },
{
  slug: "hit-me-hard-and-soft",
  title: "HIT ME HARD AND SOFT",
  kind: "Album",
  releaseDate: "2024-05-17",
  year: 2024,
  eraId: "hit-me-hard-and-soft",
  cover: "/images/covers/era-hit-me-hard-and-soft.jpg",
  coverAlt: "Capa oficial de HIT ME HARD AND SOFT: Billie Eilish submersa em água azul escura, sob a superfície de uma piscina vista de baixo",
  description: "Terceiro álbum de estúdio, lançado em 17 de maio de 2024 pela Darkroom/Interscope, com produção de FINNEAS. Reúne SKINNY, LUNCH, CHIHIRO, BIRDS OF A FEATHER e WILDFLOWER.",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20HIT%20ME%20HARD%20AND%20SOFT",
  appleMusicUrl: "https://music.apple.com/us/album/hit-me-hard-and-soft/1739659134",
  tracks: [
    {
    title: "SKINNY",
    duration: "3:39",
    youtubeSlug: "skinny",
    youtubeVideoId: "odWXjxtfbcM",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20SKINNY",
    appleMusicUrl: "https://music.apple.com/us/album/skinny/1739659134?i=1739659137",
    youtubeUrl: "https://www.youtube.com/watch?v=odWXjxtfbcM",
    },
    {
    title: "LUNCH",
    duration: "2:59",
    youtubeSlug: "lunch",
    youtubeVideoId: "MB3VkzPdgLA",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20LUNCH",
    appleMusicUrl: "https://music.apple.com/us/album/lunch/1739659134?i=1739659140",
    youtubeUrl: "https://www.youtube.com/watch?v=MB3VkzPdgLA",
    },
    {
    title: "CHIHIRO",
    duration: "5:03",
    youtubeSlug: "chihiro",
    youtubeVideoId: "BY_XwvKogC8",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20CHIHIRO",
    appleMusicUrl: "https://music.apple.com/us/album/chihiro/1739659134?i=1739659141",
    youtubeUrl: "https://www.youtube.com/watch?v=BY_XwvKogC8",
    },
    {
    title: "BIRDS OF A FEATHER",
    duration: "3:30",
    youtubeSlug: "birds-of-a-feather",
    youtubeVideoId: "V9PVRfjEBTI",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20BIRDS%20OF%20A%20FEATHER",
    appleMusicUrl: "https://music.apple.com/us/album/birds-of-a-feather/1739659134?i=1739659142",
    youtubeUrl: "https://www.youtube.com/watch?v=V9PVRfjEBTI",
    },
    {
    title: "WILDFLOWER",
    duration: "4:21",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20WILDFLOWER",
    appleMusicUrl: "https://music.apple.com/us/album/wildflower/1739659134?i=1739659144",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20WILDFLOWER",
    },
    {
    title: "THE GREATEST",
    duration: "4:53",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20THE%20GREATEST",
    appleMusicUrl: "https://music.apple.com/us/album/the-greatest/1739659134?i=1739659145",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20THE%20GREATEST",
    },
    {
    title: "L’AMOUR DE MA VIE",
    duration: "5:33",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20L%E2%80%99AMOUR%20DE%20MA%20VIE",
    appleMusicUrl: "https://music.apple.com/us/album/lamour-de-ma-vie/1739659134?i=1739659149",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20L%E2%80%99AMOUR%20DE%20MA%20VIE",
    },
    {
    title: "THE DINER",
    duration: "3:06",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20THE%20DINER",
    appleMusicUrl: "https://music.apple.com/us/album/the-diner/1739659134?i=1739659150",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20THE%20DINER",
    },
    {
    title: "BITTERSUITE",
    duration: "4:58",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20BITTERSUITE",
    appleMusicUrl: "https://music.apple.com/us/album/bittersuite/1739659134?i=1739659277",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20BITTERSUITE",
    },
    {
    title: "BLUE",
    duration: "5:43",
    spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20BLUE",
    appleMusicUrl: "https://music.apple.com/us/album/blue/1739659134?i=1739659278",
    youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20BLUE",
    },
  ],
  }

];

export const singles: Single[] = [
  {
  title: "ocean eyes",
  releaseDate: "2016-05-18",
  year: 2016,
  kind: "single",
  eraId: "dont-smile-at-me",
  duration: "3:20",
  youtubeSlug: "ocean-eyes",
  youtubeVideoId: "viimfQi_pUw",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20ocean%20eyes",
  appleMusicUrl: "https://music.apple.com/us/album/ocean-eyes/1440898929?i=1440899467",
  youtubeUrl: "https://www.youtube.com/watch?v=viimfQi_pUw",
  },
  {
  title: "Six Feet Under",
  releaseDate: "2016-06-24",
  year: 2016,
  kind: "single",
  eraId: "dont-smile-at-me",
  duration: "3:09",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Six%20Feet%20Under",
  appleMusicUrl: "https://music.apple.com/us/album/six-feet-under/1444889914?i=1444890132",
  youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20Six%20Feet%20Under",
  },
  {
  title: "Bellyache",
  releaseDate: "2017-02-24",
  year: 2017,
  kind: "single",
  eraId: "dont-smile-at-me",
  duration: "2:59",
  youtubeSlug: "bellyache",
  youtubeVideoId: "gBRi6aZJGj4",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Bellyache",
  appleMusicUrl: "https://music.apple.com/us/album/bellyache/1440898929?i=1440899447",
  youtubeUrl: "https://www.youtube.com/watch?v=gBRi6aZJGj4",
  },
  {
  title: "Bored",
  releaseDate: "2017-03-30",
  year: 2017,
  kind: "soundtrack",
  eraId: "dont-smile-at-me",
  duration: "3:00",
  youtubeSlug: "bored",
  youtubeVideoId: "cnGW8NR-toE",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Bored",
  appleMusicUrl: "https://music.apple.com/us/album/bored/1440880821?i=1440881181",
  youtubeUrl: "https://www.youtube.com/watch?v=cnGW8NR-toE",
  },
  {
  title: "&burn",
  releaseDate: "2017-12-15",
  year: 2017,
  kind: "single",
  credit: "com Vince Staples",
  eraId: "dont-smile-at-me",
  duration: "2:59",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20%26burn",
  appleMusicUrl: "https://music.apple.com/us/album/burn/1444890649?i=1444890651",
  youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20%26burn",
  },
  {
  title: "Bitches Broken Hearts",
  releaseDate: "2018-03-30",
  year: 2018,
  kind: "single",
  eraId: "dont-smile-at-me",
  duration: "2:56",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Bitches%20Broken%20Hearts",
  appleMusicUrl: "https://music.apple.com/us/search?term=Billie%20Eilish%20Bitches%20Broken%20Hearts",
  youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20Bitches%20Broken%20Hearts",
  },
  {
  title: "lovely",
  releaseDate: "2018-04-19",
  year: 2018,
  kind: "single",
  credit: "com Khalid",
  eraId: "dont-smile-at-me",
  duration: "3:20",
  youtubeSlug: "lovely",
  youtubeVideoId: "V1Pl8CzNzCw",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20lovely",
  appleMusicUrl: "https://music.apple.com/us/album/lovely/1369379667?i=1369380479",
  youtubeUrl: "https://www.youtube.com/watch?v=V1Pl8CzNzCw",
  },
  {
  title: "come out and play",
  releaseDate: "2018-11-20",
  year: 2018,
  kind: "single",
  eraId: "dont-smile-at-me",
  duration: "3:30",
  youtubeSlug: "come-out-and-play",
  youtubeVideoId: "ym7_oefUhmM",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20come%20out%20and%20play",
  appleMusicUrl: "https://music.apple.com/us/album/come-out-and-play/1442107599?i=1442107933",
  youtubeUrl: "https://www.youtube.com/watch?v=ym7_oefUhmM",
  },
  {
  title: "When I Was Older",
  releaseDate: "2019-01-09",
  year: 2019,
  kind: "soundtrack",
  eraId: "when-we-all-fall-asleep",
  duration: "4:30",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20When%20I%20Was%20Older",
  appleMusicUrl: "https://music.apple.com/us/album/when-i-was-older-music-inspired-by-the-film-roma/1448440122?i=1448440127",
  youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20When%20I%20Was%20Older",
  },
  {
  title: "everything i wanted",
  releaseDate: "2019-11-13",
  year: 2019,
  kind: "single",
  eraId: "when-we-all-fall-asleep",
  duration: "4:05",
  youtubeSlug: "everything-i-wanted",
  youtubeVideoId: "EgBJmlPo8Xw",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20everything%20i%20wanted",
  appleMusicUrl: "https://music.apple.com/us/album/everything-i-wanted/1487502456?i=1487502476",
  youtubeUrl: "https://www.youtube.com/watch?v=EgBJmlPo8Xw",
  },
  {
  title: "No Time To Die",
  releaseDate: "2020-02-13",
  year: 2020,
  kind: "soundtrack",
  eraId: "when-we-all-fall-asleep",
  duration: "4:02",
  youtubeSlug: "no-time-to-die",
  youtubeVideoId: "BboMpayJomw",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20No%20Time%20To%20Die",
  appleMusicUrl: "https://music.apple.com/us/album/no-time-to-die/1498647640?i=1498647654",
  youtubeUrl: "https://www.youtube.com/watch?v=BboMpayJomw",
  },
  {
  title: "my future",
  releaseDate: "2020-07-30",
  year: 2020,
  kind: "single",
  eraId: "when-we-all-fall-asleep",
  duration: "3:30",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20my%20future",
  appleMusicUrl: "https://music.apple.com/us/album/my-future/1564530526?i=1564530531",
  youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20my%20future",
  },
  {
  title: "Therefore I Am",
  releaseDate: "2020-11-12",
  year: 2020,
  kind: "single",
  eraId: "when-we-all-fall-asleep",
  duration: "2:53",
  youtubeSlug: "therefore-i-am",
  youtubeVideoId: "RUQl6YcMalg",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Therefore%20I%20Am",
  appleMusicUrl: "https://music.apple.com/us/album/therefore-i-am/1564530526?i=1564530709",
  youtubeUrl: "https://www.youtube.com/watch?v=RUQl6YcMalg",
  },
  {
  title: "Lo Vas A Olvidar",
  releaseDate: "2021-01-21",
  year: 2021,
  kind: "single",
  credit: "com ROSALÍA",
  eraId: "happier-than-ever",
  duration: "3:23",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Lo%20Vas%20A%20Olvidar",
  appleMusicUrl: "https://music.apple.com/us/album/lo-vas-a-olvidar/1549917101?i=1549917342",
  youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20Lo%20Vas%20A%20Olvidar",
  },
  {
  title: "Your Power",
  releaseDate: "2021-04-29",
  year: 2021,
  kind: "single",
  eraId: "happier-than-ever",
  duration: "4:05",
  youtubeSlug: "your-power",
  youtubeVideoId: "fzeWc3zh01g",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Your%20Power",
  appleMusicUrl: "https://music.apple.com/us/album/your-power/1564530526?i=1564530706",
  youtubeUrl: "https://www.youtube.com/watch?v=fzeWc3zh01g",
  },
  {
  title: "Lost Cause",
  releaseDate: "2021-06-02",
  year: 2021,
  kind: "single",
  eraId: "happier-than-ever",
  duration: "3:32",
  youtubeSlug: "lost-cause",
  youtubeVideoId: "S2dRcipMCpw",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Lost%20Cause",
  appleMusicUrl: "https://music.apple.com/us/album/lost-cause/1564530526?i=1564530535",
  youtubeUrl: "https://www.youtube.com/watch?v=S2dRcipMCpw",
  },
  {
  title: "NDA",
  releaseDate: "2021-07-09",
  year: 2021,
  kind: "single",
  eraId: "happier-than-ever",
  duration: "3:15",
  youtubeSlug: "nda",
  youtubeVideoId: "OORBa32WFcM",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20NDA",
  appleMusicUrl: "https://music.apple.com/us/album/nda/1564530526?i=1564530708",
  youtubeUrl: "https://www.youtube.com/watch?v=OORBa32WFcM",
  },
  {
  title: "Never Felt So Alone",
  releaseDate: "2023-04-07",
  year: 2023,
  kind: "feature",
  credit: "Labrinth com Billie Eilish",
  eraId: "happier-than-ever",
  duration: "2:40",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Never%20Felt%20So%20Alone",
  appleMusicUrl: "https://music.apple.com/us/album/never-felt-so-alone/1680654050?i=1680654413",
  youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20Never%20Felt%20So%20Alone",
  },
  {
  title: "hotline (edit)",
  releaseDate: "2023-05-09",
  year: 2023,
  kind: "single",
  eraId: "happier-than-ever",
  duration: "1:00",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20hotline%20(edit)",
  appleMusicUrl: "https://music.apple.com/us/album/hotline-edit/1687201037?i=1687201275",
  youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20hotline%20(edit)",
  },
  {
  title: "What Was I Made For?",
  releaseDate: "2023-07-13",
  year: 2023,
  kind: "soundtrack",
  eraId: "happier-than-ever",
  duration: "3:42",
  youtubeSlug: "what-was-i-made-for",
  youtubeVideoId: "cW8VLC9nnTo",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20What%20Was%20I%20Made%20For%3F",
  appleMusicUrl: "https://music.apple.com/us/album/what-was-i-made-for-from-the-motion-picture-barbie/1696819852?i=1696819855",
  youtubeUrl: "https://www.youtube.com/watch?v=cW8VLC9nnTo",
  },
  {
  title: "Guess",
  releaseDate: "2024-08-01",
  year: 2024,
  kind: "feature",
  credit: "Charli xcx com Billie Eilish",
  eraId: "hit-me-hard-and-soft",
  duration: "2:23",
  youtubeSlug: "guess",
  youtubeVideoId: "huGd4efgdPA",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20Guess",
  appleMusicUrl: "https://music.apple.com/us/album/guess-featuring-billie-eilish/1760420560?i=1760420750",
  youtubeUrl: "https://www.youtube.com/watch?v=huGd4efgdPA",
  },
  {
  title: "INTRO (HIT ME HARD AND SOFT TOUR)",
  releaseDate: "2026-04-24",
  year: 2026,
  kind: "single",
  eraId: "hit-me-hard-and-soft",
  duration: "1:56",
  spotifyUrl: "https://open.spotify.com/search/Billie%20Eilish%20INTRO%20(HIT%20ME%20HARD%20AND%20SOFT%20TOUR)",
  appleMusicUrl: "https://music.apple.com/us/album/intro-hit-me-hard-and-soft-tour/1895089347?i=6762943480",
  youtubeUrl: "https://www.youtube.com/results?search_query=Billie%20Eilish%20INTRO%20(HIT%20ME%20HARD%20AND%20SOFT%20TOUR)",
  },
];

const SINGLE_RELEASE_LABEL: Record<SingleKind, string> = {
  single: 'Single',
  feature: 'Participação',
  soundtrack: 'Trilha sonora',
};

/** Normaliza o título para deduplicar faixas de álbum e singles com o mesmo nome. */
function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '');
}

export interface ClipLink {
  slug: string;
  videoId: string;
  url: string;
}

/**
 * Chave de casamento entre música e clipe: remove acentos, pontuação e trechos
 * entre parênteses/colchetes (ex.: "lovely (with Khalid)" → "lovely",
 * "Guess (Charli xcx feat. Billie Eilish)" → "guess").
 */
function normalizeClipTitle(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/^\s*billie\s+eilish\s*[-–—:]\s*/i, '')
    .replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')
    .replace(/\s+(?:feat\.?|featuring)\s+.*$/i, ' ')
    .replace(/[^a-z0-9]+/g, '');
}

/** Índice dinâmico de clipes oficiais (filmes do tipo Music Video com vídeo no YouTube). */
function buildClipIndex(): Map<string, ClipLink> {
  const index = new Map<string, ClipLink>();
  for (const film of films) {
    if (film.type !== 'Music Video') continue;
    const target = getWatchTarget(film);
    if (target.kind !== 'youtube' || !target.youtubeId) continue;
    const key = normalizeClipTitle(film.title);
    if (!key || index.has(key)) continue;
    index.set(key, {
      slug: film.slug,
      videoId: target.youtubeId,
      url: `https://www.youtube.com/watch?v=${target.youtubeId}`,
    });
  }
  return index;
}

const clipIndex = buildClipIndex();

/** Retorna o clipe oficial vinculado a uma música, se o filme existir no catálogo. */
export function getClipForTitle(title: string): ClipLink | undefined {
  const key = normalizeClipTitle(title);
  return key ? clipIndex.get(key) : undefined;
}

/** Preenche os campos de clipe a partir do catálogo, preservando os valores manuais como fallback. */
function withClip<T extends { title: string; youtubeSlug?: string; youtubeVideoId?: string; youtubeUrl: string }>(
  item: T,
): T {
  const clip = getClipForTitle(item.title);
  if (!clip) return item;
  return {
    ...item,
    youtubeSlug: clip.slug,
    youtubeVideoId: clip.videoId,
    youtubeUrl: clip.url,
  };
}

// Vincula automaticamente os clipes oficiais do catálogo a faixas de álbuns/EPs e singles.
// Assim, qualquer clipe novo adicionado a `films` aparece sozinho na discografia.
for (const album of albums) {
  album.tracks = album.tracks.map((track) => withClip(track));
}
for (let index = 0; index < singles.length; index += 1) {
  singles[index] = withClip(singles[index]);
}

function buildAllSongs(albumList: Album[], singleList: Single[]): AllSong[] {
  const byTitle = new Map<string, AllSong>();

  const add = (song: AllSong) => {
    const key = normalizeTitle(song.title);
    const existing = byTitle.get(key);
    if (!existing) {
      byTitle.set(key, song);
      return;
    }
    // Mantém a data de lançamento mais antiga, mas preserva o vínculo com o álbum quando existe.
    const [earlier, later] = song.releaseDate < existing.releaseDate ? [song, existing] : [existing, song];
    byTitle.set(key, {
      ...later,
      ...earlier,
      albumSlug: earlier.albumSlug ?? later.albumSlug,
      albumTitle: earlier.albumTitle ?? later.albumTitle,
      trackNumber: earlier.trackNumber ?? later.trackNumber,
      eraId: earlier.eraId ?? later.eraId,
      duration: earlier.duration ?? later.duration,
      youtubeSlug: earlier.youtubeSlug ?? later.youtubeSlug,
      youtubeVideoId: earlier.youtubeVideoId ?? later.youtubeVideoId,
      youtubeUrl:
        earlier.youtubeSlug || earlier.youtubeVideoId ? earlier.youtubeUrl : later.youtubeUrl,
      credit: earlier.credit ?? later.credit,
    });
  };

  for (const album of albumList) {
    album.tracks.forEach((track, index) => {
      add({
        title: track.title,
        releaseDate: album.releaseDate,
        year: album.year,
        releaseLabel: album.title,
        albumSlug: album.slug,
        albumTitle: album.title,
        trackNumber: index + 1,
        eraId: album.eraId,
        kind: 'track',
        duration: track.duration,
        youtubeSlug: track.youtubeSlug,
        youtubeVideoId: track.youtubeVideoId,
        spotifyUrl: track.spotifyUrl,
        appleMusicUrl: track.appleMusicUrl,
        youtubeUrl: track.youtubeUrl,
      });
    });
  }

  for (const single of singleList) {
    add({
      title: single.title,
      releaseDate: single.releaseDate,
      year: single.year,
      releaseLabel: SINGLE_RELEASE_LABEL[single.kind],
      eraId: single.eraId,
      kind: single.kind,
      credit: single.credit,
      duration: single.duration,
      youtubeSlug: single.youtubeSlug,
      youtubeVideoId: single.youtubeVideoId,
      spotifyUrl: single.spotifyUrl,
      appleMusicUrl: single.appleMusicUrl,
      youtubeUrl: single.youtubeUrl,
    });
  }

  return [...byTitle.values()].sort(
    (a, b) =>
      a.releaseDate.localeCompare(b.releaseDate) ||
      a.title.localeCompare(b.title, 'en', { sensitivity: 'base' }),
  );
}

/** Todas as músicas em ordem de lançamento (álbuns/EPs + singles, participações e trilhas). */
export const allSongs: AllSong[] = buildAllSongs(albums, singles).map((song) => withClip(song));

/** Quantidade de músicas com clipe oficial vinculado no catálogo. */
export const clipCount: number = allSongs.filter((song) => Boolean(song.youtubeSlug)).length;

/** Helper para checar se uma faixa/single/música tem clipe vinculado. */
export function hasClip(item: { youtubeSlug?: string }): boolean {
  return Boolean(item.youtubeSlug);
}
