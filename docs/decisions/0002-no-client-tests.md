# No tests in the client

Accepted on 28 December 2026.

The client has no test files and no test libraries. Strict types, generated codecs, lint rules and download budgets catch wrong code. A person checks each feature against Volt in a running hotel before it counts as done.

This leaves a gap: nothing automatic catches a feature that compiles but behaves wrongly. Checks of the packet format live in PlusEMU, which has a test project.
