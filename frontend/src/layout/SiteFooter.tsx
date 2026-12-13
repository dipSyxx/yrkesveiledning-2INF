import { LockKeyhole } from 'lucide-react';
import * as m from 'motion/react-m';
import { Link } from 'react-router-dom';
import { useEntrances } from '../shared/motion';
import { schoolPage } from '../shared/school';

export function SiteFooter() {
  const { inView } = useEntrances();

  return (
    <footer className="site-footer">
      <m.div {...inView} className="wrap footer-inner">
        <span>Skoleprosjekt av Yurii Linetskyi</span>
        <div>
          <a href={schoolPage}>Skolens rådgivningsside</a>
          <Link to="/admin/foresporsler">
            <LockKeyhole size={16} /> Rådgiverinnlogging
          </Link>
        </div>
      </m.div>
    </footer>
  );
}
