#!/usr/bin/env python3
"""
Runs on GitHub's build machine right after `npx cap add android`.
It adds CyPress's own Android code, launcher icon, install permission and version
number to the freshly generated Android project.

It is strict on purpose: if anything looks different from what it expects, it stops
with a clear message instead of quietly producing a broken app.
"""
import glob
import os
import re
import shutil
import struct
import sys
import xml.etree.ElementTree as ET
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = os.path.join(ROOT, 'android', 'app')
MAIN = os.path.join(APP, 'src', 'main')
RES = os.path.join(MAIN, 'res')
PKG_DIR = os.path.join(MAIN, 'java', 'com', 'cypress', 'reader')
BUILD = os.environ.get('BUILD_NUMBER', '1').strip() or '1'
LABEL = os.environ.get('APP_LABEL', '').strip() or ('1.0.' + BUILD)
ICON = os.environ.get('ICON', 'tree').strip() or 'tree'
BASE_LOGOS = ('tree',)  # one brand only: the botanical tree crest

LOGOS = BASE_LOGOS

REPO = os.environ.get('GITHUB_REPOSITORY', '').strip()
# Optional extras (notifications, background audio, widget, icon switch, share target).
# EXTRAS=0 builds the core app only. --strip-extras undoes the extras in an already prepared project.
EXTRAS = os.environ.get('EXTRAS', '1').strip().lower() not in ('0', 'false', 'no', 'off')
# Only a manual run with "allow_degraded" switched on may fall back to the core app when the extras do not fit.
# Otherwise a problem with the extras stops the build instead of quietly publishing a smaller app.
ALLOW_DEGRADED = os.environ.get('ALLOW_DEGRADED', '').strip().lower() in ('1', 'true', 'yes', 'on')
STRIP_ONLY = '--strip-extras' in sys.argv
PLAY_ONLY = '--play' in sys.argv  # after the phone APK is signed: turn the same project into the Play Store version
NATIVE = os.path.join(ROOT, 'native')
XDIR = os.path.join(NATIVE, 'extras')
MANIFEST = os.path.join(MAIN, 'AndroidManifest.xml')
BACKUP = MANIFEST + '.cy-orig'
GRADLE = os.path.join(APP, 'build.gradle')
WORK_LINE = '\n    implementation "androidx.work:work-runtime:2.9.1"'
# on-device story translation and AI summaries (ML Kit): added and removed together with the other extras
TR_LINE = '\n    implementation "com.google.mlkit:translate:17.0.3"\n    implementation "com.google.mlkit:language-id:17.0.6"\n    implementation "com.google.mlkit:genai-summarization:1.0.0-beta1"'
ANDROID_NS = '{http://schemas.android.com/apk/res/android}'


def die(msg):
    print('::error::' + msg)
    sys.exit(1)


def say(msg):
    print('  - ' + msg)


def copy(src, dst):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copyfile(src, dst)


def solid_png(path, rgb):
    """Overwrite a PNG with one flat colour, keeping its exact size."""
    with open(path, 'rb') as f:
        head = f.read(33)
    if head[:8] != b'\x89PNG\r\n\x1a\n':
        return False
    w, h = struct.unpack('>II', head[16:24])

    def chunk(tag, data):
        body = tag + data
        return struct.pack('>I', len(data)) + body + struct.pack('>I', zlib.crc32(body) & 0xFFFFFFFF)

    row = b'\x00' + bytes((w + 7) // 8)          # filter byte + 1-bit pixels, all palette index 0
    raw = zlib.compress(row * h, 9)
    png = (b'\x89PNG\r\n\x1a\n'
           + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 1, 3, 0, 0, 0))
           + chunk(b'PLTE', bytes(rgb))
           + chunk(b'IDAT', raw)
           + chunk(b'IEND', b''))
    with open(path, 'wb') as f:
        f.write(png)
    return True



# ---------------------------------------------------------------------------------------
# Optional extras. Everything below is kept apart from the core steps so that a problem with
# the extras can be undone (strip_extras) and the core app still builds.
# ---------------------------------------------------------------------------------------
class ExtrasError(Exception):
    pass


def xdie(msg):
    raise ExtrasError(msg)


SHARE_FILTER = """            <intent-filter android:label="Open in CyPress">
                <action android:name="android.intent.action.SEND" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="text/plain" />
            </intent-filter>
"""

# D6: CyPress share links (https://cypressreader.com/s/...) open in the app. autoVerify makes Android check
# https://cypressreader.com/.well-known/assetlinks.json (docs/.well-known/assetlinks.json) against the signing key;
# until that file has the real fingerprint, Android asks which app to use (or opens the browser).
# Only the bare domain: share links never use www, and on Android 11 and older one unverifiable host fails them all.
LINK_FILTER = """            <intent-filter android:autoVerify="true">
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="https" />
                <data android:host="cypressreader.com" />
                <data android:pathPrefix="/s/" />
            </intent-filter>
"""

