<!--
  - SPDX-FileCopyrightText: 2026 Nextcloud GmbH and Nextcloud contributors
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->

# @nextcloud/calendar-integration

Integration API for the [Nextcloud Calendar](https://github.com/nextcloud/calendar) app.

> [!WARNING]
> The first version of this library is still in development.
> The API may change between any versions until then.

## Installation

```sh
npm install @nextcloud/calendar-integration
```

## Usage

### Extending the event editor

Load the script of your extension when the Calendar app loads the event editor,
by listening for its `BeforeEventEditorLoadedEvent` in your app:

```php
// lib/AppInfo/Application.php
use OCA\Calendar\Events\BeforeEventEditorLoadedEvent;
use OCA\MyApp\Listener\BeforeEventEditorLoadedListener;

public function register(IRegistrationContext $context): void {
	$context->registerEventListener(BeforeEventEditorLoadedEvent::class, BeforeEventEditorLoadedListener::class);
}
```

```php
// lib/Listener/BeforeEventEditorLoadedListener.php
namespace OCA\MyApp\Listener;

use OCA\Calendar\Events\BeforeEventEditorLoadedEvent;
use OCP\EventDispatcher\Event;
use OCP\EventDispatcher\IEventListener;
use OCP\Util;

class BeforeEventEditorLoadedListener implements IEventListener {
	public function handle(Event $event): void {
		if (!$event instanceof BeforeEventEditorLoadedEvent) {
			return;
		}
		Util::addScript('myapp', 'myapp-event-editor');
	}
}
```

In that script, register the extension:

```ts
// src/event-editor.ts
import { registerEventEditorExtension } from '@nextcloud/calendar-integration'

const registration = registerEventEditorExtension({
	app: 'myapp',
	name: 'my-field',
	setup({ event, editor }) {
		const element = document.createElement('div')
		let value = ''
		// … render your input into it, e.g. with a component of @nextcloud/vue, and keep `value` up to date

		editor.addCustomField({ element })

		event.onSave({
			callback: () => {
				event.setProperty({ name: 'X-MYAPP-VALUE', value })
			},
		})
	},
})

// Remove the extension again
registration.unregister()
```

## Features & Roadmap

### Implemented

| Feature                                                 | API                                        |
| ------------------------------------------------------- | ------------------------------------------ |
| Register extensions for the event editor                | `registerEventEditorExtension`             |
| Add own fields to the event editor                      | `addCustomField`                           |
| Order and place own fields, e.g. in the side column     | `order`, `placement` of `addCustomField`   |
| Add checkboxes to the menu of each attendee             | `addAttendeeAction`                        |
| Follow how the event editor is shown                    | `view`, `onViewChange`                     |
| Know how the user may change the event                  | `access`                                   |
| Update the event before it is saved                     | `onSave`                                   |
| Know which occurrences are saved, e.g. the whole series | `scope` passed to the callback of `onSave` |
| Read and set exposed properties of the event            | `getProperty`, `setProperty`               |
| Follow changes of exposed properties                    | `onPropertyChange`                         |
| Clean up when the event editor is closed                | `onDispose`                                |

> [!NOTE]
> Extensions can currently only access these exposed properties, with text values:
>
> - `SUMMARY`, `LOCATION` and `DESCRIPTION`, which the event editor manages.
>   Setting them changes them in the editor, as if the user changed them.
>   `SUMMARY` and `LOCATION` can only be set with `full` access, `DESCRIPTION` with `respond` access as well.
> - Custom properties, the non-standard iCalendar properties whose names start with `X-`, e.g. `X-MYAPP-VALUE`.
>   Properties starting with `X-NC-` are reserved for Nextcloud and cannot be accessed.
>
> Other properties cannot be accessed yet.

### Under consideration

Ideas that might come later, and might still change or be dropped.

- Async setup of extensions
- Set property values of other types than text, e.g. dates
- Remove properties
- Read and set properties with several values, e.g. `CATEGORIES`
- Read and set property parameters, e.g. `CN` or `ROLE` of an attendee
- Read and set sub-components, e.g. alarms (`VALARM`)
- Read information about the calendar of the event, e.g. its ID and name
- Hide or replace built-in fields of the event editor
- Support accessing more property values

## License

[AGPL-3.0-or-later](LICENSE)
