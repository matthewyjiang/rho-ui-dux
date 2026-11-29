import QtQuick
import QtCore
import Quickshell.Io
import qs.Common
import qs.Modules.Plugins
import "rhoTheme.js" as RhoTheme

// Keeps rho-ui's "Dux Dark" and "Dux Light" themes in step with Dux's
// palette: whenever Theme.matugenColors changes it writes them to
// rho-ui's custom themes folder, which rho-ui watches and reloads.
PluginComponent {
    id: root

    readonly property string themePath: Paths.strip(StandardPaths.writableLocation(StandardPaths.GenericConfigLocation)) + "/rho-ui/themes/dux.json"

    // The palette's last error, so a broken palette warns once, not on
    // every reload.
    property string lastError: ""

    // Writes the theme file for the current palette, unless the file holds
    // that text already: an unchanged palette writes nothing, and since both
    // modes are in the file, neither does a mode switch.
    function sync() {
        const palette = Theme.matugenColors;
        // Empty until Dux has read dms-colors.json, or without matugen.
        if (!palette || !palette.colors)
            return;
        let text;
        try {
            text = RhoTheme.themeFile(palette);
        } catch (e) {
            if (e.message !== lastError)
                console.warn("rho-ui theme: palette not written:", e.message);
            lastError = e.message;
            return;
        }
        lastError = "";
        if (themeFile.text() !== text)
            themeFile.setText(text);
    }

    FileView {
        id: themeFile
        path: root.themePath
        // text() waits for the file to load, so sync() compares against
        // what's on disk, even at start.
        blockLoading: true
        // QSaveFile: a temp file in the folder, then a rename. rho-ui reads
        // only .json names, so it never sees a half-written file.
        atomicWrites: true
        // No file yet is fine: the first sync writes it.
        printErrors: false
        // A failed write still becomes the text sync() compares against;
        // reading the file again lets the next palette change retry it.
        onSaveFailed: error => {
            console.warn("rho-ui theme: can't write", root.themePath, FileViewError.toString(error));
            themeFile.reload();
        }
    }

    Connections {
        target: Theme
        function onMatugenColorsChanged() {
            root.sync();
        }
    }

    Component.onCompleted: sync()
}