# D3 (deep pass): "Open with CyPress" for a feed list (.opml) in Files, email or Downloads.
OPML_FILTER = """            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:scheme="content" />
                <data android:mimeType="text/x-opml" />
                <data android:mimeType="text/x-opml+xml" />
                <data android:mimeType="application/x-opml" />
                <data android:mimeType="text/xml" />
                <data android:mimeType="application/xml" />
                <data android:mimeType="application/json" />
            </intent-filter>
"""

# Books: "Open with CyPress" for a DRM-free book (.epub) in Files, email or Downloads (CyExtras.handleFile copies it to the cache).
EPUB_FILTER = """            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:scheme="content" />
                <data android:mimeType="application/epub+zip" />
            </intent-filter>
"""

# Voice: "Hey Google, play The Daily on CyPress Reader" opens the app with the words; cypress://daily, cypress://next,
# cypress://folder/<name> come from routines and other apps. Both are handled in CyExtras.handleIntent.
VOICE_FILTER = """            <intent-filter>
                <action android:name="android.media.action.MEDIA_PLAY_FROM_SEARCH" />
                <category android:name="android.intent.category.DEFAULT" />
            </intent-filter>
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="cypress" />
            </intent-filter>
"""

# D6: long-press launcher shortcuts (Play the Daily, Saved, Search), from native/extras/res/xml/cy_shortcuts.xml
SHORTCUTS_META = """            <meta-data
                android:name="android.app.shortcuts"
                android:resource="@xml/cy_shortcuts" />
"""


def patch_config_changes():
    """Adds |density to MainActivity's android:configChanges so a display-size change does not recreate the page.
    Works on whatever value the template has, does nothing if density is already there, and never stops the build."""
    try:
        s = open(MANIFEST, encoding='utf-8').read()
        starts = [m for m in re.finditer(r'<activity\b[^>]*>', s)
                  if re.search(r'android:name\s*=\s*"\.MainActivity"', m.group(0))]
        if len(starts) != 1:
            print('::warning title=configChanges not patched::Expected one MainActivity element, found %d.' % len(starts))
            return
        tag = starts[0].group(0)
        m = re.search(r'android:configChanges\s*=\s*"([^"]*)"', tag)
        if not m:
            print('::warning title=configChanges not patched::MainActivity has no android:configChanges attribute.')
            return
        parts = [x.strip() for x in m.group(1).split('|') if x.strip()]
        if 'density' in parts:
            say('MainActivity already handles density changes')
            return
        parts.append('density')
        new_tag = tag[:m.start()] + 'android:configChanges="%s"' % '|'.join(parts) + tag[m.end():]
        s2 = s[:starts[0].start()] + new_tag + s[starts[0].end():]
        ET.fromstring(s2)  # must still be well-formed
        open(MANIFEST, 'w', encoding='utf-8').write(s2)
        say('MainActivity now also handles density changes (display size)')
    except Exception as e:
        print('::warning title=configChanges not patched::%s' % e)


def edit_manifest():
    """MainActivity keeps its launcher entry and also becomes a share target."""
    if not os.path.isfile(MANIFEST):
        xdie('android/app/src/main/AndroidManifest.xml is missing.')
    if os.path.isfile(BACKUP):
        shutil.copyfile(BACKUP, MANIFEST)          # start from the pristine copy: idempotent
    else:
        shutil.copyfile(MANIFEST, BACKUP)
    s = open(MANIFEST, encoding='utf-8').read()
    if '<application' not in s:
        xdie('The generated AndroidManifest.xml has no <application> element.')

    starts = [m for m in re.finditer(r'<activity\b[^>]*>', s)
              if re.search(r'android:name\s*=\s*"\.MainActivity"', m.group(0))]
    if len(starts) != 1:
        xdie('Expected exactly one <activity android:name=".MainActivity"> in the manifest, found %d.' % len(starts))
    st = starts[0]
    if st.group(0).rstrip().endswith('/>'):
        xdie('MainActivity is declared as an empty element; expected an intent-filter inside it.')
    end = s.find('</activity>', st.end())
    if end < 0:
        xdie('Could not find the end of the MainActivity element.')
    body = s[st.end():end]

    if 'android.intent.action.SEND' not in body:
        body = body.rstrip() + '\n\n' + SHARE_FILTER + '        '
    if 'cypressreader.com' not in body:
        body = body.rstrip() + '\n\n' + LINK_FILTER + '        '
    if 'text/x-opml' not in body:
        body = body.rstrip() + '\n\n' + OPML_FILTER + '        '
    if 'application/epub+zip' not in body:
        body = body.rstrip() + '\n\n' + EPUB_FILTER + '        '
    if 'MEDIA_PLAY_FROM_SEARCH' not in body:
        body = body.rstrip() + '\n\n' + VOICE_FILTER + '        '
    if 'android.app.shortcuts' not in body:
        body = body.rstrip() + '\n\n' + SHORTCUTS_META + '        '
    close = end + len('</activity>')
    s = s[:st.end()] + body + '</activity>' + s[close:]
    # the launcher shows the tree crest in its deep-green frame (and the wallpaper-tinted version on Android 13+)
    app_tag = re.search(r'<application\b[^>]*>', s)
    tag = app_tag.group(0)
    for attr, val in (('android:icon', '@mipmap/ic_launcher_tree'), ('android:roundIcon', '@mipmap/ic_launcher_tree_round')):
        if re.search(attr + r'\s*=\s*"[^"]*"', tag):
            tag = re.sub(attr + r'\s*=\s*"[^"]*"', attr + '="' + val + '"', tag)
        else:
            tag = tag[:-1] + ' ' + attr + '="' + val + '">'
    s = s[:app_tag.start()] + tag + s[app_tag.end():]
    open(MANIFEST, 'w', encoding='utf-8').write(s)
    check_manifest()


