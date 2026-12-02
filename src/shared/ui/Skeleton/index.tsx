interface SkeletonProps {
  className?: string;
  /** circle: 원형 (아바타 등) */
  shape?: 'rect' | 'circle';
}

/** Figma Skeleton. 크기는 className(w · h)으로 준다 */
const Skeleton = ({ className = '', shape = 'rect' }: SkeletonProps) => (
  <span
    aria-hidden
    className={`block animate-pulse bg-neutral-secondary ${
      shape === 'circle' ? 'rounded-full' : 'rounded-8'
    } ${className}`}
  />
);

export default Skeleton;
