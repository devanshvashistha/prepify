-- CreateTable
CREATE TABLE `Question` (
    `id` VARCHAR(191) NOT NULL,
    `topicId` VARCHAR(191) NOT NULL,
    `prompt` TEXT NOT NULL,
    `choices` JSON NOT NULL,
    `correct` INTEGER NOT NULL,
    `explanation` TEXT NOT NULL,
    `difficulty` ENUM('EASY', 'MEDIUM', 'HARD') NOT NULL,
    `published` BOOLEAN NOT NULL DEFAULT false,
    `revision` INTEGER NOT NULL DEFAULT 1,

    INDEX `Question_topicId_published_difficulty_idx`(`topicId`, `published`, `difficulty`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Paper` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(120) NOT NULL,
    `kind` ENUM('QUIZ', 'MOCK') NOT NULL,
    `instructions` TEXT NOT NULL,
    `minutes` INTEGER NULL,
    `allowUntimed` BOOLEAN NOT NULL DEFAULT false,
    `sections` JSON NOT NULL,
    `published` BOOLEAN NOT NULL DEFAULT false,
    `revision` INTEGER NOT NULL DEFAULT 1,

    INDEX `Paper_published_kind_idx`(`published`, `kind`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Attempt` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `paperId` VARCHAR(191) NOT NULL,
    `paperRevision` INTEGER NOT NULL,
    `title` VARCHAR(120) NOT NULL,
    `kind` ENUM('QUIZ', 'MOCK') NOT NULL,
    `instructions` TEXT NOT NULL,
    `questions` JSON NOT NULL,
    `answers` JSON NOT NULL,
    `total` INTEGER NOT NULL,
    `score` INTEGER NULL,
    `startedAt` DATETIME(3) NOT NULL,
    `deadline` DATETIME(3) NULL,
    `finishedAt` DATETIME(3) NULL,
    `version` INTEGER NOT NULL DEFAULT 1,
    `active` BOOLEAN NULL DEFAULT true,

    INDEX `Attempt_userId_startedAt_idx`(`userId`, `startedAt`),
    INDEX `Attempt_userId_active_deadline_idx`(`userId`, `active`, `deadline`),
    UNIQUE INDEX `Attempt_userId_paperId_active_key`(`userId`, `paperId`, `active`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Question` ADD CONSTRAINT `Question_topicId_fkey` FOREIGN KEY (`topicId`) REFERENCES `StudyTopic`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Attempt` ADD CONSTRAINT `Attempt_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Attempt` ADD CONSTRAINT `Attempt_paperId_fkey` FOREIGN KEY (`paperId`) REFERENCES `Paper`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
