-- CreateTable
CREATE TABLE `StudyUnit` (
    `id` VARCHAR(191) NOT NULL,
    `subjectId` VARCHAR(191) NOT NULL,
    `title` VARCHAR(120) NOT NULL,
    `position` INTEGER NOT NULL,
    `published` BOOLEAN NOT NULL DEFAULT false,
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `StudyUnit_subjectId_title_key`(`subjectId`, `title`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `StudyTopic` (
    `id` VARCHAR(191) NOT NULL,
    `unitId` VARCHAR(191) NOT NULL,
    `title` VARCHAR(120) NOT NULL,
    `position` INTEGER NOT NULL,
    `published` BOOLEAN NOT NULL DEFAULT false,
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `StudyTopic_unitId_title_key`(`unitId`, `title`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TopicRequirement` (
    `topicId` VARCHAR(191) NOT NULL,
    `requiredId` VARCHAR(191) NOT NULL,

    INDEX `TopicRequirement_requiredId_idx`(`requiredId`),
    PRIMARY KEY (`topicId`, `requiredId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `StudyItem` (
    `id` VARCHAR(191) NOT NULL,
    `topicId` VARCHAR(191) NOT NULL,
    `kind` ENUM('LESSON', 'READING', 'PROBLEM') NOT NULL,
    `title` VARCHAR(120) NOT NULL,
    `position` INTEGER NOT NULL,
    `notes` TEXT NULL,
    `question` TEXT NULL,
    `answer` TEXT NULL,
    `url` VARCHAR(2048) NULL,
    `difficulty` ENUM('EASY', 'MEDIUM', 'HARD') NULL,
    `published` BOOLEAN NOT NULL DEFAULT false,
    `archived` BOOLEAN NOT NULL DEFAULT false,
    `revision` INTEGER NOT NULL DEFAULT 1,
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `StudyItem_topicId_title_key`(`topicId`, `title`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `StudyMark` (
    `userId` VARCHAR(191) NOT NULL,
    `itemId` VARCHAR(191) NOT NULL,
    `bookmarked` BOOLEAN NOT NULL DEFAULT false,
    `completedAt` DATETIME(3) NULL,
    `completedRevision` INTEGER NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `StudyMark_itemId_idx`(`itemId`),
    INDEX `StudyMark_userId_bookmarked_idx`(`userId`, `bookmarked`),
    PRIMARY KEY (`userId`, `itemId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `StudyUnit` ADD CONSTRAINT `StudyUnit_subjectId_fkey` FOREIGN KEY (`subjectId`) REFERENCES `Subject`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StudyTopic` ADD CONSTRAINT `StudyTopic_unitId_fkey` FOREIGN KEY (`unitId`) REFERENCES `StudyUnit`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TopicRequirement` ADD CONSTRAINT `TopicRequirement_topicId_fkey` FOREIGN KEY (`topicId`) REFERENCES `StudyTopic`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TopicRequirement` ADD CONSTRAINT `TopicRequirement_requiredId_fkey` FOREIGN KEY (`requiredId`) REFERENCES `StudyTopic`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StudyItem` ADD CONSTRAINT `StudyItem_topicId_fkey` FOREIGN KEY (`topicId`) REFERENCES `StudyTopic`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StudyMark` ADD CONSTRAINT `StudyMark_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StudyMark` ADD CONSTRAINT `StudyMark_itemId_fkey` FOREIGN KEY (`itemId`) REFERENCES `StudyItem`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
