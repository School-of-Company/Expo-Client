/** Figma Circular: 화면 · 영역을 불러오는 동안 */
export default function Loading() {
  return (
    <div
      role="status"
      className="flex h-full min-h-[240px] w-full flex-col items-center justify-center gap-12"
    >
      <span className="h-32 w-32 animate-spin rounded-full border-2 border-solid border-neutral-secondary border-t-brand" />
      <span className="text-label1 font-medium text-neutral-tertiary">
        불러오는 중
      </span>
    </div>
  );
}
