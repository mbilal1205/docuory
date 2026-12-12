#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════
# Docuory — P0 Audit Script
# Finds all remaining P0 launch blockers before Phase 1C completion.
# Usage: bash scripts/p0-audit.sh
# ═══════════════════════════════════════════════════════════════

echo ""
echo "═══ Docuory P0 Audit ═══"
echo ""

FAIL=0

# 1. Placeholder text
echo "▸ [P0-3] Checking for placeholder text..."
if grep -rn "REPLACE_WITH_YOUR_PLACE_ID\|REPLACE_\|lorem ipsum\|TODO" src/ docs/ 2>/dev/null; then
  echo "  ❌ Found placeholder text (see above)"
  FAIL=1
else
  echo "  ✅ No placeholders found"
fi
echo ""

# 2. Generic social links
echo "▸ [P0-4] Checking for generic social links..."
if grep -rn 'href="https://x\.com"\|href="https://github\.com"\|href="https://linkedin\.com"' src/ 2>/dev/null; then
  echo "  ❌ Found generic social links (see above)"
  FAIL=1
else
  echo "  ✅ No generic social links"
fi
echo ""

# 3. Inconsistent tool counts
echo "▸ [P0-5] Checking for inconsistent tool counts..."
if grep -rn "66+\|60+ tools\|All 66\|All 60\|48 Tools\|40+ Tools" src/ 2>/dev/null; then
  echo "  ❌ Found hardcoded tool counts (use TOOL_COUNTS)"
  FAIL=1
else
  echo "  ✅ No hardcoded tool counts"
fi
echo ""

# 4. Duplicate title suffix
echo "▸ [P0-9] Checking for double title suffix (— Docuory in title)..."
if grep -rn 'title: *"[^"]*— Docuory"\|title: *"[^"]* - Docuory"' src/app/ 2>/dev/null; then
  echo "  ⚠️  Found titles with '— Docuory' — will become '... — Docuory | Docuory'"
  echo "  → See Phase 1C-A fix pattern below"
  FAIL=1
else
  echo "  ✅ No duplicate title suffixes"
fi
echo ""

# 5. Broken /studios/* links (should be redirected now)
echo "▸ [P0-1] Checking for old /studios/* links in code..."
if grep -rn '"/studios/convert-studio"\|"/studios/security-studio"\|"/studios/extract-studio"\|"/studios/studio"' src/ 2>/dev/null; then
  echo "  ❌ Old links found (add redirects or fix link)"
  FAIL=1
else
  echo "  ✅ No old /studios/* links"
fi
echo ""

# 6. SOON tools with drop zones (sanity check)
echo "▸ [P0-6] Checking SOON tools for upload prompts..."
if grep -rn 'status.*"soon".*Upload\|soon.*drop.*zone' src/components/convert-studio/ 2>/dev/null; then
  echo "  ❌ SOON tool might still show upload (verify manually)"
  FAIL=1
else
  echo "  ✅ No obvious SOON upload issue"
fi
echo ""

# 7. Placeholder personal names in contact
echo "▸ [P0-10] Checking for personal name placeholders in contact..."
if grep -rn 'John Doe\|Jane Doe\|Muhammad Bilal.*contact\|placeholder name\|contact-name' src/app/contact/ 2>/dev/null; then
  echo "  ⚠️  Found placeholder name in contact page (manual review needed)"
  FAIL=1
else
  echo "  ✅ No placeholder names in contact"
fi
echo ""

# 8. Agency copy in blog
echo "▸ [P0-10] Checking for agency copy in blog..."
if grep -rn "marketing into a predictable revenue engine\|makes sure everyone\|agency" src/app/blog/ 2>/dev/null; then
  echo "  ⚠️  Found agency copy in blog (manual review needed)"
  FAIL=1
else
  echo "  ✅ No agency copy in blog"
fi
echo ""

# Summary
echo "════════════════════════"
if [ $FAIL -eq 0 ]; then
  echo "✅ ALL P0 CHECKS PASSED — ready for launch gate"
  exit 0
else
  echo "❌ SOME P0 ISSUES REMAIN — fix above, then re-run"
  exit 1
fi