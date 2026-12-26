import React from 'react';
import { PyqHub } from './class10/PyqHub';

interface PyqViewProps {
  onBack: () => void;
  onOpenVip?: () => void;
}

export function PyqView({ onBack }: PyqViewProps) {
  return <PyqHub onBack={onBack} />;
}
