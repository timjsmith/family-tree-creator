import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import './globals.css';
import { MantineProvider, ColorSchemeScript } from '@mantine/core';
import { Header } from '@/components/Header';

export const metadata = {
  title: 'Family Tree Builder',
  description: 'Create and manage your family tree',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <ColorSchemeScript />
      </head>
      <body>
        <MantineProvider
          theme={{
            colors: {
              historical: [
                '#f5f1e8',
                '#ede7db',
                '#e5dccf',
                '#d9cdb9',
                '#c9b99d',
                '#b8a587',
                '#9d8b6f',
                '#8b7765',
                '#6f5d4d',
                '#5a4a3a',
              ],
            },
            primaryColor: 'historical',
            defaultRadius: 'md',
            fontFamily: 'Georgia, serif',
            headings: {
              fontFamily: 'Georgia, serif',
            },
          }}
        >
          <Header />
          {children}
        </MantineProvider>
      </body>
    </html>
  );
}
