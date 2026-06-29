import type { Metadata } from 'next';
import { fetchAllAnimeWithImages } from '@/lib/fetchAnimeImages';
import AppClient from '@/components/AppClient';

export const metadata: Metadata = {
  title: "Shivam's Anime List",
  description:
    'A curated personal archive of the top 50 anime of all time — shonen, sci-fi, drama, sports, and cinematic masterpieces.',
};

export default async function HomePage() {
  const anime = await fetchAllAnimeWithImages();
  return <AppClient initialAnime={anime} />;
}
