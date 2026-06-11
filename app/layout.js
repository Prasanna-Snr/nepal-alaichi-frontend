import './globals.css';

/* Root layout — only the HTML shell. Each route group adds its own header/footer. */
export const metadata = {
  title: {
    default: 'Alaichi Nepal — Premium Himalayan Black Cardamom',
    template: '%s | Alaichi Nepal',
  },
  description:
    'Alaichi Nepal connects Himalayan black cardamom farmers directly to global buyers. Real-time prices, export grades, farming guides, and more.',
  keywords: ['black cardamom', 'Nepal spice', 'alaichi', 'Himalayan cardamom', 'cardamom export'],
  openGraph: {
    siteName: 'Alaichi Nepal',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
