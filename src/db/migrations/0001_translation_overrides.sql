CREATE TABLE `translation_overrides` (
	`id` text PRIMARY KEY NOT NULL,
	`unit_cost_cents` integer NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL
);
