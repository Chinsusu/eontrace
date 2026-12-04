/** Shared application context. Modules import this object explicitly, never ambient globals.
 * State ownership is documented in docs/ARCHITECTURE.md.
 * Pure domain rules (ecology, materials) never import this file.
 */
export const runtime = {};
