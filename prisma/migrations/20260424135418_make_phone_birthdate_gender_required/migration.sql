/*
  Warnings:

  - Made the column `birth_date` on table `users` required. This step will fail if there are existing NULL values in that column.
  - Made the column `phone_number` on table `users` required. This step will fail if there are existing NULL values in that column.
  - Made the column `gender` on table `users` required. This step will fail if there are existing NULL values in that column.

*/
-- Preenche registros existentes com valores padrão antes de tornar NOT NULL
UPDATE "users" SET "birth_date" = '1900-01-01' WHERE "birth_date" IS NULL;
UPDATE "users" SET "phone_number" = '00000000000' WHERE "phone_number" IS NULL;
UPDATE "users" SET "gender" = 'OTHER' WHERE "gender" IS NULL;

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "birth_date" SET NOT NULL,
ALTER COLUMN "phone_number" SET NOT NULL,
ALTER COLUMN "gender" SET NOT NULL;
