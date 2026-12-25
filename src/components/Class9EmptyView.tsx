import React from 'react';
import { Class9Hub } from './class9/Class9Hub';

interface Class9EmptyViewProps {
  onSwitchToClass10: () => void;
  showContactBanner?: boolean;
}

export function Class9EmptyView({
  onSwitchToClass10,
  showContactBanner = false,
}: Class9EmptyViewProps) {
  return (
    <Class9Hub
      onSwitchToClass10={onSwitchToClass10}
      showContactBanner={showContactBanner}
    />
  );
}
