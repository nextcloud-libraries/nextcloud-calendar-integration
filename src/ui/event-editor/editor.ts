/*
 * SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

/**
 * How the event editor is shown.
 *
 * - `preview`: the popover viewing the event.
 * - `simple`: the popover editing the event.
 * - `full`: the full editor.
 */
export type EventEditorView = 'preview' | 'simple' | 'full'

/**
 * Access of the current user to the edited event, which determines how they may change it.
 *
 * - `view`: the user can only view the event, e.g. because its calendar is shared read-only.
 * - `respond`: the user is invited to the event by someone else and can respond to the invitation,
 *   but the details of the event are kept as the organizer set them.
 * - `full`: the user organizes the event, or it has no attendees, and can change all of it.
 */
export type EventEditorAccess = 'view' | 'respond' | 'full'

/**
 * Where in the event editor a custom field is placed.
 *
 * - `main-start`: in the main column, before the location.
 * - `main-end`: in the main column, after the description.
 * - `side-start`: in the side column of the `full` view, at its start, below the calendar picker.
 * - `side-end`: in the side column of the `full` view, at its end, above the resources.
 *
 * The `preview` and `simple` views have no side column, so they do not show the fields placed in it.
 */
export type EventEditorCustomFieldPlacement =
	'main-start' | 'main-end' | 'side-start' | 'side-end'

/**
 * Options of {@link EventEditor.addCustomField}: the field to add to the event editor.
 */
export interface AddCustomFieldOptions {
	/** The element rendering the field */
	element: Element
	/**
	 * Position of the field among the fields of all extensions with the same placement, ascending.
	 * Fields with the same order are shown in the order the extensions were registered and the fields were added.
	 * Must be a finite number.
	 *
	 * @default 0
	 */
	order?: number
	/**
	 * Where in the editor the field is placed.
	 *
	 * @default 'main-end'
	 */
	placement?: EventEditorCustomFieldPlacement
}

/**
 * Result of {@link EventEditor.addCustomField}: the field added to the event editor.
 */
export interface AddCustomFieldResult {
	/**
	 * Remove the field from the editor.
	 * Does nothing if it was already removed.
	 */
	remove(): void
}

/**
 * Details passed to the callbacks of {@link EventEditor.onViewChange}.
 */
export interface OnViewChangeCallbackDetails {
	/** The new view of the editor */
	view: EventEditorView
}

/**
 * Options of {@link EventEditor.onViewChange}.
 */
export interface OnViewChangeOptions {
	/** Called when the view of the editor changes */
	callback: (details: OnViewChangeCallbackDetails) => void
}

/**
 * Result of {@link EventEditor.onViewChange}: the subscription of the callback.
 */
export interface OnViewChangeResult {
	/**
	 * Stop calling the callback. Calling it more than once does nothing.
	 */
	unsubscribe(): void
}

/**
 * Attendee of the edited event, as passed to extensions.
 * A copy, so changing it does not change the attendee in the editor.
 */
export interface EventEditorAttendee {
	/**
	 * Address of the attendee as in the event, e.g. `mailto:jane@example.com`.
	 * Empty if the event does not set it.
	 */
	uri: string
}

/**
 * Details passed to {@link AddAttendeeCheckboxOptions.onChange}.
 */
export interface AttendeeCheckboxChangeDetails {
	/** The attendee whose checkbox changed */
	attendee: EventEditorAttendee
	/** The new value of the checkbox */
	value: boolean
}

/**
 * Options of {@link EventEditor.addAttendeeAction} to add a checkbox.
 */
export interface AddAttendeeCheckboxOptions {
	/** Type of the action */
	type: 'checkbox'
	/** Text of the checkbox, translated by the extension */
	label: string
	/**
	 * Initial value of the checkbox for each attendee.
	 *
	 * @default false
	 */
	defaultValue?: boolean
	/**
	 * Position of the action among the actions of all extensions, ascending.
	 * Actions with the same order are shown in the order the extensions were registered and the actions were added.
	 * Must be a finite number.
	 *
	 * @default 0
	 */
	order?: number
	/**
	 * Whether to show the action for an attendee.
	 * If not given, the action is shown for all attendees.
	 * If it throws, the action is not shown for the attendee.
	 *
	 * @param attendee - The attendee
	 * @return Whether to show the action for the attendee
	 */
	filter?: (attendee: EventEditorAttendee) => boolean
	/**
	 * Called when the user changes the checkbox of an attendee.
	 *
	 * @param details - The attendee and the new value
	 */
	onChange: (details: AttendeeCheckboxChangeDetails) => void
}

/**
 * Options of {@link EventEditor.addAttendeeAction}: the action to add to the menu of each attendee.
 * Currently, only checkboxes can be added.
 */
export type AddAttendeeActionOptions = AddAttendeeCheckboxOptions

/**
 * Result of {@link EventEditor.addAttendeeAction}: the action added to the menu of the attendees.
 */
export interface AddAttendeeActionResult {
	/**
	 * Remove the action from the menu of the attendees.
	 * Does nothing if it was already removed.
	 */
	remove(): void
}

/**
 * Event editor an extension is set up in.
 */
export interface EventEditor {
	/**
	 * How the editor is shown.
	 * Changes while the extension is set up, see {@link EventEditor.onViewChange}.
	 */
	readonly view: EventEditorView

	/**
	 * Access of the current user to the event, which determines how they may change it.
	 * Does not change while the extension is set up.
	 */
	readonly access: EventEditorAccess

	/**
	 * Add a custom field to the editor, which the extension renders itself.
	 *
	 * @param options - The field to add
	 * @return The added field
	 */
	addCustomField(options: AddCustomFieldOptions): AddCustomFieldResult

	/**
	 * Add an action to the menu of each attendee the user can change.
	 * The editor keeps the value of a checkbox per attendee while it is open.
	 * Storing the value is up to the extension, e.g. by setting a property of the event when it is saved.
	 *
	 * @param options - The action to add
	 * @return The added action
	 */
	addAttendeeAction(options: AddAttendeeActionOptions): AddAttendeeActionResult

	/**
	 * Register a callback that is called when the view of the editor changes.
	 *
	 * @param options - The callback to register
	 * @return The subscription of the callback
	 */
	onViewChange(options: OnViewChangeOptions): OnViewChangeResult
}
