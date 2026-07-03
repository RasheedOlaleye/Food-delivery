-- CreateTable
CREATE TABLE "settings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "tax_rate" DECIMAL(5,4) NOT NULL DEFAULT 0.08,
    "free_delivery_threshold" DECIMAL(10,2) NOT NULL DEFAULT 40.00,
    "standard_delivery_fee" DECIMAL(10,2) NOT NULL DEFAULT 4.99,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "settings_pkey" PRIMARY KEY ("id")
);
