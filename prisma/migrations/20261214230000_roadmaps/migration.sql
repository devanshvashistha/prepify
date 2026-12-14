-- CreateTable
CREATE TABLE `RoadmapVersion` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `version` INTEGER NOT NULL,
    `gapId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `fingerprint` CHAR(64) NOT NULL,
    `plan` JSON NOT NULL,
    `changes` JSON NOT NULL,

    INDEX `RoadmapVersion_gapId_idx`(`gapId`),
    UNIQUE INDEX `RoadmapVersion_userId_version_key`(`userId`, `version`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `RoadmapVersion` ADD CONSTRAINT `RoadmapVersion_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RoadmapVersion` ADD CONSTRAINT `RoadmapVersion_gapId_fkey` FOREIGN KEY (`gapId`) REFERENCES `GapSnapshot`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
