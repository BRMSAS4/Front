import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { ReactNotifications } from 'react-notifications-component';
import { UserProvider } from '@/contexts/UserContext';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <UserProvider>
         <ReactNotifications />
        <Component {...pageProps} />
    </UserProvider>
  );
}