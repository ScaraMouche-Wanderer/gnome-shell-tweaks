import GLib from 'gi://GLib';
import St from 'gi://St';

import {Extension, InjectionManager} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {WindowPreview} from 'resource:///org/gnome/shell/ui/windowPreview.js';
import {Workspace} from 'resource:///org/gnome/shell/ui/workspace.js';

const COLORS = [
    [205, 53, 87],  // Rose
    [183, 79, 27],  // Orange
    [141, 105, 16], // Gold
    [32, 130, 81],  // Green
    [22, 123, 144], // Cyan
    [57, 98, 203],  // Blue
    [129, 74, 198], // Violet
    [179, 63, 149], // Magenta
];
const CYCLE_MS = 2800;
const FRAME_MS = 40;
const STYLED_CLASS = 'overview-rainbow-close';

function colorAt(phase, brightness) {
    const position = phase % COLORS.length;
    const index = Math.floor(position);
    const fraction = position - index;
    const next = COLORS[(index + 1) % COLORS.length];
    const rgb = COLORS[index].map((value, i) =>
        Math.round((value + (next[i] - value) * fraction) * brightness));
    return `rgb(${rgb.join(', ')})`;
}

export default class RainbowOverviewClose extends Extension {
    enable() {
        this._buttons = new Map();
        this._timer = 0;
        this._settings = St.Settings.get();
        this._animationsId = this._settings.connect('notify::enable-animations', () => this._sync());
        this._overviewIds = ['shown', 'hiding'].map(signal => Main.overview.connect(signal, () => {
            for (const entry of this._buttons.values())
                this._updateVisibility(entry);
        }));

        this._injections = new InjectionManager();
        const extension = this;
        this._injections.overrideMethod(Workspace.prototype, '_addWindowClone', original =>
            function (...args) {
                const preview = original.apply(this, args);
                extension._watch(preview);
                return preview;
            });

        // Keep GNOME's overlay handling for titles, scaling and keyboard focus.
        // Only the close button should outlast the native hover overlay.
        for (const method of ['showOverlay', 'hideOverlay']) {
            this._injections.overrideMethod(WindowPreview.prototype, method, original =>
                function (...args) {
                    const result = original.apply(this, args);
                    const entry = extension._buttons.get(this);
                    if (entry)
                        extension._updateVisibility(entry);
                    return result;
                });
        }

        this._watchExisting(Main.layoutManager.overviewGroup);
    }

    disable() {
        this._injections.clear();
        this._injections = null;
        this._stop();
        this._settings.disconnect(this._animationsId);
        this._settings = null;
        for (const id of this._overviewIds)
            Main.overview.disconnect(id);
        for (const [preview, entry] of this._buttons) {
            const {button, container} = entry;
            for (const id of entry.previewIds)
                preview.disconnect(id);
            for (const id of entry.containerIds)
                container.disconnect(id);
            button.disconnect(entry.mappedId);
            button.set_style(entry.style);
            button.remove_style_class_name(STYLED_CLASS);
            if (!preview._overlayShown) {
                button.remove_transition('opacity');
                button.hide();
            }
        }
        this._buttons.clear();
    }

    _watchExisting(actor) {
        if (actor instanceof WindowPreview) {
            this._watch(actor);
            return;
        }
        for (const child of actor.get_children())
            this._watchExisting(child);
    }

    _watch(preview) {
        const button = preview._closeButton;
        if (!button?.has_style_class_name('window-close') || this._buttons.has(preview))
            return;

        const style = button.get_style();
        const existing = style?.trim();
        const container = preview.window_container;
        const entry = {
            preview,
            button,
            container,
            style,
            prefix: existing ? `${existing.replace(/;?$/, ';')} ` : '',
        };
        entry.mappedId = button.connect('notify::mapped', () => {
            if (!button.mapped)
                button.set_style(style);
            this._sync();
        });
        const update = () => this._updateVisibility(entry);
        // Attached dialogs can change closability without resizing the preview.
        entry.containerIds = ['child-added', 'child-removed'].map(signal => container.connect(signal, update));
        entry.previewIds = [
            ...['notify::mapped', 'notify::overlay-enabled', 'drag-end'].map(signal =>
                preview.connect(signal, update)),
            preview.connect('destroy', () => {
                for (const id of entry.containerIds)
                    container.disconnect(id);
                this._buttons.delete(preview);
                this._sync();
            }),
        ];
        this._buttons.set(preview, entry);
        button.add_style_class_name(STYLED_CLASS);
        this._updateVisibility(entry);
    }

    _updateVisibility({preview, button}) {
        const show = Main.overview.visibleTarget && preview.mapped &&
            preview.overlayEnabled && !preview.inDrag && preview._windowCanClose();
        if (!show && !button.visible)
            return;

        button.remove_transition('opacity');
        if (show) {
            button.opacity = 255;
            button.show();
        } else {
            button.hide();
        }
    }

    _sync() {
        if (!this._settings)
            return;
        const animate = this._settings.enable_animations &&
            Array.from(this._buttons.values()).some(({button}) => button.mapped);
        if (!animate)
            this._stop();
        if (animate && !this._timer) {
            this._start = GLib.get_monotonic_time();
            this._timer = GLib.timeout_add(GLib.PRIORITY_LOW, FRAME_MS, () => {
                this._paint();
                return GLib.SOURCE_CONTINUE;
            });
        }
        this._paint();
    }

    _paint() {
        const elapsed = this._timer ? (GLib.get_monotonic_time() - this._start) / 1000 : 0;
        const phase = (elapsed % CYCLE_MS) / CYCLE_MS * COLORS.length;
        for (const entry of this._buttons.values()) {
            const {button} = entry;
            if (button.mapped) {
                const brightness = button.pressed ? 0.85 : 1;
                const start = colorAt(phase, brightness);
                const end = colorAt(phase + 2.5, brightness);
                const style = `${entry.prefix}transition-duration: 0ms; background-image: none; ` +
                    'background-gradient-direction: horizontal; ' +
                    `background-gradient-start: ${start}; background-gradient-end: ${end};`;
                if (button.get_style() !== style)
                    button.set_style(style);
            }
        }
    }

    _stop() {
        if (this._timer) {
            GLib.Source.remove(this._timer);
            this._timer = 0;
        }
    }
}
