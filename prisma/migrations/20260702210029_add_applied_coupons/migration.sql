-- CreateTable
CREATE TABLE "applied_coupons" (
    "user_id" TEXT NOT NULL,
    "code" TEXT NOT NULL,

    CONSTRAINT "applied_coupons_pkey" PRIMARY KEY ("user_id")
);
