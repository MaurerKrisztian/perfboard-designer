/** Words with `code` in backticks, as the compiler's messages have them. */
export function Said({text}: {text: string}) {
  return <>{text.split(/`([^`]+)`/).map((part, i) => i % 2 ? <code key={i}>{part}</code> : part)}</>;
}
