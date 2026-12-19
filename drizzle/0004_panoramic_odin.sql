CREATE TABLE `marketplace_orders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`buyerUserId` int NOT NULL,
	`productSlug` varchar(160) NOT NULL,
	`productTitle` varchar(255) NOT NULL,
	`sellerName` varchar(160) NOT NULL,
	`amount` int NOT NULL,
	`currency` varchar(8) NOT NULL DEFAULT 'brl',
	`paymentMethod` varchar(32) NOT NULL DEFAULT 'unknown',
	`status` varchar(32) NOT NULL DEFAULT 'pending',
	`stripeCheckoutSessionId` varchar(255) NOT NULL,
	`stripePaymentIntentId` varchar(255),
	`paidAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `marketplace_orders_id` PRIMARY KEY(`id`),
	CONSTRAINT `marketplace_orders_stripeCheckoutSessionId_unique` UNIQUE(`stripeCheckoutSessionId`)
);
--> statement-breakpoint
CREATE INDEX `marketplace_orders_buyer_created_idx` ON `marketplace_orders` (`buyerUserId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `marketplace_orders_status_idx` ON `marketplace_orders` (`status`);