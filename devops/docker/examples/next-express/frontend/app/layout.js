import './globals.css';

export const metadata = {
  title: 'Next + Express | Docker Lab',
  description: 'A small two-service application for learning Docker.'
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
