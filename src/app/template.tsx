/**
 * Root template: remounts on route changes (Next 16) so the `.page-enter` fade
 * and the subtle `<main>` rise replay on every navigation.
 *
 * The wrapper only animates opacity (fixed header/tab bar keep their viewport
 * positioning); the transform lives on `<main>` with `animation-fill-mode:
 * backwards`, so no containing block is left behind after the animation ends.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
