CREATE TABLE `evaluations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`evaluator` varchar(120) NOT NULL,
	`category` varchar(120) NOT NULL,
	`outcome` enum('passed','failed','pending') NOT NULL DEFAULT 'pending',
	`notes` text,
	`completedAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `evaluations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `trackerSettings` (
	`id` int NOT NULL,
	`completionTarget` int NOT NULL DEFAULT 40,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `trackerSettings_id` PRIMARY KEY(`id`)
);
