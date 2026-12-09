import { SpatialReveal } from '../motion/SpatialPrimitives';

export default function Reveal({ children, className = '', delay = 0 }) {
  return (
    <SpatialReveal className={className} delay={delay}>
      {children}
    </SpatialReveal>
  );
}
