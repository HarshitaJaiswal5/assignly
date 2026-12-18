/*
  Warnings:

  - You are about to drop the column `proofUrl` on the `applications` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "applications" DROP COLUMN "proofUrl",
ADD COLUMN     "proofKey" TEXT;
