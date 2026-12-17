import type { Metadata } from 'next';
import '@fontsource/bricolage-grotesque/400.css';
import '@fontsource/bricolage-grotesque/500.css';
import '@fontsource/bricolage-grotesque/600.css';
import '@fontsource/bricolage-grotesque/700.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/600.css';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://aaravkharade.duckdns.org'),
  title: 'Aarav Ravindra Kharade (@Aarav90-cpu) — Developer & Creator',
  description:
    'Portfolio of Aarav Ravindra Kharade (Aarav90-cpu / ARKHandlesIt): 13-year-old indie developer and creator building ARK-OS (Swift on Linux), Remotion animations, and open-source tools.',
  openGraph: {
    url: 'https://aaravkharade.duckdns.org',
    title: 'Aarav Ravindra Kharade (@Aarav90-cpu) — Developer & Creator',
    description:
      'Portfolio of Aarav Ravindra Kharade (Aarav90-cpu / ARKHandlesIt): 13-year-old indie developer and creator building ARK-OS (Swift on Linux), Remotion animations, and open-source tools.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Aarav Ravindra Kharade (@Aarav90-cpu) — Developer & Creator',
    description:
      'Portfolio of Aarav Ravindra Kharade (Aarav90-cpu / ARKHandlesIt): 13-year-old indie developer and creator building ARK-OS (Swift on Linux), Remotion animations, and open-source tools.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className="min-h-screen antialiased selection:bg-[#C8370E]/20 selection:text-[#C8370E] dark:selection:bg-[#FF5A26]/25 dark:selection:text-[#FF5A26]"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