def check_manifest():
    """Prove the edited manifest is well-formed and has the structure the app code relies on."""
    try:
        root = ET.parse(MANIFEST).getroot()
    except ET.ParseError as e:
        xdie('The edited AndroidManifest.xml is not valid XML: %s' % e)
    app = root.find('application')
    if app is None:
        xdie('No <application> in the edited manifest.')

    def has(el, kind, value):
        for f in el.findall('intent-filter'):
            if any(x.get(ANDROID_NS + 'name') == value for x in f.findall(kind)):
                return True
        return False

    mains = [a for a in app.findall('activity') if a.get(ANDROID_NS + 'name') == '.MainActivity']
    if len(mains) != 1:
        xdie('MainActivity went missing from the edited manifest.')
    if not has(mains[0], 'category', 'android.intent.category.LAUNCHER'):
        xdie('MainActivity lost its LAUNCHER filter.')
    if app.get(ANDROID_NS + 'icon') != '@mipmap/ic_launcher_tree':
        xdie('The application does not use the tree launcher icon.')
    if app.findall('activity-alias'):
        xdie('The manifest still has launcher icon aliases; the app has one icon only.')
    if not has(mains[0], 'action', 'android.intent.action.SEND'):
        xdie('MainActivity has no share (SEND) filter.')
    links = [f for f in mains[0].findall('intent-filter')
             if any(d.get(ANDROID_NS + 'host') == 'cypressreader.com' for d in f.findall('data'))]
    if len(links) != 1 or links[0].get(ANDROID_NS + 'autoVerify') != 'true':
        xdie('MainActivity has no verified cypressreader.com/s/ link filter.')
    if not any(m.get(ANDROID_NS + 'name') == 'android.app.shortcuts' and m.get(ANDROID_NS + 'resource') == '@xml/cy_shortcuts'
               for m in mains[0].findall('meta-data')):
        xdie('MainActivity has no launcher shortcuts entry.')


def adaptive_xml(logo, suffix):
    # Android 13+ can tint the icon to match the wallpaper ("themed icons"). Only the two emblem designs
    # are transparent line art, so only they get a one-colour layer; the others would tint as a solid blob.
    mono = ('    <monochrome android:drawable="@mipmap/ic_launcher_%s_foreground"/>\n' % logo) if logo in ('tree', 'circuit') else ''
    if logo == 'tree':
        # K4/M4: the tree uses a crisp vector cut of the mark (native/extras/res/drawable/ic_launcher_monochrome.xml, shipped by
        # apply_extras) instead of the full-colour PNG. To go back to the PNG layer, delete this if-block.
        mono = '    <monochrome android:drawable="@drawable/ic_launcher_monochrome"/>\n'
    # the default (tree) icon sits in a deep-green frame, like the frame on the Daily cover
    bg = ('@drawable/ic_launcher_frame_tree' if logo == 'tree' else '@color/ic_launcher_bg_%s' % logo)
    return ('<?xml version="1.0" encoding="utf-8"?>\n'
            '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
            '    <background android:drawable="%s"/>\n'
            '    <foreground android:drawable="@mipmap/ic_launcher_%s_foreground"/>\n'
            '%s'
            '</adaptive-icon>\n' % (bg, logo, mono))


# Deep-green ground with a soft glow and a thin green ring. The ring sits inside the 66dp safe zone, so circle,
# squircle and square launcher masks all show it whole.
FRAME_TREE = ('<?xml version="1.0" encoding="utf-8"?>\n'
              '<layer-list xmlns:android="http://schemas.android.com/apk/res/android">\n'
              '    <item>\n'
              '        <shape android:shape="rectangle">\n'
              '            <gradient android:type="radial" android:gradientRadius="60dp" android:centerX="0.5" android:centerY="0.5"\n'
              '                android:startColor="#12432F" android:centerColor="#0B2119" android:endColor="#06130D"/>\n'
              '        </shape>\n'
              '    </item>\n'
              '    <item android:left="21dp" android:top="21dp" android:right="21dp" android:bottom="21dp">\n'
              '        <shape android:shape="oval">\n'
              '            <stroke android:width="1.5dp" android:color="#1F8A5B"/>\n'
              '        </shape>\n'
              '    </item>\n'
              '</layer-list>\n')


