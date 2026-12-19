# Rules inside src/domain/devfactory/

Adds to the root rules; repeats none of them. Write here only what is true in this domain and nowhere else.

- A screen here is reached only in development: its route answers not-found otherwise and loads this domain lazily.
- Nothing here writes to `tokens/` or to any file. A screen shows a proposed change for a person to copy.
- A screen arranges ColdLight components and never paints: no color, size or type value of its own.
