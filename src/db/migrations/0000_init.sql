CREATE TABLE `log_events` (
	`id` text PRIMARY KEY NOT NULL,
	`profile_id` text NOT NULL,
	`ts` text NOT NULL,
	`units` real NOT NULL,
	`unit_price_cents` integer NOT NULL,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	FOREIGN KEY (`profile_id`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `log_events_profile_ts_idx` ON `log_events` (`profile_id`,`ts`);--> statement-breakpoint
CREATE TABLE `profiles` (
	`id` text PRIMARY KEY NOT NULL,
	`substance` text NOT NULL,
	`product_label` text NOT NULL,
	`unit_price_cents` integer NOT NULL,
	`baseline_per_day` real NOT NULL,
	`start_date` text NOT NULL,
	`created_at` text DEFAULT (current_timestamp) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `taper_plans` (
	`id` text PRIMARY KEY NOT NULL,
	`profile_id` text NOT NULL,
	`start_date` text NOT NULL,
	`target_date` text NOT NULL,
	`start_rate` real NOT NULL,
	`curve` text DEFAULT 'linear' NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	FOREIGN KEY (`profile_id`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `taper_plans_profile_status_idx` ON `taper_plans` (`profile_id`,`status`);