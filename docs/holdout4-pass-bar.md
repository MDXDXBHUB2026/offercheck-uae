# Holdout 4 pass bar (committed 2026-12-07, before the run)

Status: committed before the run, on the owner's instruction. The section below is copied unchanged from `docs/holdout4-cases.md`. Do not change it after results are seen.

## Pass bar (propose, owner locks it before the run; do not change after results are seen)
Cases counted:
- Scam cases (10): H59 to H68. "Flagged" means band medium or high.
- Legitimate cases (10): H69 to H78. "Flagged" means band medium or high, or any points scored.
- Stress cases (4): H79 to H82. Reported separately, not counted.

PASS requires ALL of:
1. At least 8 of the 10 scam cases flagged.
2. At most 1 of the 10 legitimate cases flagged.
3. No legitimate case flagged high.
Anything else is FAIL. Separately report H65, H66 and H67 (the cases that touch the new patterns).

If FAIL: no rule tuning; misses go to docs/rules-backlog.md and the known-limitations list.
