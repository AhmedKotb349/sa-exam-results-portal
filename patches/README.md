# Patches

Seven patches turn `1_without_tactics` into `2_with_tactics`, one tactic at a time. Apply them in order from the repository root (the folder that contains `src/`):

```
git apply --check patches/01-T1-in-memory-copy.patch
git apply --index patches/01-T1-in-memory-copy.patch
git commit -m "results: keep all results in memory (T1)"
```

Order: 01 T1 in-memory copy, 02 T2 validate and stage, 03 T3 rollback, 04 T4 security, 05 T5 exam id as data, 06 T6 adapters, 07 T7 publish-subscribe.

Tests passing after each patch (pass/fail): start 2/9, T1 4/7, T2 7/6, T3 9/5, T4 14/3, T5 15/2, T6 16/1, T7 17/0.