def install_extra_icons():
    """The tree crest, under the names the manifest points at."""
    for logo in LOGOS:
        src_root = os.path.join(ROOT, 'icons', logo)
        n = 0
        for d in sorted(glob.glob(os.path.join(src_root, 'mipmap-*dpi'))):
            dname = os.path.basename(d)
            for base in ('ic_launcher', 'ic_launcher_round', 'ic_launcher_foreground'):
                src = os.path.join(d, base + '.png')
                if not os.path.isfile(src):
                    xdie('Missing icon file icons/%s/%s/%s.png' % (logo, dname, base))
                copy(src, os.path.join(RES, dname, base.replace('ic_launcher', 'ic_launcher_' + logo, 1) + '.png'))
                n += 1
        if n < 15:
            xdie('Icon set "%s" is incomplete (%d files).' % (logo, n))
        bgx = open(os.path.join(src_root, 'values', 'ic_launcher_background.xml'), encoding='utf-8').read()
        with open(os.path.join(RES, 'values', 'ic_launcher_bg_%s.xml' % logo), 'w', encoding='utf-8') as f:
            f.write(bgx.replace('name="ic_launcher_background"', 'name="ic_launcher_bg_%s"' % logo))
        if logo == 'tree':
            fp = os.path.join(RES, 'drawable', 'ic_launcher_frame_tree.xml')
            os.makedirs(os.path.dirname(fp), exist_ok=True)
            with open(fp, 'w', encoding='utf-8') as f:
                f.write(FRAME_TREE)
        for suffix in ('', '_round'):
            path = os.path.join(RES, 'mipmap-anydpi-v26', 'ic_launcher_%s%s.xml' % (logo, suffix))
            os.makedirs(os.path.dirname(path), exist_ok=True)
            with open(path, 'w', encoding='utf-8') as f:
                f.write(adaptive_xml(logo, suffix))
    if not os.path.isfile(os.path.join(RES, 'values', 'ic_launcher_background.xml')):
        xdie('The launcher background colour resource is missing.')


def extras_files():
    java = sorted(glob.glob(os.path.join(XDIR, '*.java')))
    res = []
    for f in glob.glob(os.path.join(XDIR, 'res', '**', '*'), recursive=True):
        if os.path.isfile(f):
            res.append(os.path.relpath(f, os.path.join(XDIR, 'res')))
    return java, sorted(res)


def apply_extras():
    print('Adding the optional extras')
    java, res = extras_files()
    names = [os.path.basename(f) for f in java]
    for need in ('MainActivity.java', 'CyExtras.java', 'CyExtrasPlugin.java', 'CyMediaService.java',
                 'CyBgWorker.java', 'CyWidgetProvider.java'):
        if need not in names:
            xdie('native/extras/%s is missing.' % need)
    if not os.path.isfile(os.path.join(XDIR, 'AndroidManifest.extras.xml')):
        xdie('native/extras/AndroidManifest.extras.xml is missing.')
    if not res:
        xdie('native/extras/res is empty.')

    # gradle first (it has an anchor that may be missing), then the manifest, then copy files
    if not os.path.isfile(GRADLE):
        xdie('android/app/build.gradle is missing.')
    g = open(GRADLE, encoding='utf-8').read()
    anchor = "implementation project(':capacitor-android')"
    if anchor not in g:
        xdie("build.gradle has no \"%s\" line to attach the WorkManager dependency to." % anchor)
    if 'androidx.work:work-runtime' not in g:
        g = g.replace(anchor, anchor + WORK_LINE, 1)
        open(GRADLE, 'w', encoding='utf-8').write(g)
    if 'com.google.mlkit:translate' not in g:
        g = open(GRADLE, encoding='utf-8').read()
        g = g.replace(WORK_LINE, WORK_LINE + TR_LINE, 1)
        open(GRADLE, 'w', encoding='utf-8').write(g)
    say('added the WorkManager and on-device translation libraries')

    edit_manifest()
    say('share target and tree launcher icon added to the manifest')

    for f in java:
        copy(f, os.path.join(PKG_DIR, os.path.basename(f)))
    for rel in res:
        copy(os.path.join(XDIR, 'res', rel), os.path.join(RES, rel))
    copy(os.path.join(XDIR, 'AndroidManifest.extras.xml'), os.path.join(APP, 'src', 'release', 'AndroidManifest.xml'))
    # the extras manifest REPLACES the core release one, so anything the core declares must be in it too
    # (the camera for "Move to a new phone" was lost this way: the box could never open the camera)
    core = set(re.findall(r'<uses-(?:permission|feature)[^>]*android:name="([^"]+)"', open(os.path.join(NATIVE, 'AndroidManifest.release.xml'), encoding='utf-8').read()))
    got = set(re.findall(r'<uses-(?:permission|feature)[^>]*android:name="([^"]+)"', open(os.path.join(XDIR, 'AndroidManifest.extras.xml'), encoding='utf-8').read()))
    if core - got:
        xdie('native/extras/AndroidManifest.extras.xml is missing what the core manifest declares: %s' % ', '.join(sorted(core - got)))
    say('added %d extras code files and %d resource files' % (len(java), len(res)))

    install_extra_icons()
    say('installed the tree launcher icon')



