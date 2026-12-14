-- CreateTable
CREATE TABLE `InterviewQuestion` (
    `id` VARCHAR(191) NOT NULL,
    `category` ENUM('DSA', 'DBMS', 'OS', 'CN', 'LANGUAGE', 'OOP', 'PROJECT', 'HR', 'INTRODUCTION', 'STRENGTHS', 'BEHAVIORAL', 'RESEARCH') NOT NULL,
    `difficulty` ENUM('EASY', 'MEDIUM', 'HARD') NOT NULL,
    `prompt` VARCHAR(500) NOT NULL,
    `guidance` TEXT NOT NULL,
    `reference` VARCHAR(2048) NULL,
    `published` BOOLEAN NOT NULL DEFAULT false,
    `revision` INTEGER NOT NULL DEFAULT 1,

    INDEX `InterviewQuestion_published_category_difficulty_idx`(`published`, `category`, `difficulty`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `InterviewProgress` (
    `userId` VARCHAR(191) NOT NULL,
    `questionId` VARCHAR(191) NOT NULL,
    `saved` BOOLEAN NOT NULL DEFAULT false,
    `status` ENUM('NEW', 'PREPARED', 'REVISIT', 'REVISED') NOT NULL DEFAULT 'NEW',
    `revision` INTEGER NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `InterviewProgress_questionId_idx`(`questionId`),
    PRIMARY KEY (`userId`, `questionId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ResumeVersion` (
    `id` CHAR(36) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `number` INTEGER NOT NULL,
    `label` VARCHAR(100) NULL,
    `targetRole` VARCHAR(100) NULL,
    `size` INTEGER NULL,
    `pdf` LONGBLOB NULL,
    `revision` INTEGER NOT NULL DEFAULT 1,
    `uploadedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deletedAt` DATETIME(3) NULL,

    INDEX `ResumeVersion_userId_uploadedAt_idx`(`userId`, `uploadedAt`),
    UNIQUE INDEX `ResumeVersion_userId_number_key`(`userId`, `number`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `InterviewProgress` ADD CONSTRAINT `InterviewProgress_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InterviewProgress` ADD CONSTRAINT `InterviewProgress_questionId_fkey` FOREIGN KEY (`questionId`) REFERENCES `InterviewQuestion`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ResumeVersion` ADD CONSTRAINT `ResumeVersion_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
