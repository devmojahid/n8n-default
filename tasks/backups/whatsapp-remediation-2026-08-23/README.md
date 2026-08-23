# WhatsApp remediation W0 readback

This directory contains secret-value-free `n8n-local` readbacks captured from
`https://vibeacademy.cloud` on 2026-08-23 for the single Golden workflow and
its three active dependencies.

The Golden draft and published pointers both resolved to
`70136b15-813b-4ab5-8a57-dfa714eb42a3`. The readback contains workflow node,
connection, and settings data plus credential references only; credential
values are not returned by the management API. A targeted literal scan found
no bearer token, OpenAI key, Meta token, or raw phone-number match.

These files are repository rollback evidence, not proof that a restore works.
The exact current server-side version-history record is history ID `1013`.
Restoring, rolling back, publishing, or activating remains approval-gated.

No n8n workflow, credential, Data Table, webhook, provider, or customer state
was changed while creating these artifacts.
