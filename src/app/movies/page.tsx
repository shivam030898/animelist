import type { Metadata } from 'next';
import { fetchAllAnimeWithImages } from '@/lib/fetchAnimeImages';
import MoviesClient from '@/components/MoviesClient';

export const metadata: Metadata = {
  title: "Top 25 Anime Movies — Shivam's Anime List",
  description: "A definitive list of the Top 25 anime movies of all time, ranked by quality, storytelling, animation, and cultural impact.",
};

const TOP_25_MOVIES = [
  "Spirited Away",
  "A Silent Voice",
  "Your Name",
  "Princess Mononoke",
  "Grave of the Fireflies",
  "Perfect Blue",
  "Akira",
  "The Tale of the Princess Kaguya",
  "Howl's Moving Castle",
  "The Wind Rises",
  "Ghost in the Shell",
  "Wolf Children",
  "Weathering with You",
  "The End of Evangelion",
  "Millennium Actress",
  "Tokyo Godfathers",
  "Nausicaä of the Valley of the Wind",
  "Suzume",
  "The Boy and the Heron",
  "Redline",
  "I Want to Eat Your Pancreas",
  "Maquia: When the Promised Flower Blooms",
  "Paprika",
  "Sword of the Stranger",
  "The Disappearance of Haruhi Suzumiya"
];

function normalizeTitle(title: string): string {
  return title.replace(/[‘’'’]/g, "'").toLowerCase().trim();
}

export default async function MoviesPage() {
  const allAnime = await fetchAllAnimeWithImages();

  // Filter and sort to match TOP_25_MOVIES exactly
  const movies = TOP_25_MOVIES.map((titleToMatch) => {
    const normSearch = normalizeTitle(titleToMatch);
    const match = allAnime.find((a) => {
      const normTitle = normalizeTitle(a.title);
      return normTitle.includes(normSearch) || normSearch.includes(normTitle);
    });
    return match;
  }).filter((a): a is typeof allAnime[0] => !!a);

  return <MoviesClient initialAnime={movies} />;
}
