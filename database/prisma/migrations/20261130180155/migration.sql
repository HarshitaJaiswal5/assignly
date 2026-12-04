-- CreateTable
CREATE TABLE "profiles" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "year" INTEGER NOT NULL DEFAULT 1,
    "stream" TEXT,
    "campus" TEXT,
    "languages" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "keywords" JSONB NOT NULL DEFAULT '[]',
    "skills" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "gigsCompleted" INTEGER NOT NULL DEFAULT 0,
    "onTimePercent" DOUBLE PRECISION NOT NULL DEFAULT 100,
    "averageRating" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "ratedByCount" INTEGER NOT NULL DEFAULT 0,
    "earnedTotal" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "profiles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "profiles_user_id_key" ON "profiles"("user_id");

-- CreateIndex
CREATE INDEX "profiles_stream_idx" ON "profiles"("stream");

-- CreateIndex
CREATE INDEX "profiles_campus_idx" ON "profiles"("campus");

-- AddForeignKey
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
