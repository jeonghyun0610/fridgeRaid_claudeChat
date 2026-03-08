import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* 히어로 */}
      <div className="text-center mb-12">
        <div className="text-6xl mb-4">🧊</div>
        <h1 className="text-4xl font-bold text-stone-800 mb-3">냉장고 파먹기</h1>
        <p className="text-lg text-stone-500 max-w-md mx-auto">
          냉장고 재료를 입력하면 AI가 딱 맞는 레시피를 추천해드려요
        </p>
      </div>

      {/* CTA */}
      <div className="flex justify-center mb-16">
        <Link
          href="/input"
          className="px-8 py-4 bg-primary-500 hover:bg-primary-600 text-white font-bold rounded-2xl text-lg shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200"
        >
          재료 입력하기 →
        </Link>
      </div>

      {/* 모드 소개 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-12">
        {[
          {
            icon: '🍳',
            title: '자취생 냉털',
            desc: '있는 재료만으로! 소금·후추·식용유만 있으면 OK',
          },
          {
            icon: '📅',
            title: '유통기한 관리',
            desc: '유통기한 임박 재료를 먼저 소진하는 레시피 추천',
          },
          {
            icon: '🌏',
            title: '해외 식재료 탐험',
            desc: '트러플, 스리라차… 낯선 재료 활용법 알려드려요',
          },
          {
            icon: '🛒',
            title: '장보기 전 탐색',
            desc: '살까 말까? 먼저 어떤 요리가 되는지 확인해보세요',
          },
        ].map((item) => (
          <div
            key={item.title}
            className="p-5 bg-white rounded-2xl border border-stone-200 hover:border-primary-200 hover:shadow-md transition-all"
          >
            <span className="text-2xl">{item.icon}</span>
            <h3 className="font-bold text-stone-800 mt-2 mb-1">{item.title}</h3>
            <p className="text-sm text-stone-500">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* 내 냉장고 링크 */}
      <div className="text-center">
        <Link
          href="/pantry"
          className="text-sm text-stone-500 hover:text-primary-600 underline underline-offset-2 transition-colors"
        >
          내 냉장고 관리하기 →
        </Link>
      </div>
    </div>
  );
}
