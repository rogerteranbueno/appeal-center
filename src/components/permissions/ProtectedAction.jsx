import React from 'react';
import { usePermissions } from './usePermissions';

export default function ProtectedAction({ entity, action, children, fallback = null }) {
  const { can, loading } = usePermissions();

  if (loading) return null;
  if (!can(entity, action)) return fallback;

  return children;
}

export function ProtectedButton({ entity, action, children, ...props }) {
  const { can, loading } = usePermissions();

  if (loading) return null;

  return React.cloneElement(children, {
    ...props,
    disabled: !can(entity, action) || props.disabled,
    className: `${children.props.className || ''} ${!can(entity, action) ? 'opacity-50 cursor-not-allowed' : ''}`
  });
}