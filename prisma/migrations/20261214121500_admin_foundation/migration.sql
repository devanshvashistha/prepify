-- AlterTable
ALTER TABLE `AuditEvent` ADD COLUMN `actorId` VARCHAR(191) NULL,
    ADD COLUMN `details` TEXT NULL,
    ADD COLUMN `subjectId` VARCHAR(191) NULL;

-- CreateTable
CREATE TABLE `AdminGrant` (
    `userId` VARCHAR(191) NOT NULL,
    `permission` ENUM('STUDENTS', 'CONTENT', 'AUDIT', 'ACCESS') NOT NULL,

    PRIMARY KEY (`userId`, `permission`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Subject` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `description` VARCHAR(500) NOT NULL,
    `archived` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Subject_name_key`(`name`),
    INDEX `Subject_archived_name_idx`(`archived`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `AuditEvent_actorId_createdAt_idx` ON `AuditEvent`(`actorId`, `createdAt`);

-- CreateIndex
CREATE INDEX `AuditEvent_subjectId_createdAt_idx` ON `AuditEvent`(`subjectId`, `createdAt`);

-- CreateIndex
CREATE INDEX `AuditEvent_createdAt_id_idx` ON `AuditEvent`(`createdAt`, `id`);

-- AddForeignKey
ALTER TABLE `AuditEvent` ADD CONSTRAINT `AuditEvent_actorId_fkey` FOREIGN KEY (`actorId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AuditEvent` ADD CONSTRAINT `AuditEvent_subjectId_fkey` FOREIGN KEY (`subjectId`) REFERENCES `Subject`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AdminGrant` ADD CONSTRAINT `AdminGrant_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Preserve the existing bootstrap administrator's access during upgrades.
INSERT INTO `AdminGrant` (`userId`, `permission`)
SELECT u.`id`, p.`permission` FROM `User` u
CROSS JOIN (
    SELECT 'STUDENTS' AS `permission` UNION ALL SELECT 'CONTENT'
    UNION ALL SELECT 'AUDIT' UNION ALL SELECT 'ACCESS'
) p
WHERE u.`role` = 'ADMIN';
