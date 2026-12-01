#!/bin/sh
set -eu

# Vendor symbols are shipped in the XCFramework but are not copied by the
# generated CocoaPods embed phase. Include them in device archives.
[ "${ACTION:-}" = "install" ] || exit 0
[ "${PLATFORM_NAME:-}" = "iphoneos" ] || exit 0

copy_symbols() {
  framework_name="$1"
  xcframework_path="$2"
  symbols="$xcframework_path/ios-arm64/dSYMs/$framework_name.framework.dSYM"
  binary="$xcframework_path/ios-arm64/$framework_name.framework/$framework_name"
  if [ ! -d "$symbols" ]; then
    echo "error: Missing vendor symbols: $symbols"
    exit 1
  fi
  binary_uuid=$(xcrun dwarfdump --uuid "$binary" | awk '{print $2}')
  symbols_uuid=$(xcrun dwarfdump --uuid "$symbols" | awk '{print $2}')
  if [ -z "$binary_uuid" ] || [ "$binary_uuid" != "$symbols_uuid" ]; then
    echo "error: $framework_name framework and dSYM UUIDs do not match."
    exit 1
  fi
  mkdir -p "$DWARF_DSYM_FOLDER_PATH"
  ditto "$symbols" "$DWARF_DSYM_FOLDER_PATH/$framework_name.framework.dSYM"
}

copy_symbols Razorpay "$PODS_ROOT/razorpay-core-pod/Pod/core/Razorpay.xcframework"
copy_symbols RazorpayCore "$PODS_ROOT/razorpay-core-pod/Pod/core/RazorpayCore.xcframework"
copy_symbols RazorpayStandard "$PODS_ROOT/razorpay-pod/Pod/RazorpayStandard.xcframework"
