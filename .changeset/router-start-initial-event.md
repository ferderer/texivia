---
"texivia-router": patch
---

`start()` handles the current URL one microtask later. Before, it dispatched the event during the call, so a `texivia` listener added on the next line (as in the 1.1.0 Quick Start) missed it and a reload or deep link rendered nothing but the default view. Both orders work now. The initial navigation is skipped if `stop()` was called or another navigation was dispatched in between. The examples add the listener first.
