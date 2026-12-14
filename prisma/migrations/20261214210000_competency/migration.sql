-- CreateTable
CREATE TABLE `ScoringConfig` (
    `version` INTEGER NOT NULL,
    `algorithm` INTEGER NOT NULL,
    `settings` JSON NOT NULL,
    `rationale` VARCHAR(500) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`version`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CompetencySnapshot` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `configVersion` INTEGER NOT NULL,
    `evaluatedAt` DATETIME(3) NOT NULL,
    `fingerprint` CHAR(64) NOT NULL,
    `evidence` JSON NOT NULL,
    `result` JSON NOT NULL,

    INDEX `CompetencySnapshot_userId_evaluatedAt_idx`(`userId`, `evaluatedAt`),
    INDEX `CompetencySnapshot_configVersion_idx`(`configVersion`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `CompetencySnapshot` ADD CONSTRAINT `CompetencySnapshot_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CompetencySnapshot` ADD CONSTRAINT `CompetencySnapshot_configVersion_fkey` FOREIGN KEY (`configVersion`) REFERENCES `ScoringConfig`(`version`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- Provisional engineering defaults. Versions are insert-only for the runtime account.
INSERT INTO `ScoringConfig` (`version`, `algorithm`, `settings`, `rationale`)
VALUES (1, 1, '{"minimum":3,"windowDays":28,"dayTarget":14,"solveTarget":30,"topicTarget":12,"easy":25,"medium":60,"hard":100,"frequency":70,"weights":{"dsa":[30,30,10,30],"consistency":[10,0,90,0],"depth":[10,90,0,0],"breadth":[0,0,0,100]}}', 'Initial provisional rubric for evaluation. Expert review and sensitivity analysis pending.');
