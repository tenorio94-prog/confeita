-- Migration 0004: Media Assets (R2-ready + D1 fallback) & Tenant Avatar/Cover
ALTER TABLE "Tenant" ADD COLUMN "avatarUrl" TEXT NOT NULL DEFAULT '/images/marina-avatar.jpg';
ALTER TABLE "Tenant" ADD COLUMN "coverUrl" TEXT NOT NULL DEFAULT '/images/hero-atelie.jpg';

CREATE TABLE IF NOT EXISTS "MediaAsset" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "tenantId" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "contentType" TEXT NOT NULL,
  "sizeBytes" INTEGER NOT NULL,
  "dataBase64" TEXT NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "MediaAsset_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "MediaAsset_key_key" ON "MediaAsset"("key");
CREATE INDEX IF NOT EXISTS "MediaAsset_tenantId_idx" ON "MediaAsset"("tenantId");
