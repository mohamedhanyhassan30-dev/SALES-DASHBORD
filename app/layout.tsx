import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'منصة التسويق الذكية',
  description: 'منصة عربية لحساب الباقات التسويقية وإنشاء عروض أسعار PDF.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
