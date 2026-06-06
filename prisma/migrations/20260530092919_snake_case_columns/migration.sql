/*
  Warnings:

  - You are about to drop the column `adminFeedback` on the `reports` table. All the data in the column will be lost.
  - You are about to drop the column `adminImage` on the `reports` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `reports` table. All the data in the column will be lost.
  - You are about to drop the column `createdBy` on the `reports` table. All the data in the column will be lost.
  - You are about to drop the column `deletedAt` on the `reports` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `reports` table. All the data in the column will be lost.
  - You are about to drop the column `updatedBy` on the `reports` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `reports` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `deletedAt` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `users` table. All the data in the column will be lost.
  - Added the required column `updated_at` to the `reports` table without a default value. This is not possible if the table is not empty.
  - Added the required column `user_id` to the `reports` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `users` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "reports" DROP CONSTRAINT "reports_createdBy_fkey";

-- DropForeignKey
ALTER TABLE "reports" DROP CONSTRAINT "reports_updatedBy_fkey";

-- DropForeignKey
ALTER TABLE "reports" DROP CONSTRAINT "reports_userId_fkey";

-- Rename columns in reports
ALTER TABLE "reports" RENAME COLUMN "adminFeedback" TO "admin_feedback";
ALTER TABLE "reports" RENAME COLUMN "adminImage" TO "admin_image";
ALTER TABLE "reports" RENAME COLUMN "userId" TO "user_id";
ALTER TABLE "reports" RENAME COLUMN "createdBy" TO "created_by";
ALTER TABLE "reports" RENAME COLUMN "updatedBy" TO "updated_by";
ALTER TABLE "reports" RENAME COLUMN "createdAt" TO "created_at";
ALTER TABLE "reports" RENAME COLUMN "updatedAt" TO "updated_at";
ALTER TABLE "reports" RENAME COLUMN "deletedAt" TO "deleted_at";

-- Rename columns in users
ALTER TABLE "users" RENAME COLUMN "createdAt" TO "created_at";
ALTER TABLE "users" RENAME COLUMN "updatedAt" TO "updated_at";
ALTER TABLE "users" RENAME COLUMN "deletedAt" TO "deleted_at";

-- Recreate foreign keys with new column names
ALTER TABLE "reports" ADD CONSTRAINT "reports_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "reports" ADD CONSTRAINT "reports_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "reports" ADD CONSTRAINT "reports_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
