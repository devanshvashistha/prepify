-- Seed SQL used CURRENT_TIMESTAMP in the database session's local zone.
-- Convert only those three DATETIME values to the UTC convention used by Prisma.
UPDATE Benchmark
SET effectiveAt = TIMESTAMPADD(MICROSECOND, CAST(UNIX_TIMESTAMP(effectiveAt) * 1000000 AS SIGNED), '1970-01-01 00:00:00')
WHERE version = 1 AND id IN ('service-v1', 'product-v1', 'core-v1');
