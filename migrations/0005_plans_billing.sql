ALTER TABLE "Tenant" ADD COLUMN "plan" TEXT NOT NULL DEFAULT 'free';
ALTER TABLE "Tenant" ADD COLUMN "planStatus" TEXT NOT NULL DEFAULT 'active';
ALTER TABLE "Tenant" ADD COLUMN "billingCycle" TEXT NOT NULL DEFAULT 'monthly';
ALTER TABLE "Tenant" ADD COLUMN "monthlyOrderLimit" INTEGER DEFAULT 10;
ALTER TABLE "Tenant" ADD COLUMN "billingProvider" TEXT;
ALTER TABLE "Tenant" ADD COLUMN "billingCustomerId" TEXT;
ALTER TABLE "Tenant" ADD COLUMN "billingSubscriptionId" TEXT;
ALTER TABLE "Tenant" ADD COLUMN "trialEndsAt" DATETIME;
ALTER TABLE "Tenant" ADD COLUMN "currentPeriodEnd" DATETIME;

UPDATE "Tenant" SET "plan" = 'pro', "planStatus" = 'active', "monthlyOrderLimit" = NULL WHERE "isDemo" = 1;

CREATE TABLE IF NOT EXISTS "BillingEvent" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "eventId" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "eventType" TEXT NOT NULL,
  "tenantId" TEXT,
  "payloadJson" TEXT NOT NULL DEFAULT '{}',
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS "BillingEvent_eventId_key" ON "BillingEvent"("eventId");
CREATE INDEX IF NOT EXISTS "BillingEvent_tenantId_idx" ON "BillingEvent"("tenantId");
