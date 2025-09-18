// app/layout.tsx
import './globals.css';
import { ThemeProvider } from '@/contexts/ThemeContext'; // ajuste o caminho se estiver diferente
import Head from 'next/head';

export const metadata = {
  title: 'WMS BR Motorsport',
  description: 'Sistema de gestão',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      <body>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </Head>
    </html>
  );
}
