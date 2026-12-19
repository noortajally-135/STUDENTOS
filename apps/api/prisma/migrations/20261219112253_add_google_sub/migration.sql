/*
  Warnings:

  - A unique constraint covering the columns `[google_sub]` on the table `users` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `users` ADD COLUMN `google_sub` VARCHAR(255) NULL,
    MODIFY `timezone` VARCHAR(64) NOT NULL DEFAULT 'Asia/Dhaka';

-- CreateIndex
CREATE UNIQUE INDEX `users_google_sub_key` ON `users`(`google_sub`);
