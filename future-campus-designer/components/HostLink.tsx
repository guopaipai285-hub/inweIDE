import React from 'react';
import { CourseLinkKind, useCourseHostBridge } from './HostBridge';

interface HostLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  kind?: CourseLinkKind;
  titleForHost?: string;
}

export const HostLink: React.FC<HostLinkProps> = ({
  href,
  kind = 'external',
  titleForHost,
  onClick,
  children,
  ...rest
}) => {
  const bridge = useCourseHostBridge();

  const handleClick: React.MouseEventHandler<HTMLAnchorElement> = (event) => {
    onClick?.(event);
    if (event.defaultPrevented) return;

    if (bridge.onOpenLink) {
      event.preventDefault();
      bridge.onOpenLink({
        href,
        kind,
        title: titleForHost,
      });
    }
  };

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
};
