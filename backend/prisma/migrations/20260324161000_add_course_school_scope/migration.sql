ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "schoolScope" TEXT;

CREATE INDEX IF NOT EXISTS "courses_schoolScope_idx" ON "courses"("schoolScope");
