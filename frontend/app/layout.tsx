import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '냉장고 파먹기 — AI 레시피 추천',
  description: '냉장고 속 재료로 만들 수 있는 레시피를 AI가 추천해드립니다.',
  keywords: ['냉장고 파먹기', '냉털', '레시피', '요리', 'AI 레시피'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <header className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-stone-200">
          <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
            <a href="/" className="flex items-center gap-2 font-bold text-lg text-primary-600">
              <span className="text-2xl">🧊</span>
              <span>냉장고 파먹기</span>
            </a>
            <nav className="flex items-center gap-4 text-sm text-stone-600">
              <a href="/pantry" className="hover:text-primary-600 transition-colors">
                내 냉장고
              </a>
            </nav>
          </div>
        </header>
        <main className="min-h-[calc(100vh-3.5rem)]">{children}</main>
        <footer className="py-6 text-center text-xs text-stone-400 border-t border-stone-200 mt-12">
          <p>레시피 데이터 출처: 농림수산식품교육문화정보원 (공공누리 1유형)</p>
        </footer>
      </body>
    </html>
  );
}
