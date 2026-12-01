# fmt 11.0.2 fails to compile FMT_STRING with Apple Clang 21 (Xcode 26.4+).
# https://github.com/fmtlib/fmt/issues/4740
# Apply to the shared header so fmt and its consumers use the same definitions.
def fix_fmt_consteval(pods_root)
  header = File.join(pods_root, 'fmt/include/fmt/base.h')
  return unless File.exist?(header)

  source = File.read(header)
  return unless source.include?('#define FMT_VERSION 110002')
  marker = '// IndoreTalk: fmt 11.0.2 / Apple Clang 21 compatibility'
  return if source.include?(marker)

  original = '#if !defined(__cpp_lib_is_constant_evaluated)'
  raise 'fmt consteval detection changed; review the compatibility patch' unless source.include?(original)

  replacement = "#{marker}\n" \
    "#if defined(__apple_build_version__) && __clang_major__ >= 21\n" \
    "#  define FMT_USE_CONSTEVAL 0\n" \
    '#elif !defined(__cpp_lib_is_constant_evaluated)'
  File.chmod(File.stat(header).mode | 0200, header)
  File.write(header, source.sub(original, replacement))
end
