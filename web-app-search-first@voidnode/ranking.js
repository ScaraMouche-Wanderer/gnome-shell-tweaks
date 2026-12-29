// Recognize browser app launchers without changing which apps match a query.
export function isWebApp(commandline, desktopId = '') {
    if (/^(com\.brave\.Browser|brave-browser|brave)\.desktop$/.test(desktopId))
        return true;
    return /(?:^|\s|["'])--app(?:-id)?(?:=|\s)/.test(commandline ?? '');
}

export function prioritizeWebApps(results, isPreferred) {
    const exceptions = [];
    const web = [];
    const other = [];
    for (const id of results) {
        if (id === 'kitty.desktop')
            exceptions.push(id);
        else
            (isPreferred(id) ? web : other).push(id);
    }
    return exceptions.concat(web, other);
}
