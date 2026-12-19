CREATE TABLE `stripe_connected_accounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`stripeAccountId` varchar(255) NOT NULL,
	`country` varchar(2) NOT NULL DEFAULT 'BR',
	`accountType` varchar(32) NOT NULL DEFAULT 'express',
	`detailsSubmitted` boolean NOT NULL DEFAULT false,
	`chargesEnabled` boolean NOT NULL DEFAULT false,
	`payoutsEnabled` boolean NOT NULL DEFAULT false,
	`onboardingStatus` varchar(32) NOT NULL DEFAULT 'in_progress',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `stripe_connected_accounts_id` PRIMARY KEY(`id`),
	CONSTRAINT `stripe_connected_accounts_userId_unique` UNIQUE(`userId`),
	CONSTRAINT `stripe_connected_accounts_stripeAccountId_unique` UNIQUE(`stripeAccountId`)
);
