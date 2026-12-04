/*
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

/**
 * What part of the event is saved.
 *
 * - `this`: only the edited occurrence, or the whole event if it does not recur.
 * - `this-and-future`: the edited occurrence and all following ones.
 * - `all`: all occurrences.
 */
export type EventEditorSaveScope = 'this' | 'this-and-future' | 'all'

/**
 * Details passed to the callbacks of {@link EventEditorEvent.onSave}.
 */
export interface OnSaveCallbackDetails {
	/** What part of the event is saved */
	scope: EventEditorSaveScope
}

/**
 * Result of {@link EventEditorEvent.onSave}: the subscription of the callback.
 */
export interface OnSaveResult {
	/**
	 * Stop calling the callback. Calling it more than once does nothing.
	 */
	unsubscribe(): void
}

/**
 * Options of {@link EventEditorEvent.onSave}.
 */
export interface OnSaveOptions {
	/** Called before the event is saved */
	callback: (details: OnSaveCallbackDetails) => void
}

/**
 * Options of {@link EventEditorEvent.getProperty}: the property to get from the event.
 */
export interface GetPropertyOptions {
	/** Name of the iCalendar property, e.g. `X-MYAPP-EXAMPLE` */
	name: string
}

/**
 * Options of {@link EventEditorEvent.setProperty}: the property to set on the event.
 */
export interface SetPropertyOptions {
	/** Name of the iCalendar property, e.g. `X-MYAPP-EXAMPLE` */
	name: string
	/** Value of the property */
	value: string
}

/**
 * Details passed to the callbacks of {@link EventEditorEvent.onPropertyChange}.
 */
export interface OnPropertyChangeCallbackDetails {
	/** Name of the property, as given to {@link EventEditorEvent.onPropertyChange} */
	name: string
	/** New value of the property, `null` if it is not set or its value is not text */
	value: string | null
}

/**
 * Options of {@link EventEditorEvent.onPropertyChange}.
 */
export interface OnPropertyChangeOptions {
	/** Name of the iCalendar property, e.g. `X-MYAPP-EXAMPLE` */
	name: string
	/** Called when the value of the property changed */
	callback: (details: OnPropertyChangeCallbackDetails) => void
}

/**
 * Result of {@link EventEditorEvent.onPropertyChange}: the subscription of the callback.
 */
export interface OnPropertyChangeResult {
	/**
	 * Stop calling the callback. Calling it more than once does nothing.
	 */
	unsubscribe(): void
}

/**
 * Event being edited in the event editor.
 *
 * Extensions can access only some of its properties, all with text values:
 * - `SUMMARY`, `LOCATION` and `DESCRIPTION`, which the editor manages.
 *   Setting them changes them in the editor, as if the user changed them.
 *   `SUMMARY` and `LOCATION` can only be set with `full` access, `DESCRIPTION` with `respond` access as well.
 * - Custom properties starting with `X-`, except those starting with `X-NC-`, which are reserved for Nextcloud.
 *
 * Accessing other properties throws.
 * More properties might be accessible in the future.
 * Names are case-insensitive.
 */
export interface EventEditorEvent {
	/**
	 * Get the value of a property of the event.
	 *
	 * @param options - The property to get
	 * @return The value, `null` if the property is not set or its value is not text
	 */
	getProperty(options: GetPropertyOptions): string | null

	/**
	 * Register a callback that is called when the value of a property changes while the editor is open:
	 * when any extension, including this one, sets it to another value,
	 * or, for the properties the editor manages, when the user changes it.
	 *
	 * @param options - The property and the callback to register
	 * @return The subscription of the callback
	 */
	onPropertyChange(options: OnPropertyChangeOptions): OnPropertyChangeResult

	/**
	 * Register a callback that is called before the event is saved.
	 * Changes made to the event in the callback are saved with it.
	 *
	 * @param options - The callback to register
	 * @return The subscription of the callback
	 */
	onSave(options: OnSaveOptions): OnSaveResult

	/**
	 * Set a property of the event.
	 * It replaces any property with the same name.
	 * The change is saved with the event.
	 *
	 * Only some properties can be set, see {@link EventEditorEvent}.
	 * Throws if the user's access does not allow changing the property.
	 *
	 * @param options - The property to set
	 */
	setProperty(options: SetPropertyOptions): void
}
