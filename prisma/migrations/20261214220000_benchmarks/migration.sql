-- AlterTable
ALTER TABLE `PlacementTier` ADD COLUMN `revision` INTEGER NOT NULL DEFAULT 1;

-- CreateTable
CREATE TABLE `Benchmark` (
    `id` VARCHAR(191) NOT NULL,
    `tierId` VARCHAR(64) NOT NULL,
    `version` INTEGER NOT NULL,
    `effectiveAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `description` VARCHAR(300) NOT NULL,
    `rationale` VARCHAR(500) NOT NULL,
    `targets` JSON NOT NULL,

    UNIQUE INDEX `Benchmark_tierId_version_key`(`tierId`, `version`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `GapSnapshot` (
    `id` VARCHAR(191) NOT NULL,
    `selectionId` VARCHAR(191) NOT NULL,
    `competencyId` VARCHAR(191) NOT NULL,
    `benchmarkId` VARCHAR(191) NOT NULL,
    `tierName` VARCHAR(100) NOT NULL,
    `evaluatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `result` JSON NOT NULL,

    INDEX `GapSnapshot_competencyId_idx`(`competencyId`),
    INDEX `GapSnapshot_benchmarkId_idx`(`benchmarkId`),
    UNIQUE INDEX `GapSnapshot_selectionId_competencyId_benchmarkId_key`(`selectionId`, `competencyId`, `benchmarkId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Benchmark` ADD CONSTRAINT `Benchmark_tierId_fkey` FOREIGN KEY (`tierId`) REFERENCES `PlacementTier`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `GapSnapshot` ADD CONSTRAINT `GapSnapshot_selectionId_fkey` FOREIGN KEY (`selectionId`) REFERENCES `GoalSelection`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `GapSnapshot` ADD CONSTRAINT `GapSnapshot_competencyId_fkey` FOREIGN KEY (`competencyId`) REFERENCES `CompetencySnapshot`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `GapSnapshot` ADD CONSTRAINT `GapSnapshot_benchmarkId_fkey` FOREIGN KEY (`benchmarkId`) REFERENCES `Benchmark`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- Provisional educational profiles only. Version one takes effect at deployment.
INSERT INTO Benchmark (id, tierId, version, description, rationale, targets) VALUES
('service-v1', 'service-sde', 1, 'Build a regular practice habit across common problem types.', 'Emphasize consistency and breadth while building difficulty depth.', '{"dsa":60,"consistency":70,"depth":50,"breadth":65}'),
('product-v1', 'product-sde', 1, 'Practice algorithms across varied topics and harder problems.', 'Emphasize DSA and difficulty depth alongside sustained practice.', '{"dsa":85,"consistency":75,"depth":80,"breadth":75}'),
('core-v1', 'core-analyst', 1, 'Keep a broad coding foundation alongside discipline-specific study.', 'Emphasize regular practice and topic variety. Domain expertise is outside this comparison.', '{"dsa":50,"consistency":60,"depth":40,"breadth":65}');