def strip_extras():
    """Puts the project back to the core-only state (what EXTRAS=0 would have produced)."""
    print('Removing the optional extras')
    java, res = extras_files()
    for f in java:
        name = os.path.basename(f)
        if name == 'MainActivity.java':
            continue
        dst = os.path.join(PKG_DIR, name)
        if os.path.isfile(dst):
            os.remove(dst)
    core_main = os.path.join(NATIVE, 'MainActivity.java')
    if not os.path.isfile(core_main):
        die('Missing native/MainActivity.java.')
    copy(core_main, os.path.join(PKG_DIR, 'MainActivity.java'))
    copy(os.path.join(NATIVE, 'AndroidManifest.release.xml'), os.path.join(APP, 'src', 'release', 'AndroidManifest.xml'))

    for rel in res:
        dst = os.path.join(RES, rel)
        if os.path.isfile(dst):
            os.remove(dst)
    for sub in ('drawable', 'layout', 'xml'):
        d = os.path.join(RES, sub)
        if os.path.isdir(d) and not os.listdir(d):
            os.rmdir(d)
    for pat in tuple('mipmap*/ic_launcher_%s*' % l for l in LOGOS) + tuple('values/ic_launcher_bg_%s.xml' % l for l in LOGOS) + ('drawable/ic_launcher_frame_tree.xml',):
        for f in glob.glob(os.path.join(RES, pat)):
            if os.path.isfile(f):
                os.remove(f)

    if os.path.isfile(GRADLE):
        g = open(GRADLE, encoding='utf-8').read()
        if TR_LINE in g:
            g = g.replace(TR_LINE, '', 1)
        if WORK_LINE in g:
            g = g.replace(WORK_LINE, '', 1)
        open(GRADLE, 'w', encoding='utf-8').write(g)

    if os.path.isfile(BACKUP):
        shutil.copyfile(BACKUP, MANIFEST)
        os.remove(BACKUP)
    say('project is back to the core app')


def flag_extras_failed():
    envf = os.environ.get('GITHUB_ENV')
    if envf:
        with open(envf, 'a', encoding='utf-8') as f:
            f.write('EXTRAS_FAILED=1\n')


print('Preparing the Android project (build %s, icon "%s")' % (BUILD, ICON))

if not os.path.isdir(APP):
    die('The Android project was not created. The "npx cap add android" step must run first.')

if STRIP_ONLY:
    strip_extras()
    print('Done.')
    sys.exit(0)

if PLAY_ONLY:
    # Play forbids apps that update themselves: no update source in the page, no install permission.
    n = 0
    for f in glob.glob(os.path.join(MAIN, 'assets', 'public', 'index.html')) + glob.glob(os.path.join(MAIN, 'assets', 'public', 'last.html')):
        h = open(f, encoding='utf-8').read()
        h2 = re.sub(r"const CP_REPO='[^']*';", "const CP_REPO='';", h, count=1)
        if h2 != h:
            open(f, 'w', encoding='utf-8').write(h2)
            n += 1
    if not n:
        die('Play build: could not switch off in-app updates in the copied page.')
    for f in glob.glob(os.path.join(APP, 'src', '**', 'AndroidManifest.xml'), recursive=True):
        x = open(f, encoding='utf-8').read()
        x2 = re.sub(r'[ \t]*<uses-permission[^>]*REQUEST_INSTALL_PACKAGES[^>]*/>\r?\n?', '', x)
        # no car screens in the store copy until after the launch (David, 29 Dec 2026): this entry alone starts Google's separate car review.
        # The media service stays: the phone's own player controls use it.
        x2 = re.sub(r'[ \t]*<meta-data\s+android:name="com\.google\.android\.gms\.car\.application"[^>]*/>\r?\n?', '', x2)
        if 'gms.car' in x2:
            die('Play build: the car entry could not be taken out.')
        if x2 != x:
            open(f, 'w', encoding='utf-8').write(x2)
    # and it never waits for or shows a site's robot check (release exam store-1)
    nat = os.path.join(PKG_DIR, 'CyNativePlugin.java')
    j = open(nat, encoding='utf-8').read()
    if j.count('boolean PLAY = false;') != 1 or 'addJavascriptInterface' in j:
        die('Play build: the hidden browser could not be set to its Play Store rules.')
    open(nat, 'w', encoding='utf-8').write(j.replace('boolean PLAY = false;', 'boolean PLAY = true;'))
    say('Play Store version: in-app updates, the install permission, robot checks and the car entry removed')
    print('Done.')
    sys.exit(0)

