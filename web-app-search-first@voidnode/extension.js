import Shell from 'gi://Shell';
import {Extension, InjectionManager} from 'resource:///org/gnome/shell/extensions/extension.js';
import {AppSearchProvider} from 'resource:///org/gnome/shell/ui/appDisplay.js';
import {isWebApp, prioritizeWebApps} from './ranking.js';

export default class WebAppsFirst extends Extension {
    enable() {
        this._enabled = true;
        this._cache = new Map();
        this._appSystem = Shell.AppSystem.get_default();
        this._installedId = this._appSystem.connect('installed-changed', () => this._cache.clear());
        this._injections = new InjectionManager();
        const extension = this;
        this._injections.overrideMethod(AppSearchProvider.prototype,
            'getInitialResultSet', original => async function (terms, cancellable) {
                // Keep GNOME's matching, parental controls and cancellation handling.
                // Subsearch delegates to this method too, so typing further stays consistent.
                const results = await original.call(this, terms, cancellable);
                if (!extension._enabled)
                    return results;
                return prioritizeWebApps(results, id => extension._isPreferred(id));
            });
    }

    _isPreferred(id) {
        if (!this._cache.has(id)) {
            const info = this._appSystem.lookup_app(id)?.get_app_info();
            this._cache.set(id, !!info && isWebApp(info.get_commandline(), id));
        }
        return this._cache.get(id);
    }

    disable() {
        this._enabled = false;
        this._injections?.clear();
        this._injections = null;
        if (this._installedId)
            this._appSystem.disconnect(this._installedId);
        this._installedId = 0;
        this._cache?.clear();
        this._appSystem = null;
    }
}
