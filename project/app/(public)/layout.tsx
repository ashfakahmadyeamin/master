// Public site layout — wraps all non-admin pages with navbar + footer.
// Pages in the (public) route group get this chrome automatically.

import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { SplashScreen } from '@/components/brand/splash-screen';
import { ChatbotWidget } from '@/components/interaction/chatbot-widget';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SplashScreen />
      <Navbar />
      <main className="relative">{children}</main>
      <Footer />
      <ChatbotWidget />
    </>
  );
}
