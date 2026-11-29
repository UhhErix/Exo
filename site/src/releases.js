export const RELEASES = {
  launcher: {
    repo: 'UhhErix/Exo-Launcher',
    tag: 'v4.1.0',
    asset: 'ExoLauncher-4.1.0-Setup.exe',
    version: '4.1.0',
    bytes: 181232961,
    sha256: 'f1aed34220917855f8e3803b3ecc9d5af7594388aaf6be02429c1ae39a517db2',
  },
  cinema: {
    repo: 'UhhErix/Exo-Cinema',
    tag: 'v1.6.0',
    asset: 'ExoCinema-1.6.0-Setup.exe',
    version: '1.6.0',
    bytes: 58708506,
    sha256: 'b2b53cad308f54f7fecba4853366cf64b8341065cb86f25e4a4762f4b035aa3f',
  },
}

export const downloadUrl = (app) =>
  RELEASES[app] ? `https://github.com/${RELEASES[app].repo}/releases/download/${RELEASES[app].tag}/${RELEASES[app].asset}` : null

export const releasesUrl = (app) =>
  RELEASES[app] ? `https://github.com/${RELEASES[app].repo}/releases` : null