# 1. CyPress's native code -------------------------------------------------------------
os.makedirs(PKG_DIR, exist_ok=True)
for name in ('MainActivity.java', 'CyNativePlugin.java', 'CyFileProvider.java'):
    src = os.path.join(ROOT, 'native', name)
    if not os.path.isfile(src):
        die('Missing native/%s in the repository. Upload the whole folder, including native.' % name)
    copy(src, os.path.join(PKG_DIR, name))
say('added the CyPress Android code')

copy(os.path.join(ROOT, 'native', 'cy_paths.xml'), os.path.join(RES, 'xml', 'cy_paths.xml'))
# deep dive 3: the network config is core, not an extra, so even the core-only build keeps our own hosts HTTPS-only
copy(os.path.join(ROOT, 'native', 'cy_network.xml'), os.path.join(RES, 'xml', 'cy_network.xml'))
# x25: the app's language (US English) for Android 13's per-app language list; core, since both manifests point at it
copy(os.path.join(ROOT, 'native', 'cy_locales.xml'), os.path.join(RES, 'xml', 'cy_locales.xml'))
copy(os.path.join(ROOT, 'native', 'AndroidManifest.release.xml'),
     os.path.join(APP, 'src', 'release', 'AndroidManifest.xml'))
say('added the install permission and file sharing')

# 2. version number ----------------------------------------------------------------------
gradle = os.path.join(APP, 'build.gradle')
if not os.path.isfile(gradle):
    die('Could not find android/app/build.gradle. Capacitor may have changed its project layout.')
g = open(gradle, encoding='utf-8').read()
g2, n1 = re.subn(r'versionCode\s*=?\s*\d+', 'versionCode %s' % BUILD, g, count=1)
g2, n2 = re.subn(r'versionName\s*=?\s*"[^"]*"', 'versionName "%s"' % LABEL, g2, count=1)
if n1 != 1 or n2 != 1:
    die('Could not set the version number in build.gradle (versionCode found: %d, versionName found: %d).' % (n1, n2))
# make sure the AndroidX helpers CyPress uses are available (harmless if they already are)
anchor = "implementation project(':capacitor-android')"
if anchor in g2 and 'androidx.core:core:' not in g2:
    g2 = g2.replace(anchor, anchor + '\n    implementation "androidx.core:core:1.15.0"', 1)
    say('added the AndroidX core library')
open(gradle, 'w', encoding='utf-8').write(g2)
say('version set to %s (build number %s)' % (LABEL, BUILD))

# 2a. code slimming (R8): Google Play asks for it from 15 February 2027 when an app carries more than 10 MB of program code.
#     12.0 MB became 3.6 MB. What it must leave alone: native/proguard-rules.pro.
g = open(gradle, encoding='utf-8').read()
g, n = re.subn(r"minifyEnabled\s*=?\s*false(\s+proguardFiles\s+getDefaultProguardFile\()'proguard-android\.txt'",
               r"minifyEnabled true\1'proguard-android-optimize.txt'", g, count=1)
if n != 1:
    die('Could not switch on code slimming in build.gradle. Capacitor may have changed its project layout.')
open(gradle, 'w', encoding='utf-8').write(g)
copy(os.path.join(ROOT, 'native', 'proguard-rules.pro'), os.path.join(APP, 'proguard-rules.pro'))
say('code slimming switched on')

# 2b. target Android 16 (API 36): Google Play requires it for new apps
var = os.path.join(ROOT, 'android', 'variables.gradle')
if not os.path.isfile(var):
    die('Could not find android/variables.gradle. Capacitor may have changed its project layout.')
v = open(var, encoding='utf-8').read()
v, n = re.subn(r'(compileSdkVersion|targetSdkVersion)\s*=\s*\d+', lambda m: m.group(1) + ' = 36', v)
if n != 2:
    die('Could not set the Android target in variables.gradle (found %d of 2 settings).' % n)
open(var, 'w', encoding='utf-8').write(v)
# (Capacitor 8 builds for Android 16 itself, so the old 'unsupported compileSdk' warning no longer needs switching off - x16)
say('targets Android 16 (API 36)')

# 3. launcher icon -------------------------------------------------------------------------
icons = os.path.join(ROOT, 'icons', ICON)
if not os.path.isdir(icons):
    die('There is no icon set called "%s". In .github/workflows/build-apk.yml.' % ICON)
removed = 0
for pat in ('mipmap*/ic_launcher*', 'drawable*/ic_launcher*', 'values/ic_launcher_background.xml'):
    for f in glob.glob(os.path.join(RES, pat)):
        if os.path.isfile(f):
            os.remove(f)
            removed += 1
for src in glob.glob(os.path.join(icons, '**', '*'), recursive=True):
    if os.path.isfile(src):
        copy(src, os.path.join(RES, os.path.relpath(src, icons)))
if not os.path.isfile(os.path.join(RES, 'mipmap-xxxhdpi', 'ic_launcher.png')):
    die('The launcher icon was not installed.')
say('launcher icon installed (%s), replaced %d default files' % (ICON, removed))

