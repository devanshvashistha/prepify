-- Run as the database owner after deployment. Adjust account and database names if needed.
GRANT INSERT (id, name, email, emailVerified, image, createdAt, updatedAt),
      UPDATE (emailVerified, updatedAt) ON prepify.User TO 'prepify'@'127.0.0.1';
GRANT INSERT, UPDATE, DELETE ON prepify.Session TO 'prepify'@'127.0.0.1';
GRANT INSERT, UPDATE, DELETE ON prepify.Account TO 'prepify'@'127.0.0.1';
GRANT INSERT, UPDATE, DELETE ON prepify.Verification TO 'prepify'@'127.0.0.1';
GRANT INSERT, UPDATE, DELETE ON prepify.RateLimit TO 'prepify'@'127.0.0.1';
GRANT UPDATE (name) ON prepify.User TO 'prepify'@'127.0.0.1';
GRANT INSERT, UPDATE ON prepify.StudentProfile TO 'prepify'@'127.0.0.1';
GRANT INSERT ON prepify.GoalSelection TO 'prepify'@'127.0.0.1';
GRANT UPDATE (role, status) ON prepify.User TO 'prepify'@'127.0.0.1';
GRANT INSERT, DELETE ON prepify.AdminGrant TO 'prepify'@'127.0.0.1';
GRANT INSERT ON prepify.AuditEvent TO 'prepify'@'127.0.0.1';
GRANT INSERT, UPDATE ON prepify.Subject TO 'prepify'@'127.0.0.1';
GRANT INSERT, UPDATE ON prepify.StudyUnit TO 'prepify'@'127.0.0.1';
GRANT INSERT, UPDATE ON prepify.StudyTopic TO 'prepify'@'127.0.0.1';
GRANT INSERT, DELETE ON prepify.TopicRequirement TO 'prepify'@'127.0.0.1';
GRANT INSERT, UPDATE ON prepify.StudyItem TO 'prepify'@'127.0.0.1';
GRANT INSERT, UPDATE ON prepify.StudyMark TO 'prepify'@'127.0.0.1';
GRANT INSERT, UPDATE ON prepify.Question TO 'prepify'@'127.0.0.1';
GRANT INSERT, UPDATE ON prepify.Paper TO 'prepify'@'127.0.0.1';
GRANT INSERT, UPDATE (answers, version, active, finishedAt, score) ON prepify.Attempt TO 'prepify'@'127.0.0.1';
GRANT INSERT, UPDATE ON prepify.InterviewQuestion TO 'prepify'@'127.0.0.1';
GRANT INSERT, UPDATE ON prepify.InterviewProgress TO 'prepify'@'127.0.0.1';
GRANT INSERT, UPDATE (label, targetRole, size, pdf, revision, deletedAt) ON prepify.ResumeVersion TO 'prepify'@'127.0.0.1';
GRANT INSERT, UPDATE (connectedAt, disconnectedAt, lastSyncAt, lastImportAt) ON prepify.CodingProfile TO 'prepify'@'127.0.0.1';
GRANT INSERT, UPDATE ON prepify.CodingSync TO 'prepify'@'127.0.0.1';
GRANT INSERT, UPDATE ON prepify.CodingEvent TO 'prepify'@'127.0.0.1';
