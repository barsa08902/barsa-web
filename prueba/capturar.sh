ls /Applications | grep Xcode > $SAL/info.txt
X=$(ls -d /Applications/Xcode_26*.app | tail -1); [ -n "$X" ] && sudo xcode-select -s $X
xcrun simctl list devices available >> $SAL/info.txt
D=$(xcrun simctl list devices available | grep -E "iPhone (17|16) Pro \(" | tail -1 | grep -oE "[0-9A-F-]{36}")
xcrun simctl boot $D; xcrun simctl bootstatus $D -b
xcrun simctl openurl $D "http://localhost:8000/a.html"; sleep 45
for v in ${V:-a b c d e f}; do for y in 0 700 fin; do
 u="http://localhost:8000/$v.html"; [ $y != 0 ] && u="$u?y=$y"
 xcrun simctl openurl $D "$u"; sleep 9
 xcrun simctl io $D screenshot --type=png /tmp/x.png >/dev/null 2>&1
 sips -s format jpeg -Z 1100 /tmp/x.png --out $SAL/$v-$y.jpg >/dev/null
done; done
