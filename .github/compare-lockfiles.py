#!/usr/bin/env python3
"""Fail if a dependency pinned in both lockfiles has a different hash.

Usage: compare-lockfiles.py OLD_LOCK NEW_LOCK

Regenerating deno.lock from scratch prunes stale entries, but it also
discards the recorded hashes. This check restores that guarantee: any
remote URL or npm/jsr package version present in both files must hash
the same, so a tampered copy of an already-pinned dependency cannot slip
into a regenerated lockfile.
"""
import json
import sys


def fail(message):
    print(f"ERROR: {message}")
    sys.exit(1)


def record(out, key, digest, path):
    """Store a hash, refusing blanks and conflicting duplicates."""
    if not isinstance(digest, str) or not digest:
        fail(f"{path}: {key} has no hash")
    if out.setdefault(key, digest) != digest:
        fail(f"{path}: {key} is recorded with two different hashes")


def hashes(path):
    with open(path) as f:
        lock = json.load(f)
    out = {}
    for url, digest in lock.get("remote", {}).items():
        record(out, url, digest, path)
    for registry in ("npm", "jsr"):
        for name, info in lock.get(registry, {}).items():
            if not isinstance(info, dict):
                fail(f"{path}: {registry}:{name} is not an object")
            # npm keys can carry a peer-dependency suffix, e.g.
            # "pkg@1.0.0_peer@2.0.0"; the tarball is still pkg@1.0.0.
            scope = "@" if name.startswith("@") else ""
            base = scope + name[len(scope):].split("_", 1)[0]
            record(out, f"{registry}:{base}", info.get("integrity"), path)
    return out


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    old, new = hashes(sys.argv[1]), hashes(sys.argv[2])
    shared = old.keys() & new.keys()
    changed = sorted(k for k in shared if old[k] != new[k])
    for key in changed:
        print(f"HASH CHANGED: {key}\n  old: {old[key]}\n  new: {new[key]}")
    print(
        f"{len(shared)} shared entries compared, {len(changed)} changed "
        f"({len(old)} old, {len(new)} new)"
    )
    sys.exit(1 if changed else 0)


if __name__ == "__main__":
    main()
