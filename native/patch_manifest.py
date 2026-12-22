import re
p = 'android/app/src/main/AndroidManifest.xml'
s = open(p, encoding='utf-8').read()
perms = ['INTERNET', 'VIBRATE', 'WAKE_LOCK', 'POST_NOTIFICATIONS', 'SCHEDULE_EXACT_ALARM']
add = ''.join('    <uses-permission android:name="android.permission.%s"/>\n' % x for x in perms)
s = s.replace('<application', add + '    <application android:usesCleartextTraffic="true"', 1)
s = re.sub(r'android:label="[^"]*"', 'android:label="جيماوي"', s, count=1)
s = s.replace('</application>', '    <receiver android:name=".TimerReceiver" android:exported="false"/>\n    </application>', 1)
open(p, 'w', encoding='utf-8').write(s)
print(s)
