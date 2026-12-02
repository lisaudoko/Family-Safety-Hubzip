/**
 * Text a parent shares so a child can sign in on their own device. PINs are
 * only known when they are created or reset, so callers pass them in.
 */
export function kidLoginInstructions(
  familyCode: string | null | undefined,
  kids: { name: string; pin: string }[],
): string {
  const lines = ["Sign in to Digital Village on your device:", "1. Open Digital Village and tap Kid Login."];
  lines.push(familyCode ? `2. Enter the family code: ${familyCode}` : "2. Enter the family code (ask me for it).");
  lines.push("3. Pick your name and enter your PIN.");
  if (kids.length > 0) {
    lines.push("", ...kids.map((k) => `${k.name}: PIN ${k.pin}`));
  }
  return lines.join("\n");
}

/** Text for sharing just the family code. */
export function familyCodeMessage(familyCode: string): string {
  return `Our Digital Village family code is ${familyCode}. Open the app, tap Kid Login, and enter it.`;
}
