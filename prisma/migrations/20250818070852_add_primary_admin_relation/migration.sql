/*
  Warnings:

  - A unique constraint covering the columns `[clinicCode]` on the table `Clinic` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[primaryAdminId]` on the table `Clinic` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `clinicCode` to the `Clinic` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Clinic" ADD COLUMN     "address" TEXT,
ADD COLUMN     "adminEmail" TEXT,
ADD COLUMN     "adminName" TEXT,
ADD COLUMN     "adminPhone" TEXT,
ADD COLUMN     "clinicCode" TEXT NOT NULL,
ADD COLUMN     "logoUrl" TEXT,
ADD COLUMN     "primaryAdminId" TEXT;

-- AlterTable
ALTER TABLE "public"."ClinicUser" ADD COLUMN     "phone" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Clinic_clinicCode_key" ON "public"."Clinic"("clinicCode");

-- CreateIndex
CREATE UNIQUE INDEX "Clinic_primaryAdminId_key" ON "public"."Clinic"("primaryAdminId");

-- AddForeignKey
ALTER TABLE "public"."Clinic" ADD CONSTRAINT "Clinic_primaryAdminId_fkey" FOREIGN KEY ("primaryAdminId") REFERENCES "public"."ClinicUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;
