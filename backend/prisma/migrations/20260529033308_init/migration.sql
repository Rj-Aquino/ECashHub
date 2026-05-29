-- AlterTable
ALTER TABLE "otp_codes" ADD COLUMN     "mobileNumber" TEXT,
ALTER COLUMN "userId" DROP NOT NULL;
