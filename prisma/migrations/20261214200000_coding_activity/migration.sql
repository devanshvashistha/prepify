-- CreateTable
CREATE TABLE `CodingProfile` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `platform` ENUM('LEETCODE', 'CODECHEF', 'HACKERRANK', 'GEEKSFORGEEKS') NOT NULL,
    `handle` VARCHAR(64) NOT NULL,
    `connectedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `disconnectedAt` DATETIME(3) NULL,
    `lastSyncAt` DATETIME(3) NULL,
    `lastImportAt` DATETIME(3) NULL,

    INDEX `CodingProfile_userId_disconnectedAt_idx`(`userId`, `disconnectedAt`),
    UNIQUE INDEX `CodingProfile_userId_platform_handle_key`(`userId`, `platform`, `handle`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CodingSync` (
    `id` VARCHAR(191) NOT NULL,
    `profileId` VARCHAR(191) NOT NULL,
    `source` ENUM('FILE', 'FEED') NOT NULL,
    `state` ENUM('RUNNING', 'SUCCESS', 'UNSUPPORTED', 'UNAVAILABLE', 'DENIED', 'RATE_LIMITED', 'TIMEOUT', 'INVALID_DATA', 'FAILED', 'INTERRUPTED') NOT NULL DEFAULT 'RUNNING',
    `active` BOOLEAN NULL DEFAULT true,
    `startedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `finishedAt` DATETIME(3) NULL,
    `received` INTEGER NULL,
    `added` INTEGER NULL,
    `fields` JSON NULL,

    INDEX `CodingSync_profileId_startedAt_idx`(`profileId`, `startedAt`),
    INDEX `CodingSync_startedAt_idx`(`startedAt`),
    UNIQUE INDEX `CodingSync_profileId_active_key`(`profileId`, `active`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CodingEvent` (
    `id` VARCHAR(191) NOT NULL,
    `profileId` VARCHAR(191) NOT NULL,
    `source` ENUM('FILE', 'FEED') NOT NULL,
    `eventKey` CHAR(64) NOT NULL,
    `problemId` VARCHAR(120) NOT NULL,
    `title` VARCHAR(200) NULL,
    `topics` JSON NOT NULL,
    `difficulty` ENUM('EASY', 'MEDIUM', 'HARD') NULL,
    `outcome` ENUM('SOLVED', 'ATTEMPTED') NULL,
    `occurredAt` DATETIME(3) NULL,
    `retrievedAt` DATETIME(3) NOT NULL,

    INDEX `CodingEvent_profileId_problemId_idx`(`profileId`, `problemId`),
    INDEX `CodingEvent_profileId_occurredAt_idx`(`profileId`, `occurredAt`),
    UNIQUE INDEX `CodingEvent_profileId_source_eventKey_key`(`profileId`, `source`, `eventKey`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `CodingProfile` ADD CONSTRAINT `CodingProfile_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CodingSync` ADD CONSTRAINT `CodingSync_profileId_fkey` FOREIGN KEY (`profileId`) REFERENCES `CodingProfile`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CodingEvent` ADD CONSTRAINT `CodingEvent_profileId_fkey` FOREIGN KEY (`profileId`) REFERENCES `CodingProfile`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
