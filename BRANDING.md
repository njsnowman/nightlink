# Mesh N identity

Primary mark (owner choice, 0.8.33): the letter N drawn as linked radio nodes, authored in icon.svg. Sizes up to 24 px use icon-small.svg, a pixel-grid N without nodes, so the mark stays sharp in the taskbar and tray. Primary cyan: #5FD4FF. Dark icon tile: #06121C. The installer sidebar draws the same mark in VGA cyan (#55FFFF). The mark is used by the Windows icon set, About, the startup lock and the installer sidebar. The NIGHTLINK block wordmark (terminal-logo-art.js) is unchanged.

icon.ico contains 16, 20, 24, 32, 40, 48, 64, 128 and256 pixel PNG-backed32-bit images. branding-assets.cjs regenerates it from the checked-in SVG with Playwright; NIGHTLINK_PLAYWRIGHT and NIGHTLINK_BROWSER can point to local dependencies. generate-installer-art.py regenerates the NSIS RGB24 BMPs with Pillow and Windows fonts. Build-time generators are not executed by the installed app.

Windows executable, main window, DM window, zero-unread tray and notifications use icon.ico. Unread tray counts intentionally replace the mark temporarily. NSIS installer/uninstaller icons are configured explicitly.

The current Switchboard workspace defaults to dark black with an amber accent; ice blue, emerald and violet remain selectable. The Mesh N icon keeps its cyan identity. Current installer artwork uses Switchboard black/amber, a readable wordmark and restrained corner brackets. See INSTALLER_DESIGN.md for the current installer treatment. Native title bar/buttons/fonts remain under Windows/NSIS styling. Preserve appId, package name, Meshline profile location, per-user installation and deleteAppDataOnUninstall=false when updating the identity.
