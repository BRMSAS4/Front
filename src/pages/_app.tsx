import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { ReactNotifications } from 'react-notifications-component';
import { ThemeProvider } from "@/contexts/ThemeContext";
import { UserProvider } from '@/contexts/UserContext';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <UserProvider>
      <ThemeProvider>
         <ReactNotifications />
        <Component {...pageProps} />
      </ThemeProvider>
    </UserProvider>
  );
}