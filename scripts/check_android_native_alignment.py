#!/usr/bin/env python3
"""Check 64-bit ELF LOAD alignment in a release APK or AAB (no dependencies)."""

import argparse
import struct
import zipfile


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("artifact", help="Path to the APK or AAB")
    args = parser.parse_args()
    failures = []
    checked = 0
    with zipfile.ZipFile(args.artifact) as archive:
        for name in archive.namelist():
            if not name.endswith(".so") or not any(
                f"lib/{abi}/" in name for abi in ("arm64-v8a", "x86_64")
            ):
                continue
            checked += 1
            data = archive.read(name)
            if data[:5] != b"\x7fELF\x02" or data[5] not in (1, 2):
                failures.append(f"{name}: invalid 64-bit ELF")
                continue
            endian = "<" if data[5] == 1 else ">"
            offset = struct.unpack_from(endian + "Q", data, 32)[0]
            entry_size, count = struct.unpack_from(endian + "HH", data, 54)
            loads = 0
            for index in range(count):
                header = struct.unpack_from(endian + "IIQQQQQQ", data, offset + index * entry_size)
                kind, _, file_offset, address, _, _, _, alignment = header
                if kind == 1:
                    loads += 1
                    if alignment < 16384 or (address - file_offset) % 16384:
                        failures.append(f"{name}: LOAD alignment {alignment}, offset {file_offset}, address {address}")
            if not loads:
                failures.append(f"{name}: no LOAD segments")
    if not checked:
        failures.append("No 64-bit native libraries found; check the artifact path/ABIs.")
    for failure in failures:
        print(f"FAIL: {failure}")
    print(f"Checked {checked} native libraries; {len(failures)} alignment failures.")
    return bool(failures)


if __name__ == "__main__":
    raise SystemExit(main())
