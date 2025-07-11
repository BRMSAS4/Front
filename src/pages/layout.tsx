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
    <html lang="pt-BR">
      <body>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
