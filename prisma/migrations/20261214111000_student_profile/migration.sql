-- CreateTable
CREATE TABLE `StudentProfile` (
    `userId` VARCHAR(191) NOT NULL,
    `institution` VARCHAR(160) NOT NULL,
    `discipline` VARCHAR(120) NOT NULL,
    `degree` VARCHAR(100) NULL,
    `graduationYear` SMALLINT UNSIGNED NOT NULL,
    `tierId` VARCHAR(64) NULL,
    `completedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `StudentProfile_tierId_idx`(`tierId`),
    CONSTRAINT `StudentProfile_completion` CHECK ((`tierId` IS NULL) = (`completedAt` IS NULL)),
    PRIMARY KEY (`userId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PlacementTier` (
    `id` VARCHAR(64) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `description` VARCHAR(300) NOT NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `PlacementTier_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `GoalSelection` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `tierId` VARCHAR(64) NOT NULL,
    `evaluationRequestedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `evaluatedAt` DATETIME(3) NULL,

    INDEX `GoalSelection_userId_evaluationRequestedAt_idx`(`userId`, `evaluationRequestedAt`),
    INDEX `GoalSelection_tierId_idx`(`tierId`),
    INDEX `GoalSelection_evaluatedAt_evaluationRequestedAt_idx`(`evaluatedAt`, `evaluationRequestedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `StudentProfile` ADD CONSTRAINT `StudentProfile_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StudentProfile` ADD CONSTRAINT `StudentProfile_tierId_fkey` FOREIGN KEY (`tierId`) REFERENCES `PlacementTier`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `GoalSelection` ADD CONSTRAINT `GoalSelection_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `StudentProfile`(`userId`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `GoalSelection` ADD CONSTRAINT `GoalSelection_tierId_fkey` FOREIGN KEY (`tierId`) REFERENCES `PlacementTier`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- Initial goals from §5.6. Target vectors belong to versioned benchmarks in Phase 10.
INSERT INTO `PlacementTier` (`id`, `name`, `description`) VALUES
('service-sde', 'Service-based SDE', 'Develop and maintain software for clients across different industries.'),
('product-sde', 'Product-based SDE', 'Build and improve features for a software product and its users.'),
('core-analyst', 'Core/Analyst', 'Apply your academic discipline or analytical skills to technical and business problems.');
