Web Apps First in Search

Matching Brave and browser-installed web apps appear before matching native
applications in GNOME overview/app drawer search. GNOME still decides which
apps match the query. The relative order within each group is preserved.
Kitty is an explicit exception: when it matches, it appears before web apps.

Examples checked against the installed desktop entries:
  music -> YouTube Music, Music, Audio Player
  pdf -> iLovePDF, Document Viewer, Document Viewer, LibreOffice Draw

The extension uses GNOME 51's AppSearchProvider and InjectionManager APIs.
Disabling it restores the original search method. It does not change app
names, launcher commands, drawer pages, or favorite apps.

Activation is queued for the next GNOME sign-in. The one-time autostart
entry removes itself after enabling the extension and verifying its setting.
The running shell could not be reached from the restricted agent session;
live overview behavior must be checked after sign-in.

Undo from a terminal in the GNOME session:
  undo-web-app-search-first

Or disable "Web Apps First in Search" using Extension Manager.
