-- CreateTable
CREATE TABLE "urls" (
  "id" BIGSERIAL NOT NULL,
  "short_code" VARCHAR(16) NOT NULL,
  "original_url" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "urls_pkey" PRIMARY KEY ("id")
);

-- CreateIndex (PostgreSQL default index type is B-Tree)
CREATE UNIQUE INDEX "idx_urls_short_code_btree" ON "urls"("short_code");
