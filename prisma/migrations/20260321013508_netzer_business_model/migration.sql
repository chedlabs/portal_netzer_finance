/*
  Warnings:

  - You are about to drop the column `borrower` on the `operations` table. All the data in the column will be lost.
  - You are about to drop the column `borrower_cnpj` on the `operations` table. All the data in the column will be lost.
  - You are about to drop the column `category` on the `operations` table. All the data in the column will be lost.
  - You are about to drop the column `region` on the `operations` table. All the data in the column will be lost.
  - You are about to drop the column `sector` on the `operations` table. All the data in the column will be lost.
  - The `rating` column on the `operations` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `previous_grade` column on the `rating_history` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - Added the required column `borrower_id` to the `operations` table without a default value. This is not possible if the table is not empty.
  - Added the required column `guarantee_type` to the `operations` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `new_grade` on the `rating_history` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "BorrowerType" AS ENUM ('IGREJA', 'ESCOLA');

-- CreateEnum
CREATE TYPE "GuaranteeType" AS ENUM ('REAL_ESTATE', 'GUARANTOR', 'BOTH');

-- CreateEnum
CREATE TYPE "InterestPayment" AS ENUM ('MONTHLY', 'AT_MATURITY');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "DocumentCategory" ADD VALUE 'CCB';
ALTER TYPE "DocumentCategory" ADD VALUE 'DEBENTURE_TERM';

-- DropIndex
DROP INDEX "operations_category_idx";

-- AlterTable
ALTER TABLE "investments" ADD COLUMN     "debentures" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "interest_payment" "InterestPayment" NOT NULL DEFAULT 'MONTHLY';

-- AlterTable
ALTER TABLE "investors" ALTER COLUMN "bank_name" SET DEFAULT '',
ALTER COLUMN "bank_agency" SET DEFAULT '',
ALTER COLUMN "bank_account" SET DEFAULT '';

-- AlterTable
ALTER TABLE "operations" DROP COLUMN "borrower",
DROP COLUMN "borrower_cnpj",
DROP COLUMN "category",
DROP COLUMN "region",
DROP COLUMN "sector",
ADD COLUMN     "borrower_id" TEXT NOT NULL,
ADD COLUMN     "cdi_percentage" DECIMAL(5,2),
ADD COLUMN     "debenture_par" DECIMAL(18,2) NOT NULL DEFAULT 1000,
ADD COLUMN     "grace_period_days" INTEGER NOT NULL DEFAULT 160,
ADD COLUMN     "guarantee_ratio" DECIMAL(5,2),
ADD COLUMN     "guarantee_type" "GuaranteeType" NOT NULL,
ADD COLUMN     "guarantee_value" DECIMAL(18,2),
ADD COLUMN     "guarantor_assets" DECIMAL(18,2),
ADD COLUMN     "guarantor_ratio" DECIMAL(5,2),
ADD COLUMN     "interest_payment" "InterestPayment" NOT NULL DEFAULT 'MONTHLY',
ALTER COLUMN "term_months" SET DEFAULT 60,
DROP COLUMN "rating",
ADD COLUMN     "rating" TEXT NOT NULL DEFAULT 'AAA';

-- AlterTable
ALTER TABLE "profitability_snapshots" ADD COLUMN     "default_rate" DECIMAL(5,4) NOT NULL DEFAULT 0,
ADD COLUMN     "delinquency_rate" DECIMAL(5,4) NOT NULL DEFAULT 0,
ADD COLUMN     "litigation_count" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "rating_history" DROP COLUMN "previous_grade",
ADD COLUMN     "previous_grade" TEXT,
DROP COLUMN "new_grade",
ADD COLUMN     "new_grade" TEXT NOT NULL;

-- DropEnum
DROP TYPE "OperationCategory";

-- DropEnum
DROP TYPE "RatingGrade";

-- CreateTable
CREATE TABLE "borrowers" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "cnpj" TEXT NOT NULL,
    "type" "BorrowerType" NOT NULL,
    "leader" TEXT,
    "members" INTEGER,
    "followers" INTEGER,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "founded_year" INTEGER,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "borrowers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "borrowers_cnpj_key" ON "borrowers"("cnpj");

-- CreateIndex
CREATE INDEX "borrowers_type_idx" ON "borrowers"("type");

-- CreateIndex
CREATE INDEX "borrowers_state_idx" ON "borrowers"("state");

-- CreateIndex
CREATE INDEX "operations_borrower_id_idx" ON "operations"("borrower_id");

-- AddForeignKey
ALTER TABLE "operations" ADD CONSTRAINT "operations_borrower_id_fkey" FOREIGN KEY ("borrower_id") REFERENCES "borrowers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