# 4. plain Cypress-page launch screen (instead of the default Capacitor logo) ---------------------------------
count = 0
for f in glob.glob(os.path.join(RES, '**', 'splash*.png'), recursive=True):
    if solid_png(f, (0x0C, 0x26, 0x19) if '-night' in f else (0xF3, 0xEC, 0xDC)):
        count += 1
say('launch screen images recolored: %d' % count)

# 4b. Android 12+ system splash: the Cypress page colour (paper by day, deep green at night, res/values*/cy_splash.xml)
# behind the icon, the colour the first frame also uses on a first run (expert review x8, 12 Dec 2026).
# Only touched when the project uses the AndroidX splash theme, so an unexpected template never breaks the build.
try:
    sty = os.path.join(RES, 'values', 'styles.xml')
    if os.path.isfile(sty):
        sx = open(sty, encoding='utf-8').read()
        if 'Theme.SplashScreen' in sx and 'windowSplashScreenBackground' not in sx:
            sx2 = re.sub(r'(<style\s+name="AppTheme\.NoActionBarLaunch"[^>]*>)',
                         r'\1\n        <item name="windowSplashScreenBackground">@color/cy_splash</item>', sx, count=1)
            if sx2 != sx:
                open(sty, 'w', encoding='utf-8').write(sx2)
                say('Android 12 launch screen set to the Cypress page colour')
            else:
                say('Android 12 launch screen left as is (style not found)')
        else:
            say('Android 12 launch screen left as is')
except Exception as e:
    say('Android 12 launch screen not changed: %s' % e)

# 5. tell the web app which GitHub repository to check for updates ---------------------------
index = os.path.join(ROOT, 'www', 'index.html')
if not os.path.isfile(index):
    die('www/index.html is missing.')
h = open(index, encoding='utf-8').read()
if "const CP_REPO='';" not in h:
    die('www/index.html does not look like the CyPress app (no update marker). Upload the latest index.html.')
if REPO:
    h = h.replace("const CP_REPO='';", "const CP_REPO='%s';" % REPO, 1)
    open(index, 'w', encoding='utf-8').write(h)
    say('updates will be read from github.com/%s' % REPO)
    # THE SPARE (25 Dec 2026): the last release's page goes along as last.html, for a new version that cannot start (see __CYB at the top of the page).
    # A spare that cannot be fetched stops nothing: the build goes out without one, and the page never looks for it.
    try:
        import subprocess
        spare = subprocess.run(['node', os.path.join(ROOT, 'scripts', 'last-page.js')], cwd=ROOT, stdout=subprocess.PIPE, check=True, timeout=180).stdout.decode('utf-8')
        if "const CP_REPO='';" not in spare or '</body>' not in spare or "window.__CYB='';" not in h:
            raise ValueError('the last release does not look like the app')
        spare = spare.replace("const CP_REPO='';", "const CP_REPO='%s';" % REPO, 1)
        cut = spare.rindex('</body>')
        spare = spare[:cut] + open(os.path.join(ROOT, 'scripts', 'spare-note.html'), encoding='utf-8').read() + spare[cut:]
        open(os.path.join(ROOT, 'www', 'last.html'), 'w', encoding='utf-8').write(spare)
        open(index, 'w', encoding='utf-8').write(h.replace("window.__CYB='';", "window.__CYB='%s';" % re.sub(r'[^0-9]', '', BUILD), 1))
        say('the last release goes along as a spare page')
    except Exception as e:
        print('::warning::No spare page in this build: %s' % e)
else:
    say('no repository name given, so in-app updates are off in this build')

# 5b. manifest tweak that applies to every build (done before the extras take their pristine manifest copy)
patch_config_changes()
# 5c. Android's own backup takes ONE file along: files/library/library.json (sites, folders, saved stories, highlights, settings; CyExtrasPlugin.libPut).
#     Naming one path leaves everything else out: the sync code, stories, pictures and books never go. The privacy page says the same.
XMLD = os.path.join(RES, 'xml')
os.makedirs(XMLD, exist_ok=True)
ONE = '<include domain="file" path="library/" />'
open(os.path.join(XMLD, 'cy_backup.xml'), 'w', encoding='utf-8').write('<?xml version="1.0" encoding="utf-8"?>\n<full-backup-content>%s</full-backup-content>\n' % ONE)
open(os.path.join(XMLD, 'cy_backup_rules.xml'), 'w', encoding='utf-8').write(
    '<?xml version="1.0" encoding="utf-8"?>\n<data-extraction-rules><cloud-backup>%s</cloud-backup><device-transfer>%s</device-transfer></data-extraction-rules>\n' % (ONE, ONE))
mf = open(MANIFEST, encoding='utf-8').read()
mf2 = re.sub(r'\s+android:(?:allowBackup|fullBackupContent|dataExtractionRules)\s*=\s*"[^"]*"', '', mf)
mf2, n = re.subn(r'<application\b', '<application android:allowBackup="true" android:fullBackupContent="@xml/cy_backup" android:dataExtractionRules="@xml/cy_backup_rules"', mf2, count=1)
if not n:
    die('Could not set the Android backup rules in AndroidManifest.xml.')
