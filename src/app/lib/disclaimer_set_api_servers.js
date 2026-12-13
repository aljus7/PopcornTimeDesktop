(function (App) {
    'use strict';

    var DisclaimerModalSetServ = Marionette.View.extend({
        template: '#disclaimer-tpl',
        className: 'disclaimer',

        events: {
            'click .btn-updateApiServers': 'updateApiServers',
            'click #btn-accept': 'acceptDisclaimer',
            'click #btn-close': 'closeModal',
            'click #changeDisclaimerTmpDir': 'changeTmpDir',
        },

        onRender: function () {
            this.$('.dhtEnableSpn').css('display', 'none');
            this.$('.updateNotificationSpn').css('display', 'none');
            AdvSettings.set('updateNotification', false); // disable update notification, my fork has no update infrastructure
        },

        initialize: function () {
            Mousetrap.pause();
            win.warn('Show Disclaimer');
        },
        
        updateApiServers: function (e) { 
            Mousetrap.unpause();
            e.preventDefault();
            this.el.querySelector('#apiChangeSuccess').hidden = true;
            this.el.querySelector('#apiChangeError').hidden = true;

            let moviesApiUrl = document.getElementById('moviesApiUrl')?.value ?? '';
            let seriesApiUrl = document.getElementById('seriesApiUrl')?.value ?? '';
            let animeApiUrl = document.getElementById('animeApiUrl')?.value ?? '';
            var servers = [
                { key: 'customMoviesServer', value: moviesApiUrl },
                { key: 'customSeriesServer', value: seriesApiUrl },
                { key: 'customAnimeServer', value: animeApiUrl }
            ];
            servers.forEach(setting => {
                App.settings[setting.key] = setting.value;
            });
            Promise.all(
                servers.map(setting => App.db.writeSetting(setting))
            ).catch(function (error) { // use .then for success handling if needed
                this.el.querySelector('#apiChangeError').hidden = false;
                win.error('Could not save API server URLs', error);
                return;
            });
            App.Providers.updateConnection(
                moviesApiUrl,
                seriesApiUrl,
                animeApiUrl,
                App.settings.proxyServer
            );
            this.el.querySelector('#apiChangeSuccess').hidden = false;
            win.info('API server URLs updated successfully');
        },

        changeTmpDir: function (e) {
            e.preventDefault();
            const fs = require('fs');
            const path = require('path');
            const os = require('os');
            const execFile = require('child_process').execFile;

            const applyNewDir = (selectedDir) => {
                if (!selectedDir) return;
                const clean = selectedDir.trim();
                const finalDir = path.basename(clean) === Settings.projectName
                    ? clean
                    : path.join(clean, Settings.projectName);

                const torrentCacheDir = path.join(finalDir, 'TorrentCache');
                fs.mkdirSync(torrentCacheDir, { recursive: true });

                App.settings['tmpLocation'] = finalDir;
                App.db.writeSetting({ key: 'tmpLocation', value: finalDir });
                this.$('#disclaimerTmpPath').text(finalDir);
            };

            const startDir = (Settings.tmpLocation && fs.existsSync(Settings.tmpLocation))
                ? path.dirname(Settings.tmpLocation)
                : os.tmpdir();

            if (process.platform === 'linux') {
                execFile('kdialog', ['--getexistingdirectory', startDir], (err, stdout) => {
                    if (!err && stdout && stdout.trim()) {
                        applyNewDir(stdout.trim());
                    } else {
                        execFile('zenity', ['--file-selection', '--directory', '--filename=' + startDir + '/'], (err2, stdout2) => {
                            if (!err2 && stdout2 && stdout2.trim()) {
                                applyNewDir(stdout2.trim());
                            }
                        });
                    }
                });
            } else {
                // Fallback for Windows / macOS
                const input = document.createElement('input');
                input.type = 'file';
                input.setAttribute('nwdirectory', '');
                input.setAttribute('nwworkingdir', startDir);
                input.onchange = () => applyNewDir(input.value);
                input.click();
            }
        },

        acceptDisclaimer: function (e) {
            e.preventDefault();
            Mousetrap.unpause();
            AdvSettings.set('disclaimerAccepted', 1);
            App.vent.trigger('movies:list', []);
            App.vent.trigger('disclaimer:close');
        },

        closeModal: function (e) {
            e.preventDefault();
            Mousetrap.unpause();
            AdvSettings.set('disclaimerAccepted', 0);
            App.vent.trigger('disclaimer:close');
            nw.App.quit();
        }
    });

    App.View.DisclaimerModalSetServ = DisclaimerModalSetServ;
})(window.App);