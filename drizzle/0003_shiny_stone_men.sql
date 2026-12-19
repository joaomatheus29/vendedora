CREATE TABLE `creator_leads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(160) NOT NULL,
	`email` varchar(320) NOT NULL,
	`category` varchar(120) NOT NULL,
	`status` varchar(32) NOT NULL DEFAULT 'new',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `creator_leads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `creator_leads_email_idx` ON `creator_leads` (`email`);