open(MANIFEST, 'w', encoding='utf-8').write(mf2)
say('Android backup: the library file only')

# 6. optional extras. A problem with them stops the build, unless this is a manual run with ALLOW_DEGRADED on:
#    then they are removed again and a core-only app is built (the workflow publishes that as a pre-release).
if EXTRAS:
    try:
        apply_extras()
    except Exception as e:
        if not ALLOW_DEGRADED:
            die('The optional extras could not be added: %s. Nothing was published. Fix this, or run the workflow by hand with "allow_degraded" turned on to build the core app only.' % str(e).rstrip('.'))
        print('::warning title=Optional extras skipped::%s' % e)
        try:
            strip_extras()
        except Exception as e2:
            die('Could not undo the optional extras (%s). Set EXTRAS to 0 in the workflow.' % e2)
        flag_extras_failed()
else:
    say('optional extras are switched off (EXTRAS=0)')

# 7. Natural voice (NEURAL=1; both workflows download the sherpa-onnx AAR to android/app/libs/sherpa-onnx.aar).
#    VOICES_TEST=1 (spike-tts.yml only) makes it the separate test app com.cypress.reader.tts, "CyPress Voices test".
if os.environ.get('NEURAL', '').strip() == '1':
    if not EXTRAS:
        die('NEURAL=1 needs the extras (CyTts lives there).')
    if not os.path.isfile(os.path.join(APP, 'libs', 'sherpa-onnx.aar')):
        die('NEURAL=1 but android/app/libs/sherpa-onnx.aar is missing.')
    for f in glob.glob(os.path.join(NATIVE, 'neural', '*.java')):
        copy(f, os.path.join(PKG_DIR, os.path.basename(f)))
    for f in ('cmu-extra.txt', 'CMUDICT-LICENSE.txt', 'misaki-het.txt', 'en-pos.bin', 'g2p-en.bin', 'VOICE-NOTICES.txt'):  # extra pronunciations + the notice their license asks us to keep
        copy(os.path.join(NATIVE, 'neural', f), os.path.join(MAIN, 'assets', f))
    g = open(GRADLE, encoding='utf-8').read()
    anchor = "implementation project(':capacitor-android')"
    # the word tagger stays at 2.5.10: from 2.5.11 on it needs java.io.ObjectInputFilter, which Android does not have, and the voice went without it in silence (2 Jan 2027)
    g = g.replace(anchor, anchor + "\n    implementation files('libs/sherpa-onnx.aar')"
                  "\n    implementation 'org.jetbrains.kotlin:kotlin-stdlib:2.0.21'"
                  "\n    implementation 'org.apache.opennlp:opennlp-tools:2.5.10'", 1)
    test = os.environ.get('VOICES_TEST', '').strip() == '1'
    g += ("\nandroid {\n    defaultConfig { ndk { abiFilters 'arm64-v8a' }; minSdkVersion 26 }\n"
          + ("    buildTypes { release { applicationIdSuffix '.tts'; versionNameSuffix '-voices' } }\n" if test else "") +
          "    packagingOptions { resources { excludes += ['META-INF/LICENSE*', 'META-INF/NOTICE*', 'META-INF/DEPENDENCIES'] } }\n}\n")
    open(GRADLE, 'w', encoding='utf-8').write(g)
    if test:
        sx = os.path.join(RES, 'values', 'strings.xml')
        x = open(sx, encoding='utf-8').read()
        x2 = re.sub(r'(<string name="app_name">)[^<]*', r'\1CyPress Voices test', x, count=1)
        x2 = re.sub(r'(<string name="title_activity_main">)[^<]*', r'\1CyPress Voices test', x2, count=1)
        open(sx, 'w', encoding='utf-8').write(x2)
    say('natural voice added (sherpa-onnx)' + (', test app id com.cypress.reader.tts' if test else ''))

# 8. Preview build (PREVIEW_BUILD=1, only ever from a hand-started run on a branch): a separate app,
#    com.cypress.reader.preview, called "CyPress preview", so it installs BESIDE the real app rather than
#    replacing it. The file provider's authority already follows ${applicationId}, so both can be installed.
if os.environ.get('PREVIEW_BUILD', '').strip() == '1':
    g = open(GRADLE, encoding='utf-8').read()
    g += "\nandroid {\n    buildTypes { release { applicationIdSuffix '.preview'; versionNameSuffix '-preview' } }\n}\n"
    open(GRADLE, 'w', encoding='utf-8').write(g)
    sx = os.path.join(RES, 'values', 'strings.xml')
    x = open(sx, encoding='utf-8').read()
    x = re.sub(r'(<string name="app_name">)[^<]*', r'\1CyPress preview', x, count=1)
    x = re.sub(r'(<string name="title_activity_main">)[^<]*', r'\1CyPress preview', x, count=1)
    open(sx, 'w', encoding='utf-8').write(x)
    say('preview build: app id com.cypress.reader.preview, name "CyPress preview"')

print('Done.')
