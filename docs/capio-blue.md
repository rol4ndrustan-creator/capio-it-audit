# Capio Blue

Calm, rounded and blue: a design system for Capio CMS, the workspace where consultants set up client projects, log activities and track each phase from kickoff to feedback.

> **The Capio design system.** Capio Blue replaced the earlier yellow and black Capio design system on 14 December 2026. The primary colour is **Blue 600** (`#2454E0`). The Capio CMS prototype uses these tokens and components.

## Principles

1. **Soft, not loose.** Big radii (20px cards, pill buttons) and a light grey canvas make dense project data feel calm. Spacing does the grouping; borders are rare.
2. **One blue job at a time.** Primary blue marks the one thing to do next: the main button, the current nav item, the selected tab, the key chart bar. If everything is blue, nothing is.
3. **Numbers first.** Dashboards lead with large numbers and plain labels. Charts are simple capsule bars and one gauge, each with a legend.
4. **Say it in words too.** Every status chip has a word, every icon button has a label, every chart has a legend. Colour is never the only signal.
5. **Errors stay where they happen.** Field errors appear inline under the field on submit. Banners are only for page-wide states.

## Colour

- **Blue scale** `blue-50` … `blue-950`: the main hue. Besides it there are only the status colours and the category colours.
- **Pick the shade.** The primary blue is a choice. The system ships five themes: Blue 500 (bright), **Blue 600 (default)**, Blue 700 (strong), Blue 800 (deep) and Blue 900 (navy). A theme moves `primary`, `primary-hover`, `primary-deep`, `primary-soft`, `primary-soft-ink` and `primary-tint` together, so contrast holds in every shade (white on primary ≥ 4.5:1).
  - Switch with the theme menu in this page's header, the **ShadePicker** component, or the picker inside the Dashboard and Login pages. In code: `<html data-theme="blue-700">`.
  - **Tweak** goes further: any blue (hue 190°–255°, any saturation and lightness, or a hex code). From that one colour the system derives hover, deep, soft, soft-ink and tint, keeps text on them legible, and warns with a one-click fix if white text on the chosen blue falls below 4.5:1.
- **Neutrals:** `canvas` (page), `surface` (cards), `surface-muted`, `line`, `line-button`, `line-strong`, `ink`, `ink-muted`, `ink-subtle`.
- **Status:** `success` (completed), `warning` (at risk, failed), `danger` (pending past due, errors). Each has a `-soft` fill for chips and alerts. In progress uses the blue soft fill.
- **Category:** `cat-violet`, `cat-teal`, `cat-sky`, `cat-magenta`, `cat-orange`, `cat-olive`, each with a `-soft` fill. Only for telling labels apart (services, as category Badges without a dot; "Service" is the CMS term, formerly "Project type"); never for status, never for buttons or links. Six at most: a 7th category uses the neutral badge.
- **Hatch:** grey diagonal stripes (`hatch`) mean "pending" or "no data yet" in charts. Never use them for a real value.

## Type

One family, **Plus Jakarta Sans** (Google Fonts), falling back to the system sans.

| Style | Size / line | Use |
|---|---|---|
| display | 48 / 52 semibold | stat numbers, gauge value |
| title-1 | 32 / 40 semibold | page title, one per page |
| title-2 | 22 / 30 semibold | dialog titles, reminder headline |
| heading | 17 / 24 semibold | card titles |
| body | 14 / 20 | default text |
| body-strong | 14 / 20 semibold | names, buttons |
| small | 12.5 / 18 | meta lines, help and error text |
| overline | 11 / 16 semibold, caps | sidebar section labels |

Sentence case everywhere, except the uppercase sidebar section labels and **button labels, which use Title Case** (see Button), as do tab labels and **table column headings** ("Project Name", "Target Date").

## Shape and space

- Radius: `radius-sm` 8 (chips), `radius-md` 12 (inputs, tiles), `radius-lg` 20 (cards), `radius-xl` 28 (dialogs, login panels), `radius-pill` (buttons, tabs, search, bars, avatars).
- Spacing steps of 4: 4, 8, 12, 16, 20, 24, 32, 40. Cards sit 16px apart with 20px padding; page gutters are 16–32px.
- Shadows: `shadow-card` (barely there, cards on canvas) and `shadow-pop` (dialogs, toasts).
- Icons: 24px grid, 1.8 stroke, round caps and joins, drawn in `currentColor`.

## Components

| Group | Components |
|---|---|
| Actions | Button, IconButton, Menu |
| Forms | Input (text, select, search, password), Checkbox (checkbox, radio, toggle), FormRow, DateRangePicker, Combobox |
| Status | Badge, Avatar |
| Navigation | AccountMenu, Sidebar, SideNavGroup, TopBar, Tabs, Stepper, SectionBand, ConfigPage |
| Layout | Card |
| Data | StatCard, BarChart, LineChart, FileReview, ProgressGauge, ListItem, Reminder, TimeTracker, Table, TaskTable, WorkloadTable, DetailList, WeekCalendar |
| Feedback | Alert (and Toast), Dialog, Tooltip, Notifications, FeedbackLink |
| Theme | ShadePicker |
| Pages | DashboardPage, LoginPage, PasswordReset |

Class names start with `cx-` and live in `components/bundle.css`; every colour, radius and space in it is a token.

## Usage rules

- At most **one** primary button per view. Pair it with an outline button.
- Only the first stat card in a row is the deep-blue hero.
- Status words are fixed: Completed (success), In progress (blue), Failed (warning), Pending (danger), Withdrawn (neutral).
- Form errors: inline, on submit, one sentence that says how to fix it. No error banners for fields.
- Never put text on `primary-tint`, `blue-300` or `blue-400`; they are for fills only.
- Logo: use `assets/capio-logo.png` (navy speech-bubble mark with the Capio wordmark), 40px tall in the sidebar. Never recolour or stretch it. It needs a light background: on deep-blue surfaces put it on a white chip (`cx-logo-chip`). Its navy and red belong to the logo only; they are not UI colours.

## Voice

Plain and short. Lead with the project or client name. Verbs first on buttons ("Add project", "Start meeting"). Dates as "26 Nov 2026", times as "14:00".

---

# Token values

Exact values from `tokens.json`. Values in braces point to another token.

## Colours

| Token | Value | Use |
|---|---|---|
| `blue-50` | `#EFF5FF` | Lightest blue. Soft fills behind blue text (primary-soft in the lighter themes). |
| `blue-100` | `#DCE8FE` | Soft fill for the Blue 800 and 900 themes; selected rows. |
| `blue-200` | `#C0D5FD` | Text on primary-deep surfaces (6.8:1 on blue-800). Chart light fills. |
| `blue-300` | `#93B6FB` | Chart tint (primary-tint). Decorative only: never text on white. |
| `blue-400` | `#5F90F7` | Decorative only (3.1:1 on white). Large icons on dark surfaces. |
| `blue-500` | `#356AEE` | Primary in the Blue 500 theme. White text on it passes 4.7:1. |
| `blue-600` | `#2454E0` | Default primary. White text 6.1:1; as text on white 6.1:1. |
| `blue-700` | `#1C42C2` | Primary in the Blue 700 theme; hover of Blue 600; soft-ink text on blue-50. |
| `blue-800` | `#1C379C` | Primary in the Blue 800 theme; deep cards in the default theme. |
| `blue-900` | `#1C317B` | Primary in the Blue 900 theme; deep cards in the Blue 700 theme. |
| `blue-950` | `#141F4A` | Darkest blue. Deep cards in the Blue 800 and 900 themes; time tracker. |
| `primary` | `{blue-600} (default theme)` | Brand action colour: primary buttons, active nav marker, key chart bars, links. White text on it passes 4.5:1 in every theme. |
| `primary-hover` | `{blue-700} (default theme)` | Hover and pressed state of primary fills. |
| `primary-deep` | `{blue-800} (default theme)` | Deep brand surfaces: the hero stat card, time tracker, login side panel, count pills. Text on it is on-primary. |
| `primary-soft` | `{blue-50} (default theme)` | Tinted fill: selected tab, soft badge, icon tiles, hover row. Text on it is primary-soft-ink. |
| `primary-soft-ink` | `{blue-700} (default theme)` | Blue text and icons on primary-soft or white (≥ 6.5:1 everywhere). |
| `primary-tint` | `{blue-300} (default theme)` | Light chart fill and progress track accents. Decorative only, never text. |
| `on-primary` | `#FFFFFF` | Text and icons on primary and primary-deep. |
| `on-primary-muted` | `{blue-200}` | Secondary text on primary-deep (≥ 6.8:1). |
| `canvas` | `#F2F3F6` | Page background behind cards and the app frame. |
| `surface` | `#FFFFFF` | Cards, sidebar, inputs, dialogs. |
| `surface-muted` | `#F7F8FA` | Table header, inset areas, input fill on canvas. |
| `surface-subtle` | `#FBFBFC` | Faintest grey fill, between surface and surface-muted: task-table main task rows, so they stay apart from both white sub tasks and the surface-muted header. |
| `line` | `#E4E6EB` | Hairline borders and dividers (decorative, not a control edge). |
| `line-strong` | `#8B92A0` | Control borders that must be seen: checkbox, radio, toggles. Hover border for outline buttons and fields (3.1:1). |
| `line-button` | `#B9BEC8` | Resting border of outline buttons: lighter than line-strong; the label and pill shape carry the affordance. |
| `hatch` | `#B9BEC8` | Stripes of the hatched “pending / no data” pattern. |
| `ink` | `#14161B` | Primary text on surface and canvas (18:1). |
| `ink-muted` | `#5E6573` | Secondary text, labels, placeholders (5.9:1 on surface, 5.3:1 on canvas). |
| `ink-subtle` | `#7A8190` | Icons and disabled text only (3.9:1). Never body text. |
| `success` | `#177A45` | Done, completed. Text on success-soft 4.8:1. |
| `success-soft` | `#E5F5EC` | Fill of success badges and alerts. |
| `warning` | `#9A5B00` | In progress, at risk. Text on warning-soft 4.9:1. |
| `warning-soft` | `#FFF3DC` | Fill of warning badges and alerts. |
| `danger` | `#C2343A` | Errors, destructive actions, pending/overdue. Text on danger-soft 4.8:1; white on it 5.5:1. |
| `danger-soft` | `#FDECEC` | Fill of danger badges and alerts. |
| `cat-violet` | `#5B3CC4` | Category 1 ink: text of category badges (services), 6.29:1 on cat-violet-soft. Labels only, never status. |
| `cat-violet-soft` | `#F1ECFE` | Category 1 fill, behind cat-violet text. |
| `cat-teal` | `#0E6B66` | Category 2 ink: text of category badges (services), 5.57:1 on cat-teal-soft. Labels only, never status. |
| `cat-teal-soft` | `#E2F4F2` | Category 2 fill, behind cat-teal text. |
| `cat-sky` | `#0B628C` | Category 3 ink: text of category badges (services), 5.9:1 on cat-sky-soft. Labels only, never status. |
| `cat-sky-soft` | `#E4F3FB` | Category 3 fill, behind cat-sky text. |
| `cat-magenta` | `#A3245F` | Category 4 ink: text of category badges (services), 6.12:1 on cat-magenta-soft. Labels only, never status. |
| `cat-magenta-soft` | `#FCEAF3` | Category 4 fill, behind cat-magenta text. |
| `cat-orange` | `#A4461A` | Category 5 ink: text of category badges (services), 5.34:1 on cat-orange-soft. Labels only, never status. |
| `cat-orange-soft` | `#FDEEE4` | Category 5 fill, behind cat-orange text. |
| `cat-olive` | `#4D6614` | Category 6 ink: text of category badges (services), 5.74:1 on cat-olive-soft. Labels only, never status. |
| `cat-olive-soft` | `#EEF3E0` | Category 6 fill, behind cat-olive text. |
| `focus` | `{primary}` | Keyboard focus ring colour (2px ring, 2px offset). |

## Values by theme

| Token | blue-600 | blue-500 | blue-700 | blue-800 | blue-900 |
|---|---|---|---|---|---|
| `primary` | blue-600 | blue-500 | blue-700 | blue-800 | blue-900 |
| `primary-hover` | blue-700 | blue-600 | blue-800 | blue-900 | blue-950 |
| `primary-deep` | blue-800 | blue-700 | blue-900 | blue-950 | blue-950 |
| `primary-soft` | blue-50 | blue-50 | blue-50 | blue-100 | blue-100 |
| `primary-soft-ink` | blue-700 | blue-700 | blue-700 | blue-800 | blue-900 |
| `primary-tint` | blue-300 | blue-300 | blue-300 | blue-300 | blue-300 |

## Spacing

| Token | Value | Use |
|---|---|---|
| `space-1` | `4px` | Icon-to-text in chips. |
| `space-2` | `8px` | Gap inside buttons and list meta. |
| `space-3` | `12px` | Gap between cards in dense rows; input padding. |
| `space-4` | `16px` | Default gap between cards; card inner gaps. |
| `space-5` | `20px` | Card padding. |
| `space-6` | `24px` | Section gap; dialog padding. |
| `space-8` | `32px` | Page gutters. |
| `space-10` | `40px` | Login form padding. |

## Radius

| Token | Value | Use |
|---|---|---|
| `radius-sm` | `8px` | Badges, small chips, kbd keys. |
| `radius-md` | `12px` | Inputs, icon tiles, table cells. |
| `radius-lg` | `20px` | Cards and the app frame panels. |
| `radius-xl` | `28px` | Outer app frame, login card. |
| `radius-pill` | `999px` | Buttons, search, tabs, chart bars, avatars. |

## Shadow

| Token | Value | Use |
|---|---|---|
| `shadow-card` | `0 1px 2px rgba(20,22,27,.04), 0 4px 16px -6px rgba(20,22,27,.06)` | Cards on canvas. |
| `shadow-pop` | `0 12px 32px -8px rgba(20,22,27,.18), 0 2px 6px rgba(20,22,27,.06)` | Dialogs, menus, toasts. |

---

# Component rules

## AccountMenu

The signed-in user at the bottom of the Sidebar. It is a full-width button: clicking it opens a Menu above it.

- Shows avatar initials, the user's name and role, and a down chevron.
- The menu starts with "Signed in as" and the email, then "Reset password" and "Log out".
- "Log out" signs out at once (no confirmation) and returns to the LoginPage with an info alert "You’re signed out" and the email still filled in.
- Close on Escape, on picking, or on a click outside.

## Alert

Page-level messages in a soft fill with an icon, a bold first line and one sentence. Use them for states that affect the whole page (a sync failed, a phase is locked), **not** for form field errors, which stay inline under the field.

**Toast** (`cx-toast`): a short dark confirmation after an action ("Submission deadline saved"), bottom of the screen, with an optional Undo. It leaves on its own after about 4 seconds.

### Target date banner (project detail)

Shown under the project header on every tab of an open project (not completed, not withdrawn), above the phase stepper, in the same layout as the withdrawn banner: 16px clock icon, semibold first line, muted second line "Target: 15 February 2027. Current stage: Phase 1."

- **Warning** (amber, `warning-soft` fill, `warning` text): 7 days or less before the target date. "Target date in 3 days" / "Target date is today".
- **Danger** (red, `danger-soft` fill, `danger` text): 1 day or more past the target date. "Past the target date by 5 days".
- More than 7 days left: no banner.

## Avatar

Round initials, 40px by default (32 small, 48 large). Blue soft is the default; use the grey alternative to tell neighbours apart and the deep blue for the signed-in user. Always pair an avatar with the person's name nearby; initials alone are not enough.

## Badge

Status chips: one or two words, a dot and a soft fill. Colour always means the same thing: **success** = completed, **info** (blue) = in progress, **warning** = at risk or failed, **danger** = pending past due or rejected, **neutral** = draft or withdrawn. The word carries the meaning too, so colour is never the only signal.

Also here: `cx-count`, the dark pill with a number beside a nav item, and `cx-trend`, the small "up from last month" line under stat numbers.

### Category badges (services)

`cx-badge cx-badge-cat-1` … `cx-badge-cat-6`: a soft fill and dark text in one of six category colours (violet, teal, sky, magenta, orange, olive; tokens `cat-*` and `cat-*-soft`, text 5.3–6.3:1). **No dot**, which keeps them apart from status badges, and they never carry a status meaning.

- Used for services wherever a type is shown: Project Listing, project detail, Project Activity, performance and client satisfaction tables, the registration detail (but not the read-only Service field of the setup form, which is plain text) in Add New Project (one badge per type).
- The colour follows the type, not its row or rank: a type takes the category of its place in Configuration › Service (ISO 27001 violet, ISO 9001 teal, Penetration Testing sky, IT Audit magenta, then orange and olive). Renaming a type keeps its colour; a 7th type or later, or a type no longer in Configuration, uses the neutral badge.


### Project statuses
Every list, filter and table that shows a project's status uses the same set, in this order: **Kickoff Scheduled** (neutral), **Phase 1** and **Phase 2** (info), **Final Report** (warning: waiting on file verification), **Completed** (success), **Withdrawn** (neutral). The project page shows it as a **title status**, like Administration: 14px right of the page title, on every tab and stage, `surface` background because the page is grey, dot and text in the status ink. Status filters list them in that order after "All statuses"; My Performance also keeps "Active" (everything before Completed).
- The service badge shows the service name (e.g. Surveillance ISO 27001); its colour comes from the group service, so services of one group share a colour.

## BarChart

Capsule bars: fully rounded, up to 52px wide, one bar per day. Blue steps show the kind of work (deep blue, primary, light tint); **hatched grey stripes** mean "not logged yet" or no data, never a value. A small outlined tag above a bar shows the one value worth calling out; hovering a bar shows its value. Always add a legend; keep axis lines out.

## Button

Pill buttons, 44px tall. **Primary** (filled blue) is used at most once per view, for the main thing the page is for: "Add project", "Sign in", "Save changes". **Outline** is the default partner ("Import data", "Cancel"). **Soft** suits secondary actions on busy cards. **Ghost** is for inline actions in lists. **Danger** is only for destructive confirmation inside a dialog.

