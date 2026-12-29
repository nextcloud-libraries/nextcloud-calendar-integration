/*
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import type { EventEditor } from './editor.ts'
import type { EventEditorEvent } from './event.ts'

/**
 * Identifies an event editor extension.
 */
export interface EventEditorExtensionId {
	/** Id of the Nextcloud app providing the extension */
	app: string
	/** Name of the extension, unique within the app */
	name: string
}

/**
 * Options of {@link EventEditorExtensionContext.onDispose}.
 */
export interface OnDisposeOptions {
	/** Called when the extension is disposed */
	callback: () => void
}

/**
 * Result of {@link EventEditorExtensionContext.onDispose}: the subscription of the callback.
 */
export interface OnDisposeResult {
	/**
	 * Stop calling the callback. Calling it more than once does nothing.
	 */
	unsubscribe(): void
}

/**
 * Context passed to {@link EventEditorExtension.setup}: the event and editor the extension is set up in.
 */
export interface EventEditorExtensionContext {
	/** The event being edited */
	readonly event: EventEditorEvent
	/** The editor the event is edited in */
	readonly editor: EventEditor

	/**
	 * Register a callback to clean up what the extension set up, e.g. to unmount a Vue app.
	 *
	 * Called when the extension is no longer used, e.g. because the editor was closed or the extension was unregistered.
	 *
	 * @param options - The callback to register
	 * @return The subscription of the callback
	 */
	onDispose(options: OnDisposeOptions): OnDisposeResult
}

/**
 * Extension of the event editor.
 */
export interface EventEditorExtension {
	/** Id of the Nextcloud app providing the extension */
	app: string
	/** Name of the extension, unique within the app */
	name: string

	/**
	 * Set up the extension in an event editor.
	 *
	 * Called once an editor opens an event.
	 *
	 * @param ctx - The context to set up the extension in
	 */
	setup(ctx: EventEditorExtensionContext): void
}
