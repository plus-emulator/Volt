# The official client's texts fill the gaps of a hotel

An older hotel lacks the texts of newer windows, such as most texts of the Wired menu. Its windows then show keys. The official client has the same problem, so it carries default texts in its bundle `habbo-localization-com.hab`.

`pnpm pack:assets` takes this bundle as its last argument, and `pnpm pack:hotel --official` gives it. For each key that our windows list and the hotel's `ExternalTexts.json` lacks, the packer takes the text from the bundle. The hotel's own text always wins. This is one rule for all windows.

The hotel owner supplies the bundle, so no text of Habbo is in the repository. The default texts are English. A key that neither file has is printed, and its window shows the key.

The bundle is optional, so a damaged one does not stop the packer. It prints the reason and packs the hotel's own texts.
