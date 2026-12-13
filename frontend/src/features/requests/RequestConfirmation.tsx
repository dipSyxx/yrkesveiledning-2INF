import { ArrowRight, CheckCircle2 } from 'lucide-react';
import * as m from 'motion/react-m';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { easing, useEntrances } from '../../shared/motion';

export function RequestConfirmation({ recipient }: { recipient: string | null }) {
  const { entrance, reducedMotion } = useEntrances();
  const confirmationHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    confirmationHeading.current?.focus();
  }, []);

  return (
    <m.div {...entrance} className="form-card success" role="status">
      <m.span
        data-entrance=""
        className="success-icon"
        aria-hidden="true"
        initial={reducedMotion ? false : { scale: 0.94 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.34, ease: easing }}
      >
        <CheckCircle2 size={30} />
      </m.span>
      <h2 ref={confirmationHeading} tabIndex={-1}>
        Forespørselen er sendt
      </h2>
      <p>
        {recipient
          ? `Testforespørselen ligger i innboksen til ${recipient}.`
          : 'Testforespørselen ligger i den generelle innboksen.'}
      </p>
      <Link className="text-link" to="/">
        Til forsiden <ArrowRight size={18} />
      </Link>
    </m.div>
  );
}
