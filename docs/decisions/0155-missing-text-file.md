# A text file that did not arrive reads as empty

Accepted on 1 January 2027.

The first room asks for three text files before the client itself has loaded. When one of them fails that early, the client asks for it once more at the moment it needs the text.

A file that is still missing gives an empty text and a report, never an error. A window then shows the keys of its words and keeps working, where an error would close the whole window. `keepLoaded` counts the failures, so the next opening of the window asks for the file again. The words of windows are one file for the whole interface, and parts such as the friend bar read it all the time. So each title bar (`PanelHeader`) and each part that loads when it opens (`LoadedPanel`) asks for it when it appears. That covers the windows, the cards and the bars without a title bar. A file that has arrived is kept and is not requested again. When the file comes this time, the open windows change from keys to words.

The furniture names and the wardrobe are read once. Without them every piece of furniture or every avatar is a plain shape, so the player gets one message that says so.
