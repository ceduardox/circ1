-- AlterTable
ALTER TABLE "tiktok_creator_pool" ADD COLUMN     "creator_rate" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "tiktok_creators" ADD COLUMN     "creator_rate" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "tiktok_sales" ADD COLUMN     "creator_rate" DOUBLE PRECISION NOT NULL DEFAULT 0;
