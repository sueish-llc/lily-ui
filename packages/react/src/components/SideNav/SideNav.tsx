'use client';

import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useLocale } from '../../providers/LocaleProvider';

export interface SideNavItem {
  /** Visible label. */
  label: ReactNode;
  /** Link target. Omit it for a group. */
  href?: string;
  /** Marks the page the user is on. */
  current?: boolean;
  /** Decorative icon before the label. */
  icon?: ReactNode;
  /** Links in this group. The label becomes the group heading. */
  items?: SideNavItem[];
}

/** What a custom link has to put on its `<a>`. */
export interface SideNavLinkProps {
  href?: string;
  className: string;
  'aria-current'?: 'page';
  children: ReactNode;
}

export interface SideNavProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** Links, or groups of links, in display order. */
  items: SideNavItem[];
  /** Accessible label for the nav landmark. @default 'Main' in the current language */
  label?: string;
  /** Render links with a router's component instead of `<a>`. */
  renderLink?: (props: SideNavLinkProps, item: SideNavItem) => ReactNode;
}

const CLASS = 'lily-side-nav';

/**
 * SideNav — a vertical list of page links, optionally in groups.
 *
 * Mark the current page with `current`. It gets `aria-current="page"` and a bar
 * at the start edge, so the state doesn't depend on color alone.
 *
 * @example
 * ```tsx
 * <SideNav
 *   items={[
 *     { label: 'Home', href: '/', current: true },
 *     { label: 'Settings', items: [{ label: 'Members', href: '/members' }] },
 *   ]}
 *   renderLink={(props) => <NextLink {...props} href={props.href ?? ''} />}
 * />
 * ```
 */
export const SideNav = forwardRef<HTMLElement, SideNavProps>(function SideNav(
  { items, label, renderLink, className, ...rest },
  ref,
) {
  const { messages } = useLocale();
  const baseId = useId();

  const renderItem = (item: SideNavItem, key: string) => {
    const content = (
      <>
        {item.icon && (
          <span className={`${CLASS}__icon`} aria-hidden="true">
            {item.icon}
          </span>
        )}
        {item.label}
      </>
    );

    if (item.items) {
      const headingId = `${baseId}-${key}`;
      return (
        <li key={key} className={`${CLASS}__group`}>
          <span id={headingId} className={`${CLASS}__heading`}>
            {content}
          </span>
          <ul className={`${CLASS}__list`} aria-labelledby={headingId}>
            {item.items.map((child, i) => renderItem(child, `${key}-${i}`))}
          </ul>
        </li>
      );
    }

    const linkProps: SideNavLinkProps = {
      href: item.href,
      className: `${CLASS}__link`,
      'aria-current': item.current ? 'page' : undefined,
      children: content,
    };
    const { children, ...anchorProps } = linkProps;
    return (
      <li key={key}>
        {renderLink ? renderLink(linkProps, item) : <a {...anchorProps}>{children}</a>}
      </li>
    );
  };

  return (
    <nav ref={ref} aria-label={label ?? messages.mainNavigation} className={cx(CLASS, className)} {...rest}>
      <ul className={`${CLASS}__list`}>{items.map((item, i) => renderItem(item, String(i)))}</ul>
    </nav>
  );
});
