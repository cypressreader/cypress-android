# What the code slimmer (R8) must leave alone in the Android app. Added to the project by scripts/prepare_android.py.
# Capacitor, WorkManager and ML Kit bring their own rules with them.

# our own code keeps its names: the voice and the widgets are found by name, and error reports stay readable
-keep class com.cypress.reader.** { *; }

# the voice engine: its C++ half reads these classes and their fields by name
-keep class com.k2fsa.sherpa.onnx.** { *; }

# the word tagger of the Natural voice makes its parts from names written inside the model file (en-pos.bin)
# (no -dontwarn here on purpose: a version that needs something Android lacks must stop the build)
-keep class opennlp.tools.** { *; }

-keepattributes SourceFile,LineNumberTable
