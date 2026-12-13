import * as m from 'motion/react-m';
import { Link } from 'react-router-dom';
import { useEntrances } from '../shared/motion';

export function NotFoundPage() {
  const { entrance } = useEntrances();

  return (
    <m.section {...entrance} className="page wrap">
      <h1>Siden finnes ikke</h1>
      <Link className="text-link" to="/">
        Gå til forsiden
      </Link>
    </m.section>
  );
}
