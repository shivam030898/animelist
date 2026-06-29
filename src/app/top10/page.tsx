import type { Metadata } from 'next';
import { fetchAllAnimeWithImages } from '@/lib/fetchAnimeImages';
import Top10Client from '@/components/Top10Client';

export const metadata: Metadata = {
  title: "Shivam's Top 10 Anime",
  description: "A highly selective curation of Shivam's personal top 10 anime of all time.",
};

// The exact list of titles requested by the user, in order:
const TOP_10_TITLES = [
  "One Piece",
  "Fullmetal Alchemist: Brotherhood",
  "Berserk (1997)",
  "Dragon Ball Z",
  "Code Geass: Lelouch of the Rebellion",
  "Hunter x Hunter (2011)",
  "Monster",
  "Psycho-Pass (Season 1)",
  "Jujutsu Kaisen",
  "Future Diary",
];

export default async function Top10Page() {
  const allAnime = await fetchAllAnimeWithImages();

  // Map and sort the anime items based on the order defined in TOP_10_TITLES
  const top10 = TOP_10_TITLES.map((titleToMatch) => {
    // Find item that contains the requested title (case-insensitive)
    const match = allAnime.find((a) =>
      a.title.toLowerCase().includes(titleToMatch.toLowerCase())
    );
    return match;
  }).filter((a): a is typeof allAnime[0] => !!a);

  return <Top10Client initialAnime={top10} />;
}
