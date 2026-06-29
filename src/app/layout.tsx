import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AnimeList — Personal Anime Archive',
  description:
    'A curated personal archive of the top 50 anime of all time — definitive selections spanning shonen, sci-fi, slice of life, sports, and cinematic masterpieces.',
  keywords: ['anime', 'anime list', 'personal archive', 'top anime', 'anime collection'],
  openGraph: {
    title: 'AnimeList — Personal Anime Archive',
    description: 'A curated personal archive of the top 50 anime of all time.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
