/**
 * ═══════════════════════════════════════════════════════════════
 * TOOL COUNTS — Single Source of Truth (P0-5)
 * ═══════════════════════════════════════════════════════════════
 * 
 * Rule (per audit §7):
 *  - Total tools = only "active/ready/beta" tools
 *  - SOON tools are NEVER counted publicly
 *  - BETA tools are counted only if usable end-to-end
 * 
 * Update this file when tools are added/removed.
 * CI will validate these numbers in Phase 4.
 * ═══════════════════════════════════════════════════════════════
 */

export const TOOL_COUNTS = {
  /**
   * Total tools listed on /tools
   * Source: lib/tools-config.ts → TOOLS.length
   */
  total: 67,

  /**
   * Convert Studio — usable only (ready + beta, excludes soon)
   * Source: components/convert-studio/tools-registry.ts
   * Breakdown: 39 ready + 3 beta + 6 soon = 48 defined
   */
  convertStudio: 42,
  convertSoon: 6,

  /**
   * Security Studio — usable only
   * Source: components/security-studio/tools-registry.ts
   */
  securityStudio: 19,

  /**
   * Extract Studio — 1 flagship tool
   */
  extractStudio: 1,
} as const;

/** Format helper: "67 tools" */
export const formatTotalTools = (): string => `${TOOL_COUNTS.total} tools`;

/** Format helper: "42+ tools" (used where "+" is stylistically wanted) */
export const formatConvertStudioTools = (): string =>
  `${TOOL_COUNTS.convertStudio}+ tools`;