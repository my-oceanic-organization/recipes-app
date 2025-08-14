import { Box, Typography } from '@aivenio/aquarium';
import Image from 'next/image';

import styles from './styles.module.css';

export const Footer: React.FC = () => (
  <footer className={styles.footer}>
    <Box display="flex" gap="3" justifyContent="center" className="flex-wrap">
      <Typography>Free template by</Typography> <Image src="/footer-logo.svg" width={75} height={25} alt="Aiven logo" />
      <Typography.Small>
        PostgreSQL and Valkey are trademarks and property of their respective owners. All product and service names used
        in this website are for identification purposes only and do not imply endorsement.
      </Typography.Small>
    </Box>
  </footer>
);
