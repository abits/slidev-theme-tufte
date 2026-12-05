# Spec Delta

## Purpose

Lets a slide show its own speaker notes in the Tufte margin column, so that a printed or exported deck reads like a handout with commentary beside the content.

## ADDED Requirements

### Requirement: Notes appear in the margin
A slide that selects the `notes` layout and has speaker notes SHALL show those notes, rendered as Markdown, in the margin column next to the slide content.

#### Scenario: Slide with notes
- **WHEN** a slide uses `layout: notes` and ends with a speaker-notes comment
- **THEN** the slide shows the note text in the margin column, styled like other margin text

#### Scenario: Notes are formatted
- **WHEN** the note contains emphasis, links or a list
- **THEN** the margin shows them formatted, not as raw Markdown

### Requirement: Explicit margin takes precedence
When a slide using the `notes` layout also has a `::margin::` section, the layout SHALL show that section in the margin and SHALL NOT show the speaker notes.

#### Scenario: Slide with both
- **WHEN** a `notes` slide has a `::margin::` section and speaker notes
- **THEN** the margin shows the `::margin::` content only

### Requirement: Slides without notes match the default layout
A `notes` slide with neither speaker notes nor a `::margin::` section SHALL render the same as a `default` slide, without an empty margin column.

#### Scenario: Slide with nothing in the margin
- **WHEN** a `notes` slide has no speaker notes and no `::margin::` section
- **THEN** the text column is laid out as on a `default` slide with no margin

### Requirement: Presenter view is unchanged
The layout SHALL NOT change what presenter view shows for the slide's notes.

#### Scenario: Presenting
- **WHEN** a `notes` slide is shown in presenter view
- **THEN** the notes appear in the notes panel as for any other layout
