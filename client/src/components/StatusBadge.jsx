import React from 'react';
import Badge from './Badge';
import { STATUS_CONFIG } from '../utils/formatters';

const StatusBadge = ({ status, className = '' }) => {
  const config = STATUS_CONFIG[status] || {
    label: status ? String(status).replace(/_/g, ' ') : 'Unknown',
    variant: 'secondary',
  };
  return (
    <Badge variant={config.variant} dot className={`capitalize ${className}`}>
      {config.label}
    </Badge>
  );
};

export default StatusBadge;