- Label: verb first, **Title Case** (capitalise every word except short joining words — a, an, the, and, or, to, of, in, on, at, by, as, for — unless first or last: "Add Main Task", "Move to Phase 2", "Ask for Revision", "Keep It"), no full stop. Applies to every button, menu item and button-styled link, including labels set in code. An icon goes before the label, only when it adds meaning (+ for add, ↓ for import).
- Sizes: `cx-btn-sm` (32px) in tables and cards, default 44px, `cx-btn-lg` (52px) on the login form. `cx-btn-block` fills its container.
- Disabled: grey fill, never a faded blue. Explain why next to it when the reason is not obvious.

```html
<button class="cx-btn cx-btn-primary">+ Add project</button>
<button class="cx-btn cx-btn-outline">Import data</button>
```

Outline buttons rest on a light grey border (`line-button`, #B9BEC8) and darken to `line-strong` on hover.

## Card

White, 20px radius, a very light shadow on the grey canvas, 20px padding. The head row holds a 17px semibold title on the left and one action on the right (an outline small button or a "See all" ghost). Cards never nest; separate groups inside a card with spacing, not borders.

## Checkbox

Checkbox, radio and toggle share one look: a 1.5px grey edge when off, a solid blue fill when on. Use a **checkbox** for independent choices, **radio** for one choice from a short list, and a **toggle** only for settings that apply at once (no Save button).

### Disabled
Use when a choice can't be changed (for example a service already set up in Project Listing). Add a tooltip saying why.
- **Disabled, off:** `surface-muted` box with a 1px `line` edge.
- **Checked-disabled:** `line-strong` fill and edge with the white check, so it still reads as checked but clearly not blue/active.
- Label in `ink-muted`, `not-allowed` cursor, no hover.
- **Radio, disabled:** same rules as a ring: off is a `surface-muted` circle with a `line` edge, chosen is a white circle with a 5px `line-strong` ring. Used on view-only pages (Role details).

## Combobox

A dropdown with a search box, for long pick-lists (Project registration: Project code and Project name; Add New Project: Project).

- Closed it looks exactly like a select (`cx-input` + chevron). Empty shows a muted placeholder: "Choose a project code".
- Opening shows a Menu panel the width of the field (at least 320px): a search input on top ("Search code or name", focused), then the list (max 264px tall, scrolls).
- Each option shows the main value and a muted second value on one line: code lists show **IND-016** (regular font, weight 500) + client name; name lists show the name + code. Search matches both.
- The chosen option is soft-blue with a check. Picking closes the panel. Two linked fields (code and name) pick the same record, so choosing one fills the other.
- Keys: Enter picks the first match, Escape closes. Clicking outside closes.
- No match: one muted line inside the panel, 'No projects match "zzz".'
- Use a plain select for short fixed lists (status, type); use Combobox when the list can grow past about 8 items.

**Add New Project › Project:** one option per service still to set up. Each option reads: code (regular font, weight 500), client name (muted, truncates first), the **service as a category Badge** in its Configuration colour, then the deadline in muted text when one is set ("Deadline 30 Jun 2027"). The trigger shows "IND-024 — PT CAHAYA LOGISTIK NUSANTARA" followed by the same service Badge. A service whose deadline has passed stays listed but disabled (`aria-disabled="true"`, 50% opacity, tooltip saying why) with "Deadline passed on 10 Dec 2026"; Enter in search picks the first enabled row. Search matches code, client name, project title and service. When none are left: "Every registered service is already set up."

**Daily Schedule › activity form › Project:** full width of the dialog, placeholder "Select a project…"; options show code (weight 500) and client name (muted). Search matches code, client name and project title. It lists the signed-in person's own projects, or all of them for roles with everyone's data. Escape closes only the list, not the dialog. A saved entry, or a meeting set up from a project, keeps the read-only field.

**As an employee filter** (Project Listing, Performance, Daily Schedule; roles with everyone's data only, such as Superadmin and Leader): options show the name and, in muted text, the level and role ("Middle · Employee"); search matches all of them. Every active user is listed, by name; the open list is at least 380px wide. With nobody chosen the trigger reads "Select employee" and the page shows the signed-in user's own data; once someone is chosen, "Clear filter" is the first option and goes back to it. Project Listing also has "All employees" above the names; Performance and Daily Schedule always show one person.

**As a people picker** (Personnel, Project Lead in Project Registration, Participants from Capio): the same list as the employee filter, in place of a plain select. Options show the full name, then in muted text the level and role ("Middle · Employee"); Participants from Capio shows the role(s) on that project instead. The field shows the chosen person the same way; empty it reads "Select personnel…" ("No lead set" for Project Lead, which is also the first option once a lead is chosen). Search placeholder "Search name, level or role" ("Search name or role" for participants). The list is at least 380px wide; Personnel opens aligned to the field's right edge. Escape closes only the list, not the dialog. Locked rows use the disabled field.

**As a table filter** (Team Activity › Task Tracking): 280px wide, no label; the first option is "All projects", shown as the value when nothing is filtered and hidden while searching.

### Autocomplete variant: client participants
Used on every **client participant Name** field (Kick off form and Mark meeting as done) and on the attendee Name in the meeting form.
- The field stays a normal text input (`role="combobox"`, `aria-autocomplete="list"`); people can always type a new name.
- After **3 characters**, a Menu panel opens under the name field (at least 280px wide) listing up to 6 saved client contacts whose name **or email** contains the text. Each option: the name (weight 500) and the email under it in muted 13px ("No email saved" when there is none). The exact pair already in the row is left out. No panel when nothing matches.
- Clicking an option (or Enter for the first one) fills **both** Name and Email of that row and closes the panel. Escape or leaving the field closes it.
- **Saving contacts:** when the form is submitted, every client participant with a name is saved as a name + email pair. A pair is saved once: the same name and email again (ignoring letter case and extra spaces) is not added. The same name with a different email is a new pair.

### Autocomplete variant: PIC of an actionable item
Used in the actionable item rows of the Kick off report and Mark meeting as done. Same look as the client participant field, placeholder "Type a name".
- Any name can be typed; the list only suggests. It opens on focus and filters from the first character (max 8 results; up to 20 when empty, scrolling).
- Order: Capio participants of this meeting, other active team members ("Capio · {level} · {role}"), then client participants of this report and saved client contacts ("Client · {email}"). Each name shows once.
- A team member's short or full name, in any letter case, is saved as that member, so the item reaches their To Do list. Any other new name is saved for next time on submit.

## ConfigPage

Configuration is organised **service first**: anything that depends on a service (its task templates, phase documents, kickoff material and incentive) is set inside that service.

### Tabs
Service · Client Type · Project Role · Submission Deadline (Tabs, labels in Title Case). There are no stand-alone "Task template", "Phase documents" or "Incentive" tabs.

**Submission Deadline tab:** one Card titled "Submission deadline" (muted intro "How many days the team has to submit each report after the meeting takes place.") with two sections, each above a 1px `line` divider: the required field label as its 15px semibold title (no separate heading or explanation), then a 96px number input (1–30) followed by "days after …". **Kick off report** — "Close the kick off report after [1] days after the kick off date" (default 1; the report's fill-in window and the Project Activity "Kick off report to fill" note follow it). **Meeting report** — "Mark a meeting as failed after [3] days after the meeting date" (default 3). One shared footer: Discard Changes + primary Save Changes, both disabled until something changed; an invalid value shows "Enter a whole number from 1 to 30." and blocks saving. Toast "Submission deadline saved". A Superadmin or Leader can reopen either one for 24 hours from that moment: a blocked kick off report as often as needed, a failed meeting only once.

**Incentive tab (on the service page):** every service has its own setup, used only by its own projects; saving one never changes another. User level, client satisfactory and project schedule each give 1 to 5 points; the three are added up (3 to 15) and the total decides the amount in rupiah. One 14px `ink` line above the cards says so, and that an incentive is fixed once the client's feedback arrives. The saved toast repeats it: "It applies to {service} projects rated from now on. Incentives already fixed stay the same."
- Cards in a two-column grid (20px gap, one column when narrow), titles: **User Level** (Junior, Middle, Senior: the level in User Management) and **Project Schedule** in the left column, **Client Satisfactory** and **Incentive Amount** in the right. Every card has the Performance cards' heading: a `surface-muted` band edge to edge with the card's top corners, 18px 24px padding, at least 77px high so neighbours line up, 1px `line` below; in it a 28px `info` icon tile, a 16px semibold title and, when there is one, the supporting text under the title (12.5px `ink-muted`, may wrap). Delayed shows its text under its own title. No tooltips here.
- Named values are rows with a 1px `line` divider: name left, 88px point select (1–5) right. Fields here are 36px tall with a 10px radius.
- Ranges are rows of From, To, Point (or Amount) and a ghost trash button, under 12.5px muted column labels, with an outline **Add Range** button below. The last range can't be removed. Add Range continues from the previous range.
- Client Satisfactory ranges use the average feedback score, 1 to 3, up to 2 decimals, and must cover the whole scale. Project Schedule has Ahead, On Track and, under **Delayed**, day ranges from 1; the last one leaves To empty ("and more"). Incentive Amount uses whole totals from 3 to 15 with thousand separators; a total above 15 turns into 15 as it is typed; a total outside the ranges gets no incentive.
- One footer card: Discard Changes + primary Save Changes, disabled until something changed. Errors show only after Save: the field turns `danger`, one message under its card, and "Fix the fields marked in red, then save again." in the footer. Ranges can't overlap or leave gaps (gaps are allowed for amounts).
- A service without a setup starts with no points ("Point" in the selects) and one empty range per card; its incentives show "Point not set yet" until it is saved. Renaming a service keeps its setup. The user's level counts as it is when the incentive is fixed.

### Group service and service
Services have two levels. A **group service** (ISO 27001, ISO 9001, Penetration Testing, IT Audit) only groups; a **service** under it (Initial Cert ISO 27001, Surveillance ISO 27001, ReCert ISO 27001 …) is what projects, project registration, task templates, phase documents and kickoff material use. Everywhere outside Configuration shows the service, never the group.
- The Service tab is one table (first column "Group Service"): a group row on `info` #EFF5FF (28px chevron button, 600 name, muted count, white status Badge), its services under it indented to 62px. No paging. Search matches both levels; a group match shows all its services.
- Card header: outline buttons **Add Group Service** and **Add Service**. Group ⋮ menu: Add Service, Edit, Set as Active/Inactive, Delete (only an empty group that isn't built in). An empty group shows "No services in this group yet. Add Service".
- Add / Edit service has a required **Group service** select first; changing it on Edit moves the service. A new service copies by default from a service of the same group.
- **Set as Inactive** on a group is disabled while any of its services is active; the tooltip says how many. A service can't be set as active while its group is inactive, and a service added to an inactive group starts inactive. Existing projects keep inactive services. Renaming a group keeps its services' names.
- Badge colour and the Certification Body field follow the group. A group added by an admin has no Certification Body field.
- Project registration lists the services as checkboxes under their group name (14px, 600, `ink`), with 20px extra space above each group after the first.
- The service page shows the group in muted 13px above the service name.

### Service list
- Same value Table as the other lists. The service name is a link (`primary-soft-ink`, 600) that opens the service's page; under it a 12.5px muted summary: "2 active templates · 11 documents" / "No active template · 0 documents".
- Row menu adds **Template and documents** (opens the page) above Edit, Set as active/inactive, Delete.
- A service with no active task template can't be set as active; the menu item is disabled with "Add an active task template to {service} first."

### Service page
- Back link "‹ All services", then the service name (22px semibold) with its status Badge. No description line under the title.
- When the service has no active template, a warning Alert: inactive → "{service} is inactive. Add an active task template, then set the service as active in All services."; active → "No active task template. Projects of {service} can't add tasks from a template until one is active."
- Tabs **Task Template {n}**, **Phase Documents {n}**, **Kickoff Material {n}** and **Incentive** (no count; the others show counts of active items in a pill 8px after the label: 20px tall, 12px semibold tabular, `canvas` fill with `ink-muted` text; on the selected tab `info` fill #EFF5FF with #1C42C2 text). The Service tab stays selected above.
- Task template: a template is a **ready-made task list**: an .xlsx whose first sheet has exactly two columns, **Main Task** (A) and **Sub Task** (B). A row with a Main Task starts a main task; rows under it with only a Sub Task are its sub tasks (a Sub Task on the main task's own row counts too). No dates, people or other columns: target dates are set when the template is used.
  - Card header: two outline buttons, **Download Template** (download icon; a blank "Task Template.xlsx" with the two headers and a Guide sheet) then **Add Template**.
  - Table (first column **Template Name**: the name as a link, under it muted "{file}.xlsx · 5 main tasks · 13 sub tasks"), listing only this service's templates. ⋮ menu: Download (the template's own list as .xlsx), Replace, Paste to Replace, Set as active/inactive, Delete.
  - Clicking the name opens a view dialog: file name, meta line, "Tasks" with the counts right-aligned, then a bordered list (12px radius, scrolls past ~460px): numbered bold main tasks, each with its sub tasks indented under it with a short dash. Footer Download + Close.
  - The Add task template dialog asks for **Template name *** (required, unique within the service; error "Enter a template name.") above **Template file *** (.xlsx), with the muted line "Fill in the blank template: Main Task in column A, Sub Task in column B." and a Download Template link. After a file is read the hint shows the counts. Adding one attaches it to the service; "keep at least one active template" counts per service.
  - File errors (shown under the file box, or in the card Alert for Replace): row 1 isn't exactly Main Task, Sub Task; values after column B; a sub task with no main task above it; a main task listed twice; a sub task repeated under the same main task; a name over 200 characters; no task rows; more than 300 rows. Each names the row.
  - Note under the card: "Each template is an Excel workbook (.xlsx) with two columns: Main Task and Sub Task. …"
- Phase documents: the step tabs (Move to Phase 2 · Move to Final Report · Final Report Files; the last one lists the Final Report files the Verificator checks before the project completes) and one document table, with no per-service group headers. The New document dialog shows the service read-only.

- Kickoff Material: card "Kickoff Materials" with a **New material** button. Table: Name (download link, with "file.pptx · 4.1 MB" muted under it) · Type Badge (PDF `danger` soft; PPT/PPTX `warning` soft) · Status · Uploaded Date · Uploaded By · ⋮ menu (Download, Edit, Set as active/inactive, Delete with a confirm dialog). Empty state: dashed box "No kickoff material for {service} yet. Use New material to upload one." Footnote: "PDF or PowerPoint (.pdf, .ppt, .pptx), up to 25 MB each. Only active materials are offered to the team."
- New / Edit kickoff material dialog ("For {service} projects."): **File name *** text field (required, unique within the service) and **File *** upload box (Upload / Replace button, accepts .pdf, .ppt, .pptx). Errors: "Enter the file name.", "Choose a PDF or PowerPoint file.", "notes.docx isn't a PDF or PowerPoint file. Choose a .pdf, .ppt or .pptx file.", "Big.pdf is 30.0 MB. Choose a file up to 25 MB." An error turns the upload box border `danger`.

### New service
The Add service dialog has, under the name, a **Set up the service** section (top rule `line`, 20px above):
- **Task template *** select: "Copy from {service}" for each active service with an active template, or "Add later (service stays inactive)". Copied templates are renamed "{new service} Version 1, 2…".
- **Phase documents, kickoff material and incentive *** select: "Copy from {service}" or "Start empty"; copies all three steps, the active materials and the incentive setup.
- Each select has a muted hint saying what will be copied. Saving opens the new service's page with a toast: "{service} is active, with 1 task template copied from IT Audit and the phase documents and incentive setup of ISO 27001. Review them below." or, without a template, "{service} stays inactive until it has an active task template. Add one below."

### Elsewhere
- **Use Template** in a project offers only the active templates of that project's service. With none the dialog says: "There's no active task template for {service}. An admin adds one in Configuration › Service › {service} › Task Template."
- Renaming a service keeps its templates and documents.
- Kickoff materials are kept in Configuration only. A project's Kick Off step does not list them (it shows only the project's own "Kickoff material" row in Kick off details).

## DashboardPage

A full page assembled only from this system's components: Sidebar, TopBar, page header with the ShadePicker and Button pair, four StatCards, BarChart, Reminder, ListItem lists, ProgressGauge, TimeTracker, Alert, Tabs, Select and Toggle, Table and a Toast. Use it to judge the system as a whole and to try each primary shade on a real screen.

Layout: 248px sidebar, 16px gaps, everything on the grey canvas in white 20px-radius cards. Rows run three columns at 1.55 : 1 : 1.

### Capio CMS dashboard sections

A **card grid** (`.dash`): 12 equal columns, 16px gaps, every section a white 20px-radius card on the grey canvas.

| Width | Rows (grid areas) |
|---|---|
| over 1180px | Row 1: **Projects In Progress** (6 cols) · **Completed Projects** (6). Row 2: **Registration Take-Up** (4) · **Tasks In Progress** (4) · **Upcoming Kickoffs** (4). Row 3: **Employee Working Hours** (8) · **Target in the Next 90 Days** (4). Then **Team Activity** (12) and **Project Activity** (12). |
| 761–1180px | Projects In Progress + Completed Projects (6 + 6); Registration Take-Up + Tasks In Progress (6 + 6); Upcoming Kickoffs + Target in the Next 90 Days (6 + 6); Employee Working Hours (12); Team Activity (12); Project Activity (12) |

- **Superadmin and Leader** by default; other roles open it only when given Read. It has a single layout with every section. Employee Working Hours covers active users with the Employee role only.
- **Projects In Progress** and **Completed Projects** share one layout: 17px semibold title; 30px semibold total with "of n projects in total" (12px muted) beside it; a 10px stacked share bar (2px gaps, 4px radius); then three columns split by 1px `line` rules, each with a status dot and label and a 22px semibold count with its percentage (13px muted). No explanatory note under the count.
  - A small outline button, **Details**, sits at the right of each title. It opens the matching Project Activity tab (On Going or Completed) and scrolls smoothly down to that card (16px scroll margin, no animation under reduced motion), moving focus to its heading.
  - In Progress = every open project (same set as the In Progress tab): On Track (blue), At Risk (warning), Delayed (danger).
  - Completed: Ahead (success), On Track (blue), Delayed (danger), from the completion date against the target date.
  - Percentages are rounded shares of the card's own total. Colours are the Schedule badge colours; every segment is also labelled below the bar.
- **Tasks In Progress** uses the same doughnut size and layout as Registration Take-Up. Centre: the total (28px semibold) over "tasks" (12px muted). Segments and legend: On Track (blue), At Risk (warning), Delayed (danger), each legend row with the label, a semibold count and the muted percentage, right-aligned (legend max 260px). Subtitle: "Open and Process tasks in n projects". A small outline **View** button at the right of the title opens Team Activity, Task Tracking tab with its filters cleared, and scrolls smoothly down to that card (same behaviour as Details).
  - Counts Open and Process tasks of every open project, by the task's own deadline (At Risk = 7 days or less). A main task with open sub tasks is counted through those sub tasks; otherwise it counts itself.
- **Registration Take-Up** in the grid puts the legend beside the doughnut, vertically centred on it (128px doughnut, 20px gap; 10px between header and chart).
- **Team Activity** and **Project Activity** are cards with 20px padding; their tables sit flat inside (1px `line` border, 12px radius, no shadow).

#### Project Activity

A Table of projects, newest kick off first, with the paging footer. Heading, then Tabs: **On Going** (default; Kickoff Scheduled, Phase 1, Phase 2, Final Report), **Completed**, **Withdrawn**. Changing tab resets the status and schedule filters.

- **Columns:** Project Name (client name, semibold, with "{project ID} · {project code}" muted below, e.g. 2612002 · SGP-005; Task Tracking does the same), Project Title, Service, Start Date (kick off), Target Date, then by tab:
  - On Going: + Status, Schedule.
  - Completed: + End Date (finish date), Schedule, **Feedback Score**. No Status column (the tab and the score already say it). Cells use 13px text and 6px side padding, and long names wrap, so the table and its Action fit the card without horizontal scrolling.
  - Withdrawn: + Withdrawn Date (the day the project was withdrawn). No Status column, and no table minimum width, so it fits its card without horizontal scrolling.
  - Every tab ends with an **Action** column (96px, centred): the outline eye icon Button (32px, aria-label "View CODE type"). It opens the project detail page, whose back link reads "Back to dashboard" and returns here.
- **Status:** the project status Badge, as in Project Listing. **Schedule:** the schedule Badge (Ahead, On track, Delayed), reason in the cell tooltip.
- **Feedback Score:** the same Badge as in Project Listing: the client's average, "2.8 / 3", in the satisfaction color (green Satisfied, amber Fair, red Not Satisfied), with the level, who answered and the date in the tooltip; muted "No feedback" when there is no survey.
- **Filters, in one row, by tab:**
  - On Going: status Select (All statuses, Kickoff Scheduled, Phase 1, Phase 2, Final Report), schedule Select, DateRangePicker with Start / Target tabs.
  - Completed: status Select (All completed, With Feedback, No Feedback), schedule Select, DateRangePicker with Start / Target / End tabs.
  - Withdrawn: DateRangePicker with Start / Target / Withdrawn tabs only.
  - Search over code, client, title and type, right aligned, on every tab.

### Paging

Rows-per-page Select: dashboard tables (Team Activity, all views, and Project Activity) offer 5, 10, 20 and 50 and **default to 5 rows**; tables on other pages offer 10, 20, 50, 80 and 100 and default to 20.

### Registration take-up card
The last section of the dashboard (the "Recently registered" table was removed). A Card with 20px padding.
- **Header:** "Registration Take-Up" (17px semibold) with an ⓘ Tooltip button right after it ("Registered projects not taken yet compared with taken", on hover, focus or tap). The muted subtitle, on its own line, reads "Comparison between Taken and Not Taken projects". A small outline button, **View**, at the right of the title opens Project Registration with all projects.
- **In the dashboard grid:** the doughnut centre shows the taken share over a muted 12px "taken"; each legend row shows its project count (14px semibold) right-aligned.
- **The number:** taken share = taken ÷ all registered projects × 100, a whole number.
- **Doughnut** (`.cx-donut`, 168px, ring 18px wide, r 52 in a 140 viewBox, starts at 12 o'clock): Taken arc in `primary`, Not taken yet arc in `blue-200`, 3px gap between arcs when both exist. In the centre: only the % (28px semibold, `ink`). Nothing under the doughnut. The SVG has one `aria-label` with both shares and counts.
- **Legend:** beside the doughnut (doughnut 128px on the left, legend fills the rest, 20px gap; wraps under it only when the card is too narrow). Two rows only, each a 12px swatch and the group name as a link (Taken, Not taken yet), which opens Registration filtered to that status. No percentages or sub-lines in the legend: the doughnut carries the number.
- Not taken yet = Open + Partially Taken.

### Card titles and sizing
- **Target in the Next 90 Days** shows the 5 soonest projects. **Upcoming Kickoffs** shows the next 4. Neither card has a header button; the header row keeps a 32px minimum height so its title lines up with the cards beside it.
- **Button styles in the report cards:** the card header action (Details, View) is a small outline button; the action on each list row (View in Upcoming Kickoffs and Target in the Next 90 Days) is a small ghost text button.
- Dashboard card titles use **Title Case**: Projects In Progress, Completed Projects, Registration Take-Up, Tasks In Progress, Upcoming Kickoffs, Target in the Next 90 Days, Employee Working Hours, Team Activity, Project Activity.
- Cards **wrap their content** (`align-items: start` on the grid). They never stretch to match a taller neighbour, so blank canvas under a short card is expected.

### Employee Working Hours card
A LineChart card, 8 columns wide, next to Target in the Next 90 Days (4 columns), under the top row. Only active users with the Employee role are in it; the default shows all of them (the first 6), and the "Compare employees" picker changes who is shown. Hours = paper work (not cancelled) plus meetings that are **Done**, up to today. A kick off is Done once its report is submitted, and then counts for everyone on the project team. Upcoming, Past, Failed (without MoM) and Cancelled meetings never count.

#### Y axis
The y axis starts at a full working day: 0–8 hours (ticks 0, 2, 4, 6, 8) for This week / Last week, and 0–40 hours (ticks every 10) for This month / Last month, where each point is a week. It only grows past that when someone logged more.

#### Minimum working hours info
There is no separate gap card. Inside Employee Working Hours, at the bottom of the card below the chart legend (12px above), an info strip appears only when someone is under the minimum for the selected period.
- Minimum: 8 h for each Monday–Friday of the period (40 h a week). While the period is still running, it counts only the working days up to today ("Minimum so far 8 hours for 1 of 5 working days (Mon–Fri, 8 hours a day)"; a full period reads "Minimum 40 hours for 5 working days (Mon–Fri, 8 hours a day)" — hours spelled out in this line, "h" only in the compact rows). Weekends never count. Recorded hours are the same as the chart's (paper work + Done meetings, up to today). Everyone the chart can show is checked, not only the people picked in the chart.
- Strip: `warning-bg` (#FFF3DC), 12px radius, a full-width button with an `warning` info icon, 14px semibold `ink` "2 of 3 employees are under the minimum working hours", muted 12.5px minimum line under it, and a chevron on the right. `aria-expanded` follows the state.
- Clicking expands the strip (chevron turns up) into a list of white 10px-radius rows, lowest first: avatar · name + role · "14 / 40 h" (semibold, right-aligned, 92px) and an 8px pill meter (`line` track, `primary` fill) · warning Badge "26 h short" · ghost **View** (opens that person's Daily Schedule for the period). Clicking again collapses it.

## DateRangePicker

Filters a list by a date range: opened from a trigger that looks exactly like the select beside it (44px, 12px radius, hairline border, white): a calendar icon, "Filter by added date" (or the picked range, e.g. "Added: 1 – 15 Dec 2026") and a chevron. The border turns blue with the soft ring while open.

- Optional segmented Tabs at the top choose which date to filter on (Project Listing follows the tab's date columns: Added, Kickoff, Target on In Progress, plus Withdrawn on the Withdrawn tab; Added, Target, Complete on the two Completed tabs; Administration: Created, Complete on its Complete tab). With a single date there are no Tabs: the Verificator's Project Listing filters on Request Date only (trigger reads "Requested: …").
- Start and end days are blue; days between them get the soft blue fill.
- Footer: ghost **Clear** on the left, primary **Apply** on the right (the one primary in this popover).
- Keyboard: arrow keys move by day, Enter picks, Escape closes.

### Variant: always set, default today

Used where a report always needs a date (Dashboard › Team Activity › Daily Schedule). The trigger never shows the empty placeholder: it reads "Today" by default, a single date ("15 Dec 2026") when one day is picked twice, or a range ("1 Dec – 31 Dec 2026"). The footer's ghost button is "Today" instead of "Clear" and resets the filter to today.

### Variant: optional, "All period" default

For reports that can show everything (Dashboard › Team Activity › Project Handled). The trigger reads "All period" when nothing is picked; otherwise a single date or a range as above. The footer's ghost button is "All period" and clears the filter.

## DetailList

Read-only facts about a record (Project information, Team, Classification), in a Card with a heading.

- Two columns: muted label (180px) and value. Rows are split by a hairline; this is one of the few places a border is used.
- Long values wrap; empty values show "—".
- An edit action, when allowed, is a small outline button in the card head.
- **Handover Report:** small outline Button (as Edit Team) with a download icon (tooltip "Download the project details (Word)") at the right of the Project information card head, on the Project Details tab of every project, whatever its status. One click downloads "{code} {service} Handover Report.docx": A4, title, project code and name, download date, then the tab's three sections (Project Information, Team, Classification), each a two-column table with the labels in muted grey.

## Dialog

A centred white panel (28px radius) on a dark scrim for decisions that need a moment: confirm a delete, cancel a meeting. Title as a question or a plain action, one sentence of consequence, then the buttons on the right: the safe choice first (outline), the action last. Destructive dialogs use the danger button.

## FeedbackLink

How the client gets the satisfaction form. The form can be submitted **once** per project, so the link is personal and only one link is active at a time.

### Flow
1. On a completed project the header shows an outline button **Send Feedback Link** (mail icon). It disappears once feedback is received.
2. It opens a Dialog: **Name \*** and **Email \*** (inline errors on submit), help "The feedback email goes to this address. The link works until the client submits the form or a new link is sent.", footer Cancel + primary **Send to Email**.
3. Sending emails the link and adds a row to Client Satisfactory with the **Pending feedback** badge (`cx-badge-pending`: white, dashed `line-button` border, muted ink, clock icon). It must look unlike every score badge, which are all filled. The Feedback Date cell shows the muted line "Link sent 15 Dec 2026" (and "· 2 times" after a resend).
4. A pending row has two IconButtons: **Resend** (circular-arrow icon, label "Resend feedback email to {name}") and View.
5. **Resend** asks first: title "Resend feedback email?", warning Alert "The link sent on {date} will expire and stop working.", primary **Resend Email**. A new link goes to the same person; the old one expires.
6. **Send to another email** (Send Feedback Link while a link is pending, or the button in the feedback details) shows a warning Alert naming the waiting person and saying their link expires and their row is replaced. The pending row is swapped for the new recipient.
7. **A link has no time limit.** It expires only when (1) the form has been submitted, or (2) a new link is sent (resend, or send to another email), which replaces it. So the current link of a waiting project always works and its status is always Pending feedback; there is no "Link expired" status, badge or filter option.
8. When the client submits, the row turns into the score Badge and the link stops working.

### Details view of a pending row
- Card "Feedback link" with the dashed Pending badge, buttons Resend Email and Send to Another Email, and a DetailList: Sent to, Link sent (and times sent), Expires ("Once the form is submitted", note "Or when a new link is sent"), Active link (monospace).
- Nothing below the Active link: no help paragraph.
- Use the dashed Pending badge everywhere a pending request shows (table, details, project summary).
- Card "Expired links" (`cx-fbx`): one line per old link with name, email, sent date, why it expired, a neutral **Expired** Badge, and an outline small button **Open Link** that shows what the client sees. The card also shows after feedback is received, listing the link that was used first.
- Reasons: "Expired when the form was submitted", "Expired when the email was resent", "Expired when the link was sent to {new email}".

### Rules
- Pending is always the dashed `cx-badge-pending`, never a filled colour (amber is already Fair). An expired link is the neutral **Expired** Badge in "Expired links", never red: nothing went wrong.
- Table columns: Project Name (200px; client name on one line + code), Overall Score, Service, Completion Date, Feedback Date, Name, Email, Action. No Project Lead column.
- Every row is at most two lines tall: one-line cells end in "…" (`cx-clamp1`), wrapping cells stop at two lines with "…" (`cx-clamp2`). The full text is in the cell's tooltip.
- Toasts after sending say what expired: "The link sent to {old email} has expired and its row was replaced in Client Satisfactory."

### Public feedback form: respondent details are view only

The client's Name and Email were entered when the link was sent, so the public form never asks for them again. The **Client Profile** card (heading only, no step eyebrow above it) shows them as read-only text, not inputs: 13px muted label ("Name", "Email") over the value in 15px medium, two columns. Note under them: "These come from the feedback link sent to you. We only use them to follow up on your answers." Only the questions are validated on submit; the response is saved under the name and email of the link.


### Public feedback form: expired link

An expired link shows one centred card in place of the questions (same layout as the thank-you card): a 48px circle in `danger-soft` with a `danger` clock icon, the title "This feedback link has expired", one text and an outline button. The text depends on why:
- **Submitted:** "The feedback form for {service} has already been submitted. Each form can be filled in once. Thank you for your answers."
- **Replaced:** "A newer link for {service} has been sent, so this one no longer works. Please use the link in the latest email, or ask your Capio project lead, {lead}, to send it again." ("your Capio contact" when the project has no lead)

No dates, no questions and no Submit button. A submit from a form that was still open when its link expired is refused and shows this card.

### Client Feedback card (project summary)
Shown on a completed project's summary once the client has answered.
- **Summary panel:** Overall Score (one Badge with the level and the average, "Satisfied · 2.9", no note under it), Feedback Date (the date only; the Client Satisfactory details add how many questions were answered), Name and Email in a 4-column grid (2 columns under 900px) inside a `surface-muted` panel, 12px radius, 16px 20px padding. Labels 13px `ink-muted`, values 14px weight 500. A long email stays on one line with an ellipsis and shows in full on hover.
- **Scores by Section:** a 15px semibold sub-heading with "out of 3" right-aligned in `ink-muted` and a 1px `line` rule under it, so the scores read as their own block. One row per section (chevron + label + "3 questions" in a 400px column, always one line: the count never wraps and a too-long label ends in an ellipsis with the full name on hover · bar · value, 24px gaps), 12px vertical padding, 1px `line` divider between rows. Bars 8px tall, `canvas` track, `primary` fill, pill ends; value 600 weight, tabular figures, right-aligned.
- **Satisfaction levels:** three only, in the survey and everywhere a level is shown: 1 **Not Satisfied** (`danger`), 2 **Fair** (`warning`), 3 **Satisfied** (`success`). The survey shows them as three equal answer buttons per question (stacked under 560px). The overall level is the average of all answers, rounded.
- **Question details (dropdown):** each section row is a button (`aria-expanded`, `surface-muted` hover, 8px radius). Clicking it rotates the chevron and opens a `surface-muted` panel (12px radius) under the row listing that section's questions: number ("4."), full question text, the answer as a level Badge (same colors as the survey levels) and the score 1–3 right-aligned. Rows inside are divided by 1px `line`. Several sections can be open at once; all start closed and reset per project. Under 700px the Badge drops below the question text.

## FileReview

A list of required files that one side submits and another side verifies. First use: the project **Final Report** stage (Kick Off → Phase 1 → Phase 2 → Final Report → Complete).

### Roles
- **Employee** (the project team): uploads each file on its own card; the picked file is attached to the card first, where it can be opened, removed, or submitted. Submit File opens the submit dialog (optional remarks), and confirming sends it to Unverified. Cancel closes the dialog and keeps the file attached. On Need Revision they upload a revised file and resubmit, or reply with a comment.
- **Verificator** (user role): can open only Project Activity › Project Listing (see Table for their list) and the projects in it, view only. On each submitted file they can **Approve** or **Ask for revision** (remarks required), and comment. They can also approve a file that is in Need Revision.
- Anyone else sees the files and history read-only.

### File statuses (Badge)
| Status | Badge | When |
|---|---|---|
| Not uploaded | neutral (`surface-muted`, `ink-muted`) | nothing uploaded yet |
| Ready to submit | info (`blue-50`, `primary-soft-ink`) | a file is attached but not submitted; only the project team sees it, everyone else sees Not uploaded |
| Unverified | warning (`warning-soft`, `warning`) | submitted, waiting for the Verificator |
| Need Revision | danger (`danger-soft`, `danger`) | the Verificator asked for changes |
| Verified | success (`success-soft`, `success`) | approved |
The project status while in this stage is **Final Report** (warning badge). When the last file is approved the project moves to Complete on its own, and the team gets a "Final Report verified" notification.

### Review deadline
The Verificator has until the end of the 2nd day after a file is submitted (16 Dec → 18 Dec) to approve it or ask for revision. A resubmission restarts the count; while the file is with the team nothing runs.
- Late: **one** danger banner directly under the phase stepper, above the header card, in the same layout as the delayed project banner (see Alert): "Final Report verification is delayed by 6 days", then "3 files were due for review by 18 December 2026." No file names: the cards below show which ones. Everyone who opens the page sees it.
- No late Badge, due date or late text on the header card or file cards.
- The banner lists only files still waiting past the limit and goes away once they are reviewed.
- Only each file's latest submission counts. The project is Delayed in the Verificator's list when any file is, including one reviewed late.

### Anatomy
- **Header card:** title, one muted line that changes by role, a green progress bar "1 of 3 files verified", count badges (Unverified · Need Revision · Verified), and an Alert line only when something needs attention: files needing revision (danger, for the team). The Verificator gets no such line; the Unverified count badge already says what is waiting. No line for files not uploaded yet; their cards already say "Not uploaded". No submit or complete button: each file is submitted from its own card, and the stage moves to Complete on its own when the last file is approved.
- **One card per file:** 40px document tile, file name and status badge, the hint only while nothing is attached, the attached file tile, and actions on the right (Upload File / Upload Revised File when nothing is attached, Submit File / Resubmit File primary once a file is attached; Ask for revision outline + Approve primary for the Verificator).
- **Attached file tile:** fixed 360px wide (narrower only on small screens), 12px radius, 10px 12px padding. A 40px file type square (PDF `danger-soft`/`danger`, PPT `warning-soft`/`warning`, others `canvas`/`ink-muted`), the file name as a link that opens it, and one `ink-muted` line under it. A long name stays on one line and ends with "…"; the full name shows on hover.
  - Submitted: `surface-muted` with a 1px `line` border, the line shows size and submission time ("2.4 MB · 16 Dec 2026 · 15:20"), no remove button. Who submitted it is only in History and Comments.
  - Not submitted: `primary-soft` background, "820 KB · Not submitted yet", and a trash icon button (ghost, "Remove file"). Removing brings back Upload File.
  - Need Revision with a new file: the submitted tile stays on top, the new one sits under it.
- **History and comments** (collapsible, open by default when the file needs revision): newest first, **each entry in its own light gray card** (`surface-muted`, 12px radius, 12px 16px padding, 8px apart). Inside: a coloured dot (submit `primary`, approve `success`, revision `danger`, comment `line-strong`), name, a small role chip (Employee / Verificator; white with a 1px `line` border), what happened, the time, and remarks or comments in a white quote box (1px `line`, 12px radius). No file link in the entries: the current file is already at the top of the file card. The comment box under the list notes "Comments can’t be edited or deleted after posting."
- No separate history card for the whole stage: each file's own "History and comments" is the record.
- **Dialogs:** Submit for verification (one file, with a "Resubmission" badge when it replaces a file that needs revision; optional remarks, 500 characters; CTA "Submit file" or "Resubmit file") and Ask for revision (remarks required, inline error "Enter the remarks so the team knows what to change.").

### Rules
- Nothing in the history can be edited or deleted: submissions, remarks, comments, revision requests, approvals and completion.
- Which files are asked for is set per service in Configuration › Service › {service} › Phase Documents › **Final Report Files** (same list UI as the phase documents).

## FormRow

Long setup forms (Add new project, Kick off details) lay fields out in rows: label and short help on the left (220px), the field on the right. Rows are split by a hairline. Short forms (sign-in, dialogs) stack the label above the field instead.

- Required fields: red `*` after the label.
- Help text sits under the field (`cx-help`). Errors replace nothing: they add one red line under the field, inline, on submit.
- Fields that fill themselves are disabled inputs with the placeholder "Filled automatically".
- **Project ID** is the first row of the project setup form: a read-only input (max 420px) showing the ID the project will get, with the hint "Given automatically: year, month and the next number this month." When editing: "Set when the project was added. It can't be changed." The rule is in Table › Project Listing. It is also the first row of Kick off details and Project information.
- **Pick or show:** a field whose choices come from an earlier choice is a required select only when there is more than one choice; with exactly one it is a read-only input already filled in. Example, Add new project: the Project combobox lists one row per service still to set up ("IND-014 · PT ARTHA MEDIKA · IT Audit"), so Service is a read-only input filled by that pick. In the setup form (Add New Project and Edit project) Service is plain text in a regular read-only input ("ISO 27001"), not a Badge; the Badge stays in the project picker and everywhere else.
- Read-only fields still explain themselves in the help line, with the value spelled out when useful: "Taken from Project Registration: this client is a Corporate client."
- The form ends with outline **Cancel** and primary **Save** on the right.

### One service per setup (Add New Project · Team)
- A registered project with several services is set up **one service at a time**. There are no "+ {service} Team" buttons and no shared multi-service save: pick "IND-014 · IT Audit", save, then come back for the next service.
- The Team section shows one FormRow group, labelled "{service} team", with the usual role + personnel rows and "Add personnel".
- **Settings from Project Registration lock the setup.** When the service has a Project Lead in Registration, the first team row is filled with "Project Lead" and that person, both selects disabled and the remove button disabled; a muted 13px line under the Team heading says "Project Lead Irman is set in Project Registration, so it can't be changed here." The same lock applies in Edit project and the Edit team dialog. When the service has a Deadline, Finishing target is a read-only input with the date spelled out and a muted line "Set by the deadline in Project Registration, so it can't be changed here."
- A read-only **Project title** row follows the project, taken from Project Registration.
- **Add New Project shows no help text under fields.** Only error messages appear below a field; the shared kick off note in the Team section stays.
- **One kick off report per client.** All projects of one project code (e.g. IND-001 ISO 27001 and Penetration Testing) share the kick off report: completing it on one completes it on all, and a new project of that code picks up an existing report. The project page's Kick off details shows a "Shared kick off" row naming the other services. Kick off date, time and place stay linked only for projects created together.
- **People are always picked from the searchable Combobox** (see Combobox, people picker), never a plain select: the name, then level and role in muted text ("Sari  Middle · Employee"): Personnel and Project Lead in Project Registration. **Both list every active user, whatever their role.** Someone already chosen who is now inactive stays in that row's list, with "(inactive)". Participants from Capio is the exception: it lists the project's team only (see below).
- **One person per role, per team.** A role chosen on one row is left out of the role select on the other rows of the same team (each service's team is separate, so each can have its own Project Lead). Saving with a repeated role is blocked by the same "Choose a role and a person on every row" error. Applies to Add New Project, Edit project and the Edit team dialog.
- **File fields accept drag and drop, and copy and paste.** The dashed file box is also a drop zone ("Drag, paste or upload a file (PDF, DOC, PPT)"). It is focusable (`tabindex="0"`): click it and press Ctrl/Cmd+V to paste a copied file. A pasted file goes through the same checks as a dropped one. The same applies to every upload in the CMS: kick off material, kick off and meeting photos, minutes of meeting files, task Excel uploads and new task templates.
- **A chosen file can be removed.** Once a file is in the dashed file box, a 24px ghost × button (`ink-muted`, 6px radius, `surface-muted` hover, tooltip "Remove file", label "Remove {file name}") sits at the right end of the box; the name shrinks with an ellipsis before it. Removing empties the field back to its placeholder. Used on the Minutes of meeting boxes (kick off report and marking a meeting as done).
- **Paste button.** Every Upload button has a **Paste** button right after it, same style (`btn b-md`, Primary 50 fill, Primary 700 text) with a clipboard icon. It reads the first file or image on the clipboard. When there is nothing to paste (empty clipboard, text only, or clipboard access blocked) a red 13px line appears under the buttons: "Nothing to paste. Copy a file or image first, then press Paste." A copied item of the wrong kind says so: "The copied item isn't a PDF or DOC file." The line clears on the next upload, drop or successful paste. In the task template menu the same action is a menu item, "Paste to replace", whose error shows in the template list's error line. Browsers usually expose images (screenshots, copied pictures) to Paste; a document copied in Finder or Explorer may only paste through Ctrl/Cmd+V on the drop zone.
- **Download kickoff meeting template** (setup form, under the Kick-off material file box): a plain 13px link (weight 500, `ink`, underlined, download icon), shown only once a project code and service are chosen and that service has active Kickoff Material in Configuration; otherwise nothing shows. One file: the link downloads it straight away. More than one: the link opens a Menu (min 300px, 4px below the link) with one item per file: name, and under it muted 12.5px "PPTX · 4.1 MB"; picking one downloads that file and closes the menu. No panel, select or Download button.
- **Kickoff meeting row order:** Kick-off material, Meeting type, Kickoff time, Attendees * (Online and Hybrid), **Location \*** (the address; Visit and Hybrid), **Meeting Link \*** (Online and Hybrid). Location and Meeting Link are separate rows, each with its own error. In the Meeting Link row the read-only field takes the width and **Generate Link** sits to its right (10px gap, wraps under it on narrow screens). The locked (read-only) summary uses the same rows.
- **Kick-off material drop area:** the same one-row layout as the kick off report's photo box. A dashed `line` box across the whole column (12px radius, 14px 16px padding, 14px gap): a 44px `#F2F3F6` tile (10px radius) with a 20px document icon; "Drag or paste a file here" (14px medium) over "PDF, DOC or PPT. Or browse your files." (13px `ink-muted`), taking the free width; Upload and Paste at the right end, 8px gap. On narrow screens the buttons wrap below. With a file chosen, the text shows the file name in `ink` (shortened with "...") over "Drop another file or browse to replace it."
- **Generate Link** is `btn b-md` secondary with a 16px icon, the same size as Upload and Paste in this form. It works the same as in the meeting form (WeekCalendar): disabled until the kickoff time and all attendees are valid, with the reason as its tooltip and no hint line; still visible but disabled once the link exists; changing the time or attendees clears the link and enables it again. Project and service don't affect it. Meeting link is required and stays disabled until generated.
- **Add-row buttons are secondary (blue).** "+ Add personnel" and "+ Add participant" use `btn btn-sm btn-secondary` everywhere: project form, Edit team dialog, kick off report and Mark meeting as done. Outline is not used for adding rows.

### Service settings (Project Registration)
- Each ticked service in the Service checkbox group opens an indented row (30px, lined up under the label) with two optional fields side by side: **Deadline (optional)** (date, today or later) and **Project Lead (optional)** (select of active employees, "No lead set" first). Labels are 13px Neutral 600 above the field; a muted 12.5px line under them explains the effect.
- When set, Project Listing › Setup uses them and they can't be changed there.
- **Editing a registered project:** Project code and Project name are read-only inputs (a registered project keeps its code and name).
- **A service already set up in Project Listing:** its checkbox stays ticked and disabled (tooltip "Already set up in Project Listing, so it can't be removed"). Deadline and Project Lead are both disabled and show the values from the setup: the project's Finishing target and its Project Lead. The muted line reads "Set up in Project Listing: the service stays, and the deadline and lead come from the setup." Saving the registration doesn't change the setup.
- **A passed deadline closes the service for setup.** In the Add New Project combobox its row stays listed but disabled (`aria-disabled`, 50% opacity) with "Deadline passed on 10 Dec 2026" in the muted line, and saving is blocked.
- Error under the row: "The deadline can't be in the past."

### Certification Body (Add New Project)
- Shown only when the chosen service is a certification service (**ISO 27001** or **ISO 9001**), in its **own section, "Certification"** (same 17px semibold section heading as Team and Kickoff meeting), placed between Project information and Team. It holds one **optional** select, label "Certification Body (optional)" (the "(optional)" in regular weight, Neutral 600), first option "Not chosen yet", with a muted 13px help line: "Can be set or changed any time from the project details." No error: the project saves without it.
- Options, in this order: PT. SGS Indonesia, PT. SUCOFINDO, PT. TSI Sertifikasi Internasional, PT. TUV Rheinland Indonesia, PT. TUV SUD Indonesia, PT. BSI Group Indonesia, PT. Intertek Utama Services, PT. TUV Nord Indonesia, PT. CBQA Global Indonesia, PT. Mutuagung Lestari, PT. Bureau Veritas Indonesia, PT. Garuda Sertifikasi Indonesia.
- **Changeable any time in the project details:** the "Certification Body" row under Client type is an inline select (36px high, max 320px, first option "Not chosen yet"). Picking a value saves at once, logs it in Activity ("Certification Body changed from … to …") and shows a "Certification Body saved" toast. A withdrawn project shows the value as plain text. Edit project offers the same select.
- Add New Project has no "Project created date" row; the registration date stays in Project Registration.

### Meeting attendees
In Set Up Meeting, Edit meeting and Add Activity › Meeting, **Attendees \*** comes after the address (visit) or the date and time (online, followed by Generate Link and Meeting link). One row per person: Name, Email, ✕ (two equal columns + 36px, 8px gaps; the 36px ✕ is centered on the 44px fields and stays there when an error shows under one, also in the client participant rows of the kick off and meeting reports), with the client contact autocomplete on Name and a secondary **+ Add Attendee** below. At least one attendee, and every filled row needs both a name and a valid email; the last row can't be removed. Once the meeting can't be edited, the list is read-only (`surface-muted`, email in `ink-muted`). The kick off form uses the same rows for Online and Hybrid kick offs; they show in Kick off details and fill Participants from client in the kick off report. When the meeting is marked as done, Participants from client starts with these people, Capio staff left out.

### Participants from Capio

In the Kick Off form and the Mark Meeting as Done dialog, **Participants from Capio** starts filled with the project's team (each person once, in team order; only people who can be chosen there). Every row keeps its ✕ to remove it, and **+ Add Personnel** adds another; at least one row stays. The dropdown lists **only this project's team members**, as Name · role in the project ("Sari · Project Lead"; several roles are joined with commas), and leaves out people already chosen in other rows. + Add Personnel is disabled once there is a row for everyone on the team. With no team, it starts with one empty row.

## IconButton

A round 44px button holding one icon: top-bar mail and notifications, the arrow on stat cards, row menus. Always give it an `aria-label`. A red dot marks unread items; it never carries a number.

- `cx-icon-btn` (44px) or `cx-icon-btn-sm` (32px) for rows.
- `cx-arrow` is the outlined arrow circle on stat cards: decoration that echoes the card link, not a separate control.

## Input

Text fields are 44px tall with a 12px radius and a 1.5px hairline. Focus turns the edge blue with a soft blue halo. Errors are **inline only**: a red edge plus one short line under the field that says how to fix it ("Enter a valid email address."). Never use an error banner for field errors.

- Label above the field, sentence case; required fields carry a red `*`.
- Placeholders show an example, never the label again.
- Search is a pill (`cx-search`) with the ⌘F shortcut chip on the right.
- Password fields have a "Show" text button inside the field.

### Disabled fields
`surface-muted` fill, `ink-muted` text, no shadow. Selects get `opacity: 1` and inputs `-webkit-text-fill-color: ink-muted` so every disabled field (text, date, select) shows the same grey; browsers otherwise fade disabled selects further.

## LineChart

Smooth lines that compare a few people (or other series) over time. First use: Dashboard › **Employee Working Hours**.

### Anatomy
- **Card** (`radius-lg`, 20px 24px padding). Title in Title Case (17px semibold), a muted subtitle with the unit and period ("Hours per day · 14 Dec – 20 Dec"). On the right, two **pill controls** (36px tall, `radius-pill`, 1.5px `line` border): the series picker and the period Select (This week, Last week: one point per day, Mon–Sun; This month, Last month: one point per week of the month, "Week 1 … Week 5", the tooltip names its dates).
- **Series picker:** pill shows the first name, or "Sari + 2 more". It opens a popover card (240px, `shadow-pop`, 12px radius) titled "Compare employees" with a checkbox row per person and a dot in their colour. Default: everyone in the list, up to 6 (Employee Working Hours lists active users with the Employee role only); "No employees" when the list is empty. Up to 6 at a time; when 6 are ticked the others are disabled and the note says "Up to 6 at a time. Untick one to add another." The last ticked one can't be unticked. Escape or a click outside closes it.
- **Plot:** SVG at full card width, keeps its aspect ratio (720×260 viewBox). Baseline in `line`, other grid lines in `canvas` (very faint). Axis numbers 11px `line-strong`, no unit on each tick (the subtitle names it). No vertical grid, no dual axis.
- **Lines:** 2.5px, round caps, **monotone** curve (smooth, never dips below a real value or zero), with a soft gradient area under each line in its own colour (18% → 0 for one series, 8% → 0 when comparing). Days after today are not drawn.
- **Marker:** a white ring dot (r 6, 3px stroke in the series colour) on each line's highest point. On hover it moves to the hovered day/week, with a `blue-200` crosshair and a tooltip card (white, 1px `line`, 12px radius, `shadow-pop`) listing the date and each person's hours, highest first. It flips to the left of the crosshair in the right 40% of the plot.
- **Series colours:** `primary`, `cat-orange`, `cat-teal`, `cat-magenta`, `cat-violet`, `cat-olive`. A person keeps the slot given when they were picked; removing someone frees the slot and never repaints the others.
- **Legend:** centred under the plot, a 28×3px line swatch, the name in `ink-muted` and the period total in `ink` semibold.
- **Accessibility:** the SVG has one `aria-label` with each person's total; a visually hidden table lists every point.

### Don't
- Don't put a number on every point; the tooltip and legend totals carry the values.
- Don't use status colours (success, warning, danger) for series.
- Don't show more than six lines.

## ListItem

A row with a lead (icon tile or avatar), a bold name, a muted meta line and an optional trailing status chip. Rows are separated by 16px of space, no dividers. Keep the meta line to one fact pair, with the key value in ink ("Due **26 Nov 2026**").

## LoginPage

The sign-in screen. Left: a deep-blue panel with the Capio mark, one promise line, and one supporting sentence; no cards or data, since nobody is signed in yet. Thin blue rings are its only decoration. Right: the form, max 420px wide: title, one welcome line, work email and password (with Show), Remember me and Forgot password on one row, a large primary **Sign in**, an "or" divider and the outline SSO button.

- Errors appear inline under the field on submit (try Sign in with an empty password).
- The shade picker at the top right recolours the panel and the button, like every other preview.
- This is a design mock: the form sends nothing.

In the prototype the Superadmin account is filled in. Under Sign In, a grey note is a small carousel with one demo account per role, in this order: Superadmin, Leader, Document Controller, Verificator, Employee. Each slide has the role as a bold title, the email and password in ink, one line on what the role opens, and a "Fill In" link that puts the account in the fields. Pager on the right: 28px round outline icon buttons, previous and next chevrons, "1 / 5" between them; the button at either end is `aria-disabled` and drawn in `line-strong`. After signing in, each role lands on its first menu (Superadmin and Leader: Dashboard). Remove the note and the filled-in account in production.

## Menu

A small popover list opened from a button: row actions (View, Edit, Delete) and status pickers (Open, In process, Done, Cancelled).

- 12px radius, hairline edge, pop shadow. Items are 36px tall with an optional 18px icon.
- A picked option is bold with a check at the end (`aria-checked="true"`).
- Destructive items are red and go last, after a separator.
- Close on Escape, on picking, or on a click outside.
- A menu is never cut off by its card or table: a card whose table has row menus lets the menu run past its edge (`.pv-open` on project cards), also when the table has a single row.

## Notifications

In Capio CMS, notifications are a **page** opened from the Notifications item in the Sidebar, which shows a red count of unread items (9+ above nine). The same list also works as a 400px panel under a bell (shown below) for products with a TopBar.

- Header: All / Unread tabs on the left and an outline "Mark all as read" button on the right (a link in the panel form). Below it, segmented Tabs: All / Unread, each with its count.
- Items are grouped **Today** and **Earlier**. Each item: a 36px icon tile coloured by kind, a bold title, one line of detail, and when. Unread items have the soft blue fill and a blue dot. Items sit 8px apart (10px with 16px padding on the full page) so each reads as its own card.
- Kinds: danger (overdue task, target date passed, kickoff report missing, low client score), warning (task due within 3 days, kickoff within a day, failed meeting), info (kickoff or meeting coming up, added to a project, ask for feedback), success (phase ready to close, good client feedback), neutral (new project code, new user).
- Clicking an item marks it read, closes the panel and opens the page it is about.
- Empty: "You’re all caught up".
- Notifications are worked out from live data for the signed-in user (projects they set up or are on, their Daily Schedule; for Superadmin and Leader also failed meetings and blocked kick off reports of every project); nothing is sent by email.

### Failed meetings and kick off reports
Shown to Superadmin, Leader and Employee; Employee has the Notifications item in the Sidebar for this.
- **Superadmin and Leader, every project:** "Meeting failed" (warning) and "Kick off report blocked" / "blocked again" (danger), each saying it can be reopened for 24 hours. The one who reopened it also gets "MoM submitted" / "Kick off report submitted" (success).
- **The one who set the meeting up and the project team:** "Meeting reopened" / "Kick off report reopened" (warning, clock) with who and until when; with 3 hours or less left "Reopened meeting closes soon" / "Kick off report closes soon" (danger), unread again; then "Meeting failed for good" or "Kick off report blocked again" (danger).
- An employee's own "Meeting failed" and "Kick off report blocked" say to ask a Superadmin or Leader to reopen it.
- Meeting items open the project's Meeting tab, kick off items the project.

### Final Report notifications
- **Team member:** "Revision needed: {file}" (danger, document icon) with the Verificator's remarks; "Final Report verified" (success, check icon) when the last file is approved and the project completes.
- **Verificator:** "{n} files to verify" (info, document icon) listing the Unverified files of each project in Final Report. Not shown at the moment: the Verificator's menu has no Notifications page.

## PasswordReset

The three screens after "Forgot password?" on the LoginPage. Each sits in the right-hand form column of LoginPage, in place of the sign-in card.

1. **Forgot password**: one email field and "Send reset link". A "Back to sign in" link sits above the title.
2. **Check your email**: the same message whether or not an account exists, so nobody can find out which emails have accounts. Offer "Send it again" and "Back to sign in".
3. **Set a new password**: new password with live rule checks (8+ characters, upper and lowercase, a number), then confirm. On success, return to sign in with a success alert and the email filled in.

- Errors show inline under the field (`cx-error`), never in a banner.
- Wrong sign-in details say "The email or password is not correct." without saying which.
- One primary button per screen.

## ProgressGauge

A half-circle gauge for one share of a whole (projects completed). Thick rounded segments: primary = completed, deep blue = in progress, hatched grey = pending. The big number below names the main segment; the legend names all three. Use it once per page.

## Reminder

The next meeting, in one card: a blue headline with the meeting name, one muted line for when and where, and one primary button to join. It shows only the next item; the full list lives in the calendar.

## SectionBand

Opens a section of a report page (Performance: "Schedule Summary", "Daily Performance", "Incentive"). Full width, 20px radius, white 17px semibold title on the left, an optional light-blue underlined link on the right.

- Background: a left-to-right gradient from navy (#141F4A) through primary-deep to primary, with a soft light-blue glow in the top-right corner (#5F90F7 fading out) and a faint blue shadow underneath. Only Capio Blue steps; no other hues.
- One band per section, never two in a row. Keep the title to one line.

### Performance › Schedule Summary

The first Performance tab. The band sits directly under the tabs. For Superadmin and Leader only, an employee Combobox (280px) sits at the right end of the tab row and applies to all tabs; its panel aligns to the right edge. The "See details" links open the same employee's projects or Daily Schedule. Under it, two independent columns of report cards, 16px apart; each card sits 16px under the one above it in its column, whatever the height of the card beside it. Left: Main Task Overdue, Meeting (Today). Right: Actionable Item Overdue, Past Meeting Needs Update, Kick Off Report to Fill. So the two Overdue cards always open the page. One column below 1000px, in the same order: Overdue cards first. Each card is a white `.pv` card:

- **Header:** a 28px icon tile (`pm-ic`), the title (16px semibold, one line), a muted one-line note, and the count on the right (28px semibold, tabular). The header has a light grey background (`surface-muted`, `#F7F8FA`) across the full card width, and a 1px line (`#E4E6EB`) separates it from the list.
- **Rows:** one line each, divided by 1px lines; the whole row is a button (hover `#F7F8FA`). Title 14px medium, one line with "…"; meta 12.5px muted.
- **3 rows by default;** when there are more, a centred ghost "View all (n)" / "View less" button under the list. An empty card shows one centred muted sentence.

The cards:
- **Actionable Item Overdue:** Open or Process actionable items whose **PIC is the signed-in user**, on any active project (each project code once), due today first, then overdue. Same row as the main task card. A click opens the project's Actionable Item tab.
1. **Main Task Overdue:** the signed-in user's Open or Process tasks (sub tasks listed on their own like any task, with no main-task line) on their active projects, due today first, then overdue. Right side: status pill (Open neutral, Process info), and under it one line with the days first and the due date in brackets, about 8px apart: "Overdue 95 days  (Thu 24 Sept)" (danger) or "Due today  (Mon 28 Dec)" (warning), the date in regular muted text. The same line is used in Actionable Item Overdue and Administration's Task Overdue.
2. **Meeting (Today):** their own Daily Schedule meetings today, kick offs of their projects included, cancelled ones left out. Left: day and time; right: Online (info) or Visit (warning) pill and Upcoming / Now / Ended / Done.
3. **Past Meeting Needs Update:** their own meetings that have ended but are not marked as done or cancelled, and have not turned Failed yet (Failed comes the set number of days after the meeting, 3 by default). Same row as a meeting card; the right side reads "Fails in n days" (warning) or "Fails tomorrow" (danger). A reopened failed meeting is listed too, with "Closes in 21 hours" (warning; danger from 3 hours left). Opens the project's Meeting tab.
4. **Kick Off Report to Fill:** projects they set up or are on whose kick off has taken place but whose kick off report is not done, while the fill-in window is still open (until the end of the day after the kick off, or 24 hours from a reopening). Left: kick off day and time; title "Kick off report"; a Kick Off pill (info) and "Closes {date}" (warning) or "Closes today" (danger); after a reopening "Closes in 21 hours" (danger from 3 hours left). Opens the project's Kick Off step.

A task row opens that project's phase; a meeting row opens the project's Meeting tab.

### Administration › Performance

The same design for the documentation checklists: the "Schedule Summary" band with "See details" (opens Project Admin with the same admin chosen; left out for roles that can't read it) and one full-width report card, **Task Overdue**. No tab row while there is only one section.

- **Admin filter:** the searchable admin Combobox of Project Admin (280px, right-aligned above the band, panel aligned to its right edge). Default "All admins"; an admin is the person who created the project's checklist.
- **Task Overdue:** Open or In Progress tasks due today first, then overdue, oldest first. Counted like Complete Task: a task with sub tasks is listed by its sub tasks; main tasks and activities never appear. Same row as Main Task Overdue, with the main task's name in place of the phase. A click opens that project's checklist in Project Admin.

### Daily Performance: week-on-week trends

- Every card here (KPI cards, Meetings, Paper Work, Hours per Day) has the same light grey heading as Schedule Summary: `surface-muted` across the full card width, 14px 20px padding, 1px `line` under it. Dashboard cards keep a white heading.
- Every trend figure (the KPI tiles, the Meetings and Paper Work cards, and the per-project table's Change column) is coloured by direction: increase = success `#177A45` with an up arrow, decrease = danger `#C2343A` with a down arrow, same or not comparable = muted `#5E6573` ("Same" or "—").
- Per-project table: Meetings and Paper Work cells show "{n} this week" on the first line and "{n} last week" in muted 13px under it. Hours This Week uses regular weight, like Hours Last Week.

### Performance › Incentive
The third Performance tab: what one employee earns from completed projects they are on the team of. Each incentive is fixed when the client's feedback arrives, with the setup of that moment; later changes to the setup, the role or the name don't affect it.
- Band "Incentive" (no link), then one report card with the light grey heading: "Completed Projects", a muted note ("Incentive from 1 project · 1 waiting for feedback") and the sum on the right in the 28px report number ("Rp 1,500,000").
- Table: Project Name ([code] - [name]) · Completed Date · Service · Client Satisfactory ("Score 2.1") · Project Schedule ("Delayed 5 days") · Effective Date · Incentive (right-aligned), one value per cell, newest first, with the paging footer. Points and the total point are not shown.
- **Effective Date** is the day the client's feedback arrived and fixed the amount ("8 Jun 2026"); a dash until then. A missing point delays this until the point is saved in Configuration.
- Without an amount the last cell says why in 13px muted: "Waiting for feedback" (no client feedback yet), "Point not set yet", or "No incentive" (total outside the amount ranges).
- Empty: "You have no completed projects yet." or, for someone who isn't an employee, "Incentives are for employees. Choose an employee above to see theirs."

## ShadePicker

Picks which blue is the primary colour, two ways:

1. **Presets.** Each swatch is a theme of this system (Blue 500, 600, 700, 800, 900; **600 is the default**). Choosing one sets `data-theme` on `<html>`.
2. **Tweak.** Any blue you like: drag hue (190°–255°), saturation and lightness, type a hex code, or start from a step of the blue scale. The system derives the rest from that one colour: hover (a little darker), deep (dark enough for white text, ≥ 7:1), soft fill, soft-ink text (≥ 6:1 on the soft fill) and the light chart tint.

The panel checks white text on the chosen blue. Below 4.5:1 it turns red and offers **Fix contrast**, which darkens the blue just enough to pass. Every open preview on this page follows the choice, and this browser remembers it. A preset or **Reset** clears the custom blue.

The **Tweak** button sits next to the presets in the Dashboard and Login pages too.

```js
// a custom blue is applied as inline overrides on <html>
document.documentElement.style.setProperty('--primary', '#1F5BD8');
```

## SideNavGroup

A sidebar row that opens a list of sub-pages, such as **Administration** (Performance, Project Admin), **Project Activity** (Performance, Project Listing, Actionable Items, Daily Schedule) and **User Management** (User, Role). It sits inside the Sidebar and follows the same rules.

- The parent is a `cx-nav` inside a `<details class="cx-nav-group">` summary, with a chevron that turns when open.
- Sub-pages are `cx-nav cx-nav-sub`: 40px tall, text lined up with the parent label, no icon.
- The current sub-page gets the same blue marker bar and bold text as a top-level page. Opening the group does not change the page by itself unless the group has one obvious landing page.

## Sidebar

The app's left column: the Capio mark and name, then items grouped under small uppercase section labels (MENU, GENERAL). The current page is bold ink with a blue icon and a 5px blue bar on the left edge. A count pill can follow an item: dark for totals, red for unread (Notifications). **Administration** (folder with a check) sits right under Project Registration, above Project Activity. It is a group with two sub-pages, **Performance** and **Project Admin**, and shows for roles that can read either one. **Actionable Items** sits in Project Activity, between Project Listing and Daily Schedule, for every role, because anyone can be assigned one; so every role has the Project Activity group. **Notifications** is a menu item right under Client Satisfactory, last in MENU, and opens the Notifications page. Above it sits the TimeTracker sidebar variant (time worked today). The signed-in user (AccountMenu) sits at the very bottom, under a hairline; its menu opens upwards and holds Reset password and Log out. The item list scrolls; the time tracker and user block stay put. When space runs short, items keep their full height and the list scrolls behind the time tracker; never squeeze the items or their spacing.

MENU order: Dashboard, Project Registration, Administration, Project Activity, Client Satisfactory, Notifications. The Role page lists permissions in the same order.

**Menus per role** (five fixed roles). A page the role can't open falls back to the first one it can.

| Role | Menus | Data |
|---|---|---|
| Superadmin, Leader | all | everyone's |
| Employee | Project Activity: Performance, Project Listing, Actionable Items, Daily Schedule; Notifications | their own |
| Document Controller | Administration: Performance (opens first), Project Admin; Project Activity: Actionable Items | every checklist; items assigned to them |
| Verificator | Project Activity: Project Listing (opens first), Actionable Items | projects in verification; items assigned to them |

The table above is the starting point: what each role opens is set per menu in User Management › Role (see Table, Role page), and an added role follows its own permissions. Items a role can't read are left out, never disabled; a group (Administration, Project Activity, User Management) goes when none of its items are left. Without the Dashboard, Administration and Project Activity are always open. The TimeTracker shows only for roles that open Daily Schedule. Under the user's name the account block shows the role. Reset Password and Log Out stay in the account menu.

## StatCard

A headline number with its label, an arrow link and a trend line. Use four in a row at the top of a dashboard. Only the **first** card is the hero (deep blue with a light glow); the rest are white. The number is the largest text on the page after the title; keep full charts out of stat cards.

**Mini visual (optional).** A card may carry one small visual to the right of the number, bottom-aligned, when it shows the shape behind the number:
- **Mini bars** for an amount over the days of a week (Hours logged): 14px capsule bars, primary blue, up to 64px tall, one letter per day below; today's letter is bold ink. Days still to come with nothing logged are short hatched bars; a past day with nothing is a grey stub.
- **Mini gauge** for a share (Done rate): a 112px half-circle in the ProgressGauge style, primary for the share, hatched grey for the rest. Hide it when there is no value yet.
**Never let the visual leave the card.** Size the number to the card, not the window (container query, `clamp(28px, calc(23cqw - 23px), 48px)`), so an amount like "44h 45m" leaves room for the visual; when the card is too narrow for both, the visual drops below the number. The last-week line and its change wrap the same way.
Use at most two cards with a visual per row; the others stay text only. Give the visual an aria-label that reads out its values.

**Status band.** Task status cards (Done, Cancel, Process, Open) put the label in a full-width tinted band at the top: success-soft, danger-soft, primary-soft, surface-muted. The band has 14px padding above and below the label so the text never touches its lower edge; the number sits 16px below the band.

## Stepper

Shows where a project is: Kick Off, Phase 1, Phase 2, Final Report, Complete. Put it in its own card at the top of a project page, on every stage (Phase 1 and Phase 2 too), never joined to the card below.

- Done steps: green filled mark with a check, and a green line to the next step.
- Current step: blue ring with a pie that fills with the share of tasks done ("63% done").
- Done and current steps are buttons; the one being viewed has a soft blue pill (`aria-pressed="true"`), and they get a light hover.
- **Locked steps** (not reached yet, class `is-locked`) must not look clickable: a dashed `line-strong` ring on `surface-muted` with a small lock icon instead of the pie, label and description in `ink-muted` (label weight 500), no hover, a not-allowed cursor, `aria-disabled="true"` and `tabindex="-1"`. A tooltip and the accessible name say when the step opens: "Opens when Phase 1 is finished", or "Opens after the kick-off meeting is done" before kick off.

### Final Report step
- Sits between Phase 2 and Complete. Locked until Phase 2 is finished ("Opens when Phase 2 is finished").
- While current, its pie fills with the share of files verified and the description reads "1 of 3 verified". Done: "Verified 18 Dec 2026".
- Complete is locked until every Final Report file is verified ("Opens when every Final Report file is verified"); the project then moves there on its own. See FileReview.

### Project summary (completed projects)
Under the Stepper of a completed project, one **Project Summary** card holds all four stages: 20px `ink-muted` clipboard icon and 15px semibold title, nothing on the right. Below, four equal columns with 1px `line` dividers and 20px padding: **Kick off**, **Phase 1**, **Phase 2**, **Final Report** (2 columns under 1280px, 1 under 700px). Each column: green done mark, title, "Finished / Verified {date}", three label–value rows (Phase 1 and 2: Duration, Tasks done, Meeting), and an outline small "View Details" button that opens that stage. Not separate cards. **Meeting** is the number of meetings held during that phase: Done plus Failed (with MoM), by meeting date. The kick off counts in Phase 1; "0" when there are none.
- Final Report rows: Duration (Phase 2 finish → verified; "Same day" when 0), Files verified ("3 of 3"), Revisions asked (count of revision requests).
The Client Feedback card follows below the grid (see FeedbackLink).

**Project Report:** large outline Button (download icon, tooltip "Download the project report (PDF)") at the right of the page heading, on every tab and stage of a completed project **with** client feedback. One click downloads "{code} {service} Project Report.pdf".
- A4 landscape, white, same tokens as the page, Helvetica, selectable text. Always holds the whole Complete page, whichever tab or stage is open: project name, Project ID and service, the stages, the Project Summary card, the incentive card and Client Feedback with every question open. Footer: project name, download date, "Page 1 of 2". Buttons are left out.
- It holds only what the signed-in user sees: Superadmin and Leader get Team Incentive, an Employee gets Your Incentive, the Verificator gets no incentive.

**Incentive card (completed projects):** between the Project Summary card and Client Feedback, same card with a 20px `ink-muted` banknote icon and 15px semibold title. Uses the same calculation as Performance › Incentive.
- An Employee on the team sees **Your Incentive**: a `surface-muted` panel (like Client Feedback) with Incentive (20px semibold amount, or "Waiting for feedback"), Effective Date, Service, Client Satisfactory ("Score 2.8") and Project Schedule. Never anyone else's.
- Superadmin and Leader see **Team Incentive**: a table with one row per employee on the team (Employee · Service · Client Satisfactory · Project Schedule · Effective Date · Incentive), one line per cell. With none: "No one on this project earns an incentive. Incentives are for employees."
- Service, Client Satisfactory and Project Schedule are Badges, here, in the PDF and in Performance › Incentive: service in its group color (no dot), "Score 2.8" in its feedback level color, schedule in its schedule color (Ahead `success`, On Track `info`, Delayed `danger`). "No feedback yet" is neutral.
- Points and the total point are not shown here. Effective Date is the day the client's feedback fixed the amount; a dash until then.
- Not shown to the Verificator, or on projects that aren't completed.

### Blocked kick off report
When the kick off report passes its deadline, the form turns view only under a `danger-soft` strip with a lock icon. For Superadmin and Leader the strip carries an outline small **Reopen Form** button; others read "Contact a Superadmin or Leader to reopen the form." Reopening lasts exactly 24 hours, then it blocks again and can be reopened again. While reopened, the line under the title reads "Reopened by {name}. Fill in every field marked * by 19:30 on 25 December 2026 …". A form left open past that time can't be submitted.

## Table

For lists people compare or act on row by row. Grey header band with column headings in Title Case, 14px body, hairline row dividers, a light grey hover. Project codes use the regular body font, like other text (no monospace). IDs (user, role, employee) use it too. Only row numbers stay monospace. Status uses Badge. The last column holds a small round menu button. Every data table has a paging footer: on the left "Showing 1–20 of 57 entries"; on the right a "View [20]" select (20, 50, 80 or 100; default 20), "Page 1 of 3", and round icon-only Previous / Next buttons (chevrons, 36px, labelled "Previous page" / "Next page" for screen readers). Previous is disabled on the first page and Next on the last. Changing the page size, a filter or the search goes back to page 1.
- Dense list tables can cap rows at two lines: `cx-clamp2` on wrapping cell text, `cx-clamp1` on a one-line title above a code. Cut text ends in "…" and shows in full in the tooltip.
- **Filter row** above a table: select dropdowns first, each starting with an "All …" option (e.g. All statuses, All services), then the date range, then search pushed to the right. The project list starts with an **employee** Combobox (search inside; "All employees" first, then every active user by name, with level and role beside it; the open list is at least 380px wide so names are not cut). With nobody chosen ("Select employee") it shows the signed-in user's own projects; otherwise the projects that person set up or is on; shown to **Superadmin and Leader only** (everyone else always sees their own projects) and hidden on "Name's projects". Other tables find people with the search box. The project list also filters by status, service and date; its search ("Search project or team member") matches project ID, code, client, service and everyone on the project team, in any role.
- **Schedule column** (project list, after Status): Badge **Ahead** (success), **On track** (blue), **Delayed** (danger), the same words and colours as TaskTable. Completed projects compare the finish date with the target; open projects are Delayed once past the target or when any task is late, Ahead when tasks finished early and none are late, otherwise On track. The Withdrawn tab has no Schedule column. The cell tooltip says why.

**Rows per page:** 10, 20, 50, 80, 100, default 20. Dashboard tables offer 5, 10, 20, 50 and default to 5.

### Project Registration columns
- Project Code, Project Name, Project Title, Added By, Added Date, **No. of Service**, Status, Actions. No. of Service is the count of registered services (1, 2, 3 …), left-aligned like its heading, with tabular figures; its tooltip lists the services.

### Project Listing columns and Schedule

**Project ID:** every project has a unique 7-digit ID, [year][month][3-digit sequence], e.g. **2612001** = the first project added in December 2026. Year and month come from the Added date; the sequence restarts at 001 each month. It is given automatically, never edited and never reused, also after a withdrawal. The ID belongs to one project (one service), while a project code can carry several projects. Show it in the body font, weight 500, tabular figures, no wrap. Where a table stacks client and code, the muted line reads "{project ID} · {project code}". Project searches match the ID.

Columns: Project ID · Client (project code muted below, 12.5px) · Service · Project Lead · Added Date · then by tab: **In Progress** shows Kickoff Date · Target Date; **Withdrawn** shows Kickoff Date · Target Date · **Withdrawn Date** (tooltip: who withdrew it and why) and no Schedule; **Completed No Feedback** and **Completed With Feedback** show Target Date · **Complete Date** (the date the project was completed) · then Status · Schedule · **Feedback Score** (Completed With Feedback only) · Action. Feedback Score is the client's average as a Badge, "2.8 / 3", in the satisfaction color (green Satisfied, amber Fair, red Not Satisfied); its tooltip gives the level, who answered and the date. The level is not written in the cell so the table fits without horizontal scrolling. Empty dates show "—". Service shows the service, not its group. Inner columns use 8px side padding so long service names fit without scrolling.

**Verificator's list:** only projects in Final Report with at least one file sent for verification, plus the ones completed because every file was verified. A project appears once its first file is sent. Two tabs: **Pending** (Partially Verified and Pending) and **Complete** (Fully Verified). Columns: Project ID · Client · Service · Project Lead · Request Date (first time the team sent a file) · Last Update Date (latest submission, approval, revision request or comment) · Verification Status · Schedule · Action. No other dates or status. **Schedule** is about the verification, not the project: **Delayed** (danger) when a file was not reviewed within 2 days of being submitted, otherwise **On Track** (info); its tooltip says why. See FileReview for the rule. The two date cells name the person and time in their tooltip. Verification Status Badge: **Fully Verified** success (all files verified), **Partially Verified** info (at least one file verified), **Pending** warning (none yet). Filters: verification status (Pending tab only), service, team member, request date, search. No Setup Project button. The table scrolls sideways only when the window is too narrow for it.

Schedule compares dates only (tasks don't affect it):
- **Open projects**, today against the target date: **On track** (blue) when the target is more than 7 days away; **At risk** (warning `#FFF3DC` / `#9A5B00`) when it is 7 days away or less, including the target day; **Delayed** (danger) once the target date has passed.
- **Completed projects**, completion date against the target date: **Ahead** (success) when completed before the target, **On track** on the target day, **Delayed** after it.
- **Withdrawn projects** have no schedule.
The badge tooltip gives the dates. Dashboard schedule filters list Ahead, On track, At risk and Delayed; the Workload table's In progress column counts on track, at risk and delayed.

**User list:** the first column is User ID, then Name, Email, Employee ID, Role, Level. **Level** (Junior, Middle or Senior, plain text) is a required Select under Role in the user form, for every role; it can be edited later and is found by search. It doesn't affect access. The user form's Role select lists every active role, added ones included. Names are unique ("Another user already has this name. Add a last name or initial."), and renaming a user updates the name everywhere they appear: project teams, schedules, attendees, PICs and history.

**Role page:** one table, no Tabs: Role ID · Role · Menu Access ("All menus" or "4 menus", names in the tooltip) · Data Access · Users · Status · Created By · Created Date · Edited By · Edited Date · Action. Same size as the User table (`tb-fit`), with the status and Created Date filters, search and the **New Role** main button. Action holds the outline eye button (**View**) and ⋮ with one item, **Set as Inactive** / **Set as Active** (⋮ left out without Update). Roles are never deleted.
- **Status:** Active (success) or Inactive (neutral) Badge. An inactive role is left out of the user form's Role select and the user list's role filter. A role can be set inactive only when no user has it, active or not; otherwise the item is `aria-disabled` with the reason as tooltip ("Used by 3 users. Give them another role first.").
- **Role details:** View opens a view-only page: Role ID, Role Name, Status, Users, Data Access (disabled radios) and Menu Permission, where an allowed action is an 18px `primary` check and anything else an `ink-muted` dash. An outline **Edit** button at the right of the card heading opens the same page as a form; Save Changes and Cancel both return to the details. Editing always starts here, never from the list.
- **Role form:** Role Name, Data Access as two radios side by side, **Everyone Data** and **Owned Data**, then **Menu Permission**, a table in a 1px `line` 12px-radius frame with one row per menu and four centred 112px Checkbox columns: Create, Read, Update, Delete. Sub menus are indented 40px under a 13px `ink-muted` group row (Project Activity, User Management). An action the menu doesn't have shows an `ink-muted` dash. Ticking Create, Update or Delete also ticks Read; clearing Read clears the row. At least one menu needs Read.
- **Names are unique**, ignoring capitals and extra spaces and counting inactive roles; "Another role already has this name." appears while typing. Renaming an added role updates its users, filters and the messages that name it.
- **Superadmin** can't be edited or set inactive: its details show "Superadmin can't be edited." in place of Edit.
- **Standard roles** (Superadmin, Leader, Document Controller, Verificator, Employee) keep their names: in Edit, Role Name is a disabled Input without the required mark, tooltip "The name of a standard role can’t be changed." Their data access and menu permission can still change (except Superadmin). Only added roles can be renamed.
- **Final Report Verification** (approve files, ask for revision) is its own row with Update only, and needs Read on Project Listing.
- **Delete** exists only where data can be deleted: Project Admin (added tasks, sub tasks and activities), Daily Schedule and Configuration.
- **Effect:** buttons and menu items a role may not use are left out, not disabled; a form it may only read shows its fields disabled. A page it can't read falls back to its first menu.

**System IDs** (User ID, Role ID, Meeting ID): 7 random capital letters and numbers, at least one of each, unique across all of them. Created automatically and never edited; shown in the first column in the regular body font, and found by search.

## Tabs

Underline tabs: no card or background, just a hairline under the tabs. The row is only as wide as its tabs, so the hairline ends at the last tab instead of running across the page.

- Labels are 14px, medium weight, 44px tall. Unselected tabs are secondary ink (ink-muted); the selected tab is ink, bold, and gets a 3px primary-blue bar on the hairline, as wide as the tab and rounded on top.
- Hover turns the label ink. Focus shows a blue ring inside the tab.
- No counts on tabs; show totals in the list itself (e.g. the table footer).
- Inside the date range picker the tabs are 40px and share the width equally.
- Use tabs to split one list or page into views (In progress, Completed, Withdrawn), not to move between pages. Too many to fit: the row scrolls sideways.
- On a list page, keep 20px between the tab row, the filter row and the table.

## TaskTable

A Table whose main tasks can open to show sub-tasks: the task list of a project phase.

- Main task row: chevron button, number, bold name and a muted sub-task count. It has a light blue fill (`primary-soft`, blue-50 #EFF5FF; `blue-100` #DCE8FE on hover), so main tasks stand apart from their sub tasks, which stay white (`surface`), and don't look like the grey table heading (`surface-muted`). The fill runs edge to edge: each main task group has square corners (only the table card itself is rounded), and the last sub task of a group draws no divider of its own, so the next main task's full-width top border is the only line between groups.
- Sub-task rows are indented under the name; a done sub-task shows a green check before its name.
- Status uses Badge words (Done = success, Process = blue, Open = neutral). Schedule uses Delayed (danger), **At risk** (warning: `#FFF3DC` / `#9A5B00`), On track (blue), Ahead (success). At risk = not done or cancelled, not yet past its deadline, and the deadline is 7 days away or less. Projects keep Ahead / On track / Delayed.
- Row actions are small round icon buttons (link, edit). **+ Add Sub Task** is a small **Soft** Button (the secondary blue, plus icon) at the end of a group.
- **Done needs a link.** A task can only be marked as done when the link to its result is attached. In the status menu, Done on a task without a link carries a small amber "Needs link" tag; choosing it opens the edit dialog as "Mark task as done" with a soft-blue note, the Link field marked required, and the button "Save and mark as done". Saving without a link shows "Add the link to the task result. A task can only be marked as done when a link is attached." A done task's link can be changed but not removed.
- **Done and Cancelled tasks are locked.** Their status can't change, the edit icon button is not shown at all (the cell stays empty), and a done or cancelled main task has no "+ Add sub task". Selecting them for deletion still works.


**Phase summary above the table:** four separate compact cards in a row (grid, `minmax(180px,1fr)`, 12px gap): Days elapsed (or Phase length), Days remaining (or Against target), Tasks done, Delayed tasks. Each card is `.card` with 14px 16px padding: 12.5px `ink` label, 22px semibold value, 12px muted note that truncates with a tooltip. Not the big 4-StatCard layout.

**Requirements to move to the next phase** (the info link next to the table heading, and the error dialog on Move to Phase N / Complete Project): task rules only. At least 7 tasks Done, every task Done or Cancelled, and no more than 50% same-day Done. Meetings never block the move: a phase can proceed while meetings are still Upcoming or Past.


### Actionable Item tab
The project page tabs are Progress, **Actionable Item**, Meeting, Project Details. Actionable Item is its own card headed "Actionable Items"; the phase task table in Progress keeps its "{Phase} tasks" heading and has no tabs of its own.
- It lists every actionable item written in the project's kick off and meeting reports. Items are never added here. **Each item belongs to one service**, so a service's page shows only its own items (both phases), newest first. The report form **never asks for the service** (item row: Item, PIC, Due date, remove). It is set automatically: the project page that is open; in Daily Schedule, the project page the meeting was set up on, otherwise the user's own service on that project. When the project has more than one service, the finished report shows the service before the PIC.
- On top of the card, the same summary strip as Progress (`ink` #14161B label, large number, muted note, hairline dividers) with five figures: Total tasks ("All meetings"), Open, Done, Process, Cancelled. Each shows its count with "40% of total tasks" below. An 8px dot before each status label carries its color: Open `muted`, Done `success`, Process `primary`, Cancelled `danger`; Total has no dot. Cancelled is red here and in the table, so it stands apart from Open. It covers the whole project and ignores the filters. Below 900px, Total takes its own row and the rest sit two by two. Hidden when there are no items.
- Columns: Task, PIC (team member or client; long names wrap), Meeting Date, Due Date (entered with the item in the meeting report), **Closing Date** (the day it was set to Done or Cancelled, "—" while open), Duration (same rule as project tasks: from the day the report was submitted to the day it was Done or Cancelled, otherwise to today, "6d"; hover shows the created date), Status and **Schedule**: On track (open, due date not passed), Delayed (open past its due date, or done after it), Ahead (done before it); done on the due date is On track. No At risk here; a cancelled item shows "—". The meeting name shows when hovering over its date.
- **ID** is the first column: 7 letters and numbers, unique and fixed, made with the item (same format as Meeting ID).
- **Only the PIC can change the status**, whatever their role; everyone else sees the pill (hover: "Only the PIC can change the status"). When the PIC has no active login (a client, a typed name, an inactive user), anyone on that service's team can change it instead (hover for others: "Only the project team can change the status"). Same in the project tab and the Actionable Items page.
- **PIC is changed in the table**: a 32px Combobox trigger in the PIC column (152px; 122px in the project tab), opening a 340px searchable list of every active user (name, level, role), then client contacts; a name not in the list can be typed ("Assign to …"). **Only the Project Lead can change it**, whatever their role; the lead is the Project Lead of the item's own service. Everyone else sees plain text (hover: "Only the project lead can change the PIC"). The status stays, a toast names the new PIC, and the meeting report keeps the original name. Plain text once Done or Cancelled, or when view only.
- Status starts at Open and uses the same status button, menu and locked pill as tasks: Open, Process, Done, Cancel. Done needs no link. Done and Cancel are final. View only for a Verificator and on withdrawn or completed projects.
- The status menu may run past the end of the phase card; the card never cuts it off.
- No Phase column or filter. Filters: two selects, status and schedule (All schedules, Ahead, On track, Delayed; cancelled items show only under All schedules). No date filter. They work together, Clear Filters resets all, and the count reads "2 of 3 items". No add button. Open items never block moving to the next phase.
- Empty: the dashed box with "No actionable items yet. Items added in a meeting report appear here."

### Actionable Items page
Project Activity › **Actionable Items** (every role) lists the actionable items of every active project (at least one service not completed or withdrawn) in one list, newest first, one row per item.
- One card, no heading of its own (the page title says it): the same summary strip ("All active projects"), filters, table, status menu and paging as the project tab. A status changed here changes in the project, and the other way round.
- Columns: ID, Task, Project Name, Service, Project Lead, PIC, Meeting Date, Due Date, Closing Date, Duration, Status, Schedule. The table is 1900px wide; it scrolls sideways inside the card, with normal cell spacing and dates on one line. The project tab has fewer columns and fits without scrolling. Service is the service type Badge of the item's one service, and Project Lead is the lead of that service. Project Name is "{code} - {name}", a link that opens the project's Actionable Item tab.
- Superadmin and Leader get the PIC Combobox (200px, first in the filter row, the employee filter worded "All PIC(s)" / "Select PIC"); it matches the PIC, starts on their own items, and the summary strip follows it. Employees see every item of the active projects they are on the team of, whoever the PIC is, plus items elsewhere they are the PIC of; no employee filter, and the strip says "Your active projects".
- Project Combobox (240px, after the PIC one, for every role): "All projects", then project name with the code beside it, searchable by either. Superadmin and Leader pick from every active project, everyone else from the projects in their own list. The summary strip follows it and shows the code under Total tasks; Clear Filters resets it with status and schedule.
- Verificator and Document Controller see the items assigned to them ("Assigned to you"). The project line is a link only for people who can see that project, otherwise plain muted text.
- Permission: Read opens the page, Update lets the Project Lead change the PIC and the PIC change the status.
- Empty: "You have no actionable items on active projects." / "{Name} has no actionable items on active projects."

### No assignee
Tasks have no assignee: no Assignee column, and no assignee field in Add Main Task, Add Sub Task or Edit task.

### Empty phase
When a phase has no tasks, the column header row is not shown. Under the "{Phase} tasks" heading row sits a dashed box (`line` 1.5px dashed, 12px radius, margin `16px 24px 24px`, padding 32px 16px) with a centred 20px muted list icon and the muted 14px text "No tasks in {Phase} yet. Add a main task to start tracking its work." (read-only phase: "{Phase} had no tasks."). The table and filters return with the first task.

### Use Task Template
The "{Phase} tasks" heading row has **Use Template** (outline, list icon) before Add Main Task; it opens the Use Task Template dialog. There is no Excel task upload in a project.
- Dialog (720px) "Use Task Template", subtitle "{Phase} of {code} · {service}". **Template *** select (active templates of the project's service, first one picked), muted hint "5 main tasks · 13 sub tasks. Set each main task's date first; its sub tasks then take that date until you change them."
- Below, a bordered table (12px radius, sticky `surface-muted` header, scrolls past ~440px): **Task** · **Target Date *** (196px). Main task rows bold; sub task rows indented 38px with a short dash. Each new task has a date input (36px).
- Date rules: from today up to the project finishing target for a main task, up to its main task's target for a sub task. Errors under the input: "Choose a target date.", "Can't be in the past.", "After the project finishing target, {date}." / "After its main task's target, {date}." On submit with errors, a danger Alert above the table: "{n} target dates need your attention."
- **Main task date first.** While a new main task has no date, each of its sub tasks shows a disabled, empty date input with the muted note "Set the main task's date first" (no error of its own). Setting the main date opens them, filled with that date; clearing it locks them again.
- If the cap has already passed (a delayed project, or a main task past its target), the date is filled and disabled, with the muted note "Project target has passed" / "Main task's target has passed"; the task starts Delayed.
- A main task already in the phase (same name) is not added again: its row shows "Already in {Phase}. New sub tasks go under it." and "Target {date}" instead of an input; a sub task already under it shows "Already under this main task." and "Not added".
- Footer Cancel + primary **Add {n} Tasks** (disabled when every task is already there). Saving adds the tasks as Open, opens the groups that got new sub tasks, logs "{n} tasks added to {Phase} from template {name}", and toasts "{n} tasks added · From {template} into {Phase}."

### Status icons
- 16px (14px inside the status button), before a sub task's name, in the status button and in its menu: **Open** a solid 8px `ink-muted` #5E6573 dot, the same dot as the Open Badge; **Process / In Progress** a `primary` ring, half filled; **Done / Complete** a `success` disc with a white check; **Cancel** a `danger` ring with a slash; **Not Applicable** (Administration) the same ring in `ink-muted`.
- The locked Cancel pill is danger text on danger-soft (#C2343A on #FDECEC), so it never looks like Open (neutral).
- Never show Open as an empty ring: it looks like a radio button that can be picked.

### Time Count column
- After Duration, a **Time Count** column shows hours from **Paper work entries in the Daily Schedule only** (meetings never count, cancelled entries don't either), always as hours and minutes ("8h 0m", "2h 30m", "0h 0m"). Paper work is logged on main tasks only, so a **main task** shows the total of every entry logged on it. Each **active sub task** (Open or Process) shows the same total as its main task; the sub tasks are not added together. A sub task that is **Done or Cancelled** keeps the time it had when it was closed and gets no more. Tooltips: main "2 paper work entries in Daily Schedule"; active sub "…, same as its main task"; closed sub "…, logged on its main task before it was closed".

### Filters

A filter row sits between the "{Phase} tasks" heading and the table (only when the phase has tasks): two `.in` selects, auto width, min 180px — **All statuses** (Open · Process · Done · Cancel) and **All schedules** (Ahead · On track · At risk · Delayed) — then a ghost **Clear filters** button while a filter is on, and a muted 13px count pushed right ("8 tasks", or "5 of 8 tasks match").

- Filters apply to main and sub tasks alike. A group stays when its main task or any sub task matches; only matching sub tasks are listed under it.
- A main task kept only for its matching sub tasks is a context row: its title turns `ink-muted`, weight 500, with the tooltip "Shown because some of its sub tasks match the filters".
- The "Add sub task" row is hidden while filtering.
- No match: centred muted "No tasks match these filters." with an inline Clear filters link.
- The filter is kept per project phase; opening another project or phase starts from All.

### Phase page layout

Below the page header and the Progress · Meeting · Project Details tabs, the phase Stepper has its own card, as on every other stage, and everything else on a phase page sits in **one card** below it (`.pv`: `surface`, radius 20, the card shadow, overflow hidden). Sections inside are separated by 1px `line` rules, never by gaps or separate cards:

1. Optional rows (previous-phase hint on `surface-muted`, phase documents), each `16px 24px` with a bottom rule. Phase documents use the attached file tile of FileReview (`surface-muted`, 1px `line` border, radius 12): a 40px `info-soft` square with a document icon (they are links, so there is no file type or size), the document name as a link, and its date below. Four equal tiles per row, two under 900px; the whole tile opens the link.
2. **Stats row** (`.pv-stats`): 4 equal columns, 20px top/bottom, each stat `4px 24px` with a 1px `line` divider on its left (none on the first); 2 columns under 900px. Label 12.5 muted · value 22/600 · note 12 muted, no inner card.
3. "{Phase} tasks" heading row with Use Template / Add Main Task (`20px 24px 0`), then the filter row (`16px 24px 20px`).
4. The task table full-bleed: no radius or shadow of its own (header and last-row cells square too, no rounded corners), a top rule, first/last cells padded 24px to line up with the card.
5. Pager footer last. No note under the table.

### Project page header

- Breadcrumb · Back · **title** (`pg-h1`) written as "{project code} - {client name}", e.g. "IND-001 - ISO 27001 PT NUSA DATA". No meta line under it: the schedule shows in the Delayed / At risk alert below.
- Actions sit together on the right, 8px apart: **Withdraw project** (large outline, `danger` text) then the brand main button (e.g. Move to Phase 2).
- The Progress · Meeting · Project Details tabs sit on the left, under the header.

### Meeting tab layout

The project's Meeting tab uses **two** `.pv` cards, 16px apart: a **monitoring card** holding only the stats row (1), then a **schedule card** holding rows 2–4, divided by 1px `line`:

1. **Stats row** (`.pm-rep`, `20px 24px`, bottom `line` rule): the top of the same card as the meeting table, without a heading. Three equal columns: **Total Meeting** · **Upcoming Meeting** · **Failed Meeting**, each with a colour dot, the duration as the main number and the count with its composition below (rules in WeekCalendar).
2. **Title row**: "Meeting Schedule" + ⓘ Meeting Rules link, **Set Up Meeting** outline button on the right (`20px 24px 0`).
3. **Filter row** (`16px 24px 20px`): **All statuses** (Upcoming · Past · Failed · Done · Cancelled) and **All arrangements** (Online · Visit) selects, Clear Filters while on, muted count right ("8 meetings" / "3 of 8 meetings match"). Kept per project.
4. Meeting table full-bleed (no radius or shadow), then the pager. Columns: Meeting ID · Date · Time · Meeting · Held · Schedule · actions. No match: "No meetings match these filters." + Clear Filters link.

### Project Details values

Every value in a details row (`dd`) uses `ink` (#14161B), body size — including long text such as the project description. Only empty placeholders ("—") are muted.

### Project schedule alert (project detail)

Directly under the project header (title and action buttons), above the Progress / Meeting / Project Details tabs. Same shape as the Withdrawn notice: 12px radius, 12px 14px padding, 16px icon, 13.5px text; a semibold first line, then muted lines. Shown only for open projects (not Completed or Withdrawn); at most one alert.

- **Delayed (danger, `#FDECEC` / `#C2343A`, warning-triangle icon):** the project's target date has passed. First line: "Delayed: past the target date by n days". Then "Target: {date}. Current stage: {stage}." Nothing else.
- **At risk (warning, `#FFF3DC` / `#9A5B00`, clock icon):** the project's target date is 7 days away or less (including today). First line: "At risk: the target date is in n days" (or "is today"). Then the same target line.
- **Banners never list items** (tasks, files): a bold first line and one short line with dates or a count. The table below shows which ones.
- The alert follows the project target date only, the same rule as the Schedule badge in Project Listing. Late tasks never raise it on their own: a project whose target is more than 7 days away shows no alert, whatever its tasks.
- This alert replaces the separate target-date banners.

### Adding tasks after the target has passed

Add Main Task and Add Sub Task stay available on a delayed project. When the cap date has passed (the project finishing target, or for a sub task the main task's target if that is earlier), the Completion target field is a disabled date input showing that date, with a Delayed badge (danger) under it and the hint "The project finishing target, {date}, has passed, so the target is set to that date and can't be changed. The task will show as Delayed." The saved task takes that date and shows as Delayed in the table.

In the Add Main Task / Add Sub Task dialog, only the date input is capped at 240px; the Delayed badge and the muted note below it span the full dialog width, so the note never wraps into a narrow column under the field. The dialog has no "Fields marked * are required" footer line; the red asterisks are enough.


### Administration › Project Admin (documentation progress)
The page title and breadcrumb read "Project Admin". Administration › Performance lists its late tasks (see SectionBand).

Page for Superadmin, Leader and Document Controller that tracks project documentation, one checklist per **project code** (never per service). All text is in English.
- **List:** two tabs, same as Project Listing: **In Progress** (default: every project that is not Complete, so also Open and Not Applicable) and **Complete**. Columns in both: Project (name, code below), Project Title (from registration), Admin (who created it), Created Date, **Project Target Date** (the target set when the project is set up in Project Listing; with several services the nearest one still running, and the tooltip lists each service with its date; "—" when it has not been set up), **Admin Target Date** (the farthest target date of all its tasks, Not Applicable left out, "—" when none has one; the tooltip names the task), **Complete Task** (done / total, e.g. "3/12", right before Status, or after Complete Date in Complete: counts the sub tasks of a task that has them, otherwise the task itself; main tasks and activities never count, Not Applicable is left out, "—" when nothing is left), **Schedule** (Badge, right after Status in In Progress and after Complete Task in Complete: **Ahead** success, **On track** info or **Delayed** danger; compares the Admin Target Date with the Complete Date, or with today while tasks are open, so an unfinished project is On track or Delayed; no At risk here; "—" without a target date; the tooltip counts the days), then in In Progress the overall **Status** Badge (follows the three main tasks by the same parent rule), in Complete the **Complete Date** (the day the overall status became Complete; reopening a task clears it and moves the project back to In Progress), and last View (32px outline icon button with an eye, tooltip "View"). Filter row: All statuses select (Open, In Progress, Not Applicable; In Progress tab only), All schedules select (On track, Delayed; also Ahead in Complete), **All admins** searchable list (same as the project filter in Actionable Items; lists every active user with their level and role, plus a deactivated user who created a project here, search placeholder "Search admin"), DateRangePicker ("Filter by Created Date" in In Progress; "Filter by Date" in Complete, with Created / Complete tabs on top of the calendar to choose the date, Created first; going back to In Progress clears a Complete Date filter), and search on the right, as on the User page. Filters combine; changing tab resets status and schedule and keeps the admin; no match reads "No projects match these filters." Page action **Choose Project** opens a 520px dialog with a searchable Combobox of registered projects that have no checklist yet. Once a project is chosen it widens to 760px and lists every template task (see Set up target dates); **Create Tasks** adds the template and opens it.
- **Set up target dates:** the same bordered table and rules as Use Task Template, grouped by main task (`surface-muted` row, "1. Project Information"): **Task** · **Target Date *** (176px) · **Not Applicable** (112px, centred Checkbox). Every task and sub task needs a date from today; a sub task waits for its task ("Set the task's date first"), starts with the task's date and can't be after it ("After its task's target, {date}."). Not Applicable replaces the date with "—" and needs none; ticking it on a task ticks all its sub tasks, and a task is ticked when all its sub tasks are. Errors show under the date, with the danger Alert "{n} target dates need your attention."
- **Leaving Not Applicable:** an item set to Not Applicable loses its target date ("—"). Choosing any other status for it first opens a 480px dialog **Set target date** (item name as subtitle, required date from today, primary button "Set to {status}"); Cancel keeps it Not Applicable.
- Add and Edit dialogs for tasks and sub tasks have the same required Target date. A sub task due after its task moves the task's date with it, and the dialog says so.
- **Tabs** under the page title, same as a project page: **Progress** (default: the main task cards) and **Project Details**.
- **Title status:** the overall status Badge sits 14px right of the page title (`surface` background because the page is grey, dot and text in the status ink), on both tabs. Same rule and value as the Status column in the list: Open, Complete or Not Applicable when all tasks are; any other mix In Progress; Not Applicable tasks are left out unless all are.
- **Project Details tab:** the same layout as a project's Project Details tab: three full-width DetailList cards, 16px apart, each with a 16px icon, title and one row per field. **Project information:** Kickoff, Project Title, Target Audit, Note for Scope, Note for Treatment. **Team:** Project Lead, PIC Client. **Classification:** Service (one coloured Badge per registered service), Detail Service, Client Type. Read-only from the CMS: Kickoff and Project Lead (first service set up for the project, withdrawn ones skipped; "Project not set up yet" when there is none), Project Title, Client Type and Service (registration). The other five start empty ("—"). Each card has a small outline **Edit** button (pencil, as Edit Team) that opens a dialog with that card's own fields only; notes are textareas side by side.
- **Tasks use this same TaskTable**, never a separate style. Page title "[code] - [name]". Each **main task** is its own card, like a project phase: 17px heading "1. Project Information", status Badge beside it, muted line "Created 8 Dec 2026 · 2 of 2 tasks complete", and an outline **Add Task** button on the right (as Add Main Task). Fixed list: Project Information, Certification Body Coordination, Capio and Client Documentation.
- **Columns:** Task, Created (86px), Target Date (86px), Status (160px), Closed (86px), action (200px), widths without cell padding. **Closed** is filled in automatically with the day a task or sub task became Complete, "—" otherwise, and cleared if it is reopened; a task with sub tasks closes when they are all complete (Not Applicable left out). Table min-width 1040px; Task takes the rest and keeps 20px free on its right. Fixed widths give the columns room and line them up across the main task cards. **Tasks** are the light blue group rows: chevron (only with sub tasks; its 28px space is kept otherwise so names line up), bold name without a letter or number, "1/2" count; read-only Badges on them get a `surface` fill. **Sub tasks** are the indented rows with the status icon before the name. Each group ends with the grey Soft **+ Add Sub Task** button row; a collapsed group hides it.
- **Activities** sit under their sub task, list with a 2px `line` rule below the status icon: date (muted), long text (keeps line breaks). No status; any number. **+ Add Activity** is a small **Soft** Button (the secondary blue, plus icon) at the end of the sub task row.
- Template names can't be edited or deleted, and their target dates change only through Not Applicable or a later sub task. Items the admin added show Edit and Delete outline icon buttons at the end of the row; activities show them as ghost icons. Delete asks first.
- **Created Date** is filled with today's date and is read-only in the dialogs.
- **Statuses:** Open (neutral, `#F2F3F6`), In Progress (info), Complete (success), Not Applicable (neutral). Sub tasks, and tasks without sub tasks, use the status menu button. Parents show a read-only Badge that follows their children: all Complete = Complete, all Open = Open, all Not Applicable = Not Applicable, anything else = In Progress. Not Applicable children are left out of the rule and the count when others apply.

## TimeTracker

A dark card (the darkest blue) with a running timer for the activity being logged, and two round controls: white pause, red stop. Thin blue rings in the corner are the only decoration. One per page.

**Sidebar variant** (`cx-timer-side`): sits at the bottom of the Sidebar, right above the signed-in user. No controls. The heading is today's date, short ("Tue, 15 Dec 2026"); the big number is the time worked today as "8h 30m", summed from today's Daily Schedule activities (cancelled ones left out, a running one counted up to now), refreshed every minute. The accessible name spells the date out in full. A muted line below says "Working now · N activities today" or "Nothing logged today yet". Rings are smaller to fit the 216px card.

## Tooltip

A small info icon button that shows a short explanation on hover or keyboard focus. Use it for a one-line "why" next to a status, when the reason would crowd the row if printed inline (example: why a meeting is **Failed**).

### Anatomy
- **Trigger:** `.cx-tip-btn`, a 24px square ghost icon button with the 14px info icon (`ink-muted`; hover/focus `surface` canvas fill and `ink`), `cursor: help`, 4px gap after the Badge it explains. Its `aria-label` carries the full text ("Why it failed: …") so screen readers get it without the popup.
- **Popup:** `.cx-tip`, `role="tooltip"`: `ink` background, white 12.5px/18px text, `radius-sm` 8px, 8px 12px padding, `shadow-pop`, max 280px wide, 6px below the trigger, left aligned with it. Not interactive (`pointer-events: none`).
- **Behaviour:** opens on mouse enter, focus and tap; closes on mouse leave and blur. One tooltip open at a time.

### Inside a scrolling table
A table that scrolls sideways clips anything positioned inside it. Position the popup against the table's outer wrapper (the same wrapper the row ⋮ menu uses) from the trigger's position, rather than inside the cell.

### Don't
- Don't put links, buttons or long text in a tooltip; use a Dialog (for example the "Meeting rules" link next to a section heading).
- Don't use it as the only place for information someone must act on.

## TopBar

The white bar above the page. On the right: the notification bell (with an unread count, see Notifications) and the signed-in user (AccountMenu). No search here; each list has its own search. It holds no page actions; those go in the page header.

**Capio CMS does not use a top bar.** Notifications and the signed-in user live in the Sidebar, so pages start with the breadcrumb and title. Keep this component only for products that need global search.

## WeekCalendar

The Daily Schedule week view: one column per working day, one row per hour (48px).

- Today: blue date disc and a soft blue column.
- Events are soft blue blocks with a blue left edge: bold title, muted time and place. Cancelled events are grey and struck through.
- Click an empty hour to add an activity; click an event to open it.
- **Week field** above the calendar: one 44px field styled like Input / Select (1.5px hairline border, 12px radius, white). Previous-week arrow, then a calendar icon and the range ("14 Dec – 20 Dec 2026", click to jump to this week), then the next-week arrow, split by hairlines. Hover darkens the border; focus shows the blue ring. Filters beside it are 44px selects.

### Range list
- Clicking the dates in the week field opens the DateRangePicker (month grid, pick start then end; footer **This week** + **Done**). Arrows still step one week.
- Once a range is picked the week field shows the range ("1 Dec – 31 Dec 2026") with an × to go back to the week, and the week grid is replaced by a Table of every activity in the range, **grouped by day**: newest day first, times within a day earliest first.
- Each day starts with a group row across the table (grey band, 3px primary bar on the left): "Monday, 14 Dec 2026" in semibold, then muted "3 activities · 4h 30m" (and "· Today"). Day totals, also in the week header, count paper work and Done meetings only. If a page break splits a day, the next page repeats its group row.
- Only paper work and meetings that are **Upcoming** or **Done** are listed; past, failed and cancelled meetings are left out.
- **Work report**, right under the toolbar and above both the week calendar and the range table. Two compact report panels side by side (`.cx-report` in bundle.css; they stack under ~900px), not big StatCards:
  - Each panel has a 14px semibold heading with its context in muted text: "Working hours · This week" / "Meetings by status · 1 Nov – 31 Dec 2026". The context is the period (this week or the chosen dates) and, if set, the project; the employee is not repeated (the filter shows it).
  - **Working hours:** Total (paper work + done meetings), Paper work (entry count), Meetings (Done only, "2 done meetings"). Upcoming hours show only under Meetings by status.
  - **Meetings by status:** Past, Upcoming, Failed, Done, each with an 8px dot in its status colour; the main value is the hours ("4h", "0h" when none), the line under it the count ("3 meetings"). Cancelled meetings are not counted.
  - Metrics sit in one row split by 1px line dividers: 12.5px `ink` label, 22px semibold value, 12px muted note. What each metric means is in its tooltip.
  - No colour key in the toolbar and no hint line under it: the report follows the toolbar directly.
- Columns: Time, Activity (2 lines max), Type (colour key square + Paper work / Meeting / Kick off meeting, with Visit or Online under meetings), Project (code + client), Duration, Meeting Status, Action (open).
- Meeting Status uses Badge: **Upcoming** (blue) or **Done** (success). Paper work shows "—".
- The project and employee filters apply to the list and the report.

### Employee filter
- **Superadmin and Leader only.** An Employee has no employee filter and always sees their own schedule.
- The employee Combobox (240px, search inside, same as Performance) before the project filter; it lists every active user; with nobody chosen it shows the signed-in person's own schedule. There is no "All employees" option: the schedule always shows one person.
- Another employee's entries are view only (not clickable, aria "logged by …, view only"), and clicking an empty hour shows a toast instead of opening the form. There is no hint line; the employee filter shows whose activity is on screen.
- Kick off meetings show for every employee on that project's team. If entries ever overlap in time they share the column side by side.
- Personal numbers elsewhere (sidebar time tracker, performance, reminders) always count only the signed-in person.

### Activity dialog (add / edit)
- **New entry:** every field is editable (type, held, project, name, date and time, link or address). Project is a Combobox (dropdown with search), not a plain select.
- **Saved entry (paper work or meeting):** only the link can change. No explanatory notes are shown (no lock note, no line under the date and time); the read-only fields speak for themselves. Type shows as a read-only field ("Paper work" / "Meeting · Online"), and project, name, date/time and address use read-only inputs. An online meeting's Google Meet link is generated and never editable: it stays a read-only field with the copy button (copies the link and joining info). The button reads **Save changes** for paper work and **Save link** for a past meeting. A saved visit (on-site) meeting has no link, so it has no save button; to change it, cancel it and set up a new one.
- **Meeting status:** a saved meeting shows its status Badge next to the dialog title, same colours as the range list: **Upcoming** (blue), **Past** (neutral), **Failed** (warning), **Cancelled** (danger), **Done** (success). Paper work and new entries show none.
- **Meeting buttons by status** (left: danger-outline "Cancel meeting"; right: outline "Cancel" closes, then the primary action):
  | Status | Buttons |
  |---|---|
  | Upcoming | Cancel meeting · Cancel · **Save changes**. Upcoming meetings stay editable: name, held as (visit or online), place, date and time. Changing the time or attendees of an online meeting clears its link, so a new one has to be generated before saving |
  | Past | Cancel meeting · Cancel |
  | Failed, Cancelled, Done | Cancel only; every field read-only, title "Meeting details" |
- A saved visit (on-site) meeting gets a plain Link field (optional).
- **Mark as done only from the project.** The Daily Schedule dialog never offers Mark as done, whatever the status. A muted info line above the buttons says where instead. Past: "To mark this meeting as done, open the project’s Meeting tab." Upcoming: "You can mark this meeting as done in the project’s Meeting tab after it has ended." There, only **Past** meetings (end time passed, not Done, Cancelled or Failed) show an outline "Mark as Done" button (check-circle icon) before their ⋮ menu; a reopened failed meeting shows "Add MoM" instead. **Upcoming meetings can't be marked as done:** no button, and the menu item is disabled with the tooltip "You can mark it as done after the meeting has ended". The ⋮ menu keeps Edit (also allowed for Upcoming), Mark as done and Cancel. A withdrawn project shows no Mark as Done.
- **Meeting report lives in the project only.** Mark as done opens the "Mark meeting as done" report dialog (photo, participants, minutes, actionable items). There is no Respond to Management field anywhere: it was removed from the kick off report and the meeting report. After submit, the toast says where to find it ("Find the report in Projects › IND-001 › Meetings"). On the Daily Schedule a done meeting opens only the read-only Meeting details dialog; the report itself (photo, participants, minutes) is shown only from the project's Meetings tab. Actionable items in a report are also listed in the project's Actionable Item tab, where their status is updated; the toast says so when there are any.
- **Done, cancelled or failed meeting:** nothing can change. Title "Meeting details", every field read-only, no save button.

### Meeting ID
- Every meeting, kick off meetings included, has a **Meeting ID**: 7 capital letters and numbers ("K7M2QX9"), created when the meeting is saved, never repeated or edited, and kept when the meeting is changed or cancelled. Projects that share a kick off share its ID.
- Shown as the first column of the project's meeting table, the first row of the View meeting dialog, after the date under the title of a saved meeting's dialog ("Monday, 21 December 2026 · Meeting ID K7M2QX9"), in muted 12.5px under the meeting name in the Daily Schedule list, and in brackets after the meeting type in Kick off details ("Visit (K7M2QX9)", no row of its own). The week grid doesn't show it.

### Project Meeting tab: failed reason and rules
- **Kick offs are listed here too**, as soon as the project has a kick off schedule, named "Kick off · ITGC". Status: **Upcoming** until it ends, **Past** until its report is in, then **Done** by itself when the kick off report is submitted; never Failed or Cancelled. They count in the meeting report like any other meeting.
  - Past row: outline small **Fill Kick Off Report** button (check-circle) in the place of Mark as Done, opening the project's Kick Off step, and a muted 12.5px line under the Badge, "Kick off report due 25 Dec 2026". After the deadline: "Kick off report closed", no button (reopening stays in the Kick Off step).
  - The ⋮ menu keeps View; Edit and Cancel Meeting are disabled with a tooltip, since the schedule is changed by editing the project. View on a Done kick off shows its report.
- **No filters.** The Meeting tab has no status or date filter; the table lists all of the project's meetings.
- **Meeting report.** The top row of the Meeting Schedule card itself (`rep`, no heading, no separate card), closed by a `line` rule: three equal columns split by `line` rules, counted for **this project's meetings only**, never filtered. Each has an 8px dot and an `ink` label (never muted; same in every `rep` strip), the **duration** as the main number, and the count of each status under it, in Title Case: "2 Done + 0 Failed (with MoM)", "3 Upcoming + 1 Past", "2 Cancelled + 3 Failed" (example numbers). Failed under Total Meeting has minutes (MoM) uploaded, under Failed Meeting it doesn't; the tooltip says so.
  - **Total Meeting** (success dot): Done + Failed with minutes (MoM) uploaded. A failed meeting gets its minutes after it is reopened (below).
  - **Upcoming Meeting** (info dot): Upcoming + Past.
  - **Failed Meeting** (danger dot): Cancelled + Failed without minutes uploaded.
- **Failed reason.** A Failed status Badge in the meeting table is followed by a Tooltip info icon. Hover, focus or tap shows: "Not marked as done within 3 days after the meeting. Failed since 18 Dec 2026." The reason itself is never printed in the row. Not marking as done in time is the only way a meeting turns Failed; the day count follows Configuration › Submission Deadline. The View meeting dialog also shows the text as a "Why it failed" row after Held.
- **Reopening a failed meeting.** Superadmin and Leader see an outline small **Reopen** button (counter-clockwise arrow) before the ⋮ menu of a failed meeting, **once per meeting**; not on withdrawn projects. The team then has exactly 24 hours from the reopening to add the minutes: an outline **Add MoM** button (check-circle) takes the place of Mark as Done and opens the same report dialog, titled "Add meeting minutes", with a `warning` strip ("Irman reopened this meeting. Submit its MoM by 19:30 on 25 Dec 2026 to count its hours.") and the button **Submit MoM**.
  - The Badge stays **Failed** throughout. A muted 12.5px line under it says where it stands: "Reopened until 25 Dec 2026, 19:30" · "MoM submitted 25 Dec 2026" · "Closed for good" (no MoM in time, can't be reopened again). The Tooltip adds who reopened it.
  - Once the MoM is submitted, the hours count everywhere a Done meeting's do (Daily Schedule, Employee Working Hours, Team Activity) and the meeting moves to Total Meeting in the report. In the Daily Schedule report: "2 done meetings + 1 failed with MoM".
- **Meeting rules.** Next to the "Meeting Schedule" heading, a muted info link "ⓘ Meeting rules" (same pattern as "Requirements to move to Phase 2" next to the phase tasks heading) opens a Dialog, 600px, titled "Meeting rules", subtitle "How meeting status works and what to do at each stage." Three sections split by a `line` divider, each a 14px semibold heading and a bulleted list with a bold lead-in:
  - **What each status means:** Upcoming (not ended yet: edit or cancel; it can be marked as done once it has ended) · Past (ended, not marked as done: mark it as done within N days or it turns Failed) · Failed · Reopened · Done · Cancelled.
  - **When a meeting can be marked as done:** Status (Past only: the meeting must have ended) · Where (only the project Meeting tab, project not withdrawn) · What you add (photo, a Capio participant, a client participant, minutes) · Response (auto "I am Excellent" within 3 days; later you choose the reason, shown only when N is over 3).
  - **Setting up a meeting:** Date and time · Place · Attendees · Changes.
  - Footer in `ink-muted`: "The N days limit is set by an admin in Configuration › Submission Deadline." One Close button.

### No activity before today
- Paper work and meetings can't be added for a date before today. In the week grid, the hour slots of past days are inert: no "+ 09:00" hover, default cursor, `aria-disabled="true"`, out of the tab order, labelled "Monday, 14 December, 09:00, past day: activity can't be added". The dialog's Date field has `min` = today for both types.
- Saving with an earlier date shows under the date and time: "Activity can't be added before today. Choose today or a later date." Meetings also keep the stricter rule that the start time can't be in the past. Entries already saved on earlier days keep their date and stay viewable.

### Paper work: Task (required, one or more)
- A Paper work entry asks for **Task** right after Project, label "Task * (choose one or more)". It is a checkbox list of the **main tasks in the project's current phase only** (sub tasks and other phases are never listed; nothing before the kick-off is done), in task order, and only those whose status is **Open** or **Process**; Done and Cancel tasks are left out. A main task with sub tasks uses the status it takes from them.
  - Each row: Checkbox + the task number and name only, "2. Define the scope" (no service or phase in the text; when the tasks come from more than one service, a small heading with the service name sits above each group) + a status pill on the right (20px, radius full, 12px/500): **Open** `surface-muted` #F7F8FA / `ink-muted`, **Process** `info` soft #EFF5FF / #1C42C2.
  - **Saving starts the task:** a new paper work entry on an **Open** main task moves it to **Process**. A main task without sub tasks gets status Process; one whose sub tasks are all still Open is marked started, so it reads Process while its sub tasks stay Open. The success toast adds "Its task is now in Process." (or "2 tasks are now in Process.").
- The list sits in a bordered box (`line` 1.5px border, `radius-md` 12px, white, max 220px tall then scrolls); each row is a Checkbox + label with a `surface-muted` hover. Under it a muted live count: "None chosen yet" / "2 tasks chosen". An error turns the box border `danger`.
- Before a project is picked the box is a disabled field reading "Choose the project first" ("No Open or Process main tasks in the current phase" when none can be picked). Changing the project clears the ticks. Error: "Choose at least one task this paper work is for."
- A saved entry shows the chosen tasks read-only as a bulleted list in a `surface-muted` field.
- **Time Count:** the hours count for each main task chosen and show on its active sub tasks too; Done or Cancelled sub tasks get no more (see TaskTable). Help text: "Main tasks in the project’s current phase that are Open or Process. Choosing an Open task moves it to Process when you save. The hours count in the Time Count of the task and its active sub tasks."

**Online meeting order:** Date, Start and End · Attendees * · **Generate Link** button (left-aligned) · Meeting link *.
- Meeting link is required, and stays a disabled field ("Click Generate Link to create it") until it is generated; then it is read-only with the copy button.
- Generate Link is disabled until the date and time are valid (not past, end after start, no overlap) and every attendee has a name and valid email; the tooltip says what is missing. Project and activity name don't matter for it.
- Once the link exists the button stays visible but disabled. Changing the date, time or attendees clears the link and enables the button again. An empty attendee row changes nothing.

**Generate Link** in the meeting form (the kick off form uses the `b-md` size, see FormRow) is a small secondary button (32px, 14px link icon), the same size as Add Attendee, so it stays quieter than the main action at the bottom of the window.

## WorkloadTable

Dashboard section "Team Activity", on the Dashboard, which only Superadmin and Leader open: three Tabs directly under the heading. The first has one row per task, the other two one row per active employee. No subtitle or summary pills.

### Tab 1 · Task Tracking (default)

One row per task that is **At Risk** (due within 7 days) or **Delayed** (past its target), in open projects, most overdue first. It uses the same tasks as the dashboard's Tasks In Progress card: Open and Process tasks, where a main task with open sub tasks is listed through those sub tasks.

- **Filters:** a searchable project Combobox, 280px wide ("All projects"; options show the client name and code, search matches both; the "All" option comes first and clears the filter), a schedule Select (All schedules, At Risk, Delayed; 200px minimum), then a search field pushed to the right ("Search task or project lead", 280px). They all combine. No dropdown by person.
- **Columns:** Task Name, Task Type (Main Task / Sub Task), Project Lead (Avatar, name, role; each on one line, never wrapped), Project Name (client, with the code muted below), Service (service Badge, as in Project Listing), Schedule Badge (At Risk warning, Delayed danger), Target Date, Action.
- **Action:** the eye IconButton opens the project on the task's phase with its main task expanded; the back link returns to the dashboard.
- Widths: automatic table layout (task and project names wrap; badges and dates never do), 12px cell side padding, 900px minimum.

### Tab 2 · Daily Schedule

- Filters: the DateRangePicker (default today; pick one date twice for a single day, or a start and end date for a range) and search by employee. No role filter on this tab.
- **Name:** small Avatar, name, role.
- **Meetings:** hours, semibold, with a one-line counter row below: blue dot "N upcoming", green dot "N completed". The hours count **Done** meetings only, kick offs included for their team, the same rule as the Daily Schedule report; upcoming ones appear only in the counter row.
- **Paper Work:** hours with a muted count ("3 entries"). Cancelled entries are left out.
- **Total Hours:** done meetings plus paper work, semibold. Rows sort by total, highest first.
- **Action:** eye IconButton (outline, small, 32px, title "View"). Opens Daily Schedule for that employee over the same dates, so its totals match the row.

### Tab 3 · Project Handled

- Filters: the DateRangePicker, default "All period" (empty), and search over names, project codes and clients. A single day or a range keeps the projects whose run overlaps it: kick off date to finish date (completed) or to the target date, or today if later (in progress). The footer's ghost button reads "All period" and clears the filter. No employee or role filter.
- **Total Project:** "5 projects" (singular "1 project"), withdrawn ones excluded.
- **Completed** and **In Progress:** the count with the "projects" suffix, semibold, and a muted line below with three dot counters: blue "N on track", green "N ahead", red "N delayed". The project schedule rule decides which (completed: finish date against target; in progress: past target or a task behind schedule is delayed).
- **Action:** the same eye IconButton. Opens Project Listing showing only that employee's projects ("Name's projects", "Back to dashboard", no Setup Project button).

**Columns (tabs 2 and 3):** fixed table layout. Daily Schedule: the four data columns share the width equally. Project Handled: Name 22%, Total Project 13%, Completed 28%, In Progress 28%, so each cell is exactly two lines (count, then the three counters on one line that never wraps); the table scrolls sideways below 1080px. The last column has a visible "Action" header, 96px wide, with the eye button centred.

Paging footer as in Table on all tabs.