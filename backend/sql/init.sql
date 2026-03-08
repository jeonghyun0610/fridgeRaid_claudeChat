-- 사용자 냉장고 재료
CREATE TABLE IF NOT EXISTS pantry_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  quantity TEXT,
  expiry_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pantry_items_user_id ON pantry_items(user_id);
CREATE INDEX IF NOT EXISTS idx_pantry_items_expiry_date ON pantry_items(expiry_date);

-- 북마크 레시피
CREATE TABLE IF NOT EXISTS bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  recipe_id TEXT NOT NULL,
  recipe_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, recipe_id)
);

CREATE INDEX IF NOT EXISTS idx_bookmarks_user_id ON bookmarks(user_id);

-- 레시피 캐시 (DB 레벨 백업)
CREATE TABLE IF NOT EXISTS recipe_cache (
  cache_key TEXT PRIMARY KEY,
  recipe_data JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS 정책 (Supabase에서 실행 시)
-- ALTER TABLE pantry_items ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Users can only access their own pantry items"
--   ON pantry_items FOR ALL
--   USING (auth.uid() = user_id);

-- ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Users can only access their own bookmarks"
--   ON bookmarks FOR ALL
--   USING (auth.uid() = user_id);
