import re
p = 'android/app/src/main/AndroidManifest.xml'
s = open(p, encoding='utf-8').read()
perms = ['INTERNET', 'VIBRATE', 'WAKE_LOCK', 'POST_NOTIFICATIONS', 'SCHEDULE_EXACT_ALARM', 'REQUEST_INSTALL_PACKAGES', 'ACCESS_NETWORK_STATE', 'RECEIVE_BOOT_COMPLETED']
add = ''.join('    <uses-permission android:name="android.permission.%s"/>\n' % x for x in perms)
s = s.replace('<application', add + '    <application android:usesCleartextTraffic="true"', 1)
s = re.sub(r'android:label="[^"]*"', 'android:label="جيماوي"', s, count=1)
recv = '    <receiver android:name=".TimerReceiver" android:exported="false"/>\n'
for cls, xml in (('TodayWidget', 'widget_today_info'), ('TrainWidget', 'widget_train_info'), ('QuickWidget', 'widget_quick_info'), ('WorkoutWidget', 'widget_workout_info'), ('WaterWidget', 'widget_water_info'), ('WeightWidget', 'widget_weight_info')):
    recv += ('    <receiver android:name=".%s" android:exported="true">\n'
             '        <intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE"/></intent-filter>\n'
             '        <meta-data android:name="android.appwidget.provider" android:resource="@xml/%s"/>\n'
             '    </receiver>\n') % (cls, xml)
recv += '    <receiver android:name=".InstallReceiver" android:exported="false"/>\n'
recv += '    <service android:name=".UpdateJob" android:permission="android.permission.BIND_JOB_SERVICE" android:exported="false"/>\n'
s = s.replace('</application>', recv + '    </application>', 1)
open(p, 'w', encoding='utf-8').write(s)
print(s)